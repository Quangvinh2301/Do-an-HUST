import time
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, engine
from app.services.sentiment_service import sentiment_analyzer
from app.routers import attention, satisfaction, analytics

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("ielts-ai-service")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    sentiment_analyzer.load_model()
    yield
    logger.info("Shutting down AI Service.")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Microservice AI phân tích mức độ tập trung theo thời gian thực và mức độ hài lòng đa phương thức cho hệ thống học & luyện thi IELTS.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_process_time_and_auth(request: Request, call_next):
    start_time = time.perf_counter()

    open_paths = {"/health", "/docs", "/redoc", "/openapi.json"}
    if settings.APP_ENV == "production" and request.url.path not in open_paths:
        api_key = request.headers.get("X-API-Key")
        if api_key != settings.AI_API_KEY:
            raise HTTPException(status_code=401, detail="Invalid or missing X-API-Key")

    response = await call_next(request)
    process_ms = round((time.perf_counter() - start_time) * 1000.0, 2)
    response.headers["X-Process-Time-Ms"] = str(process_ms)
    return response


@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "nlp_model": sentiment_analyzer.model_name,
        "nlp_transformer_active": sentiment_analyzer.model_loaded,
    }


app.include_router(attention.router, prefix="/api/v1")
app.include_router(satisfaction.router, prefix="/api/v1")
app.include_router(analytics.router, prefix="/api/v1")

from app.api.affect import router as affect_router
app.include_router(affect_router, prefix="/api/v1")
