import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Thermometer, Wind, Droplets, Sun, CloudRain } from "lucide-react";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export default function AIWeatherInsights({ selectedCity, currentWeather, forecast }) {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedCity && currentWeather) {
      // Reduce delay slightly for better UX while staying safe
      const timer = setTimeout(() => {
        generateInsight();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [selectedCity, currentWeather]);

  const generateInsight = async () => {
    if (!API_KEY) {
      setError("Gemini API key not configured. Add VITE_GEMINI_API_KEY to your .env file.");
      return;
    }
    
    // Check session cache
    const cacheKey = `insight_${selectedCity}_${new Date().getHours()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      setInsight(cached);
      return;
    }

    const minuteKey = `ai_insights_calls_${new Date().getMinutes()}`;
    const minuteCalls = parseInt(localStorage.getItem(minuteKey) || "0");
    if (minuteCalls >= 5) {
      setError("AI insights quota reached for this minute. Will resume shortly.");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // 🛠 FIX: Extract items array from forecast object if needed
      const forecastArray = Array.isArray(forecast) ? forecast : (forecast?.items || []);
      const prompt = `
        You are an advanced weather AI analyst. 
        Provide a concise, professional, yet engaging weather summary for ${selectedCity}.
        Current Data: ${JSON.stringify(currentWeather)}.
        Forecast Data (next few days): ${JSON.stringify(forecastArray.slice(0, 8))}.
        
        Focus on:
        1. A "Vibe Check" (how it feels outside).
        2. Key atmospheric trends (temperature, humidity, wind).
        3. A helpful recommendation (clothing or activities).
        Keep it under 100 words. Use a professional and encouraging tone.
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 250, temperature: 0.7 }
          }),
        }
      );

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody?.error?.message || `API error ${response.status}`);
      }
      
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Weather insights unavailable.";
      setInsight(text);
      sessionStorage.setItem(cacheKey, text);
      
      // Update rate limit tracker
      localStorage.setItem(minuteKey, (minuteCalls + 1).toString());
    } catch (err) {
      console.error("AI Insight Error:", err.message || err.toString());
      setError(`AI Error: ${err.message || "Unable to reach Gemini API. Check your network or API quota."}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      className="ai-insights-card glass-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="insights-header">
        <div className="insights-title-group">
          <Sparkles className="insights-icon-sparkle" size={18} />
          <h3>AI Atmospheric Insights</h3>
        </div>
        {loading && <div className="loading-dots"><span></span><span></span><span></span></div>}
      </div>

      <div className="insights-content">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="insight-placeholder"
            >
              Analyzing atmospheric patterns and synthesizing data...
            </motion.div>
          ) : error ? (
            <motion.div 
              key="error"
              className="insight-error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {error}
            </motion.div>
          ) : (
            <motion.div 
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="insight-text"
            >
              {insight}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="insights-footer">
        <div className="insight-metric">
          <Thermometer size={14} />
          <span>{currentWeather?.temperature}°C</span>
        </div>
        <div className="insight-metric">
          <Droplets size={14} />
          <span>{currentWeather?.humidity}%</span>
        </div>
        <div className="insight-metric">
          <Wind size={14} />
          <span>{currentWeather?.wind_speed} km/h</span>
        </div>
      </div>
    </motion.div>
  );
}
