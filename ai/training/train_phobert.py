"""
Fine-tune PhoBERT phân loại sắc thái phản hồi trên UIT-VSFC.

Ví dụ (GPU Colab/Kaggle ~15–25 phút với phobert-base-v2, 4 epoch):
    python -m training.train_phobert --data-dir data/UIT-VSFC --output models/phobert-uit-vsfc
    python -m training.train_phobert --hf --output models/phobert-uit-vsfc --fp16

Đầu ra (dùng trực tiếp cho AI Service, MODEL_DIR=models/phobert-uit-vsfc):
    config.json, model.safetensors, tokenizer files, label_map.json, preprocess.json,
    eval/test_metrics.json, eval/test_report.txt, eval/test_confusion.csv, eval/test_predictions.csv

Ghi chú: lớp Trung tính trong UIT-VSFC rất ít (~4%) nên Macro-F1 thấp hơn Accuracy đáng kể.
Script hỗ trợ trọng số lớp (--class-weights balanced) để cải thiện F1 lớp thiểu số.
"""
from __future__ import annotations

import argparse
import json
import os
import random

import numpy as np

from app.sentiment.base import LABELS
from app.sentiment.preprocess import preprocess, segmenter_name
from training.data import describe, load_uit_vsfc


def parse_args():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    src = p.add_mutually_exclusive_group(required=True)
    src.add_argument("--data-dir", help="Thư mục UIT-VSFC (train/dev/test)")
    src.add_argument("--hf", action="store_true", help="Tải UIT-VSFC từ Hugging Face Hub")
    p.add_argument("--model", default="vinai/phobert-base-v2")
    p.add_argument("--output", default="models/phobert-uit-vsfc")
    p.add_argument("--segmenter", default="pyvi", choices=["pyvi", "underthesea", "none"])
    p.add_argument("--max-len", type=int, default=128)
    p.add_argument("--epochs", type=float, default=4)
    p.add_argument("--batch", type=int, default=32)
    p.add_argument("--lr", type=float, default=2e-5)
    p.add_argument("--warmup", type=float, default=0.1)
    p.add_argument("--weight-decay", type=float, default=0.01)
    p.add_argument("--class-weights", default="balanced", choices=["balanced", "sqrt", "none"])
    p.add_argument("--seed", type=int, default=42)
    p.add_argument("--fp16", action="store_true")
    return p.parse_args()


def set_seed(seed: int):
    import torch

    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)


def compute_metrics_fn(eval_pred):
    from sklearn.metrics import accuracy_score, f1_score

    logits, labels = eval_pred
    preds = np.argmax(logits, axis=-1)
    return {
        "accuracy": accuracy_score(labels, preds),
        "macro_f1": f1_score(labels, preds, average="macro"),
        "weighted_f1": f1_score(labels, preds, average="weighted"),
    }


def main():
    args = parse_args()
    import torch
    from torch import nn
    from transformers import (
        AutoModelForSequenceClassification,
        AutoTokenizer,
        DataCollatorWithPadding,
        Trainer,
        TrainingArguments,
    )

    set_seed(args.seed)
    os.makedirs(args.output, exist_ok=True)

    data = load_uit_vsfc(args.data_dir if not args.hf else None)
    stats = describe(data)
    print("Dữ liệu:", json.dumps(stats, ensure_ascii=False))
    seg_used = segmenter_name(args.segmenter)
    print(f"Tách từ: {seg_used}")

    tok = AutoTokenizer.from_pretrained(args.model)

    class DS(torch.utils.data.Dataset):
        def __init__(self, texts, labels):
            texts = [preprocess(t, args.segmenter) for t in texts]
            self.enc = tok(texts, truncation=True, max_length=args.max_len)
            self.labels = labels

        def __len__(self):
            return len(self.labels)

        def __getitem__(self, i):
            item = {k: v[i] for k, v in self.enc.items()}
            item["labels"] = self.labels[i]
            return item

    train_ds = DS(data["train"].texts, data["train"].labels)
    val_ds = DS(data["validation"].texts, data["validation"].labels)
    test_ds = DS(data["test"].texts, data["test"].labels)

    id2label = {i: l for i, l in enumerate(LABELS)}
    model = AutoModelForSequenceClassification.from_pretrained(
        args.model, num_labels=3, id2label=id2label, label2id={l: i for i, l in id2label.items()}
    )

    counts = np.bincount(np.array(data["train"].labels), minlength=3).astype(float)
    if args.class_weights == "balanced":
        cw = counts.sum() / (3 * counts)
    elif args.class_weights == "sqrt":
        cw = np.sqrt(counts.sum() / (3 * counts))
    else:
        cw = np.ones(3)
    print("Trọng số lớp:", dict(zip(LABELS, np.round(cw, 3))))
    cw_t = torch.tensor(cw, dtype=torch.float)

    class WeightedTrainer(Trainer):
        def compute_loss(self, model, inputs, return_outputs=False, **kwargs):
            labels = inputs.pop("labels")
            outputs = model(**inputs)
            loss = nn.functional.cross_entropy(outputs.logits, labels, weight=cw_t.to(outputs.logits.device))
            return (loss, outputs) if return_outputs else loss

    targs = TrainingArguments(
        output_dir=os.path.join(args.output, "checkpoints"),
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch,
        per_device_eval_batch_size=args.batch * 2,
        learning_rate=args.lr,
        warmup_ratio=args.warmup,
        weight_decay=args.weight_decay,
        eval_strategy="epoch",
        save_strategy="epoch",
        save_total_limit=2,
        load_best_model_at_end=True,
        metric_for_best_model="macro_f1",
        greater_is_better=True,
        logging_steps=50,
        fp16=args.fp16 and torch.cuda.is_available(),
        seed=args.seed,
        report_to=[],
    )
    trainer = WeightedTrainer(
        model=model,
        args=targs,
        train_dataset=train_ds,
        eval_dataset=val_ds,
        data_collator=DataCollatorWithPadding(tok),
        compute_metrics=compute_metrics_fn,
    )
    trainer.train()

    # ---- Lưu mô hình tốt nhất + metadata tái lập ----
    trainer.save_model(args.output)
    tok.save_pretrained(args.output)
    with open(os.path.join(args.output, "label_map.json"), "w", encoding="utf-8") as f:
        json.dump({"id2label": id2label}, f, ensure_ascii=False, indent=2)
    with open(os.path.join(args.output, "preprocess.json"), "w", encoding="utf-8") as f:
        json.dump({"segmenter": args.segmenter, "segmenter_used": seg_used, "max_length": args.max_len}, f, indent=2)
    with open(os.path.join(args.output, "training_args.json"), "w", encoding="utf-8") as f:
        json.dump({**vars(args), "class_weight_values": cw.tolist(), "data_stats": stats}, f, ensure_ascii=False, indent=2)

    # ---- Đánh giá trên tập test ----
    from training.evaluate_phobert import write_report

    pred = trainer.predict(test_ds)
    probs = torch.softmax(torch.tensor(pred.predictions), dim=-1).numpy()
    write_report(
        out_dir=os.path.join(args.output, "eval"),
        prefix="test",
        texts=data["test"].texts,
        y_true=data["test"].labels,
        probs=probs,
        extra={"model": args.model, "val_metrics": trainer.evaluate()},
    )


if __name__ == "__main__":
    main()
