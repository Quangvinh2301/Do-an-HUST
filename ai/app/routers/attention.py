from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import LearningSession, AttentionLog
from app.schemas import (
    SessionStartRequest,
    SessionStartResponse,
    AttentionIngestRequest,
    AttentionIngestResponse,
)
from app.services.attention_engine import compute_attention_score, evaluate_intervention_trigger

router = APIRouter(prefix="/attention", tags=["Attention Tracking"])


@router.post("/session/start", response_model=SessionStartResponse)
def start_learning_session(payload: SessionStartRequest, db: Session = Depends(get_db)):
    existing = db.query(LearningSession).filter(LearningSession.session_id == payload.session_id).first()
    if not existing:
        session = LearningSession(
            session_id=payload.session_id,
            user_id=payload.user_id,
            lesson_id=payload.lesson_id,
            lesson_type=payload.lesson_type,
            camera_enabled=payload.camera_enabled,
        )
        db.add(session)
        db.commit()

    return SessionStartResponse(session_id=payload.session_id, status="ACTIVE")


@router.post("/ingest", response_model=AttentionIngestResponse)
def ingest_attention_window(payload: AttentionIngestRequest, db: Session = Depends(get_db)):
    session = db.query(LearningSession).filter(LearningSession.session_id == payload.session_id).first()
    if not session:
        session = LearningSession(
            session_id=payload.session_id,
            user_id=payload.user_id or "anonymous",
            lesson_id=payload.lesson_id,
            lesson_type=payload.lesson_type or "VIDEO_LECTURE",
            camera_enabled=True,
        )
        db.add(session)
        db.flush()

    score, status = compute_attention_score(
        pose_score=payload.pose_score,
        eye_score=payload.eye_score,
        behavior_score=payload.behavior_score,
    )

    prior_logs = (
        db.query(AttentionLog)
        .filter(AttentionLog.session_id == payload.session_id)
        .order_by(AttentionLog.window_index.asc())
        .all()
    )
    recent_scores = [l.attention_score for l in prior_logs] + [score]

    consecutive_low, should_trigger, reason = evaluate_intervention_trigger(
        recent_scores=recent_scores,
        latest_pose=payload.pose_score,
        latest_eye=payload.eye_score,
        latest_behavior=payload.behavior_score,
    )

    log_entry = AttentionLog(
        session_id=payload.session_id,
        lesson_id=payload.lesson_id,
        window_index=payload.window_index,
        video_timestamp_sec=payload.video_timestamp_sec,
        attention_score=score,
        attention_status=status,
        pose_score=payload.pose_score,
        eye_score=payload.eye_score,
        behavior_score=payload.behavior_score,
        dominant_emotion=payload.dominant_emotion,
        emotion_valence=payload.emotion_valence,
        alert_triggered=should_trigger,
    )
    db.add(log_entry)

    session.avg_attention_score = round(sum(recent_scores) / len(recent_scores), 2)
    if should_trigger:
        session.distraction_alert_count = (session.distraction_alert_count or 0) + 1

    db.commit()

    return AttentionIngestResponse(
        session_id=payload.session_id,
        window_index=payload.window_index,
        attention_score=score,
        attention_status=status,
        consecutive_low_windows=consecutive_low,
        should_trigger_intervention=should_trigger,
        intervention_reason=reason,
    )


@router.get("/session/{session_id}/timeline")
def get_session_attention_timeline(session_id: str, db: Session = Depends(get_db)):
    session = db.query(LearningSession).filter(LearningSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Không tìm thấy phiên học")

    logs = (
        db.query(AttentionLog)
        .filter(AttentionLog.session_id == session_id)
        .order_by(AttentionLog.window_index.asc())
        .all()
    )

    return {
        "session_id": session.session_id,
        "user_id": session.user_id,
        "lesson_id": session.lesson_id,
        "avg_attention_score": session.avg_attention_score,
        "distraction_alert_count": session.distraction_alert_count,
        "total_windows": len(logs),
        "timeline": [
            {
                "window_index": l.window_index,
                "video_timestamp_sec": l.video_timestamp_sec,
                "attention_score": l.attention_score,
                "attention_status": l.attention_status,
                "pose_score": l.pose_score,
                "eye_score": l.eye_score,
                "behavior_score": l.behavior_score,
                "dominant_emotion": l.dominant_emotion,
                "alert_triggered": l.alert_triggered,
            }
            for l in logs
        ],
    }
