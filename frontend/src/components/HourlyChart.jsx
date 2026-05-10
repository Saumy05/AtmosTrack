import React, { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { motion } from 'framer-motion';

function hourLabel(dt) {
  try {
    const d = new Date(dt * 1000);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export default function HourlyChart({ hourly = [], lightMode }) {
  const [mode, setMode] = useState('actual'); // 'actual' or 'feels'

  const data = useMemo(() => {
    return (hourly || []).slice(0, 12).map((h) => {
      const tempVal = h?.temp ?? h?.temperature ?? null;
      const feelsVal = h?.feels ?? h?.feels_like ?? h?.apparent_temperature ?? null;
      return {
        time: hourLabel(h.dt),
        temp: tempVal == null ? null : Math.round(Number(tempVal)),
        feels: feelsVal == null ? null : Math.round(Number(feelsVal)),
      };
    });
  }, [hourly]);

  const tickColor = lightMode ? "rgba(15, 23, 42, 0.5)" : "rgba(255, 255, 255, 0.5)";
  const gridColor = lightMode ? "rgba(15, 23, 42, 0.06)" : "rgba(255, 255, 255, 0.04)";

  return (
    <div className="glass-panel hourly-chart-card shadow-lg hover:shadow-xl transition-all duration-300" style={{ borderRadius: '24px' }}>
      <div className="chart-header">
        <h3 className="card-title">Next 12 Hours</h3>
        <div className="chart-toggles">
          <button
            className={`toggle-btn ${mode === 'actual' ? 'active' : ''}`}
            onClick={() => setMode('actual')}
          >
            Actual
          </button>
          <button
            className={`toggle-btn ${mode === 'feels' ? 'active' : ''}`}
            onClick={() => setMode('feels')}
          >
            Feels Like
          </button>
        </div>
      </div>

      <div className="chart-container" style={{ width: '100%', height: 220 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid stroke={gridColor} />
            <XAxis dataKey="time" tick={{ fill: tickColor, fontSize: 10 }} />
            <YAxis tick={{ fill: tickColor, fontSize: 10 }} />
            <Tooltip
              contentStyle={{
                background: lightMode ? "rgba(255, 255, 255, 0.98)" : "rgba(15, 23, 42, 0.95)",
                border: lightMode ? "1px solid rgba(30, 41, 59, 0.1)" : "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: '12px',
                color: lightMode ? "#0f172a" : "#fff"
              }}
              itemStyle={{ color: lightMode ? "#0f172a" : "#fff" }}
            />
            <Line
              type="monotone"
              dataKey={mode === 'actual' ? 'temp' : 'feels'}
              stroke="var(--primary)"
              strokeWidth={3}
              dot={{ r: 3, fill: 'var(--primary)' }}
              activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
