import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Thermometer, Wind, Droplets, AlertTriangle, Heart, Leaf, Shield, Sun, MapPin, Activity } from "lucide-react";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const CATEGORY_META = {
  heat_stress:         { icon: Thermometer,   color: "#EF4444", label: "Heat Stress Alert",        emoji: "🌡️" },
  outdoor_activity:    { icon: Sun,            color: "#FBBF24", label: "Outdoor Activity Guide",   emoji: "🏃" },
  air_quality:         { icon: Wind,           color: "#A855F7", label: "Air Quality Advisory",     emoji: "🌫️" },
  travel_advisory:     { icon: MapPin,         color: "#3B82F6", label: "Travel Advisory",          emoji: "🚗" },
  hydration:           { icon: Droplets,       color: "#06B6D4", label: "Hydration Warning",        emoji: "💧" },
  farming:             { icon: Leaf,           color: "#34D399", label: "Agricultural Advisory",    emoji: "🌾" },
  respiratory:         { icon: Heart,          color: "#EC4899", label: "Respiratory Health",       emoji: "🫁" },
  general:             { icon: Shield,         color: "#64748B", label: "General Advisory",         emoji: "🛡️" },
};

const SEVERITY_COLORS = {
  high:   { bg: "rgba(239,68,68,0.1)",   text: "#EF4444",  label: "HIGH" },
  medium: { bg: "rgba(251,191,36,0.1)",  text: "#FBBF24",  label: "MODERATE" },
  low:    { bg: "rgba(34,197,94,0.1)",   text: "#34D399",  label: "LOW" },
  info:   { bg: "rgba(56,189,248,0.1)",  text: "#38BDF8",  label: "INFO" },
};

function generateFallbackInsights(currentWeather, aqiData, city) {
  const insights = [];
  const temp = currentWeather?.temperature || 25;
  const feels = currentWeather?.feels_like || 25;
  const humidity = currentWeather?.humidity || 50;
  const wind = (currentWeather?.wind_speed || 0) * 3.6;
  const aqi = aqiData?.aqi || 1;
  const pm25 = aqiData?.pm2_5 || 10;
  const visibility = currentWeather?.visibility || 10000;

  if (feels > 42) {
    insights.push({ category: "heat_stress", severity: "high", message: `Extreme heat stress detected in ${city}. Feels-like temperature of ${feels.toFixed(0)}°C poses severe risk. Avoid outdoor exposure between 11 AM–4 PM. Stay in air-conditioned environments.` });
  } else if (feels > 36) {
    insights.push({ category: "heat_stress", severity: "medium", message: `Elevated heat stress in ${city}. Feels-like ${feels.toFixed(0)}°C with ${humidity}% humidity creates uncomfortable conditions. Limit exertion and take breaks in shade.` });
  } else if (feels > 30) {
    insights.push({ category: "heat_stress", severity: "low", message: `Moderate warmth in ${city}. Feels-like ${feels.toFixed(0)}°C — comfortable for short outdoor activities with adequate hydration.` });
  }

  const hour = new Date().getHours();
  const goodWindow = feels < 32 && humidity < 70 && wind < 30;
  insights.push({
    category: "outdoor_activity",
    severity: goodWindow ? "info" : "medium",
    message: goodWindow
      ? `Conditions in ${city} are suitable for outdoor activities. ${hour < 10 || hour > 17 ? "Current hours are ideal." : "Morning (6–9 AM) and evening (5–8 PM) windows are recommended."} UV exposure is ${temp > 30 ? "high" : "moderate"} — apply sunscreen.`
      : `Outdoor activities in ${city} should be planned carefully. Current conditions (${feels.toFixed(0)}°C feels-like, ${humidity}% humidity) are demanding. Prefer early morning hours.`,
  });

  if (aqi >= 4) {
    insights.push({ category: "air_quality", severity: "high", message: `Air quality in ${city} is ${aqiData?.category} (AQI ${aqi}). PM2.5 at ${pm25} μg/m³ is well above WHO guidelines. Avoid outdoor exposure. Use N95 masks if commuting.` });
  } else if (aqi === 3) {
    insights.push({ category: "air_quality", severity: "medium", message: `Moderate air pollution in ${city}. PM2.5 at ${pm25} μg/m³ — sensitive groups (elderly, children, respiratory patients) should limit outdoor time.` });
  } else {
    insights.push({ category: "air_quality", severity: "info", message: `Air quality in ${city} is ${aqiData?.category || "Good"} (AQI ${aqi}). PM2.5 at ${pm25} μg/m³ is within acceptable limits. Outdoor air is safe for general activities.` });
  }

  if (visibility < 1000) {
    insights.push({ category: "travel_advisory", severity: "high", message: `Dense fog warning for ${city}. Visibility reduced to ${(visibility/1000).toFixed(2)} km. Drive with fog lights, avoid high-speed travel. Flights and trains may be delayed.` });
  } else if (wind > 50) {
    insights.push({ category: "travel_advisory", severity: "high", message: `Strong winds of ${wind.toFixed(0)} km/h detected in ${city}. Avoid motorcycles and vulnerable vehicles. Bridge and highway travel poses elevated risk.` });
  } else {
    insights.push({ category: "travel_advisory", severity: "info", message: `Travel conditions in ${city} are generally safe. Visibility at ${(visibility/1000).toFixed(1)} km. Wind speeds ${wind.toFixed(0)} km/h — standard precautions apply.` });
  }

  const heatIndex = temp + (humidity - 40) * 0.1;
  if (heatIndex > 35) {
    insights.push({ category: "hydration", severity: "high", message: `Critical hydration advisory for ${city}. Heat-humidity combination (${temp.toFixed(0)}°C + ${humidity}% RH) demands intake of 3–4 litres of water per day. Watch for dizziness and dark urine as early dehydration signs.` });
  } else if (heatIndex > 28) {
    insights.push({ category: "hydration", severity: "medium", message: `Stay well-hydrated in ${city}. Drink at least 2–3 litres of water today. Avoid sugary drinks and alcohol in current heat conditions.` });
  }

  return insights;
}

