import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Sparkles, Shield } from "lucide-react";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// ── Instant rule-based alerts (no API required) ────────────────────────────
function generateRuleAlerts(forecast, currentWeather, aqiData, selectedCity) {
  const alerts = [];
  const temp = currentWeather?.temperature || 25;
  const feelsLike = currentWeather?.feels_like || 25;
  const windKmh = (currentWeather?.wind_speed || 0) * 3.6;
  const humidity = currentWeather?.humidity || 50;
  const visibility = currentWeather?.visibility || 10000;
  const aqi = aqiData?.aqi || 1;
  const condition = currentWeather?.weather_condition || "Clear";

  // Heatwave
  if (feelsLike > 45) {
    alerts.push({ severity: "high", title: "Extreme Heatwave Alert", description: `Feels-like temperature of ${feelsLike.toFixed(0)}°C in ${selectedCity} — classified as extreme heat event. Immediate action: Stay indoors, avoid outdoor exposure between 10 AM–5 PM. Risk of heat stroke is very high.` });
  } else if (feelsLike > 40) {
    alerts.push({ severity: "high", title: "Heatwave Warning", description: `${selectedCity} is under heatwave conditions (feels like ${feelsLike.toFixed(0)}°C). High risk of heat exhaustion. Limit outdoor activity and increase fluid intake significantly.` });
  } else if (temp > 38) {
    alerts.push({ severity: "medium", title: "Heat Advisory", description: `Above-normal temperatures (${temp.toFixed(0)}°C) detected in ${selectedCity}. Elderly and children are at elevated risk. Ensure adequate cooling and hydration.` });
  }

  // Dust/sandstorm
  if (windKmh > 55 && humidity < 30) {
    alerts.push({ severity: "high", title: "Dust Storm Warning", description: `Severe dust storm conditions in ${selectedCity}: wind at ${windKmh.toFixed(0)} km/h with critically low humidity (${humidity}%). Stay indoors, seal windows, avoid driving. Wear N95 mask if outdoor exposure is unavoidable.` });
  } else if (windKmh > 35 && humidity < 40) {
    alerts.push({ severity: "medium", title: "Blowing Dust Advisory", description: `Wind-driven dust likely in ${selectedCity} (${windKmh.toFixed(0)} km/h, ${humidity}% humidity). Poor visibility possible on highways. Cover nose and mouth outdoors.` });
  }

  // Storm
  if (windKmh > 65) {
    alerts.push({ severity: "high", title: "Severe Storm Warning", description: `Dangerous wind speeds of ${windKmh.toFixed(0)} km/h recorded in ${selectedCity}. Power outages and structural damage possible. Avoid all non-essential travel and stay away from trees and power lines.` });
  } else if (windKmh > 45 && (condition === "Thunderstorm" || condition === "Rain")) {
    alerts.push({ severity: "high", title: "Thunderstorm Alert", description: `Thunderstorm with strong winds (${windKmh.toFixed(0)} km/h) active in ${selectedCity}. Flash flooding possible in low-lying areas. Do not shelter under trees.` });
  }

  // AQI
  if (aqi >= 5) {
    alerts.push({ severity: "high", title: "Hazardous Air Quality", description: `AQI Level 5 (Very Poor) in ${selectedCity}. PM2.5: ${aqiData?.pm2_5} μg/m³ — far exceeding WHO safe limits. Avoid all outdoor exposure. N95/N99 mask mandatory if going outside. Vulnerable groups should seek immediate shelter.` });
  } else if (aqi === 4) {
    alerts.push({ severity: "high", title: "Unhealthy Air Quality Alert", description: `Air quality classified as 'Poor' (AQI 4) in ${selectedCity}. PM2.5 at ${aqiData?.pm2_5} μg/m³ poses serious health risk. People with respiratory/cardiovascular conditions must avoid outdoor activity.` });
  } else if (aqi === 3) {
    alerts.push({ severity: "medium", title: "Moderate Pollution Advisory", description: `AQI Moderate (Level 3) in ${selectedCity}. Sensitive groups — elderly, children, asthma patients — should limit outdoor exposure during peak pollution hours (morning and evening).` });
  }

  // Fog
  if (visibility < 500) {
    alerts.push({ severity: "high", title: "Dense Fog Warning", description: `Visibility critically reduced to ${(visibility/1000).toFixed(2)} km in ${selectedCity}. Dense fog warning in effect. Air and road transport severely affected. Do not drive without fog lights.` });
  } else if (visibility < 1500 && humidity > 85) {
    alerts.push({ severity: "medium", title: "Fog Advisory", description: `Visibility reduced to ${(visibility/1000).toFixed(1)} km in ${selectedCity} due to fog or mist. Morning commuters should allow extra travel time.` });
  }

  // Heavy rain
  if (condition === "Rain" && humidity > 85) {
    alerts.push({ severity: "medium", title: "Heavy Rainfall Advisory", description: `Active rainfall detected in ${selectedCity} with humidity at ${humidity}%. Monitor for water-logging in low-lying areas. Keep emergency contacts ready.` });
  }

  // If no alerts, show all clear
  if (alerts.length === 0) {
    alerts.push({ severity: "info", title: "Atmospheric Conditions Stable", description: `No significant weather threats detected for ${selectedCity}. Current conditions are within safe parameters. Standard weather precautions apply.` });
  }

  return alerts;
}

