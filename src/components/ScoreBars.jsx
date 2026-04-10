import React, { useEffect, useState } from 'react';

const SCORE_CONFIG = [
  { key: 'score_quality',      label: 'Quality',      max: 5, format: v => v.toFixed(1), fillClass: 'score-fill-good' },
  { key: 'score_value',        label: 'Value',        max: 5, format: v => v.toFixed(1), fillClass: 'score-fill-gold' },
  { key: 'score_as_described', label: 'As Described', max: 5, format: v => v.toFixed(1), fillClass: getBadgeClass },
  { key: 'score_colour_match', label: 'Colour Match', max: 5, format: v => v.toFixed(1), fillClass: getColorClass },
];

function getBadgeClass(v) {
  if (v >= 4.0) return 'score-fill-good';
  if (v >= 3.0) return 'score-fill-warn';
  return 'score-fill-bad';
}

function getColorClass(v) {
  if (v >= 4.0) return 'score-fill-good';
  if (v >= 3.0) return 'score-fill-warn';
  return 'score-fill-bad';
}

export default function ScoreBars({ scores = {} }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div>
      {SCORE_CONFIG.map(({ key, label, max, format, fillClass }) => {
        const raw = scores[key];
        if (raw == null) return null;
        const pct = Math.min(100, (raw / max) * 100);
        const cls = typeof fillClass === 'function' ? fillClass(raw) : fillClass;
        return (
          <div key={key} className="score-row">
            <div className="score-label">{label}</div>
            <div className="score-track">
              <div className={`score-fill ${cls}`} style={{ width: animated ? `${pct}%` : '0%' }} />
            </div>
            <div className="score-num">{format(raw)}</div>
          </div>
        );
      })}
    </div>
  );
}
