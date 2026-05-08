import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shirt, Sparkles } from "lucide-react";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export default function OutfitRecommender({ weather, selectedCity }) {
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (weather) {
      // Significantly stagger API calls to avoid 5 RPM limit
      const timer = setTimeout(() => {
        fetchAIRecommendation();
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [weather]);

  const fetchAIRecommendation = async () => {
    if (!API_KEY) return;
    
    // Session Cache
    const cacheKey = `outfit_${selectedCity}_${new Date().getHours()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      setRecommendation(JSON.parse(cached));
      return;
    }

    const minuteKey = `ai_outfit_calls_${new Date().getMinutes()}`;
    const minuteCalls = parseInt(localStorage.getItem(minuteKey) || "0");
    if (minuteCalls >= 5) return;

    setLoading(true);
    try {
      const prompt = `
        Based on the current weather in ${selectedCity || "India"}:
        Temp: ${weather.temperature}°C, 
        Condition: ${weather.weather_condition}, 
        Humidity: ${weather.humidity}%, 
        Wind: ${weather.wind_speed}km/h.
        
        Suggest a stylish and practical outfit and one "Pro Tip" for the day.
        Format the response as a JSON object: {"outfit": "...", "tip": "..."}.
        Keep suggestions concise and relevant to Indian climate.
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          }),
        }
      );

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody?.error?.message || `API error ${response.status}`);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Empty response from AI");

      let result;
      try {
        result = JSON.parse(rawText);
      } catch {
        const outfitMatch = rawText.match(/"outfit"\s*:\s*"([^"]+)"/);
        const tipMatch = rawText.match(/"tip"\s*:\s*"([^"]+)"/);
        result = {
          outfit: outfitMatch?.[1] || rawText.slice(0, 120),
          tip: tipMatch?.[1] || "Stay weather-aware today!",
        };
      }
      setRecommendation(result);
      sessionStorage.setItem(cacheKey, JSON.stringify(result));
      
      // Update rate limit tracker
      localStorage.setItem(minuteKey, (minuteCalls + 1).toString());
    } catch (error) {
      console.error("Outfit AI Error:", error.message || error.toString());
      setError(`AI Error: ${error.message || "Unknown error"}`);
      // Fallback
      setRecommendation({
        outfit: weather.temperature > 25 ? "Light cotton clothes" : "Comfortable layers",
        tip: "Stay hydrated and carry an umbrella if it looks cloudy!"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!weather) return null;

  return (
    <div className="outfit-card glass-panel premium-card">
      <div className="card-header">
        <Shirt className="card-icon" size={20} />
        <h3>AI Smart Wardrobe</h3>
        <Sparkles className="ai-badge-icon" size={14} />
      </div>

      <div className="card-body">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="loading-shimmer"
            >
              Consulting AI stylist...
            </motion.div>
          ) : error ? (
            <motion.div 
              key="error"
              className="insight-error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <p className="outfit-text">{recommendation?.outfit}</p>
              <div className="pro-tip error">
                <span className="tip-label">AI OFFLINE</span>
                <p className="tip-text">{error}</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="outfit-text">{recommendation?.outfit}</p>
              <div className="pro-tip">
                <span className="tip-label">PRO TIP</span>
                <p className="tip-text">{recommendation?.tip}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
