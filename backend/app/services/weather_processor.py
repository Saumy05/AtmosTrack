from datetime import datetime, timedelta
from uuid import uuid4
from typing import List, Optional
from app.schemas.weather import CityInfo, CityStats, WeatherTrend

async def save_weather_record(db, weather_data: dict):
    """Persist weather data to MongoDB."""
    weather_data["fetched_at"] = datetime.utcnow()
    if db is None:
        weather_data["id"] = f"local-{uuid4().hex}"
        return weather_data
    # MongoDB handles dicts directly, no need for complex models
    result = await db.weather_records.insert_one(weather_data)
    weather_data["id"] = str(result.inserted_id)
    # Remove ObjectId before returning to avoid serialization errors
    if "_id" in weather_data:
        weather_data.pop("_id")
    return weather_data

async def get_historical_data(db, city: str, days: int = 7, limit: int = 500):
    """Return stored weather records for a city over the last N days."""
    cutoff = datetime.utcnow() - timedelta(days=days)
    cursor = db.weather_records.find({
        "city": {"$regex": f"^{city}$", "$options": "i"},
        "fetched_at": {"$gte": cutoff}
    }).sort("fetched_at", 1).limit(limit)
    
    records = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        records.append(doc)
    return records

async def get_weather_trends(db, city: str, days: int = 7):
    """Aggregate per-day weather statistics for trend charts using MongoDB aggregation."""
    cutoff = datetime.utcnow() - timedelta(days=days)
    
    pipeline = [
        {
            "$match": {
                "city": {"$regex": f"^{city}$", "$options": "i"},
                "fetched_at": {"$gte": cutoff}
            }
        },
        {
            "$group": {
                "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$fetched_at"}},
                "avg_temp": {"$avg": "$temperature"},
                "min_temp": {"$min": "$temperature"},
                "max_temp": {"$max": "$temperature"},
                "avg_humidity": {"$avg": "$humidity"},
                "avg_pressure": {"$avg": "$pressure"},
                "avg_wind_speed": {"$avg": "$wind_speed"},
                "record_count": {"$sum": 1}
            }
        },
        {"$sort": {"_id": 1}}
    ]
    
    cursor = db.weather_records.aggregate(pipeline)
    trends = []
    async for r in cursor:
        trends.append(WeatherTrend(
            date=r["_id"],
            avg_temp=round(float(r["avg_temp"]), 2),
            min_temp=round(float(r["min_temp"]), 2),
            max_temp=round(float(r["max_temp"]), 2),
            avg_humidity=round(float(r["avg_humidity"]), 2),
            avg_pressure=round(float(r["avg_pressure"]), 2),
            avg_wind_speed=round(float(r["avg_wind_speed"]), 2),
            record_count=r["record_count"],
        ))
    return trends

async def get_city_stats(db, city: str) -> Optional[CityStats]:
    """Return all-time aggregate statistics for a city."""
    pipeline = [
        {
            "$match": {"city": {"$regex": f"^{city}$", "$options": "i"}}
        },
        {
            "$group": {
                "_id": "$city",
                "country": {"$first": "$country"},
                "total_records": {"$sum": 1},
                "first_record": {"$min": "$fetched_at"},
                "last_record": {"$max": "$fetched_at"},
                "avg_temp": {"$avg": "$temperature"},
                "min_temp": {"$min": "$temperature"},
                "max_temp": {"$max": "$temperature"},
            }
        }
    ]
    
    cursor = db.weather_records.aggregate(pipeline)
    async for row in cursor:
        return CityStats(
            city=row["_id"],
            country=row["country"],
            total_records=row["total_records"],
            first_record=row["first_record"],
            last_record=row["last_record"],
            avg_temp=round(float(row["avg_temp"]), 2),
            min_temp=round(float(row["min_temp"]), 2),
            max_temp=round(float(row["max_temp"]), 2),
        )
    return None

async def get_tracked_cities(db) -> List[CityInfo]:
    """Return summary info for every city stored in the database."""
    pipeline = [
        {
            "$group": {
                "_id": "$city",
                "country": {"$first": "$country"},
                "record_count": {"$sum": 1},
                "last_updated": {"$max": "$fetched_at"}
            }
        },
        {"$sort": {"last_updated": -1}}
    ]
    
    cursor = db.weather_records.aggregate(pipeline)
    cities = []
    async for r in cursor:
        cities.append(CityInfo(
            city=r["_id"],
            country=r["country"],
            record_count=r["record_count"],
            last_updated=r["last_updated"]
        ))
    return cities

async def delete_city_records(db, city: str) -> int:
    """Delete all weather records for a city."""
    result = await db.weather_records.delete_many({
        "city": {"$regex": f"^{city}$", "$options": "i"}
    })
    return result.deleted_count
