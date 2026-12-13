"""
AI Microservice — Phân tích mức độ hài lòng đa phương thức
==========================================================
Chạy:  uvicorn app.main:app --host 0.0.0.0 --port 8001
Swagger UI: http://localhost:8001/docs   (đặc tả OpenAPI: /openapi.json)
"""
from __future__ import annotations

import hmac
import logging
import time
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from . import __version__
from .config import get_settings
from .satisfaction import aggregate_expression, compute_sindex
from .schemas import (
    ExpressionAggregate,
    ExpressionAggregateRequest,
    Health,
    SatisfactionRequest,
    SatisfactionResponse,
    SentimentOut,
    SentimentRequest,
    SentimentResponse,
)
from .sentiment import load_analyzer

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("ai-service")
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.analyzer = load_analyzer(settings)
    # khởi động nóng để request đầu tiên không bị chậm
    app.state.analyzer.predict(["bài giảng dễ hiểu"])
    yield


app = FastAPI(
    title="IELTS Engagement AI Service",
    version=__version__,
    description="Phân tích cảm xúc nhận xét tiếng Việt (PhoBERT) và tính Chỉ số hài lòng đa phương thức Sindex.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-API-Key", "Authorization"],
)


def require_api_key(x_api_key: str | None = Header(default=None)):
    if settings.api_key and not hmac.compare_digest(x_api_key or "", settings.api_key):
        raise HTTPException(status_code=401, detail="Sai hoặc thiếu X-API-Key")


@app.middleware("http")
async def timing(request: Request, call_next):
    t0 = time.perf_counter()
    resp = await call_next(request)
    resp.headers["X-Process-Time-Ms"] = f"{(time.perf_counter() - t0) * 1000:.1f}"
    return resp


@app.get("/health", response_model=Health)
def health(request: Request):
    return Health(status="ok", sentiment_model=request.app.state.analyzer.name, version=__version__)


@app.post("/v1/sentiment", response_model=SentimentResponse, dependencies=[Depends(require_api_key)])
def sentiment(body: SentimentRequest, request: Request):
    """Phân loại sắc thái (Tích cực / Trung tính / Tiêu cực) cho một hoặc nhiều nhận xét."""
    t0 = time.perf_counter()
    analyzer = request.app.state.analyzer
    results = analyzer.predict([t[:2000] for t in body.texts])
    return SentimentResponse(
        model=analyzer.name,
        results=[SentimentOut(**r.to_dict()) for r in results],
        latency_ms=round((time.perf_counter() - t0) * 1000, 2),
    )


@app.post("/v1/expression/aggregate", response_model=ExpressionAggregate, dependencies=[Depends(require_api_key)])
def expression_aggregate(body: ExpressionAggregateRequest):
    """Tổng hợp biểu cảm khuôn mặt của cả buổi học → Eface."""
    agg = aggregate_expression(w.model_dump() for w in body.windows)
    if agg is None:
        raise HTTPException(status_code=422, detail="Không có cửa sổ nào chứa dữ liệu biểu cảm")
    return ExpressionAggregate(**agg)


@app.post("/v1/satisfaction", response_model=SatisfactionResponse, dependencies=[Depends(require_api_key)])
def satisfaction(body: SatisfactionRequest, request: Request):
    """Tính Chỉ số hài lòng Sindex = 0.3·Eface + 0.4·Etext + 0.3·(Sao/5) (thang 0–100)."""
    t0 = time.perf_counter()
    analyzer = request.app.state.analyzer

    expr = aggregate_expression(w.model_dump() for w in body.expression_windows) if body.expression_windows else None
    eface = body.eface if body.eface is not None else (expr["eface"] if expr else None)

    sent = None
    etext = None
    comment = (body.comment or "").strip()
    if comment:
        r = analyzer.predict([comment])[0]
        sent = SentimentOut(**r.to_dict())
        etext = r.etext

    w = body.weights.model_dump() if body.weights else {"face": settings.w_face, "text": settings.w_text, "stars": settings.w_stars}
    res = compute_sindex(eface, etext, body.stars, w)
    if res is None:
        raise HTTPException(status_code=422, detail="Cần ít nhất một phương thức: đánh giá sao, nhận xét hoặc dữ liệu biểu cảm")

    out = SatisfactionResponse(
        session_id=body.session_id,
        sindex=res["sindex"],
        level=res["level"],
        eface=round(eface, 4) if eface is not None else None,
        etext=round(etext, 4) if etext is not None else None,
        stars=body.stars,
        sentiment=sent,
        expression=ExpressionAggregate(**expr) if expr else None,
        weights_used=res["weights_used"],
        model=analyzer.name,
        latency_ms=round((time.perf_counter() - t0) * 1000, 2),
    )
    log.info("satisfaction session=%s sindex=%.1f level=%s (%.0f ms)", body.session_id, out.sindex, out.level, out.latency_ms)
    return out
