from typing import Optional, List, Dict, Any, Tuple
from app.config import settings


def compute_multimodal_satisfaction(
    star_rating: int,
    e_text_score: float,
    e_face_score: Optional[float],
    camera_enabled: bool,
    sentiment_label: str,
    detected_aspects: List[Dict[str, Any]],
    avg_attention_score: Optional[float] = None,
) -> Tuple[float, str, str]:
    star_norm = max(0.0, min(1.0, star_rating / 5.0))

    if camera_enabled and e_face_score is not None:
        w_f = settings.SAT_WEIGHT_FACE
        w_t = settings.SAT_WEIGHT_TEXT
        w_s = settings.SAT_WEIGHT_STAR
        w_sum = w_f + w_t + w_s
        s_index = (w_f * e_face_score + w_t * e_text_score + w_s * star_norm) / w_sum
    else:
        s_index = 0.55 * e_text_score + 0.45 * star_norm

    s_index = round(max(0.0, min(1.0, s_index)), 4)

    if s_index >= 0.75:
        level = "HIGH_SATISFACTION"
    elif s_index >= 0.45:
        level = "MODERATE_SATISFACTION"
    else:
        level = "LOW_SATISFACTION"

    neg_aspects = [a["aspect"] for a in detected_aspects if a.get("sentiment") == "NEGATIVE"]
    if neg_aspects:
        note = f"Cần cải thiện khía cạnh: {', '.join(neg_aspects)}."
    elif level == "LOW_SATISFACTION" or sentiment_label == "NEGATIVE":
        note = "Người học chưa hài lòng với trải nghiệm bài học; cần rà soát lại nội dung/độ khó."
    elif avg_attention_score is not None and avg_attention_score < 55.0:
        note = "Đánh giá cuối bài tích cực nhưng mức độ tập trung trong lúc học thấp; nên chia nhỏ video."
    else:
        note = "Trải nghiệm học tập tích cực, nội dung phù hợp với trình độ người học."

    return s_index, level, note
