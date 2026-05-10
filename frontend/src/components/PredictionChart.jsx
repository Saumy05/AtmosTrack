import { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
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
  Title,
  Tooltip,
  Legend,
  Filler,
);

function createGradient(ctx, color) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 320);
  gradient.addColorStop(0, color.replace("rgb", "rgba").replace(")", ", 0.35)"));
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  return gradient;
}

function groupForecastAverages(forecast) {
  const items = forecast?.items || [];
  const grouped = new Map();

  for (const item of items) {
    const date = item.datetime?.split(" ")?.[0];
    if (!date) continue;

    const bucket = grouped.get(date) || { temps: [], label: date };
    bucket.temps.push(item.temperature);
    grouped.set(date, bucket);
  }

  return Array.from(grouped.values())
    .slice(0, 5)
    .map((bucket) => ({
      date: bucket.label,
      temperature:
        bucket.temps.reduce((sum, value) => sum + value, 0) /
        bucket.temps.length,
    }));
}

function getTrendLabel(predictions) {
  if (!predictions?.length) return "Waiting for more history";
  if (predictions.length < 2) return "Trend is stable for now";

  const slope = predictions[predictions.length - 1] - predictions[0];
  if (slope > 0.4) return "Temperature expected to rise gradually";
  if (slope < -0.4) return "Cooling trend predicted";
  return "Temperature is likely to remain steady";
}

function makeOptions(lightMode) {
  const textColor = lightMode ? "rgba(15, 23, 42, 0.7)" : "#D8E8FF";
  const tickColor = lightMode ? "rgba(15, 23, 42, 0.5)" : "#96B6D6";
  const gridColor = lightMode ? "rgba(15, 23, 42, 0.06)" : "rgba(120,180,255,0.06)";

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    animation: { duration: 900, easing: "easeOutQuart" },
    plugins: {
      legend: {
        labels: {
          color: textColor,
          font: { size: 11, family: "Inter" },
          boxWidth: 12,
        },
      },
      tooltip: {
        backgroundColor: lightMode ? "rgba(255, 255, 255, 0.98)" : "rgba(8, 16, 28, 0.96)",
        titleColor: lightMode ? "#0f172a" : "#F5FAFF",
        bodyColor: lightMode ? "#475569" : "#D8E8FF",
        borderColor: "rgba(120,180,255,0.18)",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        ticks: { color: tickColor, font: { size: 10 } },
        grid: { color: gridColor },
      },
      y: {
        ticks: { color: tickColor, font: { size: 10 } },
        grid: { color: gridColor },
        title: {
          display: true,
          text: "°C",
          color: tickColor,
          font: { size: 10 },
        },
      },
    },
  };
}

export default function PredictionChart({
  city,
  historicalData = [],
  prediction,
  forecast,
  lightMode,
}) {
  const predictionValues = prediction?.predictions || [];
  const hasHistory = historicalData.length > 0;

  const chartData = useMemo(() => {
    if (!hasHistory || !predictionValues.length) return null;

    const historySeries = historicalData.slice(-28).map((row) => ({
      label: format(new Date(row.timestamp || row.fetched_at), "MMM d"),
      value: row.temperature,
      date: row.timestamp || row.fetched_at,
    }));

    const lastDate = historySeries.at(-1)?.date
      ? new Date(historySeries.at(-1).date)
      : new Date();
    const labels = historySeries.map((item) => item.label);
    const actual = historySeries.map((item) => item.value);

    predictionValues.forEach((_, index) => {
      const future = new Date(lastDate);
      future.setDate(future.getDate() + index + 1);
      labels.push(format(future, "MMM d"));
    });

    const actualSeries = actual.concat(Array(predictionValues.length).fill(null));
    const predictedSeries = Array(actual.length).fill(null).concat(predictionValues);

    return {
      labels,
      datasets: [
        {
          label: "Historical Temperature",
          data: actualSeries,
          borderColor: "rgb(56, 189, 248)",
          backgroundColor: (ctx) =>
            createGradient(ctx.chart.ctx, "rgb(56, 189, 248)"),
          fill: true,
          tension: 0.42,
          borderWidth: 2.5,
          pointRadius: actual.length > 18 ? 0 : 3,
          pointHoverRadius: 5,
        },
        {
          label: "Predicted Temperature",
          data: predictedSeries,
          borderColor: "rgb(255, 153, 51)",
          backgroundColor: (ctx) =>
            createGradient(ctx.chart.ctx, "rgb(255, 153, 51)"),
          fill: false,
          tension: 0.42,
          borderDash: [8, 6],
          borderWidth: 2.5,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  }, [hasHistory, historicalData, predictionValues]);

  const comparison = useMemo(() => {
    const forecastDaily = groupForecastAverages(forecast);
    if (!predictionValues.length || !forecastDaily.length) return [];

    return predictionValues.slice(0, 5).map((value, index) => {
      const apiValue = forecastDaily[index]?.temperature ?? null;
      return {
        label: forecastDaily[index]?.date || `Day ${index + 1}`,
        modelValue: value,
        apiValue,
        delta:
          apiValue === null ? null : Math.round((value - apiValue) * 10) / 10,
      };
    });
  }, [forecast, predictionValues]);

  if (!hasHistory) {
    return (
      <div className="prediction-card">
        <div className="chart-title">AI Temperature Prediction</div>
        <div className="prediction-empty">
          Search a city and collect historical records to train the model.
        </div>
      </div>
    );
  }

  if (!predictionValues.length || !chartData) {
    return (
      <div className="prediction-card">
        <div className="chart-title">AI Temperature Prediction</div>
        <div className="prediction-empty">
          <div className="ai-status-chip">Collecting Data</div>
          <p>Historical trends are currently being analyzed for {city || "this city"}. Predictions will appear automatically as more data snapshots are stored locally.</p>
        </div>
      </div>
    );
  }

  const trendLabel = getTrendLabel(predictionValues);

  return (
    <div className="prediction-card advanced-prediction">
      <div className="prediction-header">
        <div>
          <div className="chart-title">AI Temperature Prediction</div>
          <div className="prediction-subtitle">Historical data vs next 5 days</div>
        </div>
        <div className="prediction-badge">{predictionValues.length} day outlook</div>
      </div>

      <div className="prediction-interpretation">{trendLabel}</div>

      <div className="chart-body prediction-chart-body">
        <Line
          data={chartData}
          options={makeOptions(lightMode)}
          style={{ maxHeight: "320px" }}
        />
      </div>

      {comparison.length > 0 && (
        <div className="prediction-comparison">
          <div className="prediction-comparison-title">Forecast comparison</div>
          <div className="prediction-comparison-grid">
            {comparison.map((item) => (
              <div className="prediction-comparison-card" key={item.label}>
                <div className="prediction-comparison-day">{item.label}</div>
                <div className="prediction-comparison-values">
                  <span>Model {item.modelValue.toFixed(1)}°</span>
                  <span>API {item.apiValue?.toFixed(1) ?? "—"}°</span>
                </div>
                <div
                  className={`prediction-delta ${
                    item.delta === null
                      ? ""
                      : item.delta >= 0
                        ? "positive"
                        : "negative"
                  }`}
                >
                  {item.delta === null
                    ? "No API comparison"
                    : `${item.delta > 0 ? "+" : ""}${item.delta.toFixed(1)}° vs forecast`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
