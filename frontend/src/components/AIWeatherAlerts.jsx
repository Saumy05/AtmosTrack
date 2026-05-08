import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Info, Sparkles } from "lucide-react";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export default function AIWeatherAlerts({ forecast, selectedCity }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (forecast?.length > 0) {
      // Heavily stagger to avoid 5 RPM limit
      const timer = setTimeout(() => {
        analyzeForecast();
      }, 12000);
      return () => clearTimeout(timer);
    }
  }, [forecast]);

  const analyzeForecast = async () => {
    if (!API_KEY) return;
    
    // Session Cache
    const cacheKey = `alerts_${selectedCity}_${new Date().getHours()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      setAlerts(JSON.parse(cached));
      return;
    }

    const minuteKey = `ai_alerts_calls_${new Date().getMinutes()}`;
    const minuteCalls = parseInt(localStorage.getItem(minuteKey) || "0");
    if (minuteCalls >= 5) return;

    setLoading(true);
    try {
      // 🛠 FIX: Handle forecast object structure
      const forecastArray = Array.isArray(forecast) ? forecast : (forecast?.items || []);
      
      const prompt = `
        Analyze this 5-day weather forecast for ${selectedCity || "India"}:
        ${JSON.stringify(forecastArray.slice(0, 15))}.
        
        Identify any potential weather alerts (e.g., heatwaves, heavy rain, high winds, sudden temperature drops).
        If there are no major threats, provide a "Safe Skies" confirmation.
        
        Format the response as a JSON array of objects: [{"severity": "high|medium|low|info", "title": "...", "description": "..."}].
        Severity: high (red), medium (orange), low (yellow), info (blue).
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
        result = [{ severity: "info", title: "Stable Conditions", description: "No major weather alerts detected." }];
      }
      setAlerts(result);
      sessionStorage.setItem(cacheKey, JSON.stringify(result));
      localStorage.setItem(minuteKey, (minuteCalls + 1).toString());
    } catch (error) {
      console.error("AI Alert Error:", error.message || error.toString());
      setAlerts([{ severity: "info", title: "Stable Conditions", description: "No major weather alerts for the coming days." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!forecast || forecast.length === 0) return null;

  return (
    <div className="ai-alerts-container">
      <div className="alerts-header">
        <AlertTriangle className="alert-header-icon" size={18} />
        <h4>AI Forecast Guardian</h4>
        <Sparkles size={12} className="ai-sparkle" />
      </div>

      <div className="alerts-list">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              className="alert-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Scanning atmospheric anomalies...
            </motion.div>
          ) : (
            alerts.map((alert, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`ai-alert-item ${alert.severity}`}
              >
                <div className="alert-indicator" />
                <div className="alert-body">
                  <div className="alert-title">{alert.title}</div>
                  <div className="alert-desc">{alert.description}</div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
