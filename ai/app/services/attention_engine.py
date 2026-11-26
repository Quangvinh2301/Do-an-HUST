from typing import Tuple, Optional, List, Dict, Any
from app.config import settings


def compute_attention_score(pose_score: float, eye_score: float, behavior_score: float) -> Tuple[float, str]:
    w_sum = settings.WEIGHT_POSE + settings.WEIGHT_EYE + settings.WEIGHT_BEHAVIOR
    w1 = settings.WEIGHT_POSE / w_sum
    w2 = settings.WEIGHT_EYE / w_sum
    w3 = settings.WEIGHT_BEHAVIOR / w_sum

    raw_score = 100.0 * (w1 * pose_score + w2 * eye_score + w3 * behavior_score)
    score = round(max(0.0, min(100.0, raw_score)), 2)

    if score >= settings.ATTENTION_HIGH_THRESHOLD:
        status = "HIGH_FOCUS"
    elif score >= settings.ATTENTION_LOW_THRESHOLD:
        status = "REDUCED_FOCUS"
    else:
        status = "DISTRACTED_OR_ABSENT"

    return score, status


def evaluate_intervention_trigger(
    recent_scores: List[float],
    latest_pose: float,
    latest_eye: float,
    latest_behavior: float,
) -> Tuple[int, bool, Optional[str]]:
    consecutive_low = 0
    for s in reversed(recent_scores):
        if s < settings.ATTENTION_LOW_THRESHOLD:
            consecutive_low += 1
        else:
            break

    should_trigger = (
        consecutive_low >= settings.DISTRACTION_CONSECUTIVE_WINDOWS
        and consecutive_low % settings.DISTRACTION_CONSECUTIVE_WINDOWS == 0
    )

    reason = None
    if should_trigger:
        if latest_behavior < 0.3:
            reason = "Chuyển sang tab khác hoặc ngừng tương tác quá 30 giây"
        elif latest_eye < 0.3:
            reason = "Vắng mặt trước camera hoặc có dấu hiệu buồn ngủ"
        elif latest_pose < 0.3:
            reason = "Hướng nhìn lệch khỏi màn hình học tập liên tục"
        else:
            reason = "Mức độ tập trung giảm dưới ngưỡng an toàn trong 30 giây"

    return consecutive_low, should_trigger, reason


def build_lesson_heatmap(logs: List[Any], bucket_sec: int = 60) -> List[Dict[str, Any]]:
    if not logs:
        return []

    buckets: Dict[int, List[Any]] = {}
    for log in logs:
        minute_idx = (log.video_timestamp_sec // bucket_sec) * bucket_sec
        buckets.setdefault(minute_idx, []).append(log)

    heatmap = []
    for start_sec in sorted(buckets.keys()):
        items = buckets[start_sec]
        avg_score = round(sum(x.attention_score for x in items) / len(items), 2)
        distracted_count = sum(1 for x in items if x.attention_status == "DISTRACTED_OR_ABSENT")
        distracted_rate = round(100.0 * distracted_count / len(items), 1)
        heatmap.append({
            "segment_start_sec": start_sec,
            "segment_end_sec": start_sec + bucket_sec,
            "sample_count": len(items),
            "avg_attention_score": avg_score,
            "distracted_rate_pct": distracted_rate,
            "needs_review": distracted_rate >= 40.0 or avg_score < 60.0,
        })
    return heatmap
