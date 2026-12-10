import React from 'react';

export default function StatCard({ icon: Icon, label, value, color = '', hint }) {
  return (
    <div className="card hover">
      <div className="stat">
        <div className={`stat-icon ${color}`}>
          <Icon size={22} />
        </div>
        <div>
          <div className="stat-label">{label}</div>
          <div className="stat-value">{value}</div>
          {hint && <div className="muted" style={{ fontSize: 12 }}>{hint}</div>}
        </div>
      </div>
    </div>
  );
}