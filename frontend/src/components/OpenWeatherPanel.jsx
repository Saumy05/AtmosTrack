import { useEffect, useState } from "react";
import axios from "axios";

import {
  formatIST,
  formatVisibility,
  getConditionConfig,
  getIndianCityInfo,
  windDirection,
} from "../utils/helpers";
import { fetchOneCall } from "../services/api";
import HourlyChart from "./HourlyChart";
import ForecastList from "./ForecastList";
import UVCard from "./UVCard";
import WeatherHero from "./WeatherHero";
import WeatherModal from "./WeatherModal";
import { buildMockOneCall } from "../utils/mockWeather";

const OWM_BASE_URL = "https://api.openweathermap.org/data/2.5";
const OWM_GEOCODE_URL = "https://api.openweathermap.org/geo/1.0";

function normalizeWeather(payload) {
  return {
    city: payload.name,
    country: payload.sys?.country,
    lat: payload.coord?.lat,
    lon: payload.coord?.lon,
    temperature: payload.main?.temp ?? 0,
    feels_like: payload.main?.feels_like ?? 0,
    humidity: payload.main?.humidity ?? 0,
    pressure: payload.main?.pressure ?? 0,
    wind_speed: payload.wind?.speed ?? 0,
    wind_direction: payload.wind?.deg ?? 0,
    weather_condition: payload.weather?.[0]?.main ?? "Clouds",
    weather_description: payload.weather?.[0]?.description ?? "clouds",
    visibility: payload.visibility ?? 0,
    cloudiness: payload.clouds?.all ?? 0,
    last_updated: payload.dt
      ? new Date(payload.dt * 1000).toISOString()
      : null,
    sunrise: payload.sys?.sunrise
      ? new Date(payload.sys.sunrise * 1000).toISOString()
      : null,
    sunset: payload.sys?.sunset
      ? new Date(payload.sys.sunset * 1000).toISOString()
      : null,
  };
}

export default function OpenWeatherPanel({ 
  city, 
  weather, 
  hourly, 
  daily, 
  uvi, 
  loading, 
  error, 
  lightMode 
}) {
  const [modalOpen, setModalOpen] = useState(false);

  if (!city) return null;

  if (loading && !weather) {
    return (
      <div className="weather-panel-loading">
        <div className="loading-spinner" />
        <p>Loading weather for {city}…</p>
      </div>
    );
  }

  if (error && !weather) {
    return (
      <div className="error-banner">
        ⚠️ {error}
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="open-weather-panel">
      <div className="dashboard-section">
        <WeatherHero data={weather} lightMode={lightMode} />
      </div>

      <div className="dashboard-grid">
        <HourlyChart hourly={hourly} lightMode={lightMode} />
        <UVCard uvi={uvi} lightMode={lightMode} />
      </div>

      <div className="dashboard-section">
        <ForecastList daily={daily} lightMode={lightMode} />
      </div>

      <WeatherModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        data={weather}
        lightMode={lightMode}
      >
        <HourlyChart hourly={hourly} lightMode={lightMode} />
      </WeatherModal>
    </div>
  );
}