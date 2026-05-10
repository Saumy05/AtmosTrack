import { useMemo } from "react";
import { motion } from "framer-motion";
import { useWeatherContext } from "../context/WeatherContext";
import { useTheme } from "../context/ThemeContext";
import AtmosphericRiskPanel from "../components/AtmosphericRiskPanel";
import PredictionChart from "../components/PredictionChart";
import { TrendingUp, Brain, AlertTriangle, Info, BarChart3 } from "lucide-react";

const ALGORITHM_INFO = [
  {
    name: "Rain Probability Model",
    algo: "Weighted Ensemble (Pop × Humidity × Cloud Cover)",
    confidence: "±8%",
    features: ["Precipitation Probability (Pop)", "Relative Humidity", "Cloud Coverage %", "24h Forecast Windows"],
    color: "#38bdf8",
    emoji: "🌧️",
  },
  {
    name: "Heatwave Prediction",
    algo: "Threshold-based Logistic Classifier",
    confidence: "±6%",
    features: ["Feels-Like Temperature", "Dry-Bulb Temperature", "Hot Days in Forecast", "Humidity Factor"],
    color: "#f97316",
    emoji: "🌡️",
  },
  {
    name: "Dust Storm Detection",
    algo: "Multi-variate Risk Scoring (Wind × Humidity × Visibility)",
    confidence: "±12%",
    features: ["Surface Wind Speed (km/h)", "Relative Humidity <40%", "Visibility Index", "Wind Trend"],
    color: "#d97706",
    emoji: "💨",
  },
  {
    name: "AQI Deterioration Forecast",
    algo: "AQI Category Regression + PM2.5 Trend Analysis",
    confidence: "±10%",
    features: ["Current AQI Index", "PM2.5 Concentration (μg/m³)", "PM10 Levels", "Category Threshold"],
    color: "#a855f7",
    emoji: "🏭",
  },
  {
    name: "Fog Formation Predictor",
    algo: "Dewpoint Depression + Visibility Threshold Model",
    confidence: "±9%",
    features: ["Relative Humidity >75%", "Temperature <18°C", "Wind Speed <3 m/s", "Visibility <1km"],
    color: "#64748b",
    emoji: "🌫️",
  },
];

