import asyncio
import logging

from fastapi import HTTPException
from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings


logger = logging.getLogger(__name__)

class MongoDB:
    client: AsyncIOMotorClient = None
    db = None

db = MongoDB()

async def connect_to_mongo():
    last_error = None
    for attempt in range(10):
        try:
            db.client = AsyncIOMotorClient(settings.MONGO_URL, serverSelectionTimeoutMS=2000)
            await db.client.admin.command("ping")
            db.db = db.client[settings.MONGO_DB_NAME]
            # Create indexes
            await db.db.weather_records.create_index([("city", 1), ("fetched_at", -1)])
            await db.db.weather_records.create_index("fetched_at")
            logger.info("Connected to MongoDB at %s", settings.MONGO_URL)
            return
        except Exception as exc:
            last_error = exc
            db.client = None
            db.db = None
            if attempt < 9:
                await asyncio.sleep(1)

    logger.warning("MongoDB unavailable, starting without persistence: %s", last_error)

async def close_mongo_connection():
    if db.client:
        db.client.close()

def get_db():
    if db.db is None:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable. Start MongoDB or check MONGO_URL.",
        )
    return db.db
