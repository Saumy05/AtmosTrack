import { getAQIDescription } from "../utils/helpers";
import { useState, useEffect } from "react";

const POLLUTANTS = (aqi) => [
  { label: "PM2.5", value: aqi.pm2_5, max: 75, color: "#F97316" },
  { label: "PM10", value: aqi.pm10, max: 150, color: "#F59E0B" },
  { label: "NO₂", value: aqi.no2, max: 80, color: "#A855F7" },
  { label: "O₃", value: aqi.o3, max: 120, color: "#06B6D4" },
  { label: "SO₂", value: aqi.so2, max: 80, color: "#22C55E" },
  { label: "CO", value: aqi.co, max: 15400, color: "#EF4444" },
];

// 🧠 Health recommendation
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
  if (level <= 2) return { color: "#22C55E", bg: "rgba(34, 197, 94, 0.1)" };
  if (level === 3) return { color: "#FCD34D", bg: "rgba(252, 211, 77, 0.1)" };
  if (level === 4) return { color: "#F97316", bg: "rgba(249, 115, 22, 0.1)" };
  return { color: "#EF4444", bg: "rgba(239, 68, 68, 0.1)" };
}

function AQIGauge({ value, color, lightMode }) {
  const arc = Math.PI * 52;
  const fill = arc * (value / 5);
  const trackColor = lightMode ? "rgba(15, 23, 42, 0.08)" : "rgba(255, 255, 255, 0.08)";
  const centerTextColor = lightMode ? "#0f172a" : "white";
  const subTextColor = lightMode ? "rgba(15, 23, 42, 0.5)" : "rgba(255, 255, 255, 0.6)";

  return (
    <div className="aqi-gauge-wrapper">
      <svg width="140" height="85" viewBox="0 0 140 85" className="aqi-gauge">
        {/* Background track */}
        <path
          d="M 20 75 A 52 52 0 0 1 120 75"
          fill="none"
          stroke={trackColor}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Filled arc */}
        <path
          d="M 20 75 A 52 52 0 0 1 120 75"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${fill} ${arc}`}
          style={{
            transition: "stroke-dasharray 1.5s cubic-bezier(0.23, 1, 0.32, 1)",
            filter: `drop-shadow(0 0 12px ${color})`,
          }}
        />

        {/* Glow */}
        <path
          d="M 20 75 A 52 52 0 0 1 120 75"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${fill} ${arc}`}
          style={{
            transition: "stroke-dasharray 1.5s cubic-bezier(0.23, 1, 0.32, 1)",
            opacity: 0.4,
            filter: `blur(4px)`,
          }}
        />

        {/* Center text */}
        <text
          x="70"
          y="62"
          textAnchor="middle"
          fill={centerTextColor}
          fontSize="28"
          fontWeight="900"
          fontFamily="'Space Grotesk', sans-serif"
        >
          {value}
        </text>
        <text
          x="70"
          y="78"
          textAnchor="middle"
          fill={subTextColor}
          fontSize="12"
          fontWeight="700"
          fontFamily="'Space Grotesk', sans-serif"
          letterSpacing="1"
        >
          /5
        </text>
      </svg>
    </div>
  );
}

function PollutantBar({ label, value, max, color }) {
  const pct = Math.min((value / max) * 100, 100);

  return (
    <div className="pollutant-item">
      <div className="pollutant-label">
        <span className="pollutant-name">{label}</span>
        <span className="pollutant-value" style={{ color }}>
          {value ?? "--"} µg/m³
        </span>
      </div>

      <div className="pollutant-bar">
        <div
          className="pollutant-fill"
          style={{
            width: `${pct}%`,
            background: color,
            transition: "width 1s cubic-bezier(0.23, 1, 0.32, 1)",
            boxShadow: `0 0 12px ${color}`,
          }}
        />
      </div>

      <div className="pollutant-meter" style={{ borderColor: `${color}30` }} />
    </div>
  );
}

export default function AQICard({ aqi, lightMode }) {
  if (!aqi) return null;

  const [mounted, setMounted] = useState(false);
  const aqiColor = getAQIColor(aqi.aqi);
  const pollutants = POLLUTANTS(aqi);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={`advanced-aqi shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${mounted ? "visible" : ""}`} style={{ borderRadius: '24px' }}>
      {/* 🎨 Header with status */}
      <div className="aqi-header">
        <div>
          <div className="aqi-title">Air Quality Index</div>
          <div className="aqi-subtitle">Health Assessment</div>
        </div>
        <div
          className="aqi-badge"
          style={{
            background: aqiColor.bg,
            color: aqiColor.color,
            borderColor: `${aqiColor.color}50`,
          }}
        >
          {getAQIDescription(aqi.aqi)}
        </div>
      </div>

      {/* 📊 Main gauge and info */}
      <div className="aqi-main">
        <AQIGauge value={aqi.aqi} color={aqiColor.color} lightMode={lightMode} />

        <div className="aqi-info">
          <p className="aqi-advice">{getHealthAdvice(aqi.aqi)}</p>
          <div className="aqi-level-indicator">
            <div className="aqi-level">
              <span className="level-dot" style={{ background: "#22C55E" }} />
              <span className="level-text">Good (0-2)</span>
            </div>
            <div className="aqi-level">
              <span className="level-dot" style={{ background: "#FCD34D" }} />
              <span className="level-text">Moderate (3)</span>
            </div>
            <div className="aqi-level">
              <span className="level-dot" style={{ background: "#F97316" }} />
              <span className="level-text">Poor (4)</span>
            </div>
            <div className="aqi-level">
              <span className="level-dot" style={{ background: "#EF4444" }} />
              <span className="level-text">Severe (5)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 💨 Pollutants breakdown */}
      <div className="pollutant-section">
        <div className="pollutant-header">
          <h3 className="pollutant-title">Pollutant Levels</h3>
          <span className="pollutant-unit">µg/m³</span>
        </div>

        <div className="pollutant-grid">
          {pollutants.map((p) => (
            <PollutantBar
              key={p.label}
              label={p.label}
              value={p.value}
              max={p.max}
              color={p.color}
            />
          ))}
        </div>
      </div>

      {/* 📌 Footer note */}
      <div className="aqi-footer">
        <span>ℹ️</span> Based on latest monitoring data. Updated continuously.
      </div>
    </div>
  );
}