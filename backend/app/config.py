from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    OPENWEATHERMAP_API_KEY: str = ""
    OWM_BASE_URL: str = "https://api.openweathermap.org/data/2.5"
    CORS_ORIGINS: List[str] = ["*"]  # In production, you can list specific domains
    REDIS_URL: str = "redis://localhost:6379/0"
    MONGO_URL: str = "mongodb://localhost:27017"
    MONGO_DB_NAME: str = "atmos_db"
    CACHE_EXPIRE_SECONDS: int = 600  # 10 minutes
    GEMINI_API_KEY: str = ""  # For future AI features

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"  # Ignore extra fields from .env


settings = Settings()
