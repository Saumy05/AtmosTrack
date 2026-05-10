import axios from "axios";
import { buildMockOneCall } from "../utils/mockWeather";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
});

export const fetchCurrentWeather = (city) =>
  api.get("/api/weather/current", { params: { city } });
export const fetchHistoricalData = (city, days) =>
  api.get("/api/weather/historical", { params: { city, days } });
export const fetchTrends = (city, days) =>
  api.get("/api/weather/trends", { params: { city, days } });
export const fetchCities = () => api.get("/api/weather/cities");
export const fetchCityStats = (city) => api.get(`/api/weather/stats/${city}`);
export const deleteCity = (city) => api.delete(`/api/weather/city/${city}`);
export const fetchAQI = (lat, lon) =>
  api.get("/api/weather/aqi", { params: { lat, lon } });
export const fetchForecast = (city) =>
  api.get("/api/weather/forecast", { params: { city } });
export const fetchPrediction = (temps) =>
  api.post("/predict", { temps });
export const fetchSuggestions = (q) =>
  api.get("/api/weather/search", { params: { q } });
export const fetchAnalysis = (city) =>
  api.get(`/analysis/${city}`);

// --- OpenWeather direct helpers ---
const OW_BASE = "https://api.openweathermap.org";
const OW_KEY =
  import.meta.env.VITE_OPENWEATHER_KEY ||
  import.meta.env.VITE_OPENWEATHERMAP_API_KEY;

// Fetch current weather directly from OpenWeather `/weather` endpoint.
// Accepts either a city string (q) or an object with { lat, lon }.
export async function fetchWeather(queryOrCoords) {
  if (!OW_KEY) {
    throw new Error(
      "OpenWeather API key not set (VITE_OPENWEATHER_KEY or VITE_OPENWEATHERMAP_API_KEY)",
    );
  }
  try {
    let lat;
    let lon;
    if (typeof queryOrCoords === "string") {
      const query = queryOrCoords.trim();
      if (!query) throw new Error("City query cannot be empty");

      // Resolve city -> coordinates first, then call /weather by lat/lon for accuracy.
      const geoRes = await axios.get(`${OW_BASE}/geo/1.0/direct`, {
        params: { q: `${query},IN`, limit: 1, appid: OW_KEY },
      });
      const match = Array.isArray(geoRes.data) ? geoRes.data[0] : null;
      if (!match || match.lat === undefined || match.lon === undefined) {
        throw new Error(`No coordinates found for city: ${query}`);
      }
      lat = match.lat;
      lon = match.lon;
    } else if (
      queryOrCoords &&
      queryOrCoords.lat !== undefined &&
      queryOrCoords.lon !== undefined
    ) {
      lat = queryOrCoords.lat;
      lon = queryOrCoords.lon;
    } else {
      throw new Error("Invalid argument to fetchWeather: expected city string or {lat, lon}");
    }
    const res = await axios.get(`${OW_BASE}/data/2.5/weather`, {
      params: { appid: OW_KEY, units: "metric", lat, lon },
    });
    const d = res.data;
    if (!d?.main || !Array.isArray(d?.weather) || !d.weather[0]) {
      throw new Error("Invalid API response");
    }
    // Structured debug logging for quick visual checks.
    // eslint-disable-next-line no-console
    console.table({
      city: d?.name,
      temp: d.main.temp,
      feels_like: d.main.feels_like,
      condition: d.weather[0].main,
      description: d.weather[0].description,
      lat: d?.coord?.lat,
      lon: d?.coord?.lon,
    });

    const temp = d?.main?.temp;
    const feels_like = d?.main?.feels_like;

    const payload = {
      temp,
      temperature: temp,
      feels_like,
      condition: d?.weather?.[0]?.main,
      weather_condition: d?.weather?.[0]?.main,
      description: d?.weather?.[0]?.description,
      weather_description: d?.weather?.[0]?.description,
      city: d?.name,
      lat: d?.coord?.lat,
      lon: d?.coord?.lon,
      lastUpdated: d?.dt ? new Date(d.dt * 1000).toISOString() : null,
      raw: d,
    };

    return { data: payload };
  } catch (err) {
    // rethrow for caller to handle
    throw err;
  }
}
// Fetch city suggestions using OpenWeather Geocoding API.
export async function fetchSuggestionsOpenWeather(q) {
  if (!OW_KEY) {
    throw new Error(
      "OpenWeather API key not set (VITE_OPENWEATHER_KEY or VITE_OPENWEATHERMAP_API_KEY)",
    );
  }
  try {
    const query = q?.trim();
    if (!query) return { data: [] };
        const res = await axios.get(`${OW_BASE}/geo/1.0/direct`, {
            params: { q: query, limit: 5, appid: OW_KEY },
    });
    // return in same shape as existing callers expect: { data: [...] }
    return { data: res.data };
  } catch (err) {
    throw err;
  }
}

