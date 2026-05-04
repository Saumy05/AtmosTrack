export default function WeatherAlerts({ weather, aqi }) {
  if (!weather) return null;

  const alerts = [];

  if (weather.temperature > 40) {
    alerts.push("🔥 Extreme heat warning");
  }

  if (weather.wind_speed > 12) {
    alerts.push("💨 Strong wind alert");
  }

  if (aqi?.aqi === 5) {
    alerts.push("☣️ Severe air pollution");
  }

  if (!alerts.length) return null;

  return (
    <div className="alerts-card">
      {alerts.map((a, i) => (
        <div key={i} className="alert-item">
          {a}
        </div>
      ))}
    </div>
  );
}