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

export default function HourlyChart({ hourly = [] }) {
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

  return (
    <div className="glass-panel hourly-chart-card">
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
            <CartesianGrid stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: 10 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: 10 }} />
            <Tooltip
              contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
              itemStyle={{ color: '#fff' }}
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
