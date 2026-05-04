export default function WeatherInsights({ weather, aqi }) {
  if (!weather) return null;

  const insights = [];

  // 🌡 Temperature insight
  if (weather.temperature > 35) {
    insights.push("🔥 High temperature — stay hydrated and avoid direct sun.");
  } else if (weather.temperature < 10) {
    insights.push("❄️ Cold weather — wear warm layers.");
  }

  // 💨 Wind
  if (weather.wind_speed > 8) {
    insights.push("💨 Strong winds — be cautious outdoors.");
  }

  // 🌫 AQI
  if (aqi?.aqi >= 4) {
    insights.push("⚠️ Poor air quality — consider wearing a mask.");
  }

  // 💧 Humidity
  if (weather.humidity > 80) {
    insights.push("💧 High humidity — may feel uncomfortable.");
  }

  return (
    <div className="insights-card glass-layer">
      <h3>🧠 Smart Insights</h3>
      <ul>
        {insights.map((i, idx) => (
          <li key={idx}>{i}</li>
        ))}
      </ul>
    </div>
  );
}