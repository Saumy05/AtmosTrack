import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, Sparkles, AlertCircle, TrendingUp, Globe, RefreshCw } from "lucide-react";

import { fetchAnalysis } from "../services/api";

// ── Seasonal norms for Indian cities (monthly avg temp °C) ─────────────────
const SEASONAL_NORMS = {
  North:     [14, 17, 23, 30, 36, 38, 34, 32, 30, 26, 19, 14],
  South:     [26, 28, 30, 32, 33, 29, 27, 27, 27, 27, 26, 25],
  West:      [22, 24, 27, 32, 35, 30, 28, 27, 28, 29, 26, 22],
  East:      [19, 22, 27, 31, 33, 32, 30, 30, 30, 28, 23, 19],
  Central:   [20, 23, 28, 33, 37, 33, 28, 27, 28, 28, 23, 19],
  Northeast: [15, 18, 23, 26, 27, 27, 28, 28, 27, 24, 19, 14],
};

// Get city region from our Indian cities data
function getCityRegion(city) {
  // Import dynamically to avoid circular dependencies
  const CITY_REGIONS = {
    Delhi: "North", Jaipur: "North", Lucknow: "North", Chandigarh: "North",
    Amritsar: "North", Dehradun: "North", Shimla: "North", Srinagar: "North",
    Agra: "North", Varanasi: "North", Jodhpur: "North",
    Bangalore: "South", Chennai: "South", Hyderabad: "South", Kochi: "South",
    Thiruvananthapuram: "South", Coimbatore: "South", Visakhapatnam: "South",
    Mysore: "South", Madurai: "South", Mangalore: "South",
    Mumbai: "West", Pune: "West", Ahmedabad: "West", Surat: "West",
    Vadodara: "West", Nagpur: "West", Rajkot: "West", Nashik: "West", Panaji: "West",
    Kolkata: "East", Bhubaneswar: "East", Patna: "East", Ranchi: "East", Siliguri: "East",
    Bhopal: "Central", Indore: "Central", Raipur: "Central", Jabalpur: "Central",
    Guwahati: "Northeast", Shillong: "Northeast", Agartala: "Northeast",
    Imphal: "Northeast", Dibrugarh: "Northeast",
  };
  return CITY_REGIONS[city] || "North";
}

function detectAnomalies(city, currentWeather) {
  const anomalies = [];
  if (!currentWeather) return anomalies;

  const month = new Date().getMonth();
  const region = getCityRegion(city);
  const norms = SEASONAL_NORMS[region] || SEASONAL_NORMS.North;
  const expectedTemp = norms[month];

  const tempDelta = (currentWeather.temperature || 0) - expectedTemp;
  if (Math.abs(tempDelta) > 5) {
    anomalies.push({
      type: "temperature",
      severity: Math.abs(tempDelta) > 8 ? "high" : "medium",
      icon: "🌡️",
      label: tempDelta > 0 ? "Above-Normal Temperature" : "Below-Normal Temperature",
      description: `${city} is ${Math.abs(tempDelta).toFixed(1)}°C ${tempDelta > 0 ? "warmer" : "cooler"} than the seasonal norm (${expectedTemp}°C) for this month in the ${region} region.`,
    });
  }

  const humidity = currentWeather.humidity || 0;
  if (humidity > 90) {
    anomalies.push({
      type: "humidity",
      severity: "medium",
      icon: "💧",
      label: "Extreme Humidity Event",
      description: `Relative humidity at ${humidity}% is approaching saturation point — conditions favorable for fog, precipitation, or respiratory discomfort.`,
    });
  } else if (humidity < 20) {
    anomalies.push({
      type: "humidity",
      severity: "medium",
      icon: "🏜️",
      label: "Critically Low Humidity",
      description: `Relative humidity at ${humidity}% indicates extremely dry atmospheric conditions — high risk of dust suspension and wildfire spread.`,
    });
  }

  const wind = (currentWeather.wind_speed || 0) * 3.6;
  if (wind > 50) {
    anomalies.push({
      type: "wind",
      severity: "high",
      icon: "🌪️",
      label: "Severe Wind Event Detected",
      description: `Surface wind speeds of ${wind.toFixed(0)} km/h have been recorded — exceeding Beaufort Scale 8. Infrastructure and outdoor activities are at risk.`,
    });
  }

  const visibility = currentWeather.visibility || 10000;
  if (visibility < 1000) {
    anomalies.push({
      type: "visibility",
      severity: visibility < 200 ? "high" : "medium",
      icon: "🌫️",
      label: "Hazardous Visibility",
      description: `Visibility reduced to ${(visibility / 1000).toFixed(2)} km — classified as dense fog or smoke event. Significant impact on road and air transport expected.`,
    });
  }

  if (anomalies.length === 0) {
    anomalies.push({
      type: "stable",
      severity: "info",
      icon: "✅",
      label: "Atmospheric Stability Confirmed",
      description: `No significant anomalies detected for ${city}. Current conditions align with regional seasonal norms for this period.`,
    });
  }

  return anomalies;
}

