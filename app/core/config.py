# app/core/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "Ondo State Intelligent Logistics"
    ENVIRONMENT: str = "development"
    
    # Database & Cache
    DATABASE_URL: str
    REDIS_URL: str
    
    # Security & Auth
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    
    # External APIs & ML
    GOOGLE_MAPS_API_KEY: str
    ML_MODEL_PATH: str = "pricing_pipeline.joblib"
    
    # Email/OTP (For Driver Verification)
    SMTP_HOST: str
    SMTP_PORT: int
    SMTP_USER: str
    SMTP_PASSWORD: str
    SENDER_EMAIL: str
    
    # CORS
    FRONTEND_URL: str = "http://localhost:3000"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()