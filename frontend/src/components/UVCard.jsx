import React from 'react';

function uviLabel(v) {
  if (v == null) return { label: 'N/A', color: 'bg-gray-400' };
  if (v <= 2) return { label: 'Low', color: 'bg-green-400' };
  if (v <= 5) return { label: 'Moderate', color: 'bg-yellow-400' };
  if (v <= 7) return { label: 'High', color: 'bg-orange-400' };
  return { label: 'Very High', color: 'bg-red-500' };
}

export default function UVCard({ uvi }) {
  const info = uviLabel(uvi);
  const message = uvi >= 3 ? 'Use sun protection until 4PM' : 'Low risk of sun exposure';

  return (
    <div className="glass-panel uv-card">
      <div className="uv-header">
        <div className="uv-title-wrap">
          <h3 className="card-title">UV Index</h3>
          <span className="uv-subtitle">Current Status</span>
        </div>
        <div className={`uv-badge ${info.color.replace('bg-', 'uv-')}`}>{uvi ?? '—'}</div>
      </div>
      <div className="uv-body">
        <div className="uv-status">{info.label}</div>
        <p className="uv-message">{message}</p>
      </div>
    </div>
  );
}