function getSeasonInsights(month, region) {
  const seasons = {
    North: [
      { months: [11, 0, 1], season: "Winter", insights: ["Dense fog events likely in morning hours", "Cold wave advisories may be in effect", "Air quality typically deteriorates due to low mixing height", "Agricultural burning in Punjab/Haryana may spike PM2.5"] },
      { months: [2, 3, 4], season: "Pre-Summer", insights: ["Rapid temperature rise expected through April-May", "Dust storms possible with rising thermal lapse rate", "UV index climbing — skin protection recommended", "Pre-monsoon thunderstorms likely in hills"] },
      { months: [5, 6, 7, 8], season: "Monsoon", insights: ["Southwest monsoon active", "Heavy rainfall events expected in July-August", "Flooding risk in low-lying areas", "Humidity spike reduces felt temperature accuracy"] },
      { months: [9, 10], season: "Post-Monsoon", insights: ["Temperature gradient stabilizing", "Air quality improves post-monsoon wash", "Clear skies support solar radiation peaks", "Night-time temperatures begin falling"] },
    ],
    South: [
      { months: [0, 1, 2], season: "Dry Season", insights: ["Northeast monsoon receding", "Relatively dry and warm conditions", "Sea breeze moderates coastal temperatures", "Agricultural water stress possible"] },
      { months: [3, 4, 5], season: "Pre-Monsoon", insights: ["Heat and humidity building", "Isolated thunderstorms common", "Cyclone watch period for Bay of Bengal", "UV levels peak — outdoor workers at risk"] },
      { months: [6, 7, 8, 9], season: "Southwest Monsoon", insights: ["Heavy rainfall along Western Ghats", "Flood alerts for coastal districts", "Mosquito-borne disease risk elevated", "Strong winds from Arabian Sea arm"] },
      { months: [10, 11], season: "Northeast Monsoon", insights: ["Rainfall activity shifts to Tamil Nadu coast", "Cyclone probability elevated", "Flooding risk for Chennai and surroundings", "Temperature remains mild"] },
    ],
  };
  const regionData = seasons[region] || seasons.North;
  const match = regionData.find(s => s.months.includes(month));
  return match || regionData[0];
}

const SEVERITY_STYLES = {
  high:   { bg: "rgba(239,68,68,0.1)",    border: "#EF4444", color: "#EF4444" },
  medium: { bg: "rgba(251,191,36,0.1)",   border: "#FBBF24", color: "#FBBF24" },
  info:   { bg: "rgba(56,189,248,0.1)",   border: "#38BDF8", color: "#38BDF8" },
  stable: { bg: "rgba(34,197,94,0.1)",    border: "#22C55E", color: "#22C55E" },
};

