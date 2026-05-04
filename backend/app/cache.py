import json
from typing import Any, Optional

import redis.asyncio as redis

from app.config import settings


class CacheService:
    def __init__(self):
        self.redis = redis.from_url(settings.REDIS_URL, decode_responses=True)

    async def get(self, key: str) -> Optional[Any]:
        try:
            data = await self.redis.get(key)
            if data:
                return json.loads(data)
        except Exception:
            # If Redis is down, just return None (don't crash the app)
            pass
        return None

    async def set(self, key: str, value: Any, expire: int = settings.CACHE_EXPIRE_SECONDS):
        try:
            await self.redis.set(key, json.dumps(value, default=str), ex=expire)
        except Exception:
            # If Redis is down, just continue
            pass


cache = CacheService()
