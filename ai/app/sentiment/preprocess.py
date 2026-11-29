"""
Tiền xử lý nhận xét tiếng Việt — dùng CHUNG cho huấn luyện (training/) và suy luận (API)
để đảm bảo dữ liệu vào mô hình nhất quán.

1. Chuẩn hoá Unicode NFC (gõ Telex/VNI có thể sinh dạng tổ hợp khác nhau).
2. Chữ thường, rút gọn ký tự lặp ("hayyyy" → "hay"), quy đổi một số emoji.
3. Chuẩn hoá từ viết tắt/teencode thường gặp trong phản hồi học viên ("ko" → "không").
4. Tách từ (word segmentation) — PhoBERT được huấn luyện trên văn bản đã tách từ
   ("giảng_viên dễ_hiểu"), nên cần tách từ bằng pyvi / underthesea (RDRSegmenter của
   VnCoreNLP là lựa chọn gốc của tác giả PhoBERT).
"""
from __future__ import annotations

import re
import unicodedata
from functools import lru_cache

TEENCODE = {
    "ko": "không", "k": "không", "kh": "không", "khg": "không", "kg": "không", "hok": "không", "hong": "không",
    "dc": "được", "đc": "được", "dk": "được", "đk": "được",
    "j": "gì", "gi": "gì",
    "bt": "bình thường", "bth": "bình thường",
    "vs": "với", "ng": "người", "mn": "mọi người", "cx": "cũng", "r": "rồi",
    "thik": "thích", "thjk": "thích", "iu": "yêu",
    "tks": "cảm ơn", "thanks": "cảm ơn", "thank": "cảm ơn", "thx": "cảm ơn", "cám": "cảm",
    "gv": "giảng viên", "sv": "sinh viên", "hv": "học viên",
    "ok": "ổn", "oke": "ổn", "okela": "ổn", "okie": "ổn",
    "hiu": "hiểu", "hỉu": "hiểu", "bik": "biết", "bít": "biết", "wa": "quá", "qa": "quá",
    "nhìu": "nhiều", "lun": "luôn", "ntn": "như thế nào",
}

EMOJI = {
    "😍": " tuyệt ", "🥰": " tuyệt ", "❤": " thích ", "👍": " tốt ", "😊": " vui ", "😀": " vui ", "😄": " vui ", ":)": " vui ",
    "😡": " tệ ", "👎": " tệ ", "😞": " buồn ", "😢": " buồn ", "😴": " buồn_ngủ ", ":(": " buồn ",
}

_REPEAT = re.compile(r"(\w)\1{2,}", re.UNICODE)
_SPACES = re.compile(r"\s+")
_TOKEN = re.compile(r"\w+|[^\w\s]", re.UNICODE)


def normalize(text: str) -> str:
    t = unicodedata.normalize("NFC", text or "").lower().strip()
    for k, v in EMOJI.items():
        t = t.replace(k, v)
    t = _REPEAT.sub(r"\1", t)
    toks = _TOKEN.findall(t)
    toks = [TEENCODE.get(tok, tok) for tok in toks]
    return _SPACES.sub(" ", " ".join(toks)).strip()


@lru_cache(maxsize=4)
def _get_segmenter(name: str):
    if name in ("auto", "pyvi"):
        try:
            from pyvi import ViTokenizer  # type: ignore

            return ("pyvi", ViTokenizer.tokenize)
        except Exception:
            if name == "pyvi":
                raise
    if name in ("auto", "underthesea"):
        try:
            from underthesea import word_tokenize  # type: ignore

            return ("underthesea", lambda s: word_tokenize(s, format="text"))
        except Exception:
            if name == "underthesea":
                raise
    return ("none", lambda s: s)


def segmenter_name(name: str = "auto") -> str:
    return _get_segmenter(name)[0]


def segment(text: str, name: str = "auto") -> str:
    return _get_segmenter(name)[1](text)


def preprocess(text: str, segmenter: str = "auto") -> str:
    return segment(normalize(text), segmenter)