export default function ClimateIntelligence({ selectedCity, currentWeather, forecast, aqiData, lightMode }) {
  const [aiSummary, setAiSummary] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiError, setAiError] = useState(null);

  const anomalies = selectedCity && currentWeather ? detectAnomalies(selectedCity, currentWeather) : [];
  const month = new Date().getMonth();
  const region = getCityRegion(selectedCity || "Delhi");
  const seasonData = getSeasonInsights(month, region);

  const generateClimateReport = useCallback(async () => {
    const cacheKey = `climate_intel_${selectedCity}_${new Date().toDateString()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) { setAiSummary(cached); return; }

    setLoadingAI(true);
    setAiError(null);
    try {
      const response = await fetchAnalysis(selectedCity);
      const text = response.data.summary || "Analysis unavailable.";
      setAiSummary(text);
      sessionStorage.setItem(cacheKey, text);
    } catch (err) {
      setAiError(`Analysis Error: ${err.message}`);
    } finally {
      setLoadingAI(false);
    }
  }, [selectedCity, currentWeather, forecast, aqiData]);

  useEffect(() => {
    if (selectedCity && currentWeather) {
      const timer = setTimeout(generateClimateReport, 5000);
      return () => clearTimeout(timer);
    }
  }, [selectedCity, currentWeather]);

  if (!selectedCity) {
    return (
      <div className="climate-intel-empty">
        <FlaskConical size={40} className="ci-empty-icon" />
        <p>Select a city to activate Research Lab</p>
      </div>
    );
  }

  return (
    <motion.div
      className="climate-intel-panel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="ci-header">
        <div className="ci-header-left">
          <FlaskConical size={22} className="ci-icon" />
          <div>
            <h3 className="ci-title">Climate Intelligence — {selectedCity}</h3>
            <p className="ci-subtitle">AI-Powered Atmospheric Research & Pattern Analysis</p>
          </div>
        </div>
        <div className="ci-season-tag">{seasonData.season} Season</div>
      </div>

      {/* Anomaly Detection */}
      <div className="ci-section">
        <div className="ci-section-title">
          <AlertCircle size={16} /> Atmospheric Anomaly Detection
        </div>
        <div className="ci-anomaly-grid">
          {anomalies.map((a, i) => {
            const style = SEVERITY_STYLES[a.severity] || SEVERITY_STYLES.info;
            return (
              <motion.div
                key={i}
                className="ci-anomaly-card"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                style={{ background: style.bg, borderLeft: `3px solid ${style.border}` }}
              >
                <div className="ci-anomaly-top">
                  <span className="ci-anomaly-icon">{a.icon}</span>
                  <span className="ci-anomaly-label" style={{ color: style.color }}>{a.label}</span>
                </div>
                <p className="ci-anomaly-desc">{a.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Seasonal Pattern Cards */}
      <div className="ci-section">
        <div className="ci-section-title">
          <Globe size={16} /> {region} India — {seasonData.season} Atmospheric Patterns
        </div>
        <div className="ci-pattern-grid">
          {seasonData.insights.map((insight, i) => (
            <motion.div
              key={i}
              className="ci-pattern-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
            >
              <TrendingUp size={13} className="ci-pattern-icon" />
              <p>{insight}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* AI Research Summary */}
      <div className="ci-section">
        <div className="ci-section-title" style={{ justifyContent: "space-between" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Sparkles size={16} /> AI Research Summary
          </span>
          <button
            className="ci-refresh-btn"
            onClick={generateClimateReport}
            disabled={loadingAI}
            title="Regenerate AI summary"
          >
            <RefreshCw size={12} className={loadingAI ? "spin" : ""} />
            {loadingAI ? "Generating…" : "Regenerate"}
          </button>
        </div>
        <div className="ci-ai-summary-card">
          <AnimatePresence mode="wait">
            {loadingAI ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="ci-ai-loading">
                <div className="ci-ai-skeleton" />
                <div className="ci-ai-skeleton" style={{ width: "90%" }} />
                <div className="ci-ai-skeleton" style={{ width: "75%" }} />
                <p className="ci-ai-loading-text">Synthesizing atmospheric intelligence…</p>
              </motion.div>
            ) : aiError ? (
              <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ci-ai-error">
                <span>⚠️</span> {aiError}
                <br /><br />
                <em className="ci-fallback-note">
                  Fallback intelligence: {selectedCity} is currently exhibiting {currentWeather?.weather_condition?.toLowerCase()} conditions
                  at {currentWeather?.temperature}°C with {currentWeather?.humidity}% relative humidity.
                  The AQI reading of {aqiData?.aqi} ({aqiData?.category}) indicates {aqiData?.aqi >= 3 ? "elevated" : "acceptable"} air quality standards.
                  Regional wind patterns at {((currentWeather?.wind_speed || 0) * 3.6).toFixed(0)} km/h suggest {currentWeather?.wind_speed > 5 ? "active" : "calm"} atmospheric mixing.
                </em>
              </motion.div>
            ) : (
              <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ci-ai-text">
                {aiSummary.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