function InsightCard({ insight, index }) {
  const meta = CATEGORY_META[insight.category] || CATEGORY_META.general;
  const severityStyle = SEVERITY_COLORS[insight.severity] || SEVERITY_COLORS.info;
  const Icon = meta.icon;

  return (
    <motion.div
      className="relative overflow-hidden group shadow-[0_4px_20px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.2)] transition-all duration-500"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: "easeOut" }}
      style={{ 
        background: 'rgba(255, 255, 255, 0.03)', 
        borderLeft: `4px solid ${severityStyle.text}`, 
        borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: '16px',
        padding: '16px'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-inner" style={{ background: `${meta.color}15`, color: meta.color, border: `1px solid ${meta.color}20` }}>
            <Icon size={14} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{meta.emoji}</span>
            <span className="text-sm font-bold text-blue-100/90 tracking-tight">{meta.label}</span>
          </div>
        </div>
        <div className="px-2.5 py-1 rounded-lg text-[10px] font-black tracking-widest border" style={{ background: `${severityStyle.text}10`, color: severityStyle.text, borderColor: `${severityStyle.text}30` }}>
          {severityStyle.label}
        </div>
      </div>
      <p className="text-sm text-blue-100/70 leading-relaxed relative z-10 font-medium">
        {insight.message}
      </p>
    </motion.div>
  );
}

