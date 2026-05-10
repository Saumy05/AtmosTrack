import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitCompare, RefreshCw, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { INDIAN_CITIES } from "../data/indianCities";
import { fetchCurrentWeather } from "../services/api";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";


const METRICS = [
  { key: "temperature",  label: "Temperature",  unit: "°C",    icon: "🌡️", colorA: "#F97316", colorB: "#38BDF8" },
  { key: "feels_like",   label: "Feels Like",   unit: "°C",    icon: "🤔", colorA: "#FB923C", colorB: "#67E8F9" },
  { key: "humidity",     label: "Humidity",     unit: "%",     icon: "💧", colorA: "#60A5FA", colorB: "#4ADE80" },
  { key: "wind_speed",   label: "Wind Speed",   unit: " m/s",  icon: "💨", colorA: "#A78BFA", colorB: "#FBBF24" },
  { key: "pressure",     label: "Pressure",     unit: " hPa",  icon: "🌀", colorA: "#34D399", colorB: "#F472B6" },
];

function WinnerBadge({ winner }) {
  if (!winner) return <span className="cmp-draw">—</span>;
  return <span className="cmp-winner-badge">{winner} ✓</span>;
}

function MetricWinner(valA, valB, cityA, cityB, metric) {
  if (valA == null || valB == null) return null;
  // Better = lower for heatstress, higher for others
  const preferLower = ["wind_speed", "humidity"];
  if (preferLower.includes(metric)) {
    if (valA < valB) return cityA;
    if (valB < valA) return cityB;
    return null;
  }
  return null; // temperature etc — no clear "better"
}

function DeltaIcon({ delta }) {
  if (Math.abs(delta) < 0.5) return <Minus size={12} style={{ color: "#94A3B8" }} />;
  if (delta > 0) return <TrendingUp size={12} style={{ color: "#F97316" }} />;
  return <TrendingDown size={12} style={{ color: "#38BDF8" }} />;
}

async function fetchCityWeather(city) {
  try {
    const res = await fetchCurrentWeather(city);
    return res.data;
  } catch (err) {
    console.error("CityComparison fetch error:", err);
    return null;
  }
}

