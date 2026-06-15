# app/core/cache.py
import redis.asyncio as redis
from app.core.config import settings

# Initialize the async Redis client
redis_client = redis.from_url(
    settings.REDIS_URL, 
    encoding="utf-8", 
    decode_responses=True
)

async def get_redis():
    """Dependency injection for Redis."""
    yield redis_client