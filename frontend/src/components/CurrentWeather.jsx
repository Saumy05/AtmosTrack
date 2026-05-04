import { windDirection, formatVisibility } from "../utils/helpers";
import { useState, useEffect } from "react";

export default function CurrentWeather({ data }) {
  if (!data) return null;

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const metrics = [
    {
      icon: "💧",
      label: "Humidity",
      value: `${data.humidity ?? "--"}%`,
      description: "Moisture in air",
      color: "#06B6D4",
      bgColor: "rgba(6, 182, 212, 0.1)",
    },
    {
      icon: "🌀",
      label: "Pressure",
      value: `${data.pressure ?? "--"} hPa`,
      description: "Atmospheric pressure",
      color: "#A855F7",
      bgColor: "rgba(168, 85, 247, 0.1)",
    },
    {
      icon: "💨",
      label: "Wind Speed",
      value: `${data.wind_speed ?? "--"} m/s`,
      description: `${
        data.wind_direction !== undefined
          ? windDirection(data.wind_direction)
          : "N/A"
      }`,
      color: "#4F9CFF",
      bgColor: "rgba(79, 156, 255, 0.1)",
    },
    {
      icon: "👁️",
      label: "Visibility",
      value: data.visibility
        ? formatVisibility(data.visibility)
        : "--",
      description: "Sight distance",
      color: "#22C55E",
      bgColor: "rgba(34, 197, 94, 0.1)",
    },
    {
      icon: "☁️",
      label: "Cloud Cover",
      value: `${data.cloudiness ?? "--"}%`,
      description: "Sky coverage",
      color: "#64748B",
      bgColor: "rgba(100, 116, 139, 0.1)",
    },
    {
      icon: "🌡️",
      label: "Feels Like",
      value:
        data.feels_like !== undefined
          ? `${data.feels_like.toFixed(1)}°C`
          : "--",
      description: "Perceived temperature",
      color: "#F97316",
      bgColor: "rgba(249, 115, 22, 0.1)",
    },
  ];

  return (
    <div className="metrics-section">
      <h2 className="section-title">Current Conditions</h2>
      <div className="metrics-grid advanced-metrics">
        {metrics.map((m, idx) => (
          <div
            key={m.label}
            className={`metric-card advanced-card ${mounted ? "visible" : ""}`}
            style={{
              "--accent": m.color,
              "--bg-accent": m.bgColor,
              "--delay": `${idx * 0.08}s`,
              animationDelay: `${idx * 0.08}s`,
            }}
          >
            {/* ✨ Glow layer */}
            <div className="metric-glow" />

            {/* 🎨 Icon with background */}
            <div
              className="metric-icon"
              style={{
                background: m.bgColor,
                color: m.color,
                border: `1.5px solid ${m.color}40`,
              }}
            >
              {m.icon}
            </div>

            {/* 📊 Content */}
            <div className="metric-info">
              <div className="metric-label">{m.label}</div>
              <div className="metric-value">{m.value}</div>
              <div className="metric-description">{m.description}</div>
            </div>

            {/* 🌟 Hover accent */}
            <div
              className="metric-accent"
              style={{
                background: m.color,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}