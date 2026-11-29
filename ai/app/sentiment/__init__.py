"""Chọn backend phân tích cảm xúc theo cấu hình: onnx → torch → lexicon (dự phòng)."""
from __future__ import annotations

import logging
import os

from ..config import Settings
from .base import LABELS, SentimentAnalyzer, SentimentResult
from .lexicon import LexiconAnalyzer

log = logging.getLogger("ai-service.sentiment")

__all__ = ["load_analyzer", "SentimentAnalyzer", "SentimentResult", "LABELS", "LexiconAnalyzer"]


def load_analyzer(s: Settings) -> SentimentAnalyzer:
    backend = s.sentiment_backend.lower()
    md = s.model_dir
    has_onnx = os.path.exists(os.path.join(md, "model.onnx")) or os.path.exists(os.path.join(md, "model.quant.onnx"))
    has_hf = os.path.exists(os.path.join(md, "config.json")) or ("/" in md and not os.path.exists(md))  # local dir hoặc HF hub id

    if backend in ("onnx", "auto") and has_onnx:
        try:
            from .phobert import PhoBertOnnxAnalyzer

            a = PhoBertOnnxAnalyzer(md, max_length=s.max_length, segmenter=s.segmenter)
            log.info("Sentiment backend: %s", a.name)
            return a
        except Exception as e:  # pragma: no cover
            if backend == "onnx":
                raise
            log.warning("Không nạp được ONNX (%s), thử PyTorch", e)

    if backend in ("torch", "auto") and has_hf:
        try:
            from .phobert import PhoBertTorchAnalyzer

            a = PhoBertTorchAnalyzer(md, device=s.device, max_length=s.max_length, segmenter=s.segmenter)
            log.info("Sentiment backend: %s", a.name)
            return a
        except Exception as e:  # pragma: no cover
            if backend == "torch":
                raise
            log.warning("Không nạp được PhoBERT PyTorch (%s)", e)

    if backend not in ("auto", "lexicon"):
        raise RuntimeError(f"Không nạp được backend '{backend}' từ MODEL_DIR={md}")
    log.warning("ĐANG DÙNG BỘ PHÂN TÍCH DỰ PHÒNG (lexicon). Hãy huấn luyện PhoBERT: python -m training.train_phobert")
    return LexiconAnalyzer()
