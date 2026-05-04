from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class WeatherRecordCreate(BaseModel):
    city: str
    country: str
    lat: float
    lon: float
    temperature: float
    feels_like: float
    humidity: int
    pressure: int
    wind_speed: float
    wind_direction: int
    weather_condition: str
    weather_description: str
    visibility: Optional[int] = None
    cloudiness: int
    sunrise: Optional[datetime] = None
    sunset: Optional[datetime] = None
    recorded_at: datetime


class WeatherRecordResponse(WeatherRecordCreate):
    id: str
    fetched_at: datetime

    class Config:
        from_attributes = True


class WeatherTrend(BaseModel):
    date: str
    avg_temp: float
    min_temp: float
    max_temp: float
    avg_humidity: float
    avg_pressure: float
    avg_wind_speed: float
    record_count: int


class CityInfo(BaseModel):
    city: str
    country: str
    record_count: int
    last_updated: datetime

    class Config:
        from_attributes = True


class CityStats(BaseModel):
    city: str
    country: str
    total_records: int
    first_record: datetime
    last_record: datetime
    avg_temp: float
    min_temp: float
    max_temp: float


# ── Air Quality ────────────────────────────────────────────────
class AQIData(BaseModel):
    aqi: int  # 1–5 (OWM scale)
    category: str  # Good / Fair / Moderate / Poor / Very Poor
    aqi_color: str  # hex colour for UI
    co: float
    no: float
    no2: float
    o3: float
    pm2_5: float
    pm10: float
    so2: float
    nh3: float


# ── Forecast ───────────────────────────────────────────────────
class ForecastItem(BaseModel):
    datetime: str
    temperature: float
    feels_like: float
    temp_min: float
    temp_max: float
    humidity: int
    pressure: int
    weather_condition: str
    weather_description: str
    wind_speed: float
    cloudiness: int
    pop: float  # precipitation probability 0–100 %


class ForecastResponse(BaseModel):
    city: str
    country: str
    items: List[ForecastItem]
