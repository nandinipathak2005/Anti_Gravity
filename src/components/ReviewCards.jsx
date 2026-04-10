import React from 'react';
import { Star } from 'lucide-react';

function StarRow({ rating }) {
  return (
    <div className="review-stars">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={12}
          fill={i <= rating ? 'currentColor' : 'none'}
          strokeWidth={i <= rating ? 0 : 1.5}
        />
      ))}
    </div>
  );
}

export default function ReviewCards({ reviews = [], showMatchBadge = true }) {
  if (!reviews.length) return (
    <div style={{ padding: '1.5rem 0', color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
      No reviews available yet.
    </div>
  );

  return (
    <div>
      {reviews.map((rev, i) => {
        const name   = rev.reviewer_name || rev.review_author || `Buyer ${i + 1}`;
        const title  = rev.review_title || rev.title || '';
        const text   = rev.review_text  || rev.text  || '';
        const rating = rev.rating || 4;
        const match  = rev.match_label;
        const tags   = rev.lifestyle_tags || [];
        const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

        return (
          <div key={rev.review_id || i} className="review-card animate-in" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="review-header">
              <div className="review-author">
                <div className="review-avatar">{initials}</div>
                <div>
                  <div className="review-name">{name}</div>
                  <StarRow rating={rating} />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.3rem' }}>
                {showMatchBadge && match && (
                  <span className="review-match-badge">{match}</span>
                )}
                {tags.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {tags.map(t => (
                      <span key={t} style={{ fontSize: '0.62rem', padding: '2px 6px', background: 'var(--bg-subtle)', color: 'var(--text-muted)', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-light)' }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {title && <div className="review-title">{title}</div>}
            <p className="review-text">"{text}"</p>
          </div>
        );
      })}
    </div>
  );
}
