from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query

from app.database import get_db
from app.schemas.weather import (
    AQIData,
    CityInfo,
    CityStats,
    ForecastResponse,
    WeatherRecordResponse,
    WeatherTrend,
)
from app.services.weather_fetcher import (
    fetch_aqi as _fetch_aqi,
)
from app.services.weather_fetcher import (
    fetch_current_weather,
)
from app.services.weather_fetcher import (
    fetch_forecast as _fetch_forecast,
)
from app.services.weather_processor import (
    delete_city_records,
    get_city_stats,
    get_historical_data,
    get_tracked_cities,
    get_weather_trends,
    save_weather_record,
)

router = APIRouter(prefix="/api/weather", tags=["weather"])

# ── Static Indian cities catalogue (used by frontend city browser) ─────────
INDIAN_CITIES_DATA = [
    {"name": "Delhi", "state": "NCT Delhi", "region": "North", "icon": "🏛️"},
    {"name": "Jaipur", "state": "Rajasthan", "region": "North", "icon": "🏰"},
    {"name": "Lucknow", "state": "Uttar Pradesh", "region": "North", "icon": "🕌"},
    {"name": "Chandigarh", "state": "Punjab", "region": "North", "icon": "🌿"},
    {"name": "Amritsar", "state": "Punjab", "region": "North", "icon": "⭐"},
    {"name": "Dehradun", "state": "Uttarakhand", "region": "North", "icon": "🏔️"},
    {"name": "Shimla", "state": "Himachal Pradesh", "region": "North", "icon": "❄️"},
    {"name": "Srinagar", "state": "Jammu & Kashmir", "region": "North", "icon": "🌸"},
    {"name": "Agra", "state": "Uttar Pradesh", "region": "North", "icon": "🕌"},
    {"name": "Varanasi", "state": "Uttar Pradesh", "region": "North", "icon": "🪔"},
    {"name": "Jodhpur", "state": "Rajasthan", "region": "North", "icon": "🏯"},
    {"name": "Bangalore", "state": "Karnataka", "region": "South", "icon": "💻"},
    {"name": "Chennai", "state": "Tamil Nadu", "region": "South", "icon": "🎭"},
    {"name": "Hyderabad", "state": "Telangana", "region": "South", "icon": "🕌"},
    {"name": "Kochi", "state": "Kerala", "region": "South", "icon": "🌴"},
    {"name": "Thiruvananthapuram", "state": "Kerala", "region": "South", "icon": "🛕"},
    {"name": "Coimbatore", "state": "Tamil Nadu", "region": "South", "icon": "🏭"},
    {
        "name": "Visakhapatnam",
        "state": "Andhra Pradesh",
        "region": "South",
        "icon": "⚓",
    },
    {"name": "Mysore", "state": "Karnataka", "region": "South", "icon": "🎨"},
    {"name": "Madurai", "state": "Tamil Nadu", "region": "South", "icon": "🛕"},
    {"name": "Mangalore", "state": "Karnataka", "region": "South", "icon": "🌊"},
    {"name": "Mumbai", "state": "Maharashtra", "region": "West", "icon": "🌊"},
    {"name": "Pune", "state": "Maharashtra", "region": "West", "icon": "🎓"},
    {"name": "Ahmedabad", "state": "Gujarat", "region": "West", "icon": "🏭"},
    {"name": "Surat", "state": "Gujarat", "region": "West", "icon": "💎"},
    {"name": "Vadodara", "state": "Gujarat", "region": "West", "icon": "🏛️"},
    {"name": "Nagpur", "state": "Maharashtra", "region": "West", "icon": "🍊"},
    {"name": "Rajkot", "state": "Gujarat", "region": "West", "icon": "🏙️"},
    {"name": "Nashik", "state": "Maharashtra", "region": "West", "icon": "🍇"},
    {"name": "Panaji", "state": "Goa", "region": "West", "icon": "🏖️"},
    {"name": "Kolkata", "state": "West Bengal", "region": "East", "icon": "🌉"},
    {"name": "Bhubaneswar", "state": "Odisha", "region": "East", "icon": "🛕"},
    {"name": "Patna", "state": "Bihar", "region": "East", "icon": "📜"},
    {"name": "Ranchi", "state": "Jharkhand", "region": "East", "icon": "🌲"},
    {"name": "Siliguri", "state": "West Bengal", "region": "East", "icon": "🍃"},
    {"name": "Bhopal", "state": "Madhya Pradesh", "region": "Central", "icon": "🌊"},
    {"name": "Indore", "state": "Madhya Pradesh", "region": "Central", "icon": "🏙️"},
    {"name": "Raipur", "state": "Chhattisgarh", "region": "Central", "icon": "🌾"},
    {"name": "Jabalpur", "state": "Madhya Pradesh", "region": "Central", "icon": "🌿"},
    {"name": "Guwahati", "state": "Assam", "region": "Northeast", "icon": "🐯"},
    {"name": "Shillong", "state": "Meghalaya", "region": "Northeast", "icon": "☁️"},
    {"name": "Agartala", "state": "Tripura", "region": "Northeast", "icon": "🌿"},
    {"name": "Imphal", "state": "Manipur", "region": "Northeast", "icon": "🌸"},
    {"name": "Dibrugarh", "state": "Assam", "region": "Northeast", "icon": "🍵"},
]