export default function CityComparison({ lightMode }) {
  const [cityA, setCityA] = useState("Delhi");
  const [cityB, setCityB] = useState("Mumbai");
  const [dataA, setDataA] = useState(null);
  const [dataB, setDataB] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [compared, setCompared] = useState(false);

  const cityNames = INDIAN_CITIES.map(c => c.name);

  const handleCompare = useCallback(async () => {
    if (cityA === cityB) { setError("Please select two different cities."); return; }
    setError(null);
    setLoading(true);
    setCompared(false);
    try {
      const [resA, resB] = await Promise.all([
        fetchCityWeather(cityA),
        fetchCityWeather(cityB),
      ]);
      if (!resA || !resB) throw new Error("One or both cities failed to load.");
      setDataA(resA);
      setDataB(resB);
      setCompared(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [cityA, cityB]);

  const chartData = compared && dataA && dataB
    ? METRICS.filter(m => m.key !== 'pressure').map(m => ({
        metric: m.label,
        [cityA]: parseFloat((dataA[m.key] || 0).toFixed(1)),
        [cityB]: parseFloat((dataB[m.key] || 0).toFixed(1)),
        unit: m.unit,
      }))
    : [];

  const textColor = lightMode ? "rgba(15,23,42,0.7)" : "#8AAFC8";
  const gridColor = lightMode ? "rgba(15,23,42,0.06)" : "rgba(100,160,230,0.05)";
  const tooltipBg = lightMode ? "rgba(255,255,255,0.97)" : "rgba(8,16,28,0.95)";

  return (
    <motion.div
      className="city-comparison-panel shadow-2xl transition-all duration-500"
      style={{ borderRadius: '32px', border: 'none', background: 'var(--card-bg)', backdropFilter: 'blur(16px)' }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="cmp-header">
        <div className="cmp-title-group">
          <GitCompare size={20} className="cmp-icon" />
          <div>
            <h3 className="cmp-title">Comparative Atmospheric Analytics</h3>
            <p className="cmp-subtitle">Side-by-side climate intelligence across Indian cities</p>
          </div>
        </div>
      </div>

      {/* City Selectors */}
      <div className="cmp-controls">
        <div className="cmp-select-group">
          <label className="cmp-select-label">City A</label>
          <select
            className="cmp-select shadow-sm hover:shadow-md transition-all duration-300"
            style={{ borderRadius: '16px', border: 'none', background: 'var(--glass-2)' }}
            value={cityA}
            onChange={e => setCityA(e.target.value)}
            id="compare-city-a"
          >
            {cityNames.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <div className="cmp-vs-badge">VS</div>

        <div className="cmp-select-group">
          <label className="cmp-select-label">City B</label>
          <select
            className="cmp-select shadow-sm hover:shadow-md transition-all duration-300"
            style={{ borderRadius: '16px', border: 'none', background: 'var(--glass-2)' }}
            value={cityB}
            onChange={e => setCityB(e.target.value)}
            id="compare-city-b"
          >
            {cityNames.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <motion.button
          className="cmp-compare-btn shadow-md hover:shadow-lg transition-all duration-300"
          style={{ borderRadius: '16px', border: 'none' }}
          onClick={handleCompare}
          disabled={loading}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          id="compare-cities-btn"
        >
          {loading ? (
            <><RefreshCw size={14} className="spin" /> Analyzing…</>
          ) : (
            <><GitCompare size={14} /> Compare</>
          )}
        </motion.button>
      </div>

      {error && (
        <div className="cmp-error">⚠️ {error}</div>
      )}

      <AnimatePresence>
        {compared && dataA && dataB && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Metrics Table */}
            <div className="cmp-table-wrap">
              <table className="cmp-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th style={{ color: "#F97316" }}>{cityA}</th>
                    <th style={{ color: "#38BDF8" }}>{cityB}</th>
                    <th>Δ Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {METRICS.map(m => {
                    const vA = dataA[m.key] ?? null;
                    const vB = dataB[m.key] ?? null;
                    const delta = vA != null && vB != null ? parseFloat((vA - vB).toFixed(1)) : null;
                    return (
                      <tr key={m.key}>
                        <td className="cmp-metric-cell">{m.icon} {m.label}</td>
                        <td className="cmp-val-a">{vA != null ? `${vA.toFixed(1)}${m.unit}` : "—"}</td>
                        <td className="cmp-val-b">{vB != null ? `${vB.toFixed(1)}${m.unit}` : "—"}</td>
                        <td className="cmp-delta-cell">
                          {delta != null ? (
                            <span className="cmp-delta-row">
                              <DeltaIcon delta={delta} />
                              <span className={delta > 0.5 ? "cmp-delta-pos" : delta < -0.5 ? "cmp-delta-neg" : "cmp-delta-neu"}>
                                {delta > 0 ? "+" : ""}{delta}{m.unit}
                              </span>
                            </span>
                          ) : "—"}
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td className="cmp-metric-cell">🌫️ Weather</td>
                    <td className="cmp-val-a">{dataA.weather_condition || "—"}</td>
                    <td className="cmp-val-b">{dataB.weather_condition || "—"}</td>
                    <td>—</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Bar Chart */}
            <div className="cmp-chart-title">Atmospheric Metrics Comparison — {cityA} vs {cityB}</div>
            <div className="cmp-chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="metric" tick={{ fill: textColor, fontSize: 11 }} />
                  <YAxis tick={{ fill: textColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: tooltipBg, border: "1px solid rgba(120,180,255,0.2)", borderRadius: 10 }}
                    labelStyle={{ color: textColor }}
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: textColor }} />
                  <Bar dataKey={cityA} fill="#F97316" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey={cityB} fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* AI Observation */}
            <div className="cmp-ai-observation">
              <span className="cmp-ai-label">✨ Analysis</span>
              <p>
                {cityA} currently records <strong>{dataA.temperature?.toFixed(1)}°C</strong>{" "}
                {dataA.temperature > dataB.temperature ? "higher" : "lower"} temperature than {cityB}'s{" "}
                <strong>{dataB.temperature?.toFixed(1)}°C</strong>.{" "}
                {dataA.humidity > dataB.humidity
                  ? `${cityA} is experiencing higher humidity (${dataA.humidity}%) compared to ${cityB} (${dataB.humidity}%), suggesting more moisture retention.`
                  : `${cityB} shows elevated humidity (${dataB.humidity}%) while ${cityA} records ${dataA.humidity}%, indicating drier atmospheric conditions.`}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!compared && !loading && (
        <div className="cmp-empty-state">
          <span className="cmp-empty-icon">🏙️</span>
          <p>Select two Indian cities above and click <strong>Compare</strong> to generate a side-by-side atmospheric analysis.</p>
        </div>
      )}
    </motion.div>
  );
}
