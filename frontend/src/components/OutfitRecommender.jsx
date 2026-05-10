import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shirt, Sparkles, Sun, Droplets, Umbrella, Activity, Star } from "lucide-react";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Rule-based fallback wardrobe recommendation
function buildFallbackWardrobe(weather, city) {
  const temp = weather?.temperature || 25;
  const humidity = weather?.humidity || 50;
  const condition = weather?.weather_condition || "Clear";
  const wind = (weather?.wind_speed || 0) * 3.6;
  const month = new Date().getMonth();

  let outfit, fabric, uvProtection, monsoonTip, healthNote, activityWindow;

  // Outfit
  if (temp > 38) outfit = "Lightweight loose kurta or linen shirt with cotton trousers. Avoid dark colors that absorb heat. A cotton dupatta/stole for sun protection.";
  else if (temp > 30) outfit = "Breathable cotton shirt with light trousers or cotton salwar. Short sleeves recommended. Light-colored fabrics.";
  else if (temp > 22) outfit = "Comfortable cotton or linen clothing. A light jacket or cardigan for evenings. Jeans or chinos work well.";
  else if (temp > 15) outfit = "Full-sleeve shirt or kurta with a light jacket or shawl. Layering is ideal — mornings and evenings will be cool.";
  else outfit = "Warm woolen sweater or fleece jacket with full pants. A scarf and thermal inner layer recommended for outdoor activities.";

  // Fabric
  if (temp > 32 || humidity > 70) fabric = "Cotton or Linen — breathable, moisture-wicking natural fibers";
  else if (temp > 20) fabric = "Cotton or Light Polyester blend — comfortable in moderate temperatures";
  else fabric = "Wool or Fleece — insulating fabrics to retain body heat";

  // UV Protection
  const uvLevel = temp > 35 ? "Extreme" : temp > 28 ? "High" : temp > 20 ? "Moderate" : "Low";
  uvProtection = `${uvLevel} UV Index — ${temp > 30 ? "Apply SPF 50+ sunscreen every 2 hours, wear UV-protective sunglasses and a wide-brim hat" : temp > 20 ? "SPF 30 recommended for outdoor activities longer than 30 minutes" : "Minimal UV risk, standard precautions apply"}`;

  // Monsoon tip
  if (condition === "Rain" || (month >= 5 && month <= 9 && humidity > 70)) {
    monsoonTip = "Carry a compact umbrella or poncho. Wear quick-dry fabrics. Avoid silk and heavy cotton that holds moisture. Keep footwear slip-resistant for wet surfaces.";
  } else if (wind > 30) {
    monsoonTip = "Strong winds today — avoid loose scarves that may be disruptive. Secure any lightweight accessories. A wind-resistant outer layer is advisable.";
  } else {
    monsoonTip = `No rain expected today. ${condition === "Haze" ? "Light mist possible — a thin layer protects against particulate matter." : "Conditions are dry — moisturize exposed skin to prevent dehydration of skin cells."}`;
  }

  // Health note
  if (humidity > 80 && temp > 30) {
    healthNote = `High heat-humidity index in ${city}. Risk of heat cramps and exhaustion. Drink ORS solutions if sweating heavily. Avoid consuming heavy meals before outdoor activity.`;
  } else if (temp < 12) {
    healthNote = `Cold conditions in ${city} increase respiratory illness risk. Cover nose and mouth with a warm scarf when outdoors. People with asthma should keep inhalers accessible.`;
  } else {
    healthNote = `Comfortable conditions for ${city}. Stay adequately hydrated (2-3 L/day). Listen to your body and take shade breaks if you feel overheated.`;
  }

  // Activity window
  const hour = new Date().getHours();
  if (temp > 35) {
    activityWindow = "Best outdoor time: 5:30–7:30 AM and 6:30–8:30 PM. Avoid 10 AM–5 PM.";
  } else if (temp > 28) {
    activityWindow = "Best outdoor time: 6–9 AM and 5–8 PM for exercise or recreation.";
  } else {
    activityWindow = "Pleasant conditions throughout the day. Morning hours ideal for exercise.";
  }

  return { outfit, fabric, uvProtection, monsoonTip, healthNote, activityWindow };
}

const WARDROBE_FIELDS = [
  { key: "outfit",         icon: Shirt,      label: "Recommended Outfit",      color: "#F97316" },
  { key: "fabric",         icon: Star,       label: "Fabric Intelligence",     color: "#A855F7" },
  { key: "uvProtection",   icon: Sun,        label: "UV Protection Advisory",  color: "#F59E0B" },
  { key: "monsoonTip",     icon: Umbrella,   label: "Weather Gear Tip",        color: "#38BDF8" },
  { key: "healthNote",     icon: Activity,   label: "Health & Wellness Note",  color: "#EC4899" },
  { key: "activityWindow", icon: Droplets,   label: "Optimal Activity Window", color: "#22C55E" },
];

