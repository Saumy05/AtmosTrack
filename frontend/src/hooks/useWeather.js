import { useState, useCallback, useEffect, useRef } from "react";
import {
  fetchHistoricalData,
  fetchTrends,
  fetchCities,
  fetchCityStats,
  deleteCity,
  fetchAQI,
  fetchForecast,
  fetchPrediction,
  fetchCurrentWeather,
  fetchOneCall,
} from "../services/api";

const LOCAL_TRACKED_KEY = "atmostrack_tracked_cities";
const CACHE_TTL = 5 * 60 * 1000;
const POLL_INTERVAL = 5 * 60 * 1000;

export function useWeather() {
  const requestIdRef = useRef(0);
  const cacheRef = useRef(new Map());
  const mountedRef = useRef(true);

  // 🌍 State
  const [currentWeather, setCurrentWeather] = useState(null);
  const [aqiData, setAqiData] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [temperaturePrediction, setTemperaturePrediction] = useState(null);
  const [oneCallData, setOneCallData] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [uvi, setUvi] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [trendsData, setTrendsData] = useState([]);
  const [trackedCities, setTrackedCities] = useState([]);
  const [cityStats, setCityStats] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);

  const [loading, setLoading] = useState(false);
  const [panelLoading, setPanelLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => (mountedRef.current = false);
  }, []);

  const isActiveRequest = useCallback(
    (id) => mountedRef.current && requestIdRef.current === id,
    [],
  );

  const clearError = useCallback(() => setError(null), []);

  const normalizeHourly = useCallback((hourly = []) => {
    return hourly.slice(0, 24).map((h) => ({
      dt: h.dt,
      temp: h.temp ?? h.temperature ?? null,
      feels: h.feels_like ?? h.apparent_temperature ?? null,
      weather: h.weather?.[0] ?? null,
      humidity: h.humidity ?? null,
      wind_speed: h.wind_speed ?? h.windSpeed ?? null,
      pop: h.pop ?? 0,
    }));
  }, []);

  const resetWeatherPanels = useCallback(() => {
    setAqiData(null);
    setForecast(null);
    setTemperaturePrediction(null);
    setOneCallData(null);
    setHourlyData([]);
    setDailyData([]);
    setUvi(null);
    setHistoricalData([]);
    setTrendsData([]);
    setCityStats(null);
  }, []);

  const resetAllState = useCallback(() => {
    setCurrentWeather(null);
    setSelectedCity(null);
    resetWeatherPanels();
    setLastUpdated(null);
  }, [resetWeatherPanels]);

  // 📦 Local Storage
  const readLocalTracked = useCallback(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_TRACKED_KEY)) || [];
    } catch {
      return [];
    }
  }, []);

  const writeLocalTracked = useCallback((list) => {
    try {
      localStorage.setItem(LOCAL_TRACKED_KEY, JSON.stringify(list));
    } catch {}
  }, []);

  const rememberTrackedCity = useCallback(
    (city) => {
      if (!city || typeof city !== "string" || !city.trim() || city === "undefined") return;
      const list = readLocalTracked().filter(c => c && typeof c === "string" && c.trim() && c !== "undefined");
      const filtered = list.filter(
        (c) => c?.toLowerCase() !== city.toLowerCase(),
      );
      writeLocalTracked([city, ...filtered].slice(0, 20));
    },
    [readLocalTracked, writeLocalTracked],
  );

  const forgetTrackedCity = useCallback(
    (city) => {
      writeLocalTracked(
        readLocalTracked().filter(
          (c) => c?.toLowerCase() !== city.toLowerCase(),
        ),
      );
    },
    [readLocalTracked, writeLocalTracked],
  );

  const buildTrackedFallback = useCallback(() => {
    const now = new Date().toISOString();
    return readLocalTracked()
      .filter(c => c && typeof c === "string" && c.trim() && c !== "undefined")
      .map((city) => ({
        city,
        record_count: 0,
        last_updated: now,
      }));
  }, [readLocalTracked]);

  const loadCities = useCallback(async () => {
    try {
      const res = await fetchCities();
      if (!mountedRef.current) return;
      
      const validCities = (res.data || []).map(c => ({
        city: c.city || c.name,
        state: c.state,
        region: c.region,
        icon: c.icon
      })).filter(
        c => c && c.city && typeof c.city === "string" && c.city.trim() !== "" && c.city !== "undefined"
      );
      
      setTrackedCities(validCities);
    } catch {
      setTrackedCities(buildTrackedFallback());
    }
  }, [buildTrackedFallback]);

  // ⚡ Cache
  const getCacheKey = (city, days) =>
    `${city?.toLowerCase()}::${days}`;

  const getCachedBundle = (city, days) => {
    const item = cacheRef.current.get(getCacheKey(city, days));
    if (!item) return null;
    if (Date.now() - item.timestamp > CACHE_TTL) {
      cacheRef.current.delete(getCacheKey(city, days));
      return null;
    }
    return item.data;
  };

  const setCachedBundle = (city, days, data) => {
    cacheRef.current.set(getCacheKey(city, days), {
      timestamp: Date.now(),
      data,
    });
  };

  const applyBundleToState = (bundle) => {
    setCurrentWeather(bundle.currentWeather ?? null);
    setSelectedCity(bundle.selectedCity ?? null);
    setAqiData(bundle.aqiData ?? null);
    setForecast(bundle.forecast ?? null);
    setTemperaturePrediction(bundle.temperaturePrediction ?? null);
    setOneCallData(bundle.oneCallData ?? null);
    setHourlyData(bundle.hourlyData ?? []);
    setDailyData(bundle.dailyData ?? []);
    setUvi(bundle.uvi ?? null);
    setHistoricalData(bundle.historicalData ?? []);
    setTrendsData(bundle.trendsData ?? []);
    setCityStats(bundle.cityStats ?? null);
    setLastUpdated(bundle.lastUpdated ?? new Date().toISOString());
  };

  const loadCityAnalytics = async (city, days) => {
    const [hist, trend, stats] = await Promise.allSettled([
      fetchHistoricalData(city, days),
      fetchTrends(city, days),
      fetchCityStats(city),
    ]);

    return {
      historicalData: hist.status === "fulfilled" ? hist.value.data : [],
      trendsData: trend.status === "fulfilled" ? trend.value.data : [],
      cityStats: stats.status === "fulfilled" ? stats.value.data : null,
    };
  };

  const buildWeatherBundle = async (weatherData, days) => {
    const city = weatherData.city;

    const [oneCall, aqi, forecast, analytics] =
      await Promise.allSettled([
        fetchOneCall(weatherData.lat, weatherData.lon),
        fetchAQI(weatherData.lat, weatherData.lon),
        fetchForecast(city),
        loadCityAnalytics(city, days),
      ]);

    const oneCallData =
      oneCall.status === "fulfilled" ? oneCall.value.data : null;
    const historicalData =
      analytics.status === "fulfilled" ? analytics.value.historicalData : [];

    let temperaturePrediction = null;
    const historicalTemps = historicalData
      .map((record) => record.temperature)
      .filter((value) => typeof value === "number");

    if (historicalTemps.length > 0) {
      try {
        const predictionRes = await fetchPrediction(historicalTemps);
        temperaturePrediction = predictionRes.data;
      } catch {
        temperaturePrediction = null;
      }
    }

    return {
      currentWeather: weatherData,
      selectedCity: city,
      aqiData: aqi.status === "fulfilled" ? aqi.value.data : null,
      forecast: forecast.status === "fulfilled" ? forecast.value.data : null,
      temperaturePrediction,
      oneCallData,
      hourlyData: oneCallData
        ? normalizeHourly(oneCallData.hourly)
        : [],
      dailyData: oneCallData?.daily?.slice(0, 7) || [],
      uvi:
        oneCallData?.current?.uvi ??
        oneCallData?.daily?.[0]?.uvi ??
        null,
      ...(analytics.status === "fulfilled"
        ? analytics.value
        : {}),
      lastUpdated: new Date().toISOString(),
    };
  };

  // 🚀 CORE ENGINE (cleaned but same logic)
  const fetchAndHydrateCity = useCallback(
    async (cityInput, days = 7, options = {}) => {
      const { preserveCurrent, force, background } = options;

      if (!cityInput) return;

      const reqId = ++requestIdRef.current;

      setLoading(!background);
      setRefreshing(background);
      setPanelLoading(preserveCurrent);
      setError(null);

      const city =
        typeof cityInput === "string"
          ? cityInput
          : cityInput?.name || cityInput?.city;

      if (!preserveCurrent && !background) resetWeatherPanels();

      try {
        const cached = !force ? getCachedBundle(city, days) : null;

        if (cached && isActiveRequest(reqId)) {
          applyBundleToState(cached);
          return;
        }

        const weatherRes = await fetchCurrentWeather(city);
        if (!isActiveRequest(reqId)) return;

        const bundle = await buildWeatherBundle(weatherRes.data, days);
        if (!isActiveRequest(reqId)) return;

        applyBundleToState(bundle);
        rememberTrackedCity(bundle.selectedCity);
        setCachedBundle(bundle.selectedCity, days, bundle);
        loadCities();
      } catch (err) {
        if (!isActiveRequest(reqId)) return;

        setError(
          err?.response?.data?.error ||
          err?.response?.data?.detail ||
            err?.message ||
            "Failed to fetch weather data.",
        );

        if (!preserveCurrent && !background) resetAllState();
      } finally {
        if (!isActiveRequest(reqId)) return;
        setLoading(false);
        setPanelLoading(false);
        setRefreshing(false);
      }
    },
    [isActiveRequest],
  );

  const searchCity = useCallback((city, days) =>
    fetchAndHydrateCity(city, days), [fetchAndHydrateCity]);

  const selectCity = useCallback((city, days) =>
    fetchAndHydrateCity(city, days), [fetchAndHydrateCity]);

  const refreshDays = useCallback((days) =>
    selectedCity &&
    fetchAndHydrateCity(selectedCity, days, {
      preserveCurrent: true,
      force: true,
    }), [selectedCity, fetchAndHydrateCity]);

  const refreshCurrentCity = useCallback((days = 7) =>
    selectedCity &&
    fetchAndHydrateCity(selectedCity, days, {
      preserveCurrent: true,
      force: true,
      background: true,
    }), [selectedCity, fetchAndHydrateCity]);

  useEffect(() => {
    loadCities();
  }, [loadCities]);

  useEffect(() => {
    if (!selectedCity) return;
    
    const i = setInterval(() => {
      refreshCurrentCity(7);  // Use default 7 days for polling
    }, POLL_INTERVAL);
    
    return () => clearInterval(i);
  }, [selectedCity, refreshCurrentCity]);

  const removeCityData = async (city) => {
    if (!city) return;

    forgetTrackedCity(city);
    setTrackedCities((prev) =>
      prev.filter((c) => c?.city?.toLowerCase() !== city.toLowerCase()),
    );

    cacheRef.current.forEach((_, key) => {
      if (key.startsWith(city.toLowerCase())) {
        cacheRef.current.delete(key);
      }
    });

    if (selectedCity?.toLowerCase() === city.toLowerCase()) {
      resetAllState();
    }

    try {
      await deleteCity(city);
      loadCities();
    } catch {}
  };

  return {
    currentWeather,
    oneCallData,
    hourlyData,
    dailyData,
    uvi,
    aqiData,
    forecast,
    temperaturePrediction,
    historicalData,
    trendsData,
    trackedCities,
    cityStats,
    selectedCity,
    loading,
    panelLoading,
    refreshing,
    error,
    lastUpdated,
    clearError,
    loadCities,
    searchCity,
    selectCity,
    removeCityData,
    refreshDays,
    refreshCurrentCity,
  };
}