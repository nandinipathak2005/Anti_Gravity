import React from 'react';
import { Sparkles, Users } from 'lucide-react';

export default function PhantomReviewCard({ phantom }) {
  if (!phantom) return null;

  const sentimentEmoji = {
    cautiously_positive: '🤔✨',
    positive: '✨',
    negative: '⚠️',
    mixed: '↕️',
  }[phantom.sentiment] || '✦';

  return (
    <div className="phantom-card animate-in">
      <div className="phantom-label">
        <Sparkles size={12} />
        AI-Inferred · Silent Majority
      </div>

      <p className="phantom-text">"{phantom.text}"</p>

      <div className="phantom-source" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem' }}>
        <Users size={12} style={{ color: 'var(--ws-mocha)' }} />
        <span>Inferred from <strong style={{ color: 'var(--ws-espresso)' }}>{phantom.source_count} similar buyers</strong> who purchased but never wrote a review.</span>
      </div>

      <div style={{
        marginTop: '0.85rem',
        padding: '0.6rem 0.9rem',
        background: 'rgba(139,115,85,0.08)',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.72rem',
        color: 'var(--ws-mocha)',
        letterSpacing: '0.3px',
        lineHeight: 1.5,
      }}>
        ℹ &nbsp;This is an AI-synthesised inference, not a real written review. Based on embedding similarity from verified purchase history.
      </div>
    </div>
  );
}
