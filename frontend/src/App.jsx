import { useEffect, useState, useMemo } from "react";
import { useWeather } from "./hooks/useWeather";
import { getIndianSeason, getWeatherTheme } from "./utils/helpers";
import CitySearch from "./components/CitySearch";
import IndianCityGrid from "./components/IndianCityGrid";
import TrackedCities from "./components/TrackedCities";
import OpenWeatherPanel from "./components/OpenWeatherPanel";
import AQICard from "./components/AQICard";
import ForecastSection from "./components/ForecastSection";
import PredictionChart from "./components/PredictionChart";
import WeatherChart from "./components/WeatherChart";
import HistoricalTable from "./components/HistoricalTable";
import TrendsPanel from "./components/TrendsPanel";
import LoadingSpinner from "./components/LoadingSpinner";
import WeatherMap from "./components/WeatherMap";
import AIWeatherAssistant from "./components/AIWeatherAssistant";
import AIWeatherInsights from "./components/AIWeatherInsights";
import OutfitRecommender from "./components/OutfitRecommender";
import AIWeatherAlerts from "./components/AIWeatherAlerts";
import { motion, AnimatePresence } from "framer-motion";
import { Clock } from "lucide-react";

const BOTTOM_TABS = [
  { key: "charts", icon: "📊", label: "Charts" },
  { key: "historical", icon: "📋", label: "Historical" },
  { key: "trends", icon: "📈", label: "Trends" },
  { key: "map", icon: "🗺️", label: "Map" },
];

function LiveClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="live-clock">
      <Clock size={14} className="clock-icon" />
      <span>
        {time.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })}
      </span>
    </div>
  );
}

function SeasonPill() {
  const s = getIndianSeason(new Date().getMonth());
  return (
    <span
      className="season-pill"
      style={{
        color: s.color,
        borderColor: s.color,
        background: `${s.color}18`,
      }}
    >
      {s.icon}&nbsp;{s.name}
    </span>
  );
}

function IndiaBadge() {
  return (
    <div className="india-badge">
      <div className="mini-flag">
        <div className="flag-saffron" />
        <div className="flag-white" />
        <div className="flag-green" />
      </div>
      🇮🇳&nbsp;India Only
    </div>
  );
}

