"""
Bộ phân tích DỰ PHÒNG dựa trên từ điển cảm xúc tiếng Việt.
Chỉ dùng khi chưa có trọng số PhoBERT (môi trường dev / CI) để hệ thống vẫn chạy end-to-end.
Đây KHÔNG phải mô hình được đánh giá trong báo cáo — số liệu Macro-F1 phải lấy từ PhoBERT.
"""
from __future__ import annotations

import math
from typing import Sequence

from .base import SentimentResult, result_from_probs
from .preprocess import normalize

POSITIVE = {
    "hay": 1.0, "tốt": 1.0, "tuyệt": 1.4, "tuyệt vời": 1.6, "xuất sắc": 1.6, "dễ hiểu": 1.3, "rõ ràng": 1.1,
    "hữu ích": 1.2, "bổ ích": 1.2, "thích": 1.0, "yêu": 1.0, "nhiệt tình": 1.2, "tận tâm": 1.2, "chi tiết": 0.8,
    "sinh động": 1.0, "thú vị": 1.1, "dễ nhớ": 1.0, "hài lòng": 1.3, "cảm ơn": 0.8, "ổn": 0.5, "vui": 0.8,
    "tiến bộ": 1.0, "hiệu quả": 1.1, "dễ theo dõi": 1.1, "hấp dẫn": 1.1, "chất lượng": 0.8, "đầy đủ": 0.7,
    "logic": 0.7, "mạch lạc": 1.0, "dễ thương": 0.8, "tâm huyết": 1.2, "nhiều ví dụ": 0.9, "thực tế": 0.6,
}
NEGATIVE = {
    "chán": 1.3, "nhàm": 1.2, "nhàm chán": 1.5, "khó hiểu": 1.4, "tệ": 1.5, "dở": 1.3, "kém": 1.2, "buồn ngủ": 1.3,
    "buồn_ngủ": 1.3, "lan man": 1.2, "dài dòng": 1.1, "nhanh quá": 1.1, "quá nhanh": 1.1, "chậm quá": 1.0,
    "quá chậm": 1.0, "khó nghe": 1.2, "rè": 1.0, "mờ": 0.9, "lag": 1.0, "giật": 0.9, "thất vọng": 1.5,
    "lỗi": 0.9, "sai": 0.8, "thiếu": 0.8, "khó": 0.6, "mệt": 0.8, "buồn": 0.6, "không hiểu": 1.3, "rối": 1.0,
    "khó theo dõi": 1.2, "nhỏ quá": 0.8, "ồn": 0.9, "lãng phí": 1.2,
}
NEGATORS = {"không", "chẳng", "chả", "chưa", "đâu có", "không hề", "chẳng hề"}
INTENSIFIERS = {"rất": 1.4, "quá": 1.3, "lắm": 1.3, "cực": 1.5, "cực kỳ": 1.6, "siêu": 1.5, "khá": 1.1, "hơi": 0.7}
CONTRAST = {"nhưng", "tuy nhiên", "mà", "song"}

_MAX_N = 3


def _match(tokens: list[str], i: int, lex: dict[str, float]) -> tuple[int, float] | None:
    for n in range(_MAX_N, 0, -1):
        if i + n <= len(tokens):
            phrase = " ".join(tokens[i : i + n])
            if phrase in lex:
                return n, lex[phrase]
    return None


def score_text(text: str) -> float:
    tokens = normalize(text).replace("_", " ").split()
    total = 0.0
    weight = 1.0
    i = 0
    while i < len(tokens):
        tok = tokens[i]
        two = " ".join(tokens[i : i + 2])
        if tok in CONTRAST or two in CONTRAST:
            weight = 1.5  # mệnh đề sau "nhưng" thường mang ý chính
            total *= 0.7
            i += 2 if two in CONTRAST else 1
            continue
        hit_pos = _match(tokens, i, POSITIVE)
        hit_neg = _match(tokens, i, NEGATIVE)
        hit = max([h for h in (hit_pos and (hit_pos[0], hit_pos[1], 1), hit_neg and (hit_neg[0], hit_neg[1], -1)) if h], default=None, key=lambda h: h[0])
        if hit:
            n, val, sign = hit
            ctx = tokens[max(0, i - 3) : i]
            mult = 1.0
            for c in ctx:
                mult *= INTENSIFIERS.get(c, 1.0)
            if i + n < len(tokens):
                mult *= INTENSIFIERS.get(tokens[i + n], 1.0) if tokens[i + n] in ("quá", "lắm") else 1.0
            negated = any(c in NEGATORS for c in ctx) or " ".join(ctx[-2:]) in NEGATORS
            s = sign * val * mult
            if negated:
                s = -0.8 * s
            total += weight * s
            i += n
            continue
        i += 1
    return total


class LexiconAnalyzer:
    name = "lexicon-fallback"

    def predict(self, texts: Sequence[str]) -> list[SentimentResult]:
        out = []
        for t in texts:
            s = max(-4.0, min(4.0, score_text(t)))
            logits = [-1.5 * s, 0.8 - abs(s), 1.5 * s]
            m = max(logits)
            ex = [math.exp(x - m) for x in logits]
            z = sum(ex)
            out.append(result_from_probs([e / z for e in ex]))
        return out