export default function AIWeatherInsights({ selectedCity, currentWeather, forecast, aqiData }) {
  const [aiInsights, setAiInsights] = useState([]);
  const [fallbackInsights, setFallbackInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedCity && currentWeather) {
      const fb = generateFallbackInsights(currentWeather, aqiData, selectedCity);
      setFallbackInsights(fb);
    }
  }, [selectedCity, currentWeather, aqiData]);

  useEffect(() => {
    if (selectedCity && currentWeather) {
      const timer = setTimeout(() => generateAIInsights(), 4000);
      return () => clearTimeout(timer);
    }
  }, [selectedCity, currentWeather]);

  const generateAIInsights = async () => {
    if (!API_KEY) return;

    const cacheKey = `ai_insights_v3_${selectedCity}_${new Date().getHours()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setAiInsights(JSON.parse(cached));
        setAiMode(true);
      } catch {}
      return;
    }

    setLoading(true);
    try {
      const forecastArr = Array.isArray(forecast) ? forecast : (forecast?.items || []);
      const prompt = `
You are an expert atmospheric intelligence system. Analyze weather for ${selectedCity}, India.
Data: ${currentWeather.temperature}°C, Feels like: ${currentWeather.feels_like}°C, Humidity: ${currentWeather.humidity}%, Wind: ${(currentWeather.wind_speed * 3.6).toFixed(1)} km/h, Condition: ${currentWeather.weather_condition}, AQI: ${aqiData?.aqi}.

Return a JSON array of 5-7 objects with:
- "category": [heat_stress, outdoor_activity, air_quality, travel_advisory, hydration, farming, respiratory]
- "severity": [high, medium, low, info]
- "message": specific actionable advisory (60-80 words).

Return ONLY the JSON array.
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1000 },
          }),
        }
      );

      if (!response.ok) throw new Error("API failed");
      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = JSON.parse(rawText);

      setAiInsights(parsed);
      setAiMode(true);
      sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
    } catch (err) {
      console.error("AI Insights error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const displayInsights = aiMode && aiInsights.length > 0 ? aiInsights : fallbackInsights;

  return (
    <motion.div
      className="relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl p-6"
      style={{ borderRadius: '24px' }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.005 }}
      transition={{ duration: 0.6 }}
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-[100px] -mr-32 -mt-32 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px] -ml-32 -mb-32 pointer-events-none" />

      <div className="flex justify-between items-center mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-500/10 rounded-xl text-orange-400 border border-orange-500/20 shadow-lg shadow-orange-500/5">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="text-white font-bold text-xl tracking-tight">Atmospheric Insights Engine</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <div className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-blue-400 animate-pulse' : 'bg-emerald-400'}`} />
              <p className="text-blue-200/50 text-[10px] font-black uppercase tracking-widest">
                {loading ? "Synthesizing Patterns…" : aiMode ? "Deep Neural Analysis Active" : "Heuristic Real-Time Intelligence"}
              </p>
            </div>
          </div>
        </div>
        {loading && <Activity size={16} className="text-blue-400 animate-spin opacity-50" />}
      </div>

      <div className="flex gap-2 mb-6 relative z-10 overflow-x-auto pb-1 scrollbar-hide">
        {[
          { icon: Thermometer, val: `${currentWeather?.temperature?.toFixed(1)}°C`, col: "text-orange-400" },
          { icon: Droplets, val: `${currentWeather?.humidity}%`, col: "text-blue-400" },
          { icon: Wind, val: `${((currentWeather?.wind_speed || 0) * 3.6).toFixed(0)} km/h`, col: "text-indigo-400" },
          { icon: AlertTriangle, val: `AQI ${aqiData?.aqi || '--'}`, col: "text-rose-400" },
        ].map((m, i) => (
          <div key={i} className="flex items-center gap-2 bg-white/5 border border-white/5 px-3 py-1.5 rounded-xl whitespace-nowrap">
            <m.icon size={12} className={m.col} />
            <span className="text-xs font-bold text-white/80">{m.val}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10 relative z-10">
        <AnimatePresence mode="popLayout">
          {displayInsights.length > 0 ? (
            displayInsights.map((insight, index) => (
              <InsightCard key={`${insight.category}-${index}`} insight={insight} index={index} />
            ))
          ) : (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 text-center">
              <div className="inline-block p-4 bg-white/5 rounded-2xl border border-white/5 animate-pulse text-blue-200/30 text-sm font-bold uppercase tracking-widest">
                Deciphering local climate patterns…
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {displayInsights.some(i => i.severity === "high") && (
        <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 relative z-10">
          <div className="p-2 bg-rose-500/20 rounded-lg text-rose-400">
            <AlertTriangle size={16} />
          </div>
          <p className="text-xs font-bold text-rose-200/80 uppercase tracking-wider">
            Critical atmospheric risk detected. Review high-severity advisories.
          </p>
        </div>
      )}
    </motion.div>
  );
}

