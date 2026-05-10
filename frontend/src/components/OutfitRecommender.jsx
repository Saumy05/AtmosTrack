import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shirt, Sparkles, Sun, Droplets, Umbrella, Activity, Star, Info } from "lucide-react";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

function buildFallbackWardrobe(weather, city) {
  const temp = weather?.temperature || 25;
  const humidity = weather?.humidity || 50;
  const condition = weather?.weather_condition || "Clear";
  const wind = (weather?.wind_speed || 0) * 3.6;
  const month = new Date().getMonth();

  let outfit, fabric, uvProtection, monsoonTip, healthNote, activityWindow;

  if (temp > 38) outfit = "Lightweight loose kurta or linen shirt with cotton trousers. Avoid dark colors that absorb heat. A cotton dupatta/stole for sun protection.";
  else if (temp > 30) outfit = "Breathable cotton shirt with light trousers or cotton salwar. Short sleeves recommended. Light-colored fabrics.";
  else if (temp > 22) outfit = "Comfortable cotton or linen clothing. A light jacket or cardigan for evenings. Chinos work well.";
  else if (temp > 15) outfit = "Full-sleeve shirt or kurta with a light jacket or shawl. Layering is ideal — mornings and evenings will be cool.";
  else outfit = "Warm woolen sweater or fleece jacket with full pants. A scarf and thermal inner layer recommended for outdoor activities.";

  if (temp > 32 || humidity > 70) fabric = "Cotton or Linen — breathable, moisture-wicking natural fibers";
  else if (temp > 20) fabric = "Cotton or Light Polyester blend — comfortable in moderate temperatures";
  else fabric = "Wool or Fleece — insulating fabrics to retain body heat";

  const uvLevel = temp > 35 ? "Extreme" : temp > 28 ? "High" : temp > 20 ? "Moderate" : "Low";
  uvProtection = `${uvLevel} UV Index — ${temp > 30 ? "Apply SPF 50+ sunscreen every 2 hours, wear UV-protective sunglasses and a wide-brim hat" : temp > 20 ? "SPF 30 recommended for outdoor activities longer than 30 minutes" : "Minimal UV risk, standard precautions apply"}`;

  if (condition === "Rain" || (month >= 5 && month <= 9 && humidity > 70)) {
    monsoonTip = "Carry a compact umbrella or poncho. Wear quick-dry fabrics. Avoid silk and heavy cotton that holds moisture. Keep footwear slip-resistant for wet surfaces.";
  } else if (wind > 30) {
    monsoonTip = "Strong winds today — avoid loose scarves that may be disruptive. Secure any lightweight accessories. A wind-resistant outer layer is advisable.";
  } else {
    monsoonTip = `No rain expected today. ${condition === "Haze" ? "Light mist possible — a thin layer protects against particulate matter." : "Conditions are dry — moisturize exposed skin to prevent dehydration of skin cells."}`;
  }

  if (humidity > 80 && temp > 30) {
    healthNote = `High heat-humidity index in ${city}. Risk of heat cramps and exhaustion. Drink ORS solutions if sweating heavily. Avoid consuming heavy meals before outdoor activity.`;
  } else if (temp < 12) {
    healthNote = `Cold conditions in ${city} increase respiratory illness risk. Cover nose and mouth with a warm scarf when outdoors. People with asthma should keep inhalers accessible.`;
  } else {
    healthNote = `Comfortable conditions for ${city}. Stay adequately hydrated (2-3 L/day). Listen to your body and take shade breaks if you feel overheated.`;
  }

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
  { key: "uvProtection",   icon: Sun,        label: "UV Protection Advisory",  color: "#FBBF24" },
  { key: "monsoonTip",     icon: Umbrella,   label: "Weather Gear Tip",        color: "#38BDF8" },
  { key: "healthNote",     icon: Activity,   label: "Health & Wellness Note",  color: "#EC4899" },
  { key: "activityWindow", icon: Droplets,   label: "Optimal Activity Window", color: "#34D399" },
];