// Fetch One Call (hourly, daily, current, uvi, etc.) from OpenWeather
export async function fetchOneCall(lat, lon) {
  if (!OW_KEY) {
    throw new Error(
      "OpenWeather API key not set (VITE_OPENWEATHER_KEY or VITE_OPENWEATHERMAP_API_KEY)",
    );
  }
  try {
    // Try One Call v3 endpoint first
    const res = await axios.get(`${OW_BASE}/data/3.0/onecall`, {
      params: {
        lat,
        lon,
        units: "metric",
        exclude: "minutely,alerts",
        appid: OW_KEY,
      },
    });

    const data = res.data || {};

    // Basic validation
    if (!Array.isArray(data.hourly) || !Array.isArray(data.daily)) {
      throw new Error("Invalid OneCall API response");
    }

    // Normalize hourly entries to ensure consistent keys for the UI/chart
    const normalizedHourly = (data.hourly || []).map((h) => ({
      ...h,
      dt: h.dt,
      temp: h.temp ?? h.temperature ?? null,
      feels_like: h.feels_like ?? h.apparent_temperature ?? null,
      feels: h.feels_like ?? h.apparent_temperature ?? null,
    }));

    const current = {
      ...(data.current || {}),
      uvi: data.current?.uvi ?? data.current?.uv_index ?? null,
    };

    return { data: { ...data, hourly: normalizedHourly, current } };
  } catch (err) {
    // If v3 is unavailable due to subscription (401) or similar, fall back to legacy v2.5
    const status = err?.response?.status;
    const msg = err?.response?.data?.message || err?.message;
    // eslint-disable-next-line no-console
    console.warn('fetchOneCall v3 failed:', status, msg, '- attempting v2.5 fallback');

    try {
      const res2 = await axios.get(`${OW_BASE}/data/2.5/onecall`, {
        params: {
          lat,
          lon,
          units: "metric",
          exclude: "minutely,alerts",
          appid: OW_KEY,
        },
      });

      const data = res2.data || {};
      if (!Array.isArray(data.hourly) || !Array.isArray(data.daily)) {
        throw new Error("Invalid OneCall v2.5 API response");
      }

      const normalizedHourly = (data.hourly || []).map((h) => ({
        ...h,
        dt: h.dt,
        temp: h.temp ?? h.temperature ?? null,
        feels_like: h.feels_like ?? h.apparent_temperature ?? null,
        feels: h.feels_like ?? h.apparent_temperature ?? null,
      }));

      const current = {
        ...(data.current || {}),
        uvi: data.current?.uvi ?? data.current?.uv_index ?? null,
      };

      return { data: { ...data, hourly: normalizedHourly, current } };
    } catch (err2) {
      // Last resort: return bundled sample data so the UI can still render.
      const data = buildMockOneCall(lat, lon, "");
      const normalizedHourly = (data.hourly || []).map((h) => ({
        ...h,
        dt: h.dt,
        temp: h.temp ?? h.temperature ?? null,
        feels_like: h.feels_like ?? h.apparent_temperature ?? null,
        feels: h.feels_like ?? h.apparent_temperature ?? null,
      }));
      const current = {
        ...(data.current || {}),
        uvi: data.current?.uvi ?? data.current?.uv_index ?? null,
      };
      // eslint-disable-next-line no-console
      console.warn("fetchOneCall fell back to local sample data after API failure.");
      return { data: { ...data, hourly: normalizedHourly, current, _mock: true } };
    }
  }
}