# ── Existing endpoints ─────────────────────────────────────────────────────


@router.get(
    "/current",
    response_model=WeatherRecordResponse,
    summary="Fetch & store current weather",
)
async def get_current_weather(
    city: str = Query(..., description="Indian city name"),
):
    """Fetch real-time weather, validate it is in India, persist, and return."""
    try:
        db = get_db()
    except HTTPException:
        db = None
    weather_data = await fetch_current_weather(city)
    return await save_weather_record(db, weather_data)


@router.get(
    "/historical", response_model=List[WeatherRecordResponse], summary="Stored records"
)
async def get_historical(
    city: str = Query(...),
    days: int = Query(7, ge=1, le=30),
    db=Depends(get_db),
):
    records = await get_historical_data(db, city, days)
    if not records:
        raise HTTPException(
            404, f"No historical data for '{city}'. Search the city first."
        )
    return records


@router.get(
    "/trends", response_model=List[WeatherTrend], summary="Daily aggregated trends"
)
async def get_trends(
    city: str = Query(...),
    days: int = Query(7, ge=1, le=30),
    db=Depends(get_db),
):
    trends = await get_weather_trends(db, city, days)
    if not trends:
        raise HTTPException(404, f"No trend data for '{city}'. Search the city first.")
    return trends


@router.get("/cities", response_model=List[CityInfo], summary="Tracked cities list")
async def list_cities(db=Depends(get_db)):
    return await get_tracked_cities(db)


@router.get("/stats/{city}", response_model=CityStats, summary="All-time city stats")
async def city_stats(city: str, db=Depends(get_db)):
    stats = await get_city_stats(db, city)
    if not stats:
        raise HTTPException(404, f"No data for '{city}'.")
    return stats


@router.delete("/city/{city}", status_code=204, summary="Delete city records")
async def delete_city(city: str, db=Depends(get_db)):
    if await delete_city_records(db, city) == 0:
        raise HTTPException(404, f"No records found for '{city}'.")


# ── New endpoints ──────────────────────────────────────────────────────────


@router.get("/aqi", response_model=AQIData, summary="Real-time Air Quality Index")
async def get_aqi(
    lat: float = Query(..., description="Latitude of the city"),
    lon: float = Query(..., description="Longitude of the city"),
):
    """Fetch current AQI from OWM Air Pollution API for given coordinates."""
    return await _fetch_aqi(lat, lon)


@router.get(
    "/forecast", response_model=ForecastResponse, summary="5-day / 3-hour forecast"
)
async def get_forecast(
    city: str = Query(..., description="Indian city name"),
):
    """Fetch 40-step (5-day x 3-hour) forecast. Only Indian cities accepted."""
    return await _fetch_forecast(city)


@router.get("/india/cities", summary="Curated list of major Indian cities")
def get_india_cities():
    """Return static catalogue of 44 major Indian cities with region metadata."""
    return INDIAN_CITIES_DATA


@router.get("/search", summary="Search suggestions for Indian cities")
def search_suggestions(q: str = Query(..., min_length=1)):
    """Return a list of city suggestions matching the query string."""
    query = q.lower()
    matches = [
        city
        for city in INDIAN_CITIES_DATA
        if query in city["name"].lower() or query in city["state"].lower()
    ]
    return matches[:5]