export default function AIWeatherAlerts({ forecast, selectedCity, currentWeather, aqiData }) {
  const [aiAlerts, setAiAlerts] = useState([]);
  const [ruleAlerts, setRuleAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState(false);

  // Always generate rule-based alerts immediately
  useEffect(() => {
    if (currentWeather) {
      const instant = generateRuleAlerts(forecast, currentWeather, aqiData, selectedCity);
      setRuleAlerts(instant);
    }
  }, [currentWeather, aqiData, selectedCity, forecast]);

  // Enhance with AI after delay
  useEffect(() => {
    const forecastArr = Array.isArray(forecast) ? forecast : (forecast?.items || []);
    if (forecastArr.length > 0) {
      const timer = setTimeout(() => analyzeForecast(), 15000);
      return () => clearTimeout(timer);
    }
  }, [forecast, selectedCity]);

  const analyzeForecast = async () => {
    if (!API_KEY) return;

    const cacheKey = `alerts_v2_${selectedCity}_${new Date().getHours()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setAiAlerts(JSON.parse(cached));
        setAiMode(true);
      } catch {}
      return;
    }

    const minuteKey = `ai_alerts_calls_${new Date().getMinutes()}`;
    const minuteCalls = parseInt(localStorage.getItem(minuteKey) || "0");
    if (minuteCalls >= 3) return;

    setLoading(true);
    try {
      const forecastArr = Array.isArray(forecast) ? forecast : (forecast?.items || []);
      const prompt = `
Analyze this 5-day weather forecast for ${selectedCity || "India"}: ${JSON.stringify(forecastArr.slice(0, 15))}.
Also consider current conditions: ${JSON.stringify(currentWeather)}.

Identify 2-4 specific forecast-based weather alerts for the coming days.
If conditions are generally stable, return a single "All Clear" confirmation.

Return a JSON array: [{"severity": "high|medium|low|info", "title": "...", "description": "..."}]
Make alerts specific — mention dates, conditions, affected groups, and exact values.
Severity: high (red), medium (orange), low (yellow), info (blue).
Return ONLY the JSON array.
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 800 },
          }),
        }
      );

      if (!response.ok) throw new Error(`API ${response.status}`);

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Empty AI response");

      let result;
      try { result = JSON.parse(rawText); } catch { return; }

      setAiAlerts(result);
      setAiMode(true);
      sessionStorage.setItem(cacheKey, JSON.stringify(result));
      localStorage.setItem(minuteKey, (minuteCalls + 1).toString());
    } catch (err) {
      console.error("AI Alert Error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const SEVERITY_STYLES = {
    high:   { bg: "rgba(239,68,68,0.12)",   border: "#EF4444", badgeBg: "#EF444420", badgeText: "#EF4444" },
    medium: { bg: "rgba(251,191,36,0.10)",  border: "#FBBF24", badgeBg: "#FBBF2420", badgeText: "#FBBF24" },
    low:    { bg: "rgba(34,197,94,0.10)",   border: "#22C55E", badgeBg: "#22C55E20", badgeText: "#22C55E" },
    info:   { bg: "rgba(56,189,248,0.10)",  border: "#38BDF8", badgeBg: "#38BDF820", badgeText: "#38BDF8" },
  };

  const allAlerts = aiMode && aiAlerts.length > 0 ? [...ruleAlerts, ...aiAlerts] : ruleAlerts;
  const hasHighAlert = allAlerts.some(a => a.severity === "high");

  return (
    <div className="ai-alerts-container-v2 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1" style={{ borderRadius: '24px' }}>
      <div className="alerts-header-v2">
        <div className="alerts-header-left">
          {hasHighAlert ? (
            <AlertTriangle className="alert-header-icon high-pulse" size={18} />
          ) : (
            <Shield className="alert-header-icon" size={18} />
          )}
          <h4>Emergency Alert System</h4>
          <Sparkles size={12} className="ai-sparkle" />
        </div>
        <span className="alerts-mode-tag">
          {loading ? "🔄 Scanning…" : aiMode ? "✨ AI + Rule-Based" : "⚡ Real-Time Rules"}
        </span>
      </div>

      <div className="alerts-list-v2">
        <AnimatePresence>
          {allAlerts.map((alert, index) => {
            const style = SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.info;
            return (
              <motion.div
                key={`${alert.title}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08 }}
                className="ai-alert-item-v2 shadow-sm hover:shadow-md transition-all duration-300"
                style={{ background: style.bg, borderLeft: `4px solid ${style.border}`, borderRadius: '16px' }}
              >
                <div className="alert-item-header">
                  <div className="alert-indicator-v2" style={{ background: style.border }} />
                  <div className="alert-title-v2">{alert.title}</div>
                  <span className="alert-severity-badge" style={{ background: style.badgeBg, color: style.badgeText }}>
                    {alert.severity.toUpperCase()}
                  </span>
                </div>
                <p className="alert-desc-v2">{alert.description}</p>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {loading && (
          <motion.div className="alert-skeleton-v2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Sparkles size={12} /> Scanning 5-day forecast for atmospheric threats…
          </motion.div>
        )}
      </div>
    </div>
  );
}
