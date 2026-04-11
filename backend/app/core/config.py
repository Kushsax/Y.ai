from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """LearnOS API Configuration"""

    # App
    app_name: str = "LearnOS XAI API"
    app_version: str = "1.0.0"
    debug: bool = False

    # Database
    database_url: str = "postgresql+asyncpg://learnos:password@localhost:5432/learnos"
    timescale_url: str = "postgresql+asyncpg://learnos:password@localhost:5433/learnos_ts"

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # Kafka
    kafka_bootstrap: str = "localhost:9092"

    # Auth
    secret_key: str = "change-me-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 24 hours

    # External APIs
    anthropic_api_key: str = ""
    youtube_api_key: str = ""

    # MLflow
    mlflow_tracking_uri: str = "http://localhost:5000"

    # Google OAuth
    google_client_id: str = ""
    google_client_secret: str = ""

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache
def get_settings() -> Settings:
    return Settings()