export default function OutfitRecommender({ weather, selectedCity }) {
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState(false);

  // Always show rule-based immediately
  useEffect(() => {
    if (weather) {
      const fallback = buildFallbackWardrobe(weather, selectedCity);
      setRecommendation(fallback);
    }
  }, [weather, selectedCity]);

  // Enrich with AI after delay
  useEffect(() => {
    if (weather) {
      const timer = setTimeout(() => fetchAIRecommendation(), 8000);
      return () => clearTimeout(timer);
    }
  }, [weather, selectedCity]);

  const fetchAIRecommendation = async () => {
    if (!API_KEY) return;

    const cacheKey = `outfit_v2_${selectedCity}_${new Date().getHours()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setRecommendation(JSON.parse(cached));
        setAiMode(true);
      } catch {}
      return;
    }

    const minuteKey = `ai_outfit_calls_${new Date().getMinutes()}`;
    const minuteCalls = parseInt(localStorage.getItem(minuteKey) || "0");
    if (minuteCalls >= 3) return;

    setLoading(true);
    try {
      const prompt = `
You are an AI fashion and health advisor specialized in Indian climate.
Analyze weather in ${selectedCity || "India"}: Temp ${weather.temperature}°C, Feels like ${weather.feels_like}°C, Condition ${weather.weather_condition}, Humidity ${weather.humidity}%, Wind ${(weather.wind_speed * 3.6).toFixed(0)} km/h.

Return a JSON object with exactly these 6 keys (each 30-60 words):
{
  "outfit": "Specific clothing recommendation for this weather",
  "fabric": "Best fabric type and why it suits these conditions",
  "uvProtection": "UV risk level and sun protection advice with SPF recommendation",
  "monsoonTip": "Rain/wind/weather gear advice specific to current conditions",
  "healthNote": "Health and wellness advisory relevant to this climate",
  "activityWindow": "Best hours for outdoor activity today with reasoning"
}
Return ONLY valid JSON, no markdown.
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 600 },
          }),
        }
      );

      if (!response.ok) throw new Error(`API ${response.status}`);
      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Empty response");

      const parsed = JSON.parse(rawText);
      setRecommendation(parsed);
      setAiMode(true);
      sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
      localStorage.setItem(minuteKey, (minuteCalls + 1).toString());
    } catch (err) {
      console.error("Outfit AI Error:", err.message);
      // Keep rule-based recommendation
    } finally {
      setLoading(false);
    }
  };

  if (!weather) return null;

  return (
    <motion.div 
      className="outfit-card-v2 glass-panel premium-card shadow-lg hover:shadow-xl transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      style={{ borderRadius: '24px' }}
    >
      <div className="card-header">
        <Shirt className="card-icon" size={20} />
        <div>
          <h3>AI Smart Wardrobe</h3>
          <p className="outfit-mode-tag">
            {loading ? "🔄 AI consulting…" : aiMode ? "✨ AI-Enhanced" : "⚡ Climate-Based"}
          </p>
        </div>
        <Sparkles className="ai-badge-icon" size={14} />
      </div>

      <div className="outfit-weather-strip">
        <span className="outfit-temp-badge">{weather.temperature?.toFixed(0)}°C</span>
        <span className="outfit-cond-badge">{weather.weather_condition}</span>
        <span className="outfit-humidity-badge">💧 {weather.humidity}%</span>
      </div>

      <AnimatePresence mode="wait">
        {recommendation ? (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="outfit-details-grid"
          >
            {WARDROBE_FIELDS.map(({ key, icon: Icon, label, color }, i) => (
              recommendation[key] && (
                <motion.div
                  key={key}
                  className="wardrobe-detail-row"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                  style={{ borderLeft: `3px solid ${color}30` }}
                >
                  <div className="wardrobe-row-icon" style={{ color, background: `${color}18` }}>
                    <Icon size={13} />
                  </div>
                  <div className="wardrobe-row-content">
                    <div className="wardrobe-row-label" style={{ color }}>{label}</div>
                    <p className="wardrobe-row-value">{recommendation[key]}</p>
                  </div>
                </motion.div>
              )
            ))}
          </motion.div>
        ) : (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="loading-shimmer">
            Building wardrobe profile…
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