export default function OutfitRecommender({ weather, selectedCity }) {
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState(false);

  useEffect(() => {
    if (weather) {
      const fallback = buildFallbackWardrobe(weather, selectedCity);
      setRecommendation(fallback);
    }
  }, [weather, selectedCity]);

  useEffect(() => {
    if (weather) {
      const timer = setTimeout(() => fetchAIRecommendation(), 8000);
      return () => clearTimeout(timer);
    }
  }, [weather, selectedCity]);

  const fetchAIRecommendation = async () => {
    if (!API_KEY) return;

    const cacheKey = `outfit_v3_${selectedCity}_${new Date().getHours()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setRecommendation(JSON.parse(cached));
        setAiMode(true);
      } catch {}
      return;
    }

    setLoading(true);
    try {
      const prompt = `
You are an AI fashion and health advisor specialized in Indian climate.
Analyze weather in ${selectedCity || "India"}: Temp ${weather.temperature}°C, Feels like ${weather.feels_like}°C, Condition ${weather.weather_condition}, Humidity ${weather.humidity}%, Wind ${(weather.wind_speed * 3.6).toFixed(0)} km/h.

Return a JSON object with: outfit, fabric, uvProtection, monsoonTip, healthNote, activityWindow.
Return ONLY valid JSON.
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
      const parsed = JSON.parse(rawText);
      setRecommendation(parsed);
      setAiMode(true);
      sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
    } catch (err) {
      console.error("Outfit AI Error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!weather) return null;

  return (
    <motion.div 
      className="relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl p-6"
      style={{ borderRadius: '24px' }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.005 }}
      transition={{ duration: 0.6 }}
    >
      <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-[100px] -ml-32 -mt-32 pointer-events-none" />
      
      <div className="flex justify-between items-center mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
            <Shirt size={20} />
          </div>
          <div>
            <h3 className="text-white font-bold text-xl tracking-tight">AI Smart Wardrobe</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <div className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-indigo-400 animate-pulse' : 'bg-emerald-400'}`} />
              <p className="text-indigo-200/50 text-[10px] font-black uppercase tracking-widest">
                {loading ? "Optimizing Selection…" : aiMode ? "Personalized Neural Fit" : "Climate-Adaptive Logic"}
              </p>
            </div>
          </div>
        </div>
        <Sparkles size={16} className={`text-indigo-400 ${loading ? 'animate-pulse' : 'opacity-50'}`} />
      </div>

      <div className="flex gap-2 mb-8 relative z-10">
        <div className="bg-white/5 border border-white/5 px-4 py-2 rounded-2xl flex items-center gap-3">
          <span className="text-2xl font-black text-white">{weather.temperature?.toFixed(0)}°</span>
          <div className="h-6 w-[1px] bg-white/10" />
          <span className="text-xs font-bold text-blue-200/60 uppercase tracking-widest">{weather.weather_condition}</span>
        </div>
        <div className="bg-white/5 border border-white/5 px-4 py-2 rounded-2xl flex items-center gap-2">
          <Droplets size={14} className="text-blue-400" />
          <span className="text-xs font-bold text-white/80">{weather.humidity}% Humidity</span>
        </div>
      </div>

      <div className="space-y-4 relative z-10 max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10">
        <AnimatePresence mode="popLayout">
          {recommendation ? (
            WARDROBE_FIELDS.map(({ key, icon: Icon, label, color }, i) => (
              recommendation[key] && (
                <motion.div
                  key={key}
                  className="group relative bg-white/[0.03] border border-white/5 p-4 rounded-2xl hover:bg-white/[0.05] transition-colors duration-300"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                >
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-inner" style={{ background: `${color}15`, color: color, border: `1px solid ${color}20` }}>
                      <Icon size={18} />
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] font-black uppercase tracking-[0.15em]" style={{ color }}>{label}</div>
                      <p className="text-sm text-blue-100/70 leading-relaxed font-medium">{recommendation[key]}</p>
                    </div>
                  </div>
                </motion.div>
              )
            ))
          ) : (
            <div className="py-20 text-center animate-pulse text-blue-200/30 text-sm font-bold uppercase tracking-widest">
              Curating your climate profile…
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] font-bold text-blue-200/30 uppercase tracking-wider relative z-10">
        <Info size={10} />
        <span>Health-aware suggestions for {selectedCity}.</span>
      </div>
    </motion.div>
  );
}

