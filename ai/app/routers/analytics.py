from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import LearningSession, AttentionLog, LessonSatisfaction
from app.services.attention_engine import build_lesson_heatmap

router = APIRouter(prefix="/analytics", tags=["Instructor Analytics"])


@router.get("/lesson/{lesson_id}/report")
def get_lesson_analytics_report(lesson_id: str, db: Session = Depends(get_db)):
    sessions = db.query(LearningSession).filter(LearningSession.lesson_id == lesson_id).all()
    logs = db.query(AttentionLog).filter(AttentionLog.lesson_id == lesson_id).all()
    satisfactions = db.query(LessonSatisfaction).filter(LessonSatisfaction.lesson_id == lesson_id).all()

    avg_att = round(sum(l.attention_score for l in logs) / len(logs), 2) if logs else None
    avg_sat = round(sum(s.satisfaction_index for s in satisfactions) / len(satisfactions), 4) if satisfactions else None
    avg_stars = round(sum(s.star_rating for s in satisfactions) / len(satisfactions), 2) if satisfactions else None

    sentiment_dist = {"POSITIVE": 0, "NEUTRAL": 0, "NEGATIVE": 0}
    for s in satisfactions:
        sentiment_dist[s.sentiment_label] = sentiment_dist.get(s.sentiment_label, 0) + 1

    heatmap = build_lesson_heatmap(logs, bucket_sec=60)

    return {
        "lesson_id": lesson_id,
        "total_sessions": len(sessions),
        "total_attention_windows": len(logs),
        "avg_attention_score": avg_att,
        "avg_satisfaction_index": avg_sat,
        "avg_star_rating": avg_stars,
        "sentiment_distribution": sentiment_dist,
        "attention_heatmap": heatmap,
        "recent_feedbacks": [
            {
                "user_id": s.user_id,
                "star_rating": s.star_rating,
                "feedback_text": s.feedback_text,
                "sentiment_label": s.sentiment_label,
                "satisfaction_index": s.satisfaction_index,
                "diagnostic_note": s.diagnostic_note,
            }
            for s in satisfactions[-10:]
        ],
    }
