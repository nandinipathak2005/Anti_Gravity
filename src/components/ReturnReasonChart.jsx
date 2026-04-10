import React, { useEffect, useState } from 'react';

export default function ReturnReasonChart({ reasons = {} }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 150); return () => clearTimeout(t); }, []);

  const entries = Object.entries(reasons).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return null;

  const total = entries.reduce((s, [, v]) => s + v, 0);
  const max   = entries[0][1];

  return (
    <div>
      {entries.map(([reason, count], i) => {
        const pct     = Math.round((count / total) * 100);
        const barPct  = Math.round((count / max) * 100);
        const isTop   = i === 0;
        return (
          <div key={reason} style={{ marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{
                fontSize: '0.8rem',
                fontWeight: isTop ? 600 : 400,
                color: isTop ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}>
                {isTop && <span style={{ color: 'var(--accent)', marginRight: '0.4rem', fontWeight: 700 }}>▲</span>}
                {reason}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem' }}>
                <span style={{ fontWeight: isTop ? 700 : 400, color: isTop ? 'var(--accent)' : 'var(--text-muted)' }}>
                  {pct}%
                </span>
                <span>({count})</span>
              </span>
            </div>
            <div className="reason-bar-wrap">
              <div className="reason-bar-fill" style={{
                width: animated ? `${barPct}%` : '0%',
                background: isTop
                  ? 'linear-gradient(90deg, var(--ws-terracotta), var(--ws-dusty-rose))'
                  : 'linear-gradient(90deg, var(--ws-espresso), var(--ws-mocha))',
                transitionDelay: `${i * 80}ms`,
              }} />
            </div>
          </div>
        );
      })}
      <div style={{ marginTop: '0.75rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
        Based on {total} return incidents · AI-classified from free-text notes
      </div>
    </div>
  );
}
