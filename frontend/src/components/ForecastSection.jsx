import { getConditionConfig } from "../utils/helpers";
import { useState, useEffect } from "react";

function groupByDay(items) {
  const map = {};

  for (const item of items) {
    const date = item.datetime.split(" ")[0];

    if (!map[date]) {
      map[date] = {
        date,
        temps: [],
        conds: {},
        pops: [],
      };
    }

    map[date].temps.push(item.temperature);
    map[date].conds[item.weather_condition] =
      (map[date].conds[item.weather_condition] || 0) + 1;
    map[date].pops.push(item.pop);
  }

  return Object.entries(map)
    .slice(0, 5)
    .map(([date, d]) => {
      const cond =
        Object.entries(d.conds).sort(([, a], [, b]) => b - a)[0]?.[0] ||
        "Clouds";

      const today =
        new Date().toDateString() ===
        new Date(date).toDateString();

      return {
        date,
        isToday: today,
        dayLabel: today
          ? "Today"
          : new Date(date).toLocaleDateString("en-IN", {
              weekday: "short",
            }),
        dateStr: new Date(date).toLocaleDateString("en-IN", {
          month: "short",
          day: "numeric",
        }),
        condition: cond,
        maxTemp: Math.max(...d.temps),
        minTemp: Math.min(...d.temps),
        pop: Math.round(Math.max(...d.pops)),
      };
    });
}

export default function ForecastSection({ forecast }) {
  if (!forecast?.items?.length) return null;

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const days = groupByDay(forecast.items);

  return (
    <div className="forecast-container">
      <div className="forecast-header">
        <h2 className="forecast-title">
          5-Day Forecast · {forecast.city}
        </h2>
        <div className="forecast-badge">Extended Outlook</div>
      </div>

      <div className="advanced-forecast">
        <div className="forecast-strip">
          {days.map((d, idx) => {
            const cfg = getConditionConfig(d.condition);

            return (
              <div
                key={d.date}
                className={`forecast-card advanced-card shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 ${
                  d.isToday ? "active shadow-lg" : ""
                } ${mounted ? "visible" : ""}`}
                style={{
                  "--delay": `${idx * 0.06}s`,
                  animationDelay: `${idx * 0.06}s`,
                  borderRadius: '20px'
                }}
              >
                {/* Today badge */}
                {d.isToday && (
                  <div className="fc-today-badge">
                    <span>📍</span> Today
                  </div>
                )}

                {/* Day label */}
                <div className="fc-day">{d.dayLabel}</div>
                <div className="fc-date-sub">{d.dateStr}</div>

                {/* Weather icon with glow */}
                <div className="fc-icon-container">
                  <div className="fc-icon-glow" />
                  <span className="fc-icon">{cfg.icon}</span>
                </div>

                {/* Condition description */}
                <div className="fc-cond">{d.condition}</div>

                {/* Temperature range with gradient */}
                <div className="fc-temps">
                  <div className="fc-temp-block">
                    <span className="fc-label">High</span>
                    <span className="fc-high">
                      {d.maxTemp?.toFixed(0)}°
                    </span>
                  </div>
                  <div className="fc-divider"></div>
                  <div className="fc-temp-block">
                    <span className="fc-label">Low</span>
                    <span className="fc-low">
                      {d.minTemp?.toFixed(0)}°
                    </span>
                  </div>
                </div>

                {/* Rain probability */}
                {d.pop > 0 && (
                  <div className="fc-pop-indicator">
                    <div className="fc-pop-bar">
                      <div
                        className="fc-pop-fill"
                        style={{ width: `${d.pop}%` }}
                      />
                    </div>
                    <span className="fc-pop-text">💧 {d.pop}%</span>
                  </div>
                )}

                {/* Active indicator line */}
                <div className="fc-active-line" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}