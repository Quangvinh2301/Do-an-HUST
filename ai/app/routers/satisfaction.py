from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import LearningSession, AttentionLog, LessonSatisfaction
from app.schemas import (
    TextSentimentRequest,
    TextSentimentResponse,
    SatisfactionComputeRequest,
    SatisfactionComputeResponse,
)
from app.services.sentiment_service import sentiment_analyzer
from app.services.satisfaction_engine import compute_multimodal_satisfaction

router = APIRouter(prefix="/satisfaction", tags=["Learner Satisfaction"])


@router.post("/analyze-text", response_model=TextSentimentResponse)
def analyze_feedback_text(payload: TextSentimentRequest):
    res = sentiment_analyzer.analyze(payload.text)
    return TextSentimentResponse(**res)


@router.post("/compute", response_model=SatisfactionComputeResponse)
def compute_session_satisfaction(payload: SatisfactionComputeRequest, db: Session = Depends(get_db)):
    session = db.query(LearningSession).filter(LearningSession.session_id == payload.session_id).first()
    if not session:
        session = LearningSession(
            session_id=payload.session_id,
            user_id=payload.user_id,
            lesson_id=payload.lesson_id,
            camera_enabled=payload.camera_enabled,
        )
        db.add(session)
        db.flush()

    logs = db.query(AttentionLog).filter(AttentionLog.session_id == payload.session_id).all()
    if payload.override_e_face_score is not None:
        e_face = round(payload.override_e_face_score, 4)
    elif payload.camera_enabled and logs:
        e_face = round(sum(l.emotion_valence for l in logs) / len(logs), 4)
    else:
        e_face = None

    nlp_res = sentiment_analyzer.analyze(payload.feedback_text or "")

    s_index, level, note = compute_multimodal_satisfaction(
        star_rating=payload.star_rating,
        e_text_score=nlp_res["e_text_score"],
        e_face_score=e_face,
        camera_enabled=payload.camera_enabled,
        sentiment_label=nlp_res["sentiment_label"],
        detected_aspects=nlp_res["detected_aspects"],
        avg_attention_score=session.avg_attention_score,
    )

    existing_sat = (
        db.query(LessonSatisfaction)
        .filter(LessonSatisfaction.session_id == payload.session_id)
        .first()
    )
    if existing_sat:
        existing_sat.star_rating = payload.star_rating
        existing_sat.feedback_text = payload.feedback_text
        existing_sat.sentiment_label = nlp_res["sentiment_label"]
        existing_sat.sentiment_confidence = nlp_res["confidence"]
        existing_sat.e_text_score = nlp_res["e_text_score"]
        existing_sat.e_face_score = e_face
        existing_sat.satisfaction_index = s_index
        existing_sat.detected_aspects = nlp_res["detected_aspects"]
        existing_sat.diagnostic_note = note
    else:
        sat_record = LessonSatisfaction(
            session_id=payload.session_id,
            user_id=payload.user_id,
            lesson_id=payload.lesson_id,
            star_rating=payload.star_rating,
            feedback_text=payload.feedback_text,
            sentiment_label=nlp_res["sentiment_label"],
            sentiment_confidence=nlp_res["confidence"],
            e_text_score=nlp_res["e_text_score"],
            e_face_score=e_face,
            satisfaction_index=s_index,
            detected_aspects=nlp_res["detected_aspects"],
            diagnostic_note=note,
        )
        db.add(sat_record)

    session.ended_at = datetime.utcnow()
    session.satisfaction_index = s_index
    db.commit()

    return SatisfactionComputeResponse(
        session_id=payload.session_id,
        lesson_id=payload.lesson_id,
        star_rating=payload.star_rating,
        sentiment_label=nlp_res["sentiment_label"],
        sentiment_confidence=nlp_res["confidence"],
        e_text_score=nlp_res["e_text_score"],
        e_face_score=e_face,
        satisfaction_index=s_index,
        satisfaction_level=level,
        detected_aspects=nlp_res["detected_aspects"],
        diagnostic_note=note,
    )
