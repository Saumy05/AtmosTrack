import React, { useMemo } from 'react';
import { format } from 'date-fns';

function dayName(dt) {
  try {
    return format(new Date(dt * 1000), 'EEEE');
  } catch {
    return '';
  }
}

export default function ForecastList({ daily = [] }) {
  const list = (daily || []).slice(0, 7);

  const { minAll, maxAll } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const d of list) {
      if (d.temp?.min < min) min = d.temp.min;
      if (d.temp?.max > max) max = d.temp.max;
    }
    if (min === Infinity) min = 0;
    if (max === -Infinity) max = 0;
    return { minAll: min, maxAll: max };
  }, [list]);

  const range = Math.max(1, maxAll - minAll);

  return (
    <div className="space-y-2">
      {list.map((d) => {
        const min = d.temp?.min ?? 0;
        const max = d.temp?.max ?? 0;
        const barStart = ((min - minAll) / range) * 100;
        const barWidth = ((max - min) / range) * 100;
        return (
          <div key={d.dt} className="flex items-center gap-3">
            <div className="w-24 text-sm">{dayName(d.dt)}</div>
            <div className="flex-1">
              <div className="relative h-3 bg-white/6 rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-3 bg-white/10"
                  style={{ width: `${barStart}%` }}
                />
                <div
                  className="absolute top-0 h-3 bg-gradient-to-r from-yellow-400 to-red-500"
                  style={{ left: `${barStart}%`, width: `${barWidth}%` }}
                />
              </div>
            </div>
            <div className="w-20 text-right text-sm">
              <span className="text-xs text-gray-300">{Math.round(min)}°</span>
              <span className="ml-2 font-semibold">{Math.round(max)}°</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
