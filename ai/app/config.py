"""Cấu hình AI Microservice — đọc từ biến môi trường (xem .env.example)."""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

try:
    from dotenv import load_dotenv

    load_dotenv(Path(__file__).resolve().parents[1] / ".env", override=False)
except ImportError:  # pragma: no cover
    pass

DEFAULT_CORS_ORIGINS = "http://localhost:5174,http://127.0.0.1:5174,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173"


def _list(name: str, default: str) -> list[str]:
    return [x.strip() for x in os.getenv(name, default).split(",") if x.strip()]


@dataclass(frozen=True)
class Settings:
    # auto | onnx | torch | lexicon
    sentiment_backend: str = field(default_factory=lambda: os.getenv("SENTIMENT_BACKEND", "auto"))
    # Thư mục mô hình PhoBERT đã fine-tune trên UIT-VSFC (hoặc model id trên Hugging Face Hub)
    model_dir: str = field(default_factory=lambda: os.getenv("MODEL_DIR", "models/phobert-uit-vsfc"))
    # auto | pyvi | underthesea | none — PHẢI giống lúc huấn luyện
    segmenter: str = field(default_factory=lambda: os.getenv("SEGMENTER", "auto"))
    max_length: int = field(default_factory=lambda: int(os.getenv("MAX_LENGTH", "128")))
    device: str = field(default_factory=lambda: os.getenv("DEVICE", "cpu"))
    cors_origins: list[str] = field(default_factory=lambda: _list("CORS_ORIGINS", DEFAULT_CORS_ORIGINS))
    # Nếu đặt, mọi request /v1/* phải có header X-API-Key (gọi nội bộ từ Spring Boot)
    api_key: str | None = field(default_factory=lambda: os.getenv("API_KEY") or None)
    w_face: float = field(default_factory=lambda: float(os.getenv("SINDEX_W_FACE", "0.3")))
    w_text: float = field(default_factory=lambda: float(os.getenv("SINDEX_W_TEXT", "0.4")))
    w_stars: float = field(default_factory=lambda: float(os.getenv("SINDEX_W_STARS", "0.3")))


def get_settings() -> Settings:
    return Settings()