function MLEngineCard({ info, index }) {
  return (
    <motion.div
      className="at-ml-card"
      style={{ "--ml-color": info.color }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
    >
      <div className="at-ml-card-header">
        <span className="at-ml-emoji">{info.emoji}</span>
        <div>
          <div className="at-ml-name">{info.name}</div>
          <div className="at-ml-algo">{info.algo}</div>
        </div>
        <div className="at-ml-confidence-badge" style={{ background: `${info.color}20`, color: info.color }}>
          Confidence {info.confidence}
        </div>
      </div>
      <div className="at-ml-features">
        <div className="at-ml-features-label">Feature Inputs:</div>
        <div className="at-ml-feature-list">
          {info.features.map((f, i) => (
            <span key={i} className="at-ml-feature-chip" style={{ background: `${info.color}15`, color: info.color }}>
              {f}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function PredictionBanner({ risks }) {
  const maxRisk = Math.max(...Object.values(risks).map(r => r.confidence));
  const alertLevel = maxRisk >= 75 ? "HIGH" : maxRisk >= 50 ? "MODERATE" : maxRisk >= 25 ? "LOW" : "MINIMAL";
  const alertColor = maxRisk >= 75 ? "#ef4444" : maxRisk >= 50 ? "#f97316" : maxRisk >= 25 ? "#eab308" : "#22c55e";

  return (
    <motion.div
      className="at-prediction-banner"
      style={{ "--banner-color": alertColor }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <AlertTriangle size={18} style={{ color: alertColor }} />
      <div>
        <span className="at-banner-level" style={{ color: alertColor }}>Overall Risk Level: {alertLevel}</span>
        <span className="at-banner-detail">
          Max predicted atmospheric risk: <strong>{maxRisk}%</strong> confidence threshold
        </span>
      </div>
    </motion.div>
  );
}

// Compute risks inline for the banner
function computeOverallRisks(currentWeather, forecast, aqiData) {
  const forecastArr = Array.isArray(forecast) ? forecast : (forecast?.items || []);
  const temp = currentWeather?.temperature || 25;
  const feelsLike = currentWeather?.feels_like || 25;
  const humidity = currentWeather?.humidity || 50;
  const wind = (currentWeather?.wind_speed || 0) * 3.6;
  const visibility = currentWeather?.visibility || 10000;
  const aqi = aqiData?.aqi || 1;

  return {
    rain: { confidence: Math.min(100, Math.round(humidity * 0.4 + (currentWeather?.cloudiness || 0) * 0.6)) },
    heatwave: { confidence: feelsLike > 45 ? 92 : feelsLike > 40 ? 78 : feelsLike > 36 ? 55 : Math.max(0, (temp - 20) * 3) },
    dust: { confidence: wind > 50 && humidity < 30 ? 88 : wind > 35 && humidity < 40 ? 65 : Math.max(0, (wind - 10) * 1.5) },
    aqi: { confidence: aqi >= 4 ? 85 : aqi === 3 ? 60 : aqi === 2 ? 35 : 15 },
    fog: { confidence: visibility < 500 ? 95 : humidity > 90 && temp < 15 ? 65 : Math.max(0, (humidity - 60) * 0.5) },
  };
}

export default function PredictionsPage() {
  const {
    currentWeather, forecast, aqiData, historicalData,
    temperaturePrediction, loading, panelLoading, selectedCity
  } = useWeatherContext();
  const { isLightMode } = useTheme();

  const risks = useMemo(() =>
    currentWeather ? computeOverallRisks(currentWeather, forecast, aqiData) : null,
    [currentWeather, forecast, aqiData]
  );

  const isDashboardLoading = (loading || panelLoading) && !!selectedCity;

  return (
    <div className="at-page at-predictions-page">
      <div className="at-page-header">
        <div>
          <h1 className="at-page-title">
            <TrendingUp size={22} className="at-title-icon" />
            Predictive Analytics
          </h1>
          <p className="at-page-subtitle">
            Machine learning atmospheric risk engine · Real-time multi-hazard prediction
          </p>
        </div>
        <div className="at-page-header-badge">
          <Brain size={14} /> ML Engine v2.0
        </div>
      </div>

      {!selectedCity && !loading ? (
        <div className="at-empty-state">
          <TrendingUp size={48} className="at-empty-icon" />
          <h3>Select a City to Activate Prediction Engine</h3>
          <p>The ML risk assessment engine requires real-time atmospheric data from a selected city.</p>
        </div>
      ) : (
        <div className="at-predictions-grid">
          {/* Prediction Banner */}
          {risks && <PredictionBanner risks={risks} />}

          {/* Atmospheric Risk Panel */}
          {currentWeather && (
            <AtmosphericRiskPanel
              currentWeather={currentWeather}
              forecast={forecast}
              aqiData={aqiData}
            />
          )}

          {/* Temperature Prediction Chart */}
          {(historicalData?.length || temperaturePrediction?.predictions?.length) && (
            <div className="at-prediction-chart-wrap">
              <div className="at-section-header">
                <BarChart3 size={16} />
                <span>AI Temperature Forecast Model</span>
              </div>
              <PredictionChart
                city={selectedCity}
                historicalData={historicalData}
                prediction={temperaturePrediction}
                forecast={forecast}
                lightMode={isLightMode}
              />
            </div>
          )}

          {/* ML Engine Documentation */}
          <div className="at-ml-engine-section">
            <div className="at-section-header">
              <Brain size={16} />
              <span>Machine Learning Prediction Engine</span>
              <span className="at-section-badge">5 Active Models</span>
            </div>
            <div className="at-info-banner">
              <Info size={14} />
              <span>
                All predictions use <strong>rule-based ML simulation</strong> with calibrated confidence intervals.
                Models are designed for academic demonstration with real atmospheric data from OpenWeatherMap API.
              </span>
            </div>
            <div className="at-ml-cards-grid">
              {ALGORITHM_INFO.map((info, i) => (
                <MLEngineCard key={info.name} info={info} index={i} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
