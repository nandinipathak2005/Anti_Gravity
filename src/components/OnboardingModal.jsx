import React, { useState } from 'react';
import { Check, Sun, Moon, Home, Building2, Leaf, Dog, Users } from 'lucide-react';

const LIGHTING_OPTIONS = [
  { id: 'bright_natural', label: 'Bright Natural',  icon: '☀️', desc: 'South-facing, lots of sunlight' },
  { id: 'warm_ambient',   label: 'Warm Ambient',    icon: '🕯️', desc: 'Warm bulbs, cosy atmosphere' },
  { id: 'cool_overhead',  label: 'Cool Overhead',   icon: '💡', desc: 'LED downlights, neutral or cool' },
  { id: 'dim_moody',      label: 'Dim & Moody',     icon: '🌑', desc: 'Low light, dramatic setting' },
];

const ROOM_OPTIONS = [
  { id: 'apartment',   label: 'Apartment',    icon: '🏢' },
  { id: 'large_house', label: 'Large House',  icon: '🏡' },
  { id: 'studio',      label: 'Studio',       icon: '🪟' },
  { id: 'office',      label: 'Home Office',  icon: '💼' },
];

const STYLE_OPTIONS = [
  { id: 'minimalist', label: 'Minimalist' },
  { id: 'maximalist', label: 'Maximalist' },
  { id: 'scandinavian', label: 'Scandinavian' },
  { id: 'mid_century', label: 'Mid-Century' },
  { id: 'bohemian', label: 'Bohemian' },
  { id: 'coastal', label: 'Coastal' },
  { id: 'farmhouse', label: 'Farmhouse' },
  { id: 'industrial', label: 'Industrial' },
];

const LIFESTYLE_OPTIONS = [
  { id: 'pet_owner',   label: 'Pet Owner',      icon: '🐾' },
  { id: 'kids',        label: 'Family with Kids',icon: '👶' },
  { id: 'eco',         label: 'Eco-Conscious',   icon: '🌿' },
  { id: 'entertainer', label: 'Entertainer',     icon: '🥂' },
];

const COLOR_OPTIONS = [
  { id: 'neutrals',  label: 'Neutrals & Beiges', color: '#c9c0b3' },
  { id: 'earthy',    label: 'Earthy Tones',       color: '#8b7355' },
  { id: 'cool_grey', label: 'Cool Greys',         color: '#9ca3af' },
  { id: 'deep',      label: 'Deep & Rich',        color: '#4a3728' },
  { id: 'bright',    label: 'Bright & Bold',      color: '#e05c4e' },
  { id: 'pastels',   label: 'Soft Pastels',       color: '#e2c7bf' },
];