export default function App() {
  const [bottomTab, setBottomTab] = useState("charts");
  const [days, setDays] = useState(7);
  const [lightMode, setLightMode] = useState(
    localStorage.getItem("theme") !== "dark"
  );

  const {
    currentWeather,
    aqiData,
    forecast,
    temperaturePrediction,
    historicalData,
    trendsData,
    trackedCities,
    cityStats,
    selectedCity,
    hourlyData,
    dailyData,
    uvi,
    loading,
    panelLoading,
    refreshing,
    error,
    lastUpdated,
    clearError,
    searchCity,
    selectCity,
    removeCityData,
    refreshDays,
    refreshCurrentCity,
  } = useWeather();

  const theme = useMemo(() => {
    const condition = currentWeather?.weather_condition || "Clouds";
    return getWeatherTheme(condition) || {
      primary: "#ff9933",
      secondary: "#ff5500",
      accent: "#4f9cff",
      glow: "rgba(255, 153, 51, 0.15)",
    };
  }, [currentWeather]);

  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    root.style.setProperty("--primary", theme.primary || "#ff9933");
    root.style.setProperty("--secondary", theme.secondary || "#ff5500");
    root.style.setProperty("--accent", theme.accent || "#4f9cff");
    root.style.setProperty("--glow", theme.glow || "rgba(255, 153, 51, 0.15)");
    
    // Apply light/dark mode
    if (lightMode) {
      root.classList.add("light-mode");
      localStorage.setItem("theme", "light");
    } else {
      root.classList.remove("light-mode");
      localStorage.setItem("theme", "dark");
    }
  }, [theme, lightMode]);

  // Re-fetch analytics when day-range changes
  useEffect(() => {
    if (selectedCity) {
      refreshDays(days);
    }
  }, [days, selectedCity, refreshDays]);

  const handleSearch = (city) => searchCity(city, days);
  const handleSelect = (city) => {
    setBottomTab("charts");
    selectCity(city, days);
  };

  const isInitialLoading = loading && !selectedCity && !currentWeather;
  const isDashboardLoading = (loading || panelLoading) && !!selectedCity;

  const chartData = useMemo(() => {
    if (historicalData?.length) return historicalData;
    const items = forecast?.items ?? (Array.isArray(forecast) ? forecast : []);
    if (!items.length) return [];
    return items.map((item) => ({
      fetched_at: item.datetime,
      temperature: item.temperature,
      feels_like: item.feels_like,
      humidity: item.humidity,
      pressure: item.pressure,
      wind_speed: item.wind_speed,
    }));
  }, [historicalData, forecast]);

  return (
    <div className="app">
      {/* ── Header ──────────────────────────────────────────── */}
      <header className="app-header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-icon-wrap">
              <div className="pulse-ring" />
              🌪️
            </div>
            <div className="logo-text">
              <span className="logo-name">AtmosTrack</span>
              <span className="logo-tagline">Atmospheric AI · India</span>
            </div>
          </div>
          <CitySearch onSearch={handleSearch} loading={loading || panelLoading} />
          <div className="header-right">
            {selectedCity && lastUpdated && !isNaN(new Date(lastUpdated).getTime()) && (
              <span className="season-pill">
                ⏱ Last update&nbsp;
                {new Date(lastUpdated).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
            {refreshing && (
              <span className="season-pill">Refreshing…</span>
            )}

            {/* 🌙 Light Mode Toggle */}
            <button
              className="theme-toggle"
              onClick={() => setLightMode(!lightMode)}
              title={lightMode ? "Dark Mode" : "Light Mode"}
              aria-label="Toggle theme"
            >
              {lightMode ? "🌙" : "☀️"}
            </button>

            <LiveClock />
            <SeasonPill />
            <IndiaBadge />
          </div>
        </div>
      </header>

      {/* ── Body ────────────────────────────────────────────── */}
      <div className="app-body">
        {/* ── Sidebar ────────────────────────────────────────────── */}
        <aside className="sidebar">
          <div className="sidebar-scroll-area">
            <div className="sidebar-block">
              <div className="sidebar-label">City Browser</div>
              <IndianCityGrid
                onSelect={handleSelect}
                selectedCity={selectedCity}
              />
            </div>

            <div className="sidebar-block">
                <div className="sidebar-label">Tracked</div>
                <TrackedCities
                  cities={trackedCities}
                  selectedCity={selectedCity}
                  onSelect={handleSelect}
                  onRemove={removeCityData}
                />
              </div>
          </div>
        </aside>

        {/* ── Main ─────────────────────────────────────────── */}
        <main className="main-content">
          <AnimatePresence mode="wait">
            {/* Error banner */}
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="error-banner"
              >
                <span>⚠️&nbsp; {error}</span>
                <button className="error-close" onClick={clearError}>
                  ×
                </button>
              </motion.div>
            )}

            {/* Welcome screen */}
            {!selectedCity && !isInitialLoading && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="welcome-screen"
              >
                <div className="welcome-inner">
                  <span className="welcome-globe">🌏</span>
                  <h2>AtmosTrack India</h2>
                  <p>Real-time atmospheric data for cities across India.</p>
                  <p>
                    Select any city from the sidebar or search above to track
                    live weather, AQI, 5-day forecasts and historical trends.
                  </p>
                  <div className="welcome-tricolor">
                    <div
                      className="tc-block"
                      style={{ background: "#FF9933" }}
                    />
                    <div
                      className="tc-block"
                      style={{
                        background: "#fff",
                        border: "1px solid rgba(0,0,0,0.1)",
                      }}
                    />
                    <div
                      className="tc-block"
                      style={{ background: "#138808" }}
                    />
                  </div>
                  <p className="welcome-hint">
                    Powered by <strong>OpenWeatherMap API</strong> · Snapshots
                    stored locally for trend analysis
                  </p>
                </div>
              </motion.div>
            )}

            {/* Skeleton / global loader */}
            {isInitialLoading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <LoadingSpinner />
              </motion.div>
            )}

            {/* Dashboard */}
            {selectedCity && !isInitialLoading && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="dashboard"
              >
                {/* AI Insights & Recommendations (Priority Top) */}
                {currentWeather && (
                  <div className="ai-insights-row-container">
                    <div className="ai-insights-row">
                      <AIWeatherInsights
                        selectedCity={selectedCity}
                        currentWeather={currentWeather}
                        forecast={forecast}
                      />
                      <OutfitRecommender
                        weather={currentWeather}
                        selectedCity={selectedCity}
                      />
                    </div>
                  </div>
                )}

                {/* 1. Current weather / hero panel */}
                <OpenWeatherPanel
                  city={selectedCity}
                  weather={currentWeather}
                  hourly={hourlyData}
                  daily={dailyData}
                  uvi={uvi}
                  loading={isDashboardLoading}
                  error={error}
                  lightMode={lightMode}
                />

                {/* 2. AQI + Forecast row */}
                {(aqiData || forecast) && (
                  <div className="two-col-row">
                    {aqiData && <AQICard aqi={aqiData} lightMode={lightMode} />}
                    {forecast && (
                      <div className="forecast-column">
                        <ForecastSection forecast={forecast} />
                        <AIWeatherAlerts forecast={forecast} selectedCity={selectedCity} />
                      </div>
                    )}
                  </div>
                )}

                {(historicalData?.length || temperaturePrediction?.predictions?.length) && (
                  <div className="prediction-row">
                    <PredictionChart
                      city={selectedCity}
                      historicalData={historicalData}
                      prediction={temperaturePrediction}
                      forecast={forecast}
                      lightMode={lightMode}
                    />
                  </div>
                )}

                {/* 3. Charts / Historical / Trends / Map */}
                <div className="bottom-section">
                  <div className="bottom-controls">
                    <div className="bottom-tabs">
                      {BOTTOM_TABS.map((t) => (
                        <button
                          key={t.key}
                          className={`bottom-tab ${
                            bottomTab === t.key ? "active" : ""
                          }`}
                          onClick={() => setBottomTab(t.key)}
                        >
                          {t.icon}&nbsp;{t.label}
                        </button>
                      ))}
                    </div>

                    <div className="days-row">
                      <span className="days-label">Range:</span>
                      {[7, 14, 30].map((d) => (
                        <button
                          key={d}
                          className={`day-chip ${
                            days === d ? "active" : ""
                          }`}
                          onClick={() => setDays(d)}
                        >
                          {d}d
                        </button>
                      ))}
                      <button
                        type="button"
                        className="day-chip"
                        onClick={() => refreshCurrentCity(days)}
                        disabled={refreshing || loading || panelLoading}
                      >
                        🔄 Refresh
                      </button>
                    </div>
                  </div>

                  {bottomTab === "charts" && (
                    <div className="charts-grid">
                      <WeatherChart
                        data={chartData}
                        metric="temperature"
                        title="🌡️ Temperature Timeline"
                        lightMode={lightMode}
                        loading={isDashboardLoading}
                        isForecast={!historicalData?.length}
                      />
                      <WeatherChart
                        data={chartData}
                        metric="humidity"
                        title="💧 Humidity Timeline"
                        lightMode={lightMode}
                        loading={isDashboardLoading}
                        isForecast={!historicalData?.length}
                      />
                      <WeatherChart
                        data={chartData}
                        metric="pressure"
                        title="🌀 Pressure Timeline"
                        lightMode={lightMode}
                        loading={isDashboardLoading}
                        isForecast={!historicalData?.length}
                      />
                      <WeatherChart
                        data={chartData}
                        metric="wind"
                        title="💨 Wind Speed Timeline"
                        lightMode={lightMode}
                        loading={isDashboardLoading}
                        isForecast={!historicalData?.length}
                      />
                    </div>
                  )}

                  {bottomTab === "historical" && (
                    <HistoricalTable 
                      data={historicalData} 
                      city={selectedCity} 
                      loading={isDashboardLoading}
                    />
                  )}

                  {bottomTab === "trends" && (
                    <TrendsPanel
                      trends={trendsData}
                      city={selectedCity}
                      stats={cityStats}
                      lightMode={lightMode}
                    />
                  )}

                  {bottomTab === "map" && (
                    <WeatherMap
                      cities={trackedCities}
                      selectedCity={currentWeather}
                      onSelect={handleSelect}
                      lightMode={lightMode}
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* 🤖 AI Weather Assistant */}
      <AIWeatherAssistant
        selectedCity={selectedCity}
        currentWeather={currentWeather}
      />
    </div>
  );
}