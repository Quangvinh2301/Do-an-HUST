"""
CHỈ SỐ HÀI LÒNG ĐA PHƯƠNG THỨC (Multimodal Satisfaction Index)

    Sindex = 100 · (w_f·Eface + w_t·Etext + w_s·Stars/5),   (w_f, w_t, w_s) = (0.3, 0.4, 0.3)

- Eface ∈ [0,1]: valence biểu cảm khuôn mặt trung bình trong buổi học, trọng số theo số khung hình
  có khuôn mặt của từng cửa sổ 10 giây (do trình duyệt tính từ blendshapes MediaPipe; 0.5 = trung tính).
- Etext ∈ [0,1]: kỳ vọng sắc thái của nhận xét theo PhoBERT: Etext = P(tích cực) + 0.5·P(trung tính).
  Dùng xác suất thay vì nhãn cứng để phản ánh mức độ chắc chắn của mô hình.
- Stars ∈ {1..5}: đánh giá sao.
Phương thức nào vắng mặt (không bật camera, không viết nhận xét, không chấm sao) thì trọng số của
các phương thức còn lại được chuẩn hoá để tổng bằng 1.
"""
from __future__ import annotations

from typing import Iterable, Mapping, Optional

DEFAULT_WEIGHTS = {"face": 0.3, "text": 0.4, "stars": 0.3}
EXPRESSION_KEYS = ("positive", "neutral", "negative", "confused")


def aggregate_expression(windows: Iterable[Mapping]) -> Optional[dict]:
    """Tổng hợp biểu cảm của cả buổi học từ các cửa sổ 10 giây."""
    num = den = 0.0
    dist = {k: 0.0 for k in EXPRESSION_KEYS}
    has_dist = False
    n_windows = 0
    for w in windows:
        v = w.get("valence_mean")
        if v is None:
            continue
        raw_frames = w.get("frames")
        ratio = w.get("face_present_ratio")
        if raw_frames is None:
            frames = 1.0
        else:
            frames = float(raw_frames)
            if frames <= 0:
                continue
        eff_ratio = 1.0 if ratio is None else float(ratio)
        if eff_ratio <= 0:
            continue
        n = max(1.0, round(frames * eff_ratio))
        num += float(v) * n
        den += n
        n_windows += 1
        e = w.get("expression")
        if e:
            has_dist = True
            for k in EXPRESSION_KEYS:
                dist[k] += float(e.get(k, 0.0)) * n
    if den == 0:
        return None
    return {
        "eface": max(0.0, min(1.0, num / den)),
        "face_frames": int(den),
        "windows": n_windows,
        "distribution": {k: dist[k] / den for k in EXPRESSION_KEYS} if has_dist else None,
    }


def etext_from_probs(probs: Mapping[str, float]) -> float:
    return float(probs.get("positive", 0.0)) + 0.5 * float(probs.get("neutral", 0.0))


def level_of(sindex: float) -> str:
    if sindex >= 70:
        return "SATISFIED"
    if sindex >= 40:
        return "NEUTRAL"
    return "UNSATISFIED"


def compute_sindex(
    eface: Optional[float],
    etext: Optional[float],
    stars: Optional[int],
    weights: Mapping[str, float] = DEFAULT_WEIGHTS,
) -> Optional[dict]:
    parts = []
    if eface is not None:
        parts.append(("face", weights["face"], float(eface)))
    if etext is not None:
        parts.append(("text", weights["text"], float(etext)))
    if stars is not None:
        parts.append(("stars", weights["stars"], float(stars) / 5.0))
    total = sum(w for _, w, _ in parts)
    if total <= 0:
        return None
    sindex = 100.0 * sum(w * v for _, w, v in parts) / total
    return {
        "sindex": round(sindex, 2),
        "level": level_of(sindex),
        "weights_used": {k: round(w / total, 4) for k, w, _ in parts},
    }