export default function OnboardingModal({ onSave, onClose }) {
  const [step, setStep] = useState(1);
  const [lighting, setLighting]   = useState('');
  const [room, setRoom]           = useState('');
  const [styles, setStyles]       = useState([]);
  const [lifestyle, setLifestyle] = useState([]);
  const [colors, setColors]       = useState([]);

  const toggleArr = (arr, setArr, val) =>
    setArr(arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]);

  const handleSave = () => {
    const profile = { lighting, room, styles, lifestyle, colors, customerId: `CUST-${Math.floor(Math.random() * 9000) + 1000}` };
    onSave(profile);
  };

  const canProceed = () => {
    if (step === 1) return !!lighting;
    if (step === 2) return !!room && styles.length > 0;
    if (step === 3) return colors.length > 0;
    return true;
  };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose?.()}>
      <div className="modal animate-in">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--ws-mocha)', marginBottom: '0.75rem' }}>
            Personalise Your Experience
          </div>
          <h2 className="modal-title">Tell Us About Your Space</h2>
          <p className="modal-subtitle">
            We use AI to match you with reviews from buyers who share your lighting, style, and lifestyle — so you know exactly what to expect.
          </p>
          {/* Step indicators */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
            {[1,2,3,4].map(s => (
              <div key={s} style={{
                width: s === step ? '24px' : '8px',
                height: '8px',
                borderRadius: '4px',
                background: s <= step ? 'var(--ws-mocha)' : 'var(--border-medium)',
                transition: 'all 0.3s ease',
              }} />
            ))}
          </div>
        </div>

        {/* Step 1 — Lighting */}
        {step === 1 && (
          <div className="animate-in">
            <div className="pref-section-title" style={{ marginTop: 0 }}>What's your lighting like?</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {LIGHTING_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setLighting(opt.id)}
                  style={{
                    padding: '1rem',
                    border: `2px solid ${lighting === opt.id ? 'var(--ws-espresso)' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-md)',
                    background: lighting === opt.id ? 'var(--ws-linen)' : 'var(--bg-card)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'var(--transition)',
                  }}
                >
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{opt.icon}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{opt.label}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2 — Room & Style */}
        {step === 2 && (
          <div className="animate-in">
            <div className="pref-section-title" style={{ marginTop: 0 }}>Your Living Situation</div>
            <div className="pref-grid">
              {ROOM_OPTIONS.map(opt => (
                <button key={opt.id} className={`pref-chip ${room === opt.id ? 'selected' : ''}`}
                  onClick={() => setRoom(opt.id)}>
                  {opt.icon} {opt.label}
                </button>
              ))}
            </div>

            <div className="pref-section-title">Interior Style (pick all that apply)</div>
            <div className="pref-grid">
              {STYLE_OPTIONS.map(opt => (
                <button key={opt.id} className={`pref-chip ${styles.includes(opt.id) ? 'selected' : ''}`}
                  onClick={() => toggleArr(styles, setStyles, opt.id)}>
                  {styles.includes(opt.id) && <Check size={12} />}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3 — Colour Palette */}
        {step === 3 && (
          <div className="animate-in">
            <div className="pref-section-title" style={{ marginTop: 0 }}>Preferred Colour Palette</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              {COLOR_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => toggleArr(colors, setColors, opt.id)}
                  style={{
                    border: `2px solid ${colors.includes(opt.id) ? 'var(--ws-espresso)' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-md)',
                    padding: '0.75rem',
                    background: colors.includes(opt.id) ? 'var(--ws-linen)' : 'white',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
                  }}
                >
                  <div style={{
                    width: '36px', height: '36px',
                    borderRadius: '50%',
                    background: opt.color,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                    border: '2px solid rgba(255,255,255,0.6)',
                  }} />
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{opt.label}</span>
                  {colors.includes(opt.id) && <Check size={12} color="var(--ws-espresso)" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4 — Lifestyle */}
        {step === 4 && (
          <div className="animate-in">
            <div className="pref-section-title" style={{ marginTop: 0 }}>Your Lifestyle</div>
            <div className="pref-grid">
              {LIFESTYLE_OPTIONS.map(opt => (
                <button key={opt.id} className={`pref-chip ${lifestyle.includes(opt.id) ? 'selected' : ''}`}
                  onClick={() => toggleArr(lifestyle, setLifestyle, opt.id)}>
                  {opt.icon} {opt.label}
                  {lifestyle.includes(opt.id) && <Check size={12} />}
                </button>
              ))}
            </div>

            <div style={{ marginTop: '2rem', padding: '1.25rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              ✦ Your profile stays in your browser and is never sold. It's used only to rank reviews and surface relevant return risk warnings.
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem' }}>
          {step > 1
            ? <button className="btn btn-ghost" onClick={() => setStep(s => s - 1)}>← Back</button>
            : <button className="btn btn-ghost" onClick={onClose}>Skip for now</button>
          }
          {step < 4
            ? <button className="btn btn-primary" disabled={!canProceed()} onClick={() => setStep(s => s + 1)}>
                Continue →
              </button>
            : <button className="btn btn-primary" onClick={handleSave}>
                See My Personalised View ✦
              </button>
          }
        </div>
      </div>
    </div>
  );
}
