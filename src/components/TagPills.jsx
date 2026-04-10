import React from 'react';
import { Sparkles } from 'lucide-react';

const TAG_CONFIG = {
  risk:     { cls: 'tag-risk',     icon: '⚠' },
  positive: { cls: 'tag-positive', icon: '✓' },
  neutral:  { cls: 'tag-neutral',  icon: '' },
  quality:  { cls: 'tag-positive', icon: '✦' },
  info:     { cls: 'tag-info',     icon: 'ℹ' },
  ai:       { cls: 'tag-ai',       icon: '✧' },
  signal:   { cls: 'tag-positive', icon: '↑' },
};

export default function TagPills({ tags = [] }) {
  if (!tags.length) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
      {tags.map((tag, i) => {
        const name  = tag.tag_name || tag.label || '';
        const type  = tag.tag_type || tag.type || 'neutral';
        const conf  = tag.confidence_score ?? tag.confidence;
        const cfg   = TAG_CONFIG[type] || TAG_CONFIG.neutral;
        return (
          <span key={i} className={`tag-pill ${cfg.cls}`} title={conf != null ? `Confidence: ${Math.round(conf * 100)}%` : undefined}>
            {cfg.icon && <span style={{ fontSize: '0.65rem' }}>{cfg.icon}</span>}
            {name}
            {conf != null && (
              <span style={{ opacity: 0.6, fontSize: '0.65rem' }}>{Math.round(conf * 100)}%</span>
            )}
          </span>
        );
      })}
    </div>
  );
}
