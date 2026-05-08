import React, { useMemo } from 'react';
import { format } from 'date-fns';

function dayName(dt) {
  try {
    return format(new Date(dt * 1000), 'EEEE');
  } catch {
    return '';
  }
}

export default function ForecastList({ daily = [], lightMode }) {
  const list = (daily || []).slice(0, 7);

  const { minAll, maxAll } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const d of list) {
      const dMin = d.temp?.min ?? d.temp?.temperature ?? 0;
      const dMax = d.temp?.max ?? d.temp?.temperature ?? 0;
      if (dMin < min) min = dMin;
      if (dMax > max) max = dMax;
    }
    if (min === Infinity) min = 0;
    if (max === -Infinity) max = 0;
    return { minAll: min, maxAll: max };
  }, [list]);

  const range = Math.max(1, maxAll - minAll);

  return (
    <div className="forecast-list">
      {list.map((d) => {
        const min = d.temp?.min ?? d.temp?.temperature ?? 0;
        const max = d.temp?.max ?? d.temp?.temperature ?? 0;
        const barStart = ((min - minAll) / range) * 100;
        const barWidth = ((max - min) / range) * 100;
        
        return (
          <div key={d.dt} className="forecast-list-item">
            <div className="forecast-list-day">{dayName(d.dt)}</div>
            <div className="forecast-list-bar-container">
              <div className="forecast-list-bar-track">
                <div
                  className="forecast-list-bar-offset"
                  style={{ width: `${barStart}%` }}
                />
                <div
                  className="forecast-list-bar-fill"
                  style={{ left: `${barStart}%`, width: `${barWidth}%` }}
                />
              </div>
            </div>
            <div className="forecast-list-temps">
              <span className="forecast-list-min">{Math.round(min)}°</span>
              <span className="forecast-list-max">{Math.round(max)}°</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
