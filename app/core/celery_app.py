# app/core/celery_app.py
from celery import Celery
from app.core.config import settings

# Initialize Celery and point it to our local Redis container
celery_app = Celery(
    "logistics_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

# Optional configuration to make tasks route cleanly
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Africa/Lagos",
    enable_utc=True,
)