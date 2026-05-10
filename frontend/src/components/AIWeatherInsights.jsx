import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Thermometer, Wind, Droplets, AlertTriangle, Heart, Leaf, Shield, Sun, MapPin } from "lucide-react";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const CATEGORY_META = {
  heat_stress:         { icon: Thermometer,   color: "#EF4444", label: "Heat Stress Alert",        emoji: "🌡️" },
  outdoor_activity:    { icon: Sun,            color: "#F59E0B", label: "Outdoor Activity Guide",   emoji: "🏃" },
  air_quality:         { icon: Wind,           color: "#8B5CF6", label: "Air Quality Advisory",     emoji: "🌫️" },
  travel_advisory:     { icon: MapPin,         color: "#3B82F6", label: "Travel Advisory",          emoji: "🚗" },
  hydration:           { icon: Droplets,       color: "#06B6D4", label: "Hydration Warning",        emoji: "💧" },
  farming:             { icon: Leaf,           color: "#22C55E", label: "Agricultural Advisory",    emoji: "🌾" },
  respiratory:         { icon: Heart,          color: "#EC4899", label: "Respiratory Health",       emoji: "🫁" },
  general:             { icon: Shield,         color: "#64748B", label: "General Advisory",         emoji: "🛡️" },
};

const SEVERITY_COLORS = {
  high:   { bg: "rgba(239,68,68,0.12)",   text: "#EF4444",  label: "HIGH" },
  medium: { bg: "rgba(251,191,36,0.12)",  text: "#FBBF24",  label: "MODERATE" },
  low:    { bg: "rgba(34,197,94,0.12)",   text: "#22C55E",  label: "LOW" },
  info:   { bg: "rgba(56,189,248,0.12)",  text: "#38BDF8",  label: "INFO" },
};

// Rule-based fallback insights (runs instantly without API)
function generateFallbackInsights(currentWeather, aqiData, city) {
  const insights = [];
  const temp = currentWeather?.temperature || 25;
  const feels = currentWeather?.feels_like || 25;
  const humidity = currentWeather?.humidity || 50;
  const wind = (currentWeather?.wind_speed || 0) * 3.6;
  const aqi = aqiData?.aqi || 1;
  const pm25 = aqiData?.pm2_5 || 10;
  const visibility = currentWeather?.visibility || 10000;

  // Heat stress
  if (feels > 42) {
    insights.push({ category: "heat_stress", severity: "high", message: `Extreme heat stress detected in ${city}. Feels-like temperature of ${feels.toFixed(0)}°C poses severe risk. Avoid outdoor exposure between 11 AM–4 PM. Stay in air-conditioned environments.` });
  } else if (feels > 36) {
    insights.push({ category: "heat_stress", severity: "medium", message: `Elevated heat stress in ${city}. Feels-like ${feels.toFixed(0)}°C with ${humidity}% humidity creates uncomfortable conditions. Limit exertion and take breaks in shade.` });
  } else if (feels > 30) {
    insights.push({ category: "heat_stress", severity: "low", message: `Moderate warmth in ${city}. Feels-like ${feels.toFixed(0)}°C — comfortable for short outdoor activities with adequate hydration.` });
  }

  // Outdoor activity
  const hour = new Date().getHours();
  const goodWindow = feels < 32 && humidity < 70 && wind < 30;
  insights.push({
    category: "outdoor_activity",
    severity: goodWindow ? "info" : "medium",
    message: goodWindow
      ? `Conditions in ${city} are suitable for outdoor activities. ${hour < 10 || hour > 17 ? "Current hours are ideal." : "Morning (6–9 AM) and evening (5–8 PM) windows are recommended."} UV exposure is ${temp > 30 ? "high" : "moderate"} — apply sunscreen.`
      : `Outdoor activities in ${city} should be planned carefully. Current conditions (${feels.toFixed(0)}°C feels-like, ${humidity}% humidity) are demanding. Prefer early morning hours.`,
  });

  // Air quality
  if (aqi >= 4) {
    insights.push({ category: "air_quality", severity: "high", message: `Air quality in ${city} is ${aqiData?.category} (AQI ${aqi}). PM2.5 at ${pm25} μg/m³ is well above WHO guidelines. Avoid outdoor exposure. Use N95 masks if commuting.` });
  } else if (aqi === 3) {
    insights.push({ category: "air_quality", severity: "medium", message: `Moderate air pollution in ${city}. PM2.5 at ${pm25} μg/m³ — sensitive groups (elderly, children, respiratory patients) should limit outdoor time.` });
  } else {
    insights.push({ category: "air_quality", severity: "info", message: `Air quality in ${city} is ${aqiData?.category || "Good"} (AQI ${aqi}). PM2.5 at ${pm25} μg/m³ is within acceptable limits. Outdoor air is safe for general activities.` });
  }

  // Travel advisory
  if (visibility < 1000) {
    insights.push({ category: "travel_advisory", severity: "high", message: `Dense fog warning for ${city}. Visibility reduced to ${(visibility/1000).toFixed(2)} km. Drive with fog lights, avoid high-speed travel. Flights and trains may be delayed.` });
  } else if (wind > 50) {
    insights.push({ category: "travel_advisory", severity: "high", message: `Strong winds of ${wind.toFixed(0)} km/h detected in ${city}. Avoid motorcycles and vulnerable vehicles. Bridge and highway travel poses elevated risk.` });
  } else {
    insights.push({ category: "travel_advisory", severity: "info", message: `Travel conditions in ${city} are generally safe. Visibility at ${(visibility/1000).toFixed(1)} km. Wind speeds ${wind.toFixed(0)} km/h — standard precautions apply.` });
  }

  // Hydration
  const heatIndex = temp + (humidity - 40) * 0.1;
  if (heatIndex > 35) {
    insights.push({ category: "hydration", severity: "high", message: `Critical hydration advisory for ${city}. Heat-humidity combination (${temp.toFixed(0)}°C + ${humidity}% RH) demands intake of 3–4 litres of water per day. Watch for dizziness and dark urine as early dehydration signs.` });
  } else if (heatIndex > 28) {
    insights.push({ category: "hydration", severity: "medium", message: `Stay well-hydrated in ${city}. Drink at least 2–3 litres of water today. Avoid sugary drinks and alcohol in current heat conditions.` });
  }

  // Farming / agriculture
  const month = new Date().getMonth();
  const isKharif = month >= 5 && month <= 9;
  const isRabi = month >= 10 || month <= 2;
  insights.push({
    category: "farming",
    severity: "info",
    message: isKharif
      ? `${city} region is in the Kharif crop season. Current humidity at ${humidity}% ${humidity > 80 ? "raises disease and fungal infection risk — monitor crops closely." : "is suitable for crop growth."} ${wind > 20 ? "Strong winds may cause lodging in tall crops." : ""}`
      : isRabi
        ? `Rabi season advisory for ${city}. Temperature at ${temp.toFixed(0)}°C is ${temp < 10 ? "near frost risk — protect winter crops." : "suitable for wheat and mustard growth."} Moisture levels ${humidity < 40 ? "are low — irrigation may be needed." : "are adequate."}`
        : `Inter-season period in ${city}. Monitor soil moisture levels. Ideal for land preparation and sowing planning.`,
  });

  // Respiratory
  if (aqi >= 3 || pm25 > 25) {
    insights.push({
      category: "respiratory",
      severity: aqi >= 4 ? "high" : "medium",
      message: `Respiratory risk elevated in ${city}. PM2.5 at ${pm25} μg/m³ — people with asthma, COPD, or cardiovascular conditions should take extra precautions. Keep inhalers accessible. Avoid strenuous outdoor exercise.`,
    });
  }

  return insights;
}

