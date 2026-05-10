import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import { buildDemoTrendsData, buildDemoCityStats } from "../utils/mockWeather";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

function chartOpts(yLabel, lightMode) {
  const textColor = lightMode ? "rgba(15, 23, 42, 0.7)" : "#8AAFC8";
  const gridColor = lightMode ? "rgba(15, 23, 42, 0.06)" : "rgba(100, 160, 230, 0.05)";

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        labels: {
          color: textColor,
          font: { size: 10, family: "Outfit" },
          boxWidth: 10,
        },
      },
      title: { display: false },
      tooltip: {
        backgroundColor: lightMode ? "rgba(255, 255, 255, 0.95)" : "rgba(3,15,29,0.95)",
        titleColor: lightMode ? "#0f172a" : "#8AAFC8",
        bodyColor: lightMode ? "#475569" : "#E8F0FE",
        borderColor: "rgba(100,160,230,0.2)",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: { color: textColor, font: { size: 9 } },
        grid: { color: gridColor },
      },
      y: {
        ticks: { color: textColor, font: { size: 9 } },
        grid: { color: gridColor },
        title: {
          display: true,
          text: yLabel,
          color: textColor,
          font: { size: 9 },
        },
      },
    },
  };
}

export default function TrendsPanel({ trends, city, stats, lightMode }) {
  // Use demo data if no real trends
  const displayTrends = trends?.length > 0 ? trends : buildDemoTrendsData(city, 14);
  const displayStats = stats || buildDemoCityStats(city);
  const isDemo = !trends?.length;

  if (!displayTrends.length) {
    return (
      <div className="section-empty">
        <span className="section-empty-icon">📉</span>
        <p>
          No trend data for <strong>{city}</strong> yet.
        </p>
        <p>Fetch weather multiple times to build daily aggregations.</p>
      </div>
    );
  }

  const labels = displayTrends.map((t) => t.date);

  const tempData = {
    labels,
    datasets: [
      {
        label: "Max °C",
        data: displayTrends.map((t) => t.max_temp),
        borderColor: "#EF4444",
        backgroundColor: "transparent",
        tension: 0.4,
        borderWidth: 1.5,
        borderDash: [4, 3],
        pointRadius: 3,
      },
      {
        label: "Avg °C",
        data: displayTrends.map((t) => t.avg_temp),
        borderColor: "#FF9933",
        backgroundColor: lightMode ? "rgba(255,153,51,0.25)" : "rgba(255,153,51,0.15)",
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 3,
      },
      {
        label: "Min °C",
        data: displayTrends.map((t) => t.min_temp),
        borderColor: "#4F9CFF",
        backgroundColor: lightMode ? "rgba(79,156,255,0.15)" : "rgba(79,156,255,0.08)",
        fill: "-1",
        tension: 0.4,
        borderWidth: 1.5,
        borderDash: [4, 3],
        pointRadius: 3,
      },
    ],
  };
  const humData = {
    labels,
    datasets: [
      {
        label: "Humidity %",
        data: displayTrends.map((t) => t.avg_humidity),
        backgroundColor: lightMode ? "rgba(6,182,212,0.8)" : "rgba(6,182,212,0.7)",
        borderColor: "#06B6D4",
        borderWidth: 1,
      },
    ],
  };
  const presData = {
    labels,
    datasets: [
      {
        label: "Pressure hPa",
        data: displayTrends.map((t) => t.avg_pressure),
        borderColor: "#A855F7",
        backgroundColor: lightMode ? "rgba(168,85,247,0.2)" : "rgba(168,85,247,0.12)",
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 2,
      },
    ],
  };
  const windData = {
    labels,
    datasets: [
      {
        label: "Wind m/s",
        data: displayTrends.map((t) => t.avg_wind_speed),
        borderColor: "#22C55E",
        backgroundColor: lightMode ? "rgba(34,197,94,0.2)" : "rgba(34,197,94,0.12)",
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 2,
      },
    ],
  };

  return (
    <div className="trends-wrap">
      {/* Demo badge */}
      {isDemo && (
        <div className="demo-notice">⚡ Showing representative climate data. Real trend data builds automatically as you query cities over time.</div>
      )}

      {/* Summary tiles */}
      <div className="trends-summary">
        {[
          { emoji: "📊", val: displayStats.total_records, lbl: "Snapshots" },
          { emoji: "🌡️", val: `${displayStats.avg_temp}°C`, lbl: "Avg Temp" },
          { emoji: "🥶", val: `${displayStats.min_temp}°C`, lbl: "All-time Low" },
          { emoji: "🥵", val: `${displayStats.max_temp}°C`, lbl: "All-time High" },
        ].map(({ emoji, val, lbl }) => (
          <div key={lbl} className="sum-tile">
            <span className="sum-emoji">{emoji}</span>
            <div className="sum-val">{val}</div>
            <div className="sum-lbl">{lbl}</div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="trend-charts-grid">
        <div className="chart-card">
          <div className="chart-title">Temperature Trend</div>
          <div className="chart-body" style={{ height: 220 }}>
            <Line data={tempData} options={chartOpts("°C", lightMode)} />
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-title">Humidity Trend</div>
          <div className="chart-body" style={{ height: 220 }}>
            <Bar data={humData} options={chartOpts("%", lightMode)} />
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-title">Pressure Trend</div>
          <div className="chart-body" style={{ height: 220 }}>
            <Line data={presData} options={chartOpts("hPa", lightMode)} />
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-title">Wind Speed Trend</div>
          <div className="chart-body" style={{ height: 220 }}>
            <Line data={windData} options={chartOpts("m/s", lightMode)} />
          </div>
        </div>
      </div>


      {/* Daily summary table */}
      <div className="hist-wrap">
        <div className="hist-header">
          <span className="hist-title">Daily Climate Aggregates</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {isDemo && <span className="demo-badge">📊 Demo</span>}
            <span className="hist-count">{displayTrends.length} days</span>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Avg °C</th>
                <th>Min °C</th>
                <th>Max °C</th>
                <th>Humidity %</th>
                <th>Pressure hPa</th>
                <th>Wind m/s</th>
                <th>Samples</th>
              </tr>
            </thead>
            <tbody>
              {displayTrends.map((t) => (
                <tr key={t.date}>
                  <td>{t.date}</td>
                  <td className="temp-val">{t.avg_temp}</td>
                  <td style={{ color: "#4F9CFF" }}>{t.min_temp}</td>
                  <td style={{ color: "#EF4444" }}>{t.max_temp}</td>
                  <td>{t.avg_humidity}</td>
                  <td>{t.avg_pressure}</td>
                  <td>{t.avg_wind_speed}</td>
                  <td>{t.record_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
