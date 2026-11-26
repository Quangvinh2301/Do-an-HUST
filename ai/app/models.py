from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class LearningSession(Base):
    __tablename__ = "ai_learning_sessions"

    session_id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), nullable=False, index=True)
    lesson_id = Column(String(64), nullable=False, index=True)
    lesson_type = Column(String(32), nullable=False, default="VIDEO_LECTURE")
    camera_enabled = Column(Boolean, nullable=False, default=True)
    started_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    ended_at = Column(DateTime, nullable=True)
    avg_attention_score = Column(Float, nullable=True)
    distraction_alert_count = Column(Integer, nullable=False, default=0)
    satisfaction_index = Column(Float, nullable=True)

    attention_logs = relationship("AttentionLog", back_populates="session", cascade="all, delete-orphan")
    satisfaction = relationship("LessonSatisfaction", back_populates="session", uselist=False, cascade="all, delete-orphan")


class AttentionLog(Base):
    __tablename__ = "ai_attention_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    session_id = Column(String(64), ForeignKey("ai_learning_sessions.session_id", ondelete="CASCADE"), nullable=False, index=True)
    lesson_id = Column(String(64), nullable=False, index=True)
    window_index = Column(Integer, nullable=False)
    video_timestamp_sec = Column(Integer, nullable=False, default=0)

    attention_score = Column(Float, nullable=False)
    attention_status = Column(String(32), nullable=False)
    pose_score = Column(Float, nullable=False)
    eye_score = Column(Float, nullable=False)
    behavior_score = Column(Float, nullable=False)

    dominant_emotion = Column(String(32), nullable=False, default="NEUTRAL")
    emotion_valence = Column(Float, nullable=False, default=0.5)
    alert_triggered = Column(Boolean, nullable=False, default=False)
    recorded_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    session = relationship("LearningSession", back_populates="attention_logs")


class LessonSatisfaction(Base):
    __tablename__ = "ai_lesson_satisfactions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    session_id = Column(String(64), ForeignKey("ai_learning_sessions.session_id", ondelete="CASCADE"), unique=True, nullable=False)
    user_id = Column(String(64), nullable=False, index=True)
    lesson_id = Column(String(64), nullable=False, index=True)

    star_rating = Column(Integer, nullable=False)
    feedback_text = Column(Text, nullable=True)
    sentiment_label = Column(String(32), nullable=False)
    sentiment_confidence = Column(Float, nullable=False)
    e_text_score = Column(Float, nullable=False)
    e_face_score = Column(Float, nullable=True)
    satisfaction_index = Column(Float, nullable=False)
    detected_aspects = Column(JSON, nullable=True)
    diagnostic_note = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    session = relationship("LearningSession", back_populates="satisfaction")
