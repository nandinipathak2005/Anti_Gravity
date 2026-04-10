import React, { useState } from 'react';
import { AlertTriangle, X, ChevronDown, ChevronUp } from 'lucide-react';

export default function RiskBanner({ risk }) {
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (!risk || dismissed) return null;

  const pct = Math.round((risk.personalised_score || risk.risk_score || 0) * 100);
  const level = risk.risk_level || 'Medium';
  const colorMap = {
    High:   { bg: '#fdf2f1', border: '#c0392b', text: '#8b2020', icon: '#c0392b' },
    Medium: { bg: '#fdf8ec', border: '#b8860b', text: '#7a5c00', icon: '#c9a00b' },
    Low:    { bg: '#f0f6f0', border: '#5a7a5c', text: '#3a5c3a', icon: '#5a7a5c' },
  };
  const c = colorMap[level] || colorMap.Medium;

  return (
    <div style={{
      background: c.bg,
      borderLeft: `4px solid ${c.border}`,
      padding: '1rem 1.5rem',
      position: 'relative',
      animation: 'slideDown 0.4s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', maxWidth: '1320px', margin: '0 auto' }}>
        <AlertTriangle size={18} color={c.icon} style={{ flexShrink: 0, marginTop: '2px' }} />

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: c.text }}>
              Return Risk · {pct}% probability
            </span>
            {/* Confidence bar */}
            <div style={{ flex: 1, maxWidth: '160px', height: '4px', background: 'rgba(0,0,0,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: c.border, borderRadius: '2px', transition: 'width 1s ease' }} />
            </div>
            {risk.top_tags_triggering?.length > 0 && (
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {risk.top_tags_triggering.map(t => (
                  <span key={t} style={{ fontSize: '0.65rem', padding: '2px 8px', background: 'rgba(0,0,0,0.08)', borderRadius: '20px', color: c.text, fontWeight: 600 }}>
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          <p style={{ fontSize: '0.85rem', color: c.text, lineHeight: 1.5 }}>
            {risk.warning_message}
          </p>

          {expanded && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: c.text, lineHeight: 1.6, paddingTop: '0.75rem', borderTop: `1px solid ${c.border}33` }}>
              <strong>Why this warning?</strong> Our AI cross-referenced your lighting profile and colour preferences against {pct}% of buyers with similar conditions who returned this product.
              We surface this <em>before</em> purchase so you can make an informed decision — or view it in-store first.
            </div>
          )}

          <button onClick={() => setExpanded(e => !e)}
            style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: c.icon, fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            {expanded ? <><ChevronUp size={12} /> Less detail</> : <><ChevronDown size={12} /> Why am I seeing this?</>}
          </button>
        </div>

        <button onClick={() => setDismissed(true)}
          style={{ color: c.text, opacity: 0.6, flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px' }}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
