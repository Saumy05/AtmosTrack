import { useState } from "react";
import {
  windDirection,
  formatDateTime,
  getConditionConfig,
} from "../utils/helpers";

const PAGE = 15;

export default function HistoricalTable({ data, city, loading }) {
  const [page, setPage] = useState(0);

  if (loading) {
    return (
      <div className="hist-wrap loading">
        <div className="chart-loading-spinner">
          <div className="spinner" />
          <p>Loading historical records...</p>
        </div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="section-empty">
        <span className="section-empty-icon">📭</span>
        <p>
          No historical records for <strong>{city}</strong> yet.
        </p>
        <p>Each time you search or select a city, a new snapshot is stored.</p>
      </div>
    );
  }

  const reversed = [...data].reverse();
  const totalPages = Math.ceil(reversed.length / PAGE);
  const rows = reversed.slice(page * PAGE, (page + 1) * PAGE);

  return (
    <div className="hist-wrap">
      <div className="hist-header">
        <span className="hist-title">Historical Records — {city}</span>
        <span className="hist-count">{data.length} total snapshots</span>
      </div>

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
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{formatDateTime(r.fetched_at)}</td>
                <td>
                  {getConditionConfig(r.weather_condition).icon}{" "}
                  {r.weather_description}
                </td>
                <td className="temp-val">{r.temperature.toFixed(1)}</td>
                <td>{r.feels_like.toFixed(1)}</td>
                <td>{r.humidity}</td>
                <td>{r.pressure}</td>
                <td>
                  {r.wind_speed} m/s {windDirection(r.wind_direction)}
                </td>
                <td>{r.cloudiness}</td>
              </tr>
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
    </div>
  );
}
