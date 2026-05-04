import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from app.database import get_db
from app.services.weather_fetcher import fetch_current_weather
from app.services.weather_processor import get_tracked_cities, save_weather_record

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def update_tracked_cities_weather():
    """Fetch and save weather for all cities currently in the database."""
    logger.info("Starting background weather update for tracked cities...")
    db = None
    try:
        db = get_db()
    except Exception as db_error:
        logger.warning(f"Database unavailable for scheduler: {db_error}. Skipping update.")
        return
    
    try:
        tracked_cities = await get_tracked_cities(db)
        if not tracked_cities:
            logger.info("No tracked cities to update.")
            return
            
        for city_info in tracked_cities:
            try:
                logger.info(f"Updating weather for {city_info.city}...")
                # Force refresh bypassing cache so the scheduler updates cached data
                weather_data = await fetch_current_weather(city_info.city, force_refresh=True)
                await save_weather_record(db, weather_data)
                logger.info(f"Successfully updated {city_info.city}")
            except Exception as e:
                logger.error(f"Failed to update weather for {city_info.city}: {e}")
    except Exception as e:
        logger.error(f"Scheduler update failed: {e}")
    logger.info("Background weather update complete.")


def start_scheduler():
    if not scheduler.running:
        # Run every 30 minutes
        scheduler.add_job(update_tracked_cities_weather, "interval", minutes=30)
        scheduler.start()
        logger.info("Scheduler started.")


def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown()
        logger.info("Scheduler stopped.")
