import { getAQIDescription, getAQILabel } from "../utils/helpers";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Shield, AlertTriangle, Info, Wind } from "lucide-react";

const POLLUTANTS = (aqi) => [
  { label: "PM2.5", value: aqi.pm2_5, max: 75, color: "#F97316" },
  { label: "PM10", value: aqi.pm10, max: 150, color: "#F59E0B" },
  { label: "NO₂", value: aqi.no2, max: 80, color: "#A855F7" },
  { label: "O₃", value: aqi.o3, max: 120, color: "#06B6D4" },
  { label: "SO₂", value: aqi.so2, max: 80, color: "#22C55E" },
  { label: "CO", value: aqi.co, max: 15400, color: "#EF4444" },
];

function getHealthAdvice(aqi) {
  if (aqi <= 2)
    return "Air quality is excellent. Perfect for all outdoor activities! 🌿";
  if (aqi === 3)
    return "Moderate air quality. Sensitive individuals should monitor exposure.";
  if (aqi === 4)
    return "Poor air quality. Limit prolonged outdoor exposure.";
  return "Severe air quality. Avoid outdoor activities. Stay indoors. ⚠️";
}

function getAQIColor(level) {
  if (level <= 2) return { color: "#34D399", bg: "rgba(52, 211, 153, 0.15)" };
  if (level === 3) return { color: "#FBBF24", bg: "rgba(251, 191, 36, 0.15)" };
  if (level === 4) return { color: "#F97316", bg: "rgba(249, 115, 22, 0.15)" };
  return { color: "#EF4444", bg: "rgba(239, 68, 68, 0.15)" };
}

function AQIGauge({ value, color, lightMode }) {
  const arc = Math.PI * 52;
  const fill = arc * (value / 5);
  const trackColor = "rgba(255, 255, 255, 0.05)";
  const centerTextColor = "white";
  const subTextColor = "rgba(255, 255, 255, 0.5)";

  return (
    <div className="aqi-gauge-wrapper relative flex justify-center">
      <svg width="160" height="100" viewBox="0 0 140 85" className="aqi-gauge">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0.8" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <path
          d="M 20 75 A 52 52 0 0 1 120 75"
          fill="none"
          stroke={trackColor}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <motion.path
          d="M 20 75 A 52 52 0 0 1 120 75"
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${fill} ${arc}`}
          initial={{ strokeDasharray: `0 ${arc}` }}
          animate={{ strokeDasharray: `${fill} ${arc}` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
        />
        <text
          x="70"
          y="62"
          textAnchor="middle"
          fill={centerTextColor}
          fontSize="24"
          fontWeight="800"
          className="font-sans"
        >
          {value}
        </text>
        <text
          x="70"
          y="78"
          textAnchor="middle"
          fill={subTextColor}
          fontSize="10"
          fontWeight="600"
          letterSpacing="1"
        >
          AQI LEVEL
        </text>
      </svg>
    </div>
  );
}

function PollutantBar({ label, value, max, color, index }) {
  const pct = Math.min((value / max) * 100, 100);

  return (
    <motion.div 
      className="pollutant-item bg-white/5 rounded-xl p-3 border border-white/5"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 + index * 0.05 }}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold text-blue-200/60 uppercase tracking-wider">{label}</span>
        <span className="text-sm font-bold" style={{ color }}>
          {value ?? "--"} <span className="text-[10px] opacity-60">µg/m³</span>
        </span>
      </div>
      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{
            background: color,
            boxShadow: `0 0 10px ${color}40`,
          }}
        />
      </div>
    </motion.div>
  );
}

export default function AQICard({ aqi, lightMode }) {
  if (!aqi) return null;

  const aqiColor = getAQIColor(aqi.aqi);
  const pollutants = POLLUTANTS(aqi);

  return (
    <motion.div 
      className="advanced-aqi relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl p-6 h-full"
      style={{ borderRadius: '24px' }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.01 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />
      
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-xl">
            <Wind size={20} className="text-blue-400" />
            Air Quality Index
          </div>
          <div className="text-blue-200/60 text-sm mt-1">Real-time Atmospheric Quality</div>
        </div>
        <div
          className="px-4 py-1.5 rounded-full text-[10px] font-black tracking-[0.2em] border"
          style={{
            background: aqiColor.bg,
            color: aqiColor.color,
            borderColor: `${aqiColor.color}40`,
          }}
        >
          {getAQILabel(aqi.aqi).toUpperCase()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mb-8">
        <AQIGauge value={aqi.aqi} color={aqiColor.color} lightMode={lightMode} />
        
        <div className="space-y-4">
          <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
            <div className="flex gap-3 items-start">
              <Shield className="text-orange-400 shrink-0 mt-0.5" size={16} />
              <p className="text-sm text-blue-100 leading-relaxed italic">"{getHealthAdvice(aqi.aqi)}"</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Good", color: "#34D399" },
              { label: "Moderate", color: "#FBBF24" },
              { label: "Poor", color: "#F97316" },
              { label: "Severe", color: "#EF4444" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-2 bg-white/5 px-2 py-1.5 rounded-lg border border-white/5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: l.color }} />
                <span className="text-[10px] font-bold text-blue-100/60 uppercase">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-black text-blue-200/40 uppercase tracking-[0.2em]">Pollutant Analysis</h3>
          <span className="text-[10px] text-blue-200/40 font-bold">LATEST MONITORING</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {pollutants.map((p, i) => (
            <PollutantBar
              key={p.label}
              label={p.label}
              value={p.value}
              max={p.max}
              color={p.color}
              index={i}
            />
          ))}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] font-bold text-blue-200/30 uppercase tracking-wider">
        <Info size={10} />
        <span>Based on real-time sensor array data. Updates every 15m.</span>
      </div>
    </motion.div>
  );
}