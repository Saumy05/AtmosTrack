import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useWeatherContext } from "../context/WeatherContext";
import { useTheme } from "../context/ThemeContext";
import WeatherChart from "../components/WeatherChart";
import HistoricalTable from "../components/HistoricalTable";
import TrendsPanel from "../components/TrendsPanel";
import { Clock, Filter, RefreshCw, Database } from "lucide-react";

const RANGE_OPTIONS = [7, 14, 30];

export default function HistoryPage() {
  const {
    historicalData, forecast, trendsData, cityStats,
    selectedCity, loading, panelLoading, refreshing,
    refreshDays, refreshCurrentCity
  } = useWeatherContext();
  const { isLightMode } = useTheme();

  const [days, setDays] = useState(7);
  const [activeTab, setActiveTab] = useState("charts");

  const isDashboardLoading = (loading || panelLoading) && !!selectedCity;

  const chartData = useMemo(() => {
    if (historicalData?.length) return historicalData;
    const items = forecast?.items ?? (Array.isArray(forecast) ? forecast : []);
    if (!items.length) {
      // Demo fallback data
      return Array.from({ length: 7 }, (_, i) => ({
        fetched_at: new Date(Date.now() - (6 - i) * 86400000).toISOString(),
        temperature: 28 + Math.sin(i) * 4 + Math.random() * 2,
        feels_like: 30 + Math.sin(i) * 3,
        humidity: 60 + Math.cos(i) * 15,
        pressure: 1013 + Math.sin(i * 0.7) * 5,
        wind_speed: 3 + Math.random() * 4,
      }));
    }
    return items.map((item) => ({
      fetched_at: item.datetime,
      temperature: item.temperature,
      feels_like: item.feels_like,
      humidity: item.humidity,
      pressure: item.pressure,
      wind_speed: item.wind_speed,
    }));
  }, [historicalData, forecast]);

  const handleRangeChange = (d) => {
    setDays(d);
    refreshDays(d);
  };

  return (
    <div className="at-page at-history-page">
      <div className="at-page-header">
        <div>
          <h1 className="at-page-title">
            <Clock size={22} className="at-title-icon" />
            Historical Trends
          </h1>
          <p className="at-page-subtitle">
            Atmospheric timeline analysis · Environmental data records · Trend visualization
          </p>
        </div>
        {selectedCity && (
          <button
            className="at-refresh-btn"
            onClick={() => refreshCurrentCity(days)}
            disabled={refreshing || loading}
          >
            <RefreshCw size={14} className={refreshing ? "at-spin" : ""} />
            Refresh
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="at-history-controls">
        <div className="at-tab-group">
          {[
            { key: "charts", label: "📊 Charts", icon: "📊" },
            { key: "table", label: "📋 Data Table", icon: "📋" },
            { key: "trends", label: "📈 Trends", icon: "📈" },
          ].map((t) => (
            <button
              key={t.key}
              className={`at-tab-btn ${activeTab === t.key ? "at-tab-active" : ""}`}
              onClick={() => setActiveTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="at-range-group">
          <Filter size={13} />
          <span className="at-range-label">Range:</span>
          {RANGE_OPTIONS.map((d) => (
            <button
              key={d}
              className={`at-range-chip ${days === d ? "at-range-active" : ""}`}
              onClick={() => handleRangeChange(d)}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {!selectedCity && !loading ? (
        <div className="at-empty-state">
          <Database size={48} className="at-empty-icon" />
          <h3>No City Selected</h3>
          <p>Select a city from the Dashboard to view historical atmospheric data and trend analysis.</p>
        </div>
      ) : (
        <div className="at-history-content">
          {activeTab === "charts" && (
            <motion.div
              className="at-charts-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              key="charts"
            >
              <WeatherChart data={chartData} metric="temperature" title="🌡️ Temperature Timeline" lightMode={isLightMode} loading={isDashboardLoading} isForecast={!historicalData?.length} />
              <WeatherChart data={chartData} metric="humidity" title="💧 Humidity Timeline" lightMode={isLightMode} loading={isDashboardLoading} isForecast={!historicalData?.length} />
              <WeatherChart data={chartData} metric="pressure" title="🌀 Pressure Timeline" lightMode={isLightMode} loading={isDashboardLoading} isForecast={!historicalData?.length} />
              <WeatherChart data={chartData} metric="wind" title="💨 Wind Speed Timeline" lightMode={isLightMode} loading={isDashboardLoading} isForecast={!historicalData?.length} />
            </motion.div>
          )}

          {activeTab === "table" && (
            <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <HistoricalTable data={historicalData} city={selectedCity} loading={isDashboardLoading} />
            </motion.div>
          )}

          {activeTab === "trends" && (
            <motion.div key="trends" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <TrendsPanel trends={trendsData} city={selectedCity} stats={cityStats} lightMode={isLightMode} />
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
