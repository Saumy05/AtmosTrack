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

export default function OpenWeatherPanel({ city, lat, lon }) {
  const [weather, setWeather] = useState(null);
  const [oneCall, setOneCall] = useState(null);
  const [hourly, setHourly] = useState([]);
  const [daily, setDaily] = useState([]);
  const [uvi, setUvi] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!city) {
      setWeather(null);
      setLocation(null);
      setError("");
      return;
    }

    const controller = new AbortController();
    const apiKey =
      import.meta.env.VITE_OPENWEATHER_KEY ||
      import.meta.env.VITE_OPENWEATHERMAP_API_KEY;

    const useMock = import.meta.env.VITE_USE_MOCK_ONECALL === "1";

    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        let locationMatch = null;

        // 🌍 MOCK MODE
        if (useMock) {
          const resolvedLat = lat ?? 28.6139;
          const resolvedLon = lon ?? 77.209;

          const data = buildMockOneCall(resolvedLat, resolvedLon, city);

          setOneCall(data);
          setHourly((data.hourly || []).slice(0, 24));
          setDaily((data.daily || []).slice(0, 7));
          setUvi(data.current?.uvi ?? null);

          setWeather({
            city,
            country: "IN",
            lat: data.lat,
            lon: data.lon,
            temperature: data.current?.temp ?? 0,
            feels_like: data.current?.feels_like ?? 0,
            humidity: data.current?.humidity ?? 0,
            pressure: data.current?.pressure ?? 0,
            wind_speed: data.current?.wind_speed ?? 0,
            wind_direction: data.current?.wind_deg ?? 0,
            weather_condition:
              data.hourly?.[0]?.weather?.[0]?.main ?? "Clear",
            weather_description:
              data.hourly?.[0]?.weather?.[0]?.description ?? "clear",
            visibility: data.current?.visibility ?? 10000,
            cloudiness: data.hourly?.[0]?.clouds ?? 0,
          });

          setLocation({ name: city, lat: data.lat, lon: data.lon });
          return;
        }

        // 🔑 API KEY CHECK
        if (!apiKey) {
          throw new Error("Missing OpenWeather API key");
        }

        // 📍 GEO RESOLVE
        if (lat && lon) {
          locationMatch = { name: city, lat, lon, country: "IN" };
        } else {
          const geo = await axios.get(`${OWM_GEOCODE_URL}/direct`, {
            params: { q: `${city},IN`, appid: apiKey, limit: 5 },
            signal: controller.signal,
          });

          const matches = (geo.data || []).filter(
            (c) => c.country === "IN"
          );

          locationMatch =
            matches.find(
              (c) => c.name?.toLowerCase() === city.toLowerCase()
            ) || matches[0];
        }

        if (!locationMatch) {
          throw new Error(`No Indian location found for "${city}"`);
        }

        setLocation(locationMatch);

        // 🌦 WEATHER
        const res = await axios.get(`${OWM_BASE_URL}/weather`, {
          params: {
            lat: locationMatch.lat,
            lon: locationMatch.lon,
            units: "metric",
            appid: apiKey,
          },
          signal: controller.signal,
        });

        const normalized = normalizeWeather(res.data);

        // 🌐 ONECALL
        try {
          const oc = await fetchOneCall(
            locationMatch.lat,
            locationMatch.lon
          );

          setOneCall(oc.data);
          setHourly((oc.data.hourly || []).slice(0, 24));
          setDaily((oc.data.daily || []).slice(0, 7));
          setUvi(
            oc.data.current?.uvi ??
              oc.data.daily?.[0]?.uvi ??
              null
          );
        } catch {
          setHourly([]);
          setDaily([]);
          setUvi(null);
        }

        setWeather(normalized);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.message ||
              "Failed to load weather data."
          );
          setWeather(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadData();
    return () => controller.abort();
  }, [city, lat, lon]);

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

  const cfg = getConditionConfig(weather.weather_condition);

  return (
    <div className="open-weather-panel">
      <div className="dashboard-section">
        <WeatherHero data={weather} />
      </div>

      <div className="dashboard-grid">
        <HourlyChart hourly={hourly} />
        <UVCard uvi={uvi} />
      </div>

      <div className="dashboard-section">
        <ForecastList daily={daily} />
      </div>

      <WeatherModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        data={weather}
      >
        <HourlyChart hourly={hourly} />
      </WeatherModal>
    </div>
  );
}