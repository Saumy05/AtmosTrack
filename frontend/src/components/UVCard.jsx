import React from 'react';

function uviLabel(v) {
  if (v == null) return { label: 'N/A', class: 'uv-gray' };
  if (v <= 2) return { label: 'Low', class: 'uv-low' };
  if (v <= 5) return { label: 'Moderate', class: 'uv-mod' };
  if (v <= 7) return { label: 'High', class: 'uv-high' };
  return { label: 'Very High', class: 'uv-extreme' };
}

export default function UVCard({ uvi }) {
  const info = uviLabel(uvi);
  const message = uvi >= 3 ? 'Use sun protection until 4PM' : 'Low risk of sun exposure';

  return (
    <div className="glass-panel uv-card shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1" style={{ borderRadius: '24px' }}>
      <div className="uv-header">
        <div className="uv-title-wrap">
          <h3 className="card-title">UV Index</h3>
          <span className="uv-subtitle">Current Status</span>
        </div>
        <div className={`uv-badge ${info.class}`}>{uvi ?? '—'}</div>
      </div>
      <div className="uv-body">
        <div className="uv-status">{info.label}</div>
        <p className="uv-message">{message}</p>
      </div>
    </div>
  );
}
