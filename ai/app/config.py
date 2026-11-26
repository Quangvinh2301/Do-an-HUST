import os

try:
    from pydantic_settings import BaseSettings

    class Settings(BaseSettings):
        APP_NAME: str = "IELTS Multimodal Attention & Satisfaction AI Service"
        APP_VERSION: str = "1.0.0"
        APP_ENV: str = "development"
        AI_API_KEY: str = "hust_ielts_ai_secret_2026"
        DATABASE_URL: str = "sqlite:///./ielts_ai_analytics.db"

        PHOBERT_MODEL_NAME: str = "wonrax/phobert-base-vietnamese-sentiment"
        ENABLE_TRANSFORMER_MODEL: bool = False

        WEIGHT_POSE: float = 0.40
        WEIGHT_EYE: float = 0.30
        WEIGHT_BEHAVIOR: float = 0.30

        ATTENTION_HIGH_THRESHOLD: float = 75.0
        ATTENTION_LOW_THRESHOLD: float = 40.0
        DISTRACTION_CONSECUTIVE_WINDOWS: int = 3

        SAT_WEIGHT_FACE: float = 0.30
        SAT_WEIGHT_TEXT: float = 0.40
        SAT_WEIGHT_STAR: float = 0.30

        class Config:
            env_file = ".env"
            extra = "ignore"

    settings = Settings()

except ImportError:
    class FallbackSettings:
        APP_NAME: str = os.getenv("APP_NAME", "IELTS Multimodal Attention & Satisfaction AI Service")
        APP_VERSION: str = os.getenv("APP_VERSION", "1.0.0")
        APP_ENV: str = os.getenv("APP_ENV", "development")
        AI_API_KEY: str = os.getenv("AI_API_KEY", "hust_ielts_ai_secret_2026")
        DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./ielts_ai_analytics.db")

        PHOBERT_MODEL_NAME: str = os.getenv("PHOBERT_MODEL_NAME", "wonrax/phobert-base-vietnamese-sentiment")
        ENABLE_TRANSFORMER_MODEL: bool = os.getenv("ENABLE_TRANSFORMER_MODEL", "false").lower() == "true"

        WEIGHT_POSE: float = float(os.getenv("WEIGHT_POSE", "0.40"))
        WEIGHT_EYE: float = float(os.getenv("WEIGHT_EYE", "0.30"))
        WEIGHT_BEHAVIOR: float = float(os.getenv("WEIGHT_BEHAVIOR", "0.30"))

        ATTENTION_HIGH_THRESHOLD: float = float(os.getenv("ATTENTION_HIGH_THRESHOLD", "75.0"))
        ATTENTION_LOW_THRESHOLD: float = float(os.getenv("ATTENTION_LOW_THRESHOLD", "40.0"))
        DISTRACTION_CONSECUTIVE_WINDOWS: int = int(os.getenv("DISTRACTION_CONSECUTIVE_WINDOWS", "3"))

        SAT_WEIGHT_FACE: float = float(os.getenv("SAT_WEIGHT_FACE", "0.30"))
        SAT_WEIGHT_TEXT: float = float(os.getenv("SAT_WEIGHT_TEXT", "0.40"))
        SAT_WEIGHT_STAR: float = float(os.getenv("SAT_WEIGHT_STAR", "0.30"))

    settings = FallbackSettings()
