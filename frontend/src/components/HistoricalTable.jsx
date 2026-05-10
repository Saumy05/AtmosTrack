import { useState } from "react";
import { motion } from "framer-motion";
import {
  windDirection,
  formatDateTime,
  getConditionConfig,
} from "../utils/helpers";
import { buildDemoHistoricalData } from "../utils/mockWeather";

const PAGE = 15;

function SkeletonRow() {
  return (
    <tr className="skeleton-row">
      {Array.from({ length: 8 }).map((_, i) => (
        <td key={i}><div className="skeleton-cell" /></td>
      ))}
    </tr>
  );
}

export default function HistoricalTable({ data, city, loading }) {
  const [page, setPage] = useState(0);

  if (loading) {
    return (
      <div className="hist-wrap">
        <div className="hist-header">
          <span className="hist-title">Environmental Records — {city}</span>
          <span className="hist-count">Loading…</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Time (IST)</th><th>Condition</th><th>Temp °C</th>
                <th>Feels °C</th><th>Humidity %</th><th>Pressure hPa</th>
                <th>Wind</th><th>Cloud %</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Use demo data if no real records exist
  const displayData = data?.length > 0 ? data : buildDemoHistoricalData(city, 14);
  const isDemo = !data?.length;

  const reversed = [...displayData].reverse();
  const totalPages = Math.ceil(reversed.length / PAGE);
  const rows = reversed.slice(page * PAGE, (page + 1) * PAGE);

  return (
    <motion.div
      className="hist-wrap"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="hist-header">
        <span className="hist-title">Environmental Records — {city}</span>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {isDemo && (
            <span className="demo-badge">📊 Demo Data</span>
          )}
          <span className="hist-count">{displayData.length} snapshots</span>
        </div>
      </div>

      {isDemo && (
        <div className="demo-notice">
          <span>⚡</span>
          Showing sample atmospheric records to demonstrate the system. Real data accumulates automatically as you query cities.
        </div>
      )}

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Time (IST)</th>
              <th>Condition</th>
              <th>Temp °C</th>
              <th>Feels °C</th>
              <th>Humidity %</th>
              <th>Pressure hPa</th>
              <th>Wind</th>
              <th>Cloud %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <motion.tr
                key={r.id || i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
              >
                <td>{formatDateTime ? formatDateTime(r.timestamp || r.fetched_at) : new Date(r.timestamp || r.fetched_at).toLocaleString("en-IN")}</td>
                <td>
                  {getConditionConfig(r.weather_condition).icon}{" "}
                  {r.weather_description}
                </td>
                <td className="temp-val">{(r.temperature ?? 0).toFixed(1)}</td>
                <td>{(r.feels_like ?? 0).toFixed(1)}</td>
                <td>{r.humidity}</td>
                <td>{r.pressure}</td>
                <td>
                  {r.wind_speed} m/s {windDirection(r.wind_direction)}
                </td>
                <td>{r.cloudiness}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="table-pagination">
          <button
            className="page-btn"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 0}
          >
            ← Prev
          </button>
          <span className="page-info">
            Page {page + 1} / {totalPages}
          </span>
          <button
            className="page-btn"
            onClick={() => setPage((p) => p + 1)}
            disabled={page === totalPages - 1}
          >
            Next →
          </button>
        </div>
      )}
    </motion.div>
  );
}