function InsightCard({ insight, index }) {
  const meta = CATEGORY_META[insight.category] || CATEGORY_META.general;
  const severityStyle = SEVERITY_COLORS[insight.severity] || SEVERITY_COLORS.info;
  const Icon = meta.icon;

  return (
    <motion.div
      className="insight-card-rich shadow-sm hover:shadow-md transition-all duration-300"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      style={{ background: severityStyle.bg, borderLeft: `4px solid ${severityStyle.text}`, borderRadius: '16px' }}
    >
      <div className="insight-card-header">
        <div className="insight-card-icon" style={{ background: `${meta.color}20`, color: meta.color }}>
          <Icon size={14} />
        </div>
        <div className="insight-card-title-group">
          <span className="insight-card-emoji">{meta.emoji}</span>
          <span className="insight-card-label">{meta.label}</span>
        </div>
        <span className="insight-severity-badge" style={{ background: `${severityStyle.text}20`, color: severityStyle.text }}>
          {severityStyle.label}
        </span>
      </div>
      <p className="insight-card-message">{insight.message}</p>
    </motion.div>
  );
}

export default function AIWeatherInsights({ selectedCity, currentWeather, forecast, aqiData }) {
  const [aiInsights, setAiInsights] = useState([]);
  const [fallbackInsights, setFallbackInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState(false);
  const [error, setError] = useState(null);

  // Always generate rule-based insights immediately
  useEffect(() => {
    if (selectedCity && currentWeather) {
      const fb = generateFallbackInsights(currentWeather, aqiData, selectedCity);
      setFallbackInsights(fb);
    }
  }, [selectedCity, currentWeather, aqiData]);

  // Then try to enrich with Gemini
  useEffect(() => {
    if (selectedCity && currentWeather) {
      const timer = setTimeout(() => generateAIInsights(), 4000);
      return () => clearTimeout(timer);
    }
  }, [selectedCity, currentWeather]);

  const generateAIInsights = async () => {
    if (!API_KEY) return;

    const cacheKey = `ai_insights_v2_${selectedCity}_${new Date().getHours()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setAiInsights(JSON.parse(cached));
        setAiMode(true);
      } catch {}
      return;
    }

    const minuteKey = `ai_insights_calls_${new Date().getMinutes()}`;
    const minuteCalls = parseInt(localStorage.getItem(minuteKey) || "0");
    if (minuteCalls >= 4) return;

    setLoading(true);
    setError(null);
    try {
      const forecastArr = Array.isArray(forecast) ? forecast : (forecast?.items || []);
      const prompt = `
You are an expert atmospheric intelligence system. Analyze the following weather data for ${selectedCity}, India and generate 5-7 specific, actionable advisory cards.

Weather data:
- Temperature: ${currentWeather.temperature}°C, Feels like: ${currentWeather.feels_like}°C
- Humidity: ${currentWeather.humidity}%, Wind: ${(currentWeather.wind_speed * 3.6).toFixed(1)} km/h
- Condition: ${currentWeather.weather_condition} — ${currentWeather.weather_description}
- AQI: ${aqiData?.aqi} (${aqiData?.category}), PM2.5: ${aqiData?.pm2_5} μg/m³, PM10: ${aqiData?.pm10} μg/m³
- Visibility: ${((currentWeather.visibility || 10000)/1000).toFixed(1)} km
- Next 24h forecast: ${JSON.stringify(forecastArr.slice(0, 8))}

Return a JSON array. Each object must have:
- "category": one of [heat_stress, outdoor_activity, air_quality, travel_advisory, hydration, farming, respiratory]
- "severity": one of [high, medium, low, info]
- "message": a specific, detailed advisory mentioning ${selectedCity} and exact values (60-100 words)

Make messages scientifically specific — mention actual measured values, mention time windows, mention population groups at risk.
Return ONLY the JSON array, no markdown.
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1200 },
          }),
        }
      );

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody?.error?.message || `API ${response.status}`);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Empty AI response");

      let parsed;
      try { parsed = JSON.parse(rawText); } catch { throw new Error("Could not parse AI response"); }

      setAiInsights(parsed);
      setAiMode(true);
      sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
      localStorage.setItem(minuteKey, (minuteCalls + 1).toString());
    } catch (err) {
      console.error("AI Insights v2 error:", err.message);
      setError(err.message);
      // Silently fall back to rule-based
    } finally {
      setLoading(false);
    }
  };

  const displayInsights = aiMode && aiInsights.length > 0 ? aiInsights : fallbackInsights;

  return (
    <motion.div
      className="ai-insights-card-v2 glass-panel shadow-lg hover:shadow-xl transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.5 }}
      style={{ borderRadius: '24px' }}
    >
      <div className="insights-header-v2">
        <div className="insights-title-group-v2">
          <Sparkles className="insights-icon-sparkle" size={18} />
          <div>
            <h3>AI Weather Insights Engine</h3>
            <p className="insights-mode-tag">
              {loading ? "🔄 Consulting AI…" : aiMode ? "✨ AI-Enhanced Analysis" : "⚡ Rule-Based Real-Time Analysis"}
            </p>
          </div>
        </div>
        {loading && <div className="loading-dots"><span /><span /><span /></div>}
      </div>

      <div className="insights-metrics-strip">
        <div className="insight-metric"><Thermometer size={13} /><span>{currentWeather?.temperature?.toFixed(1)}°C</span></div>
        <div className="insight-metric"><Droplets size={13} /><span>{currentWeather?.humidity}%</span></div>
        <div className="insight-metric"><Wind size={13} /><span>{((currentWeather?.wind_speed || 0) * 3.6).toFixed(0)} km/h</span></div>
        {aqiData && <div className="insight-metric"><AlertTriangle size={13} /><span>AQI {aqiData.aqi} — {aqiData.category}</span></div>}
      </div>

      <div className="insights-cards-grid">
        <AnimatePresence mode="wait">
          {displayInsights.length > 0 ? (
            displayInsights.map((insight, index) => (
              <InsightCard key={`${insight.category}-${index}`} insight={insight} index={index} />
            ))
          ) : (
            <motion.div key="loading-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="insight-placeholder">
              Analyzing atmospheric patterns for {selectedCity}…
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="insights-footer-v2">
        {displayInsights.filter(i => i.severity === "high").length > 0 && (
          <div className="insights-alert-summary">
            ⚠️ {displayInsights.filter(i => i.severity === "high").length} high-severity advisory active for {selectedCity}
          </div>
        )}
      </div>
    </motion.div>
  );
}
