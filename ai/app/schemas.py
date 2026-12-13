from __future__ import annotations

from typing import Literal, Optional, Union

from pydantic import BaseModel, Field


class SentimentRequest(BaseModel):
    texts: list[str] = Field(..., min_length=1, max_length=64, description="Danh sách nhận xét tiếng Việt")


class SentimentProbs(BaseModel):
    negative: float
    neutral: float
    positive: float


class SentimentOut(BaseModel):
    label: Literal["negative", "neutral", "positive"]
    probs: SentimentProbs
    etext: float = Field(..., description="P(tích cực) + 0.5·P(trung tính)")


class SentimentResponse(BaseModel):
    model: str
    results: list[SentimentOut]
    latency_ms: float


class ExpressionDistribution(BaseModel):
    positive: float = 0
    neutral: float = 0
    negative: float = 0
    confused: float = 0


class ExpressionWindow(BaseModel):
    """Tóm tắt biểu cảm của 1 cửa sổ 10 giây (do trình duyệt tính, KHÔNG chứa ảnh)."""

    valence_mean: Optional[float] = Field(None, ge=0, le=1)
    frames: int = Field(0, ge=0)
    face_present_ratio: Optional[float] = Field(None, ge=0, le=1)
    expression: Optional[ExpressionDistribution] = None


class ExpressionAggregate(BaseModel):
    eface: float
    face_frames: int
    windows: int
    distribution: Optional[ExpressionDistribution] = None


class ExpressionAggregateRequest(BaseModel):
    windows: list[ExpressionWindow] = Field(..., max_length=2000)


class Weights(BaseModel):
    face: float = Field(0.3, ge=0)
    text: float = Field(0.4, ge=0)
    stars: float = Field(0.3, ge=0)


class SatisfactionRequest(BaseModel):
    session_id: Optional[Union[int, str]] = None
    stars: Optional[int] = Field(None, ge=1, le=5)
    comment: Optional[str] = Field(None, max_length=2000)
    expression_windows: list[ExpressionWindow] = Field(default_factory=list, max_length=2000)
    eface: Optional[float] = Field(None, ge=0, le=1, description="Có thể gửi Eface đã tính sẵn thay cho expression_windows")
    weights: Optional[Weights] = None


class SatisfactionResponse(BaseModel):
    session_id: Optional[Union[int, str]] = None
    sindex: float
    level: Literal["SATISFIED", "NEUTRAL", "UNSATISFIED"]
    eface: Optional[float]
    etext: Optional[float]
    stars: Optional[int]
    sentiment: Optional[SentimentOut]
    expression: Optional[ExpressionAggregate]
    weights_used: dict[str, float]
    model: str
    latency_ms: float


class Health(BaseModel):
    status: str
    sentiment_model: str
    version: str
