from datetime import datetime

import httpx
from fastapi import HTTPException

from app.cache import cache
from app.config import settings

AQI_CATEGORIES = {
    1: ("Good", "#22C55E"),
    2: ("Fair", "#84CC16"),
    3: ("Moderate", "#F59E0B"),
    4: ("Poor", "#EF4444"),
    5: ("Very Poor", "#7C3AED"),
}


async def _get(url: str, params: dict):
    """Shared async GET with unified error handling."""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            return await client.get(url, params=params)
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Weather API request timed out.")
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"Connection error: {exc}")


def _require_key():
    if not settings.OPENWEATHERMAP_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="OPENWEATHERMAP_API_KEY is not set. Add it to backend/.env",
        )


async def fetch_current_weather(city: str, force_refresh: bool = False) -> dict:
    """Fetch current conditions from OWM. Rejects non-Indian cities."""
    cache_key = f"weather:raw:{city.lower()}"
    data = None if force_refresh else await cache.get(cache_key)

    if data is None:
        _require_key()
        resp = await _get(
            f"{settings.OWM_BASE_URL}/weather",
            {"q": city, "appid": settings.OPENWEATHERMAP_API_KEY, "units": "metric"},
        )
        if resp.status_code == 404:
            raise HTTPException(status_code=404, detail=f"City '{city}' not found.")
        if resp.status_code == 401:
            raise HTTPException(
                status_code=401, detail="Invalid OpenWeatherMap API key."
            )
        resp.raise_for_status()
        data = resp.json()

        # ── India-only gate ──────────────────────────────────────────
        if data["sys"]["country"] != "IN":
            raise HTTPException(
                status_code=400,
                detail=(
                    f"'{data['name']}' is not in India "
                    f"(detected: {data['sys']['country']}). "
                    "This system tracks Indian cities only. 🇮🇳"
                ),
            )
        await cache.set(cache_key, data)

    sys = data["sys"]
    return {
        "city": data["name"],
        "country": sys["country"],
        "lat": data["coord"]["lat"],
        "lon": data["coord"]["lon"],
        "temperature": data["main"]["temp"],
        "feels_like": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "pressure": data["main"]["pressure"],
        "wind_speed": data["wind"].get("speed", 0.0),
        "wind_direction": data["wind"].get("deg", 0),
        "weather_condition": data["weather"][0]["main"],
        "weather_description": data["weather"][0]["description"],
        "visibility": data.get("visibility"),
        "cloudiness": data["clouds"]["all"],
        "sunrise": datetime.utcfromtimestamp(sys["sunrise"])
        if sys.get("sunrise")
        else None,
        "sunset": datetime.utcfromtimestamp(sys["sunset"])
        if sys.get("sunset")
        else None,
        "recorded_at": datetime.utcfromtimestamp(data["dt"]),
    }


async def fetch_aqi(lat: float, lon: float) -> dict:
    """Fetch Air Quality Index from OWM Air Pollution API."""
    cache_key = f"aqi:{lat}:{lon}"
    data = await cache.get(cache_key)

    if not data:
        _require_key()
        resp = await _get(
            f"{settings.OWM_BASE_URL}/air_pollution",
            {"lat": lat, "lon": lon, "appid": settings.OPENWEATHERMAP_API_KEY},
        )
        resp.raise_for_status()
        data = resp.json()
        await cache.set(cache_key, data)

    item = data["list"][0]
    aqi_val = item["main"]["aqi"]
    category, color = AQI_CATEGORIES.get(aqi_val, ("Unknown", "#94A3B8"))
    c = item["components"]
    return {
        "aqi": aqi_val,
        "category": category,
        "aqi_color": color,
        "co": round(c.get("co", 0), 2),
        "no": round(c.get("no", 0), 2),
        "no2": round(c.get("no2", 0), 2),
        "o3": round(c.get("o3", 0), 2),
        "pm2_5": round(c.get("pm2_5", 0), 2),
        "pm10": round(c.get("pm10", 0), 2),
        "so2": round(c.get("so2", 0), 2),
        "nh3": round(c.get("nh3", 0), 2),
    }


async def fetch_forecast(city: str) -> dict:
    """Fetch 5-day / 3-hour forecast. Rejects non-Indian cities."""
    cache_key = f"forecast:{city.lower()}"
    data = await cache.get(cache_key)

    if not data:
        _require_key()
        resp = await _get(
            f"{settings.OWM_BASE_URL}/forecast",
            {"q": city, "appid": settings.OPENWEATHERMAP_API_KEY, "units": "metric"},
        )
        if resp.status_code == 404:
            raise HTTPException(status_code=404, detail=f"City '{city}' not found.")
        resp.raise_for_status()
        data = resp.json()

        if data["city"]["country"] != "IN":
            raise HTTPException(
                status_code=400, detail=f"'{city}' is not an Indian city. 🇮🇳"
            )
        await cache.set(cache_key, data)

    items = [
        {
            "datetime": it["dt_txt"],
            "temperature": it["main"]["temp"],
            "feels_like": it["main"]["feels_like"],
            "temp_min": it["main"]["temp_min"],
            "temp_max": it["main"]["temp_max"],
            "humidity": it["main"]["humidity"],
            "pressure": it["main"]["pressure"],
            "weather_condition": it["weather"][0]["main"],
            "weather_description": it["weather"][0]["description"],
            "wind_speed": it["wind"].get("speed", 0.0),
            "cloudiness": it["clouds"]["all"],
            "pop": round(it.get("pop", 0) * 100, 1),
        }
        for it in data["list"]
    ]
    return {
        "city": data["city"]["name"],
        "country": data["city"]["country"],
        "items": items,
    }
