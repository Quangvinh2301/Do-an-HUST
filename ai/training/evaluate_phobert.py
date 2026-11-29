"""
Đánh giá bộ phân tích cảm xúc trên tập test UIT-VSFC — dùng ĐÚNG đường suy luận của AI Service
(cùng tiền xử lý, cùng backend torch/onnx) để số liệu trong báo cáo phản ánh hệ thống thật.

    python -m training.evaluate_phobert --data-dir data/UIT-VSFC --model-dir models/phobert-uit-vsfc --backend onnx
    python -m training.evaluate_phobert --hf --model-dir models/phobert-uit-vsfc --backend torch

Đầu ra (thư mục --out, mặc định <model-dir>/eval):
    <prefix>_metrics.json   accuracy, macro/weighted F1, P/R/F1 từng lớp, độ trễ suy luận
    <prefix>_report.txt     classification report
    <prefix>_confusion.csv  ma trận nhầm lẫn
    <prefix>_predictions.csv  từng câu: nhãn thật, dự đoán, xác suất (phục vụ phân tích lỗi)
"""
from __future__ import annotations

import argparse
import csv
import json
import os
import time

import numpy as np

from app.sentiment.base import LABELS


def write_report(out_dir: str, prefix: str, texts, y_true, probs, extra: dict | None = None) -> dict:
    from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score, precision_recall_fscore_support

    os.makedirs(out_dir, exist_ok=True)
    y_true = np.asarray(y_true)
    probs = np.asarray(probs)
    y_pred = probs.argmax(axis=1)
    p, r, f, s = precision_recall_fscore_support(y_true, y_pred, labels=[0, 1, 2], zero_division=0)
    metrics = {
        "n": int(len(y_true)),
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "macro_f1": float(f1_score(y_true, y_pred, average="macro")),
        "weighted_f1": float(f1_score(y_true, y_pred, average="weighted")),
        "per_class": {LABELS[i]: {"precision": float(p[i]), "recall": float(r[i]), "f1": float(f[i]), "support": int(s[i])} for i in range(3)},
        "target_macro_f1": 0.85,
        "meets_target": bool(f1_score(y_true, y_pred, average="macro") >= 0.85),
        **(extra or {}),
    }
    with open(os.path.join(out_dir, f"{prefix}_metrics.json"), "w", encoding="utf-8") as fh:
        json.dump(metrics, fh, ensure_ascii=False, indent=2, default=float)
    with open(os.path.join(out_dir, f"{prefix}_report.txt"), "w", encoding="utf-8") as fh:
        fh.write(classification_report(y_true, y_pred, labels=[0, 1, 2], target_names=list(LABELS), digits=4, zero_division=0))
    cm = confusion_matrix(y_true, y_pred, labels=[0, 1, 2])
    with open(os.path.join(out_dir, f"{prefix}_confusion.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["true\\pred", *LABELS])
        for i, row in enumerate(cm):
            w.writerow([LABELS[i], *row.tolist()])
    with open(os.path.join(out_dir, f"{prefix}_predictions.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["text", "true", "pred", "p_negative", "p_neutral", "p_positive", "correct"])
        for t, yt, yp, pr in zip(texts, y_true, y_pred, probs):
            w.writerow([t, LABELS[yt], LABELS[yp], *[f"{x:.4f}" for x in pr], int(yt == yp)])
    print(json.dumps({k: metrics[k] for k in ("n", "accuracy", "macro_f1", "weighted_f1")}, indent=2))
    return metrics


def main():
    ap = argparse.ArgumentParser()
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--data-dir")
    src.add_argument("--hf", action="store_true")
    ap.add_argument("--model-dir", default="models/phobert-uit-vsfc")
    ap.add_argument("--backend", default="auto", choices=["auto", "torch", "onnx", "lexicon"])
    ap.add_argument("--split", default="test", choices=["test", "validation"])
    ap.add_argument("--out", default=None)
    ap.add_argument("--limit", type=int, default=None)
    args = ap.parse_args()

    os.environ["SENTIMENT_BACKEND"] = args.backend
    os.environ["MODEL_DIR"] = args.model_dir
    from app.config import get_settings
    from app.sentiment import load_analyzer
    from training.data import load_uit_vsfc

    data = load_uit_vsfc(args.data_dir if not args.hf else None)[args.split]
    texts, labels = data.texts[: args.limit], data.labels[: args.limit]
    analyzer = load_analyzer(get_settings())
    t0 = time.perf_counter()
    results = analyzer.predict(texts)
    elapsed = time.perf_counter() - t0
    probs = [[r.probs[l] for l in LABELS] for r in results]

    # độ trễ 1 câu (giống request thật)
    lat = []
    for t in texts[:200]:
        s = time.perf_counter()
        analyzer.predict([t])
        lat.append((time.perf_counter() - s) * 1000)
    out_dir = args.out or os.path.join(args.model_dir if os.path.isdir(args.model_dir) else ".", "eval")
    write_report(
        out_dir,
        f"{args.split}_{analyzer.name.split(' ')[0]}",
        texts,
        labels,
        probs,
        {
            "backend": analyzer.name,
            "throughput_sent_per_s": len(texts) / elapsed,
            "single_latency_ms": {"mean": float(np.mean(lat)), "p95": float(np.percentile(lat, 95))},
        },
    )


if __name__ == "__main__":
    main()
