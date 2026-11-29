"""
Bộ phân tích PhoBERT (Nguyen & Nguyen, 2020) đã fine-tune trên UIT-VSFC.
Hai backend suy luận:
  - PhoBertTorchAnalyzer : PyTorch + transformers (đơn giản, dùng ngay thư mục output của train_phobert.py)
  - PhoBertOnnxAnalyzer  : ONNX Runtime (nhẹ hơn, nhanh hơn trên CPU; tạo bằng training/export_onnx.py)
"""
from __future__ import annotations

import json
import os
from typing import Sequence

import numpy as np

from .base import LABELS, SentimentResult, result_from_probs
from .preprocess import preprocess, segmenter_name


def _softmax(x: np.ndarray) -> np.ndarray:
    x = x - x.max(axis=-1, keepdims=True)
    e = np.exp(x)
    return e / e.sum(axis=-1, keepdims=True)


def _label_order(model_dir: str, id2label: dict | None) -> list[int]:
    """Trả về chỉ số cột logits tương ứng thứ tự LABELS (negative, neutral, positive)."""
    mapping = id2label
    path = os.path.join(model_dir, "label_map.json")
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            mapping = {int(k): v for k, v in json.load(f)["id2label"].items()}
    if not mapping:
        return [0, 1, 2]
    inv = {str(v).lower(): int(k) for k, v in mapping.items()}
    aliases = {"negative": ["negative", "neg", "tiêu cực", "label_0"], "neutral": ["neutral", "neu", "trung tính", "label_1"], "positive": ["positive", "pos", "tích cực", "label_2"]}
    order = []
    for lab in LABELS:
        idx = next((inv[a] for a in aliases[lab] if a in inv), None)
        if idx is None:
            return [0, 1, 2]
        order.append(idx)
    return order


def _read_segmenter(model_dir: str, default: str) -> str:
    path = os.path.join(model_dir, "preprocess.json")
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            return json.load(f).get("segmenter", default)
    return default


class PhoBertTorchAnalyzer:
    def __init__(self, model_dir: str, device: str = "cpu", max_length: int = 128, segmenter: str = "auto", batch_size: int = 32):
        import torch  # noqa: F401
        from transformers import AutoModelForSequenceClassification, AutoTokenizer

        self.torch = __import__("torch")
        self.tokenizer = AutoTokenizer.from_pretrained(model_dir)
        self.model = AutoModelForSequenceClassification.from_pretrained(model_dir).eval().to(device)
        self.device = device
        self.max_length = max_length
        self.batch_size = batch_size
        self.segmenter = _read_segmenter(model_dir, segmenter)
        self.order = _label_order(model_dir, getattr(self.model.config, "id2label", None))
        self.name = f"phobert-torch ({os.path.basename(model_dir.rstrip('/'))}, seg={segmenter_name(self.segmenter)})"

    def predict(self, texts: Sequence[str]) -> list[SentimentResult]:
        out: list[SentimentResult] = []
        for i in range(0, len(texts), self.batch_size):
            batch = [preprocess(t, self.segmenter) for t in texts[i : i + self.batch_size]]
            enc = self.tokenizer(batch, padding=True, truncation=True, max_length=self.max_length, return_tensors="pt").to(self.device)
            with self.torch.inference_mode():
                logits = self.model(**enc).logits.float().cpu().numpy()
            probs = _softmax(logits)[:, self.order]
            out.extend(result_from_probs(p) for p in probs)
        return out


class PhoBertOnnxAnalyzer:
    def __init__(self, model_dir: str, max_length: int = 128, segmenter: str = "auto", batch_size: int = 32):
        import onnxruntime as ort
        from transformers import AutoTokenizer

        onnx_path = os.path.join(model_dir, "model.onnx")
        if not os.path.exists(onnx_path):
            onnx_path = os.path.join(model_dir, "model.quant.onnx")
        so = ort.SessionOptions()
        so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        self.session = ort.InferenceSession(onnx_path, so, providers=["CPUExecutionProvider"])
        self.input_names = {i.name for i in self.session.get_inputs()}
        self.tokenizer = AutoTokenizer.from_pretrained(model_dir)
        self.max_length = max_length
        self.batch_size = batch_size
        self.segmenter = _read_segmenter(model_dir, segmenter)
        cfg_path = os.path.join(model_dir, "config.json")
        id2label = None
        if os.path.exists(cfg_path):
            with open(cfg_path, encoding="utf-8") as f:
                id2label = {int(k): v for k, v in json.load(f).get("id2label", {}).items()}
        self.order = _label_order(model_dir, id2label)
        self.name = f"phobert-onnx ({os.path.basename(onnx_path)}, seg={segmenter_name(self.segmenter)})"

    def predict(self, texts: Sequence[str]) -> list[SentimentResult]:
        out: list[SentimentResult] = []
        for i in range(0, len(texts), self.batch_size):
            batch = [preprocess(t, self.segmenter) for t in texts[i : i + self.batch_size]]
            enc = self.tokenizer(batch, padding=True, truncation=True, max_length=self.max_length, return_tensors="np")
            feeds = {k: v.astype(np.int64) for k, v in enc.items() if k in self.input_names}
            logits = self.session.run(["logits"], feeds)[0]
            probs = _softmax(logits)[:, self.order]
            out.extend(result_from_probs(p) for p in probs)
        return out
