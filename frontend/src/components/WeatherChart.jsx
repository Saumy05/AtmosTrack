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
import { Line } from "react-chartjs-2";
import { format } from "date-fns";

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

// 🎨 Create premium gradient dynamically with multi-stop
const createGradient = (ctx, color, intensity = 0.4) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, color.replace(")", `, ${intensity})`).replace("rgb", "rgba"));
  gradient.addColorStop(0.5, color.replace(")", ", 0.15)").replace("rgb", "rgba"));
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  return gradient;
};

function makeOptions(yLabel, lightMode) {
  const textColor = lightMode ? "rgba(15, 23, 42, 0.7)" : "rgba(255, 255, 255, 0.8)";
  const tickColor = lightMode ? "rgba(15, 23, 42, 0.5)" : "rgba(255, 255, 255, 0.5)";
  const gridColor = lightMode ? "rgba(15, 23, 42, 0.06)" : "rgba(255, 255, 255, 0.04)";

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    animation: {
      duration: 1200,
      easing: "easeOutQuart",
    },
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          color: textColor,
          font: { 
            size: 12, 
            family: "Outfit",
            weight: "600",
          },
          boxWidth: 14,
          boxHeight: 4,
          borderRadius: 2,
          padding: 16,
          usePointStyle: true,
          pointStyle: "circle",
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: lightMode ? "rgba(255, 255, 255, 0.98)" : "rgba(15, 23, 42, 0.95)",
        titleColor: lightMode ? "#0f172a" : "rgba(255, 255, 255, 0.95)",
        bodyColor: lightMode ? "#475569" : "rgba(255, 255, 255, 0.85)",
        borderColor: "rgba(255, 153, 51, 0.3)",
        borderWidth: 1,
        padding: 14,
        cornerRadius: 12,
        titleFont: { size: 12, weight: "700" },
        bodyFont: { size: 11, weight: "500" },
        displayColors: true,
        callbacks: {
          labelColor: function(ctx) {
            return {
              borderColor: ctx.borderColor,
              backgroundColor: ctx.borderColor,
            };
          },
        },
        boxPadding: 8,
        titleMarginBottom: 8,
      },
    },
    scales: {
      x: {
        ticks: {
          color: tickColor,
          maxRotation: 45,
          minRotation: 0,
          font: { size: 10, weight: "500" },
        },
        grid: {
          color: gridColor,
          drawBorder: false,
          lineWidth: 0.5,
        },
      },
      y: {
        beginAtZero: false,
        ticks: {
          color: tickColor,
          font: { size: 10, weight: "500" },
          padding: 10,
          callback: function(value) {
            return value.toFixed(0);
          },
        },
        grid: {
          color: gridColor,
          drawBorder: false,
          lineWidth: 0.5,
        },
        title: {
          display: !!yLabel,
          text: yLabel,
          color: textColor,
          font: { size: 11, weight: "600" },
          padding: { bottom: 12 },
        },
      },
    },
  };
}

const METRIC_DEFS = {
  temperature: {
    yLabel: "Temperature (°C)",
    build: (data) => [
      {
        label: "Temperature",
        data: data.map((r) => r.temperature),
        borderColor: "#FF9933",
        fill: true,
        tension: 0.45,
        borderWidth: 3,
        pointRadius: data.length > 40 ? 0 : 4,
        pointHoverRadius: 7,
        pointBackgroundColor: "#FF9933",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointHoverBorderWidth: 3,
      },
      {
        label: "Feels Like",
        data: data.map((r) => r.feels_like),
        borderColor: "#FCD34D",
        borderDash: [6, 4],
        fill: false,
        tension: 0.45,
        borderWidth: 2,
        pointRadius: data.length > 40 ? 0 : 3,
        pointHoverRadius: 6,
        pointBackgroundColor: "#FCD34D",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      },
    ],
  },

  humidity: {
    yLabel: "Humidity (%)",
    build: (data) => [
      {
        label: "Humidity",
        data: data.map((r) => r.humidity),
        borderColor: "#06B6D4",
        fill: true,
        tension: 0.45,
        borderWidth: 3,
        pointRadius: data.length > 40 ? 0 : 0,
        pointHoverRadius: 6,
        pointBackgroundColor: "#06B6D4",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      },
    ],
  },

  pressure: {
    yLabel: "Pressure (hPa)",
    build: (data) => [
      {
        label: "Atmospheric Pressure",
        data: data.map((r) => r.pressure),
        borderColor: "#A855F7",
        fill: true,
        tension: 0.45,
        borderWidth: 3,
        pointRadius: data.length > 40 ? 0 : 0,
        pointHoverRadius: 6,
        pointBackgroundColor: "#A855F7",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      },
    ],
  },

  wind: {
    yLabel: "Wind Speed (m/s)",
    build: (data) => [
      {
        label: "Wind Speed",
        data: data.map((r) => r.wind_speed),
        borderColor: "#22C55E",
        fill: true,
        tension: 0.45,
        borderWidth: 3,
        pointRadius: data.length > 40 ? 0 : 0,
        pointHoverRadius: 6,
        pointBackgroundColor: "#22C55E",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      },
    ],
  },
};

export default function WeatherChart({ data, metric = "temperature", title, lightMode, loading, isForecast = false }) {
  if (loading) {
    return (
      <div className="chart-container loading">
        {title && <div className="chart-title">{title}</div>}
        <div className="chart-loading-spinner">
          <div className="spinner" />
          <p>Loading timeline...</p>
        </div>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="chart-container">
        {title && (
          <div className="chart-title">
            {title}
            <span className="chart-empty-badge">No Data</span>
          </div>
        )}
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <div className="empty-text">
            No historical data found for this range. Try a different range or search again to capture a new snapshot.
          </div>
        </div>
      </div>
    );
  }

  const def = METRIC_DEFS[metric] || METRIC_DEFS.temperature;

  const labels = data.map((r) => {
    try {
      return format(new Date(r.timestamp || r.fetched_at), "MMM d HH:mm");
    } catch {
      return r.timestamp || r.fetched_at;
    }
  });

  const datasets = def.build(data).map((ds) => ({
    ...ds,
    backgroundColor: (ctx) =>
      createGradient(ctx.chart.ctx, ds.borderColor, 0.35),
  }));

  return (
    <div className="chart-container">
      {title && (
        <div className="chart-title">
          <span>{title}</span>
          <span className="chart-metric-badge">{isForecast ? "Forecast" : "Live"}</span>
        </div>
      )}

      <div className="chart-body" style={{ height: 280 }}>
        <Line
          data={{ labels, datasets }}
          options={makeOptions(def.yLabel, lightMode)}
        />
      </div>

      {/* Chart footer indicator */}
      <div className="chart-footer">
        <span className="chart-indicator">{isForecast ? "� 5-Day Forecast" : "📊 Historical Data"}</span>
      </div>
    </div>
  );
}