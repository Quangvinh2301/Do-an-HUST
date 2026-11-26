from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class SessionStartRequest(BaseModel):
    session_id: str = Field(..., min_length=3, max_length=64)
    user_id: str = Field(..., min_length=1, max_length=64)
    lesson_id: str = Field(..., min_length=1, max_length=64)
    lesson_type: str = Field(default="VIDEO_LECTURE")
    camera_enabled: bool = Field(default=True)


class SessionStartResponse(BaseModel):
    session_id: str
    status: str
    window_duration_sec: int = 10
    intervention_threshold_sec: int = 30


class AttentionIngestRequest(BaseModel):
    session_id: str = Field(..., min_length=3, max_length=64)
    user_id: Optional[str] = Field(default="anonymous")
    lesson_id: str = Field(..., min_length=1, max_length=64)
    lesson_type: Optional[str] = Field(default="VIDEO_LECTURE")
    window_index: int = Field(..., ge=0)
    video_timestamp_sec: int = Field(default=0, ge=0)

    pose_score: float = Field(..., ge=0.0, le=1.0)
    eye_score: float = Field(..., ge=0.0, le=1.0)
    behavior_score: float = Field(..., ge=0.0, le=1.0)

    dominant_emotion: str = Field(default="NEUTRAL")
    emotion_valence: float = Field(default=0.5, ge=0.0, le=1.0)


class AttentionIngestResponse(BaseModel):
    session_id: str
    window_index: int
    attention_score: float
    attention_status: str
    consecutive_low_windows: int
    should_trigger_intervention: bool
    intervention_reason: Optional[str] = None


class TextSentimentRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)


class AspectItem(BaseModel):
    aspect: str
    sentiment: str
    matched_keyword: str


class TextSentimentResponse(BaseModel):
    sentiment_label: str
    confidence: float
    e_text_score: float
    model_used: str
    latency_ms: float
    detected_aspects: List[AspectItem]


class SatisfactionComputeRequest(BaseModel):
    session_id: str = Field(..., min_length=3, max_length=64)
    user_id: str = Field(..., min_length=1, max_length=64)
    lesson_id: str = Field(..., min_length=1, max_length=64)
    star_rating: int = Field(..., ge=1, le=5)
    feedback_text: Optional[str] = Field(default="", max_length=2000)
    camera_enabled: bool = Field(default=True)
    override_e_face_score: Optional[float] = Field(default=None, ge=0.0, le=1.0)


class SatisfactionComputeResponse(BaseModel):
    session_id: str
    lesson_id: str
    star_rating: int
    sentiment_label: str
    sentiment_confidence: float
    e_text_score: float
    e_face_score: Optional[float]
    satisfaction_index: float
    satisfaction_level: str
    detected_aspects: List[Dict[str, Any]]
    diagnostic_note: str
