"""
Xuất PhoBERT đã fine-tune sang ONNX (+ tuỳ chọn lượng tử hoá INT8) để phục vụ trên CPU.

    python -m training.export_onnx --model-dir models/phobert-uit-vsfc [--quantize]

Sau khi xuất, kiểm tra sai khác logits giữa PyTorch và ONNX trên vài câu mẫu.
"""
from __future__ import annotations

import argparse
import os

import numpy as np


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model-dir", default="models/phobert-uit-vsfc")
    ap.add_argument("--opset", type=int, default=14)
    ap.add_argument("--quantize", action="store_true", help="Lượng tử hoá động INT8 (nhỏ hơn ~4 lần, nhanh hơn trên CPU)")
    args = ap.parse_args()

    import torch
    from transformers import AutoModelForSequenceClassification, AutoTokenizer

    from app.sentiment.preprocess import preprocess

    tok = AutoTokenizer.from_pretrained(args.model_dir)
    model = AutoModelForSequenceClassification.from_pretrained(args.model_dir).eval()
    samples = [preprocess(t) for t in ["giảng viên dạy rất dễ hiểu", "bài giảng nhàm chán quá", "slide bình thường"]]
    enc = tok(samples, padding=True, return_tensors="pt")
    out_path = os.path.join(args.model_dir, "model.onnx")

    torch.onnx.export(
        model,
        (enc["input_ids"], enc["attention_mask"]),
        out_path,
        input_names=["input_ids", "attention_mask"],
        output_names=["logits"],
        dynamic_axes={"input_ids": {0: "batch", 1: "seq"}, "attention_mask": {0: "batch", 1: "seq"}, "logits": {0: "batch"}},
        opset_version=args.opset,
        do_constant_folding=True,
    )
    print("Đã xuất", out_path)

    import onnxruntime as ort

    with torch.inference_mode():
        ref = model(**enc).logits.numpy()
    sess = ort.InferenceSession(out_path, providers=["CPUExecutionProvider"])
    got = sess.run(["logits"], {"input_ids": enc["input_ids"].numpy(), "attention_mask": enc["attention_mask"].numpy()})[0]
    print("Sai khác logits lớn nhất PyTorch vs ONNX:", float(np.abs(ref - got).max()))

    if args.quantize:
        from onnxruntime.quantization import QuantType, quantize_dynamic

        q_path = os.path.join(args.model_dir, "model.quant.onnx")
        quantize_dynamic(out_path, q_path, weight_type=QuantType.QInt8)
        sess_q = ort.InferenceSession(q_path, providers=["CPUExecutionProvider"])
        got_q = sess_q.run(["logits"], {"input_ids": enc["input_ids"].numpy(), "attention_mask": enc["attention_mask"].numpy()})[0]
        print("Đã lượng tử hoá:", q_path, "| sai khác lớn nhất:", float(np.abs(ref - got_q).max()))
        print("Lưu ý: AI Service ưu tiên model.onnx; xoá/đổi tên nếu muốn dùng bản lượng tử hoá.")


if __name__ == "__main__":
    main()
