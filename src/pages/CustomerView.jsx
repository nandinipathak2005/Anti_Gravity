import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getEnrichPersonalised, postCheckoutRisk,
  MOCK_ENRICH, MOCK_RISK
} from '../services/api';
import OnboardingModal  from '../components/OnboardingModal';
import RiskBanner       from '../components/RiskBanner';
import TagPills         from '../components/TagPills';
import ScoreBars        from '../components/ScoreBars';
import PhantomReviewCard from '../components/PhantomReviewCard';
import ReviewCards      from '../components/ReviewCards';
import ReturnReasonChart from '../components/ReturnReasonChart';
import ConversationalReturnModal from '../components/ConversationalReturnModal';
import { Star, Truck, ShieldCheck, RotateCcw, Share2, Heart, ChevronRight, Package, MessageSquare } from 'lucide-react';

const PRODUCT_IMAGES = ['🪵','🪵','🪵','🪵'];

export default function CustomerView() {
  const { sku_id } = useParams();
  const [product, setProduct]   = useState(null);
  const [risk, setRisk]         = useState(null);
  const [profile, setProfile]   = useState(() => {
    try { return JSON.parse(localStorage.getItem('ws_profile') || 'null'); } catch { return null; }
  });
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loading, setLoading]   = useState(true);
  const [qty, setQty]           = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [activeReviewTab, setActiveReviewTab] = useState('personalised');
  const [wishlist, setWishlist] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [showConversationalReturn, setShowConversationalReturn] = useState(false);

  useEffect(() => {
    setLoading(true);
    const custId = profile?.customerId || 'CUST-001';
    getEnrichPersonalised(sku_id || 'SKU-042', custId)
      .then(data => { setProduct(data || MOCK_ENRICH); setLoading(false); });

    postCheckoutRisk(sku_id || 'SKU-042', custId)
      .then(r => setRisk(r || MOCK_RISK));
  }, [sku_id, profile]);

  const handleSaveProfile = (p) => {
    localStorage.setItem('ws_profile', JSON.stringify(p));
    setProfile(p);
    setShowOnboarding(false);
  };

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  if (loading) return (
    <div className="loading-center">
      <div className="spinner" />
      <span>Loading product intelligence…</span>
    </div>
  );

  const p = product || MOCK_ENRICH;

  return (
    <div className="animate-in">
      {showOnboarding && <OnboardingModal onSave={handleSaveProfile} onClose={() => setShowOnboarding(false)} />}
      {showConversationalReturn && <ConversationalReturnModal onClose={() => setShowConversationalReturn(false)} />}

      {/* Breadcrumb */}
      <div className="breadcrumb">
        <nav className="breadcrumb-path">
          <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Home</Link>
          <span className="breadcrumb-sep">/</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{p.category}</span>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current" style={{ fontSize: '0.75rem' }}>{p.product_name}</span>
        </nav>
        <button
          onClick={() => setShowOnboarding(true)}
          style={{
            fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase',
            padding: '6px 14px', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-sm)',
            background: profile ? 'var(--ws-linen)' : 'white', color: 'var(--text-secondary)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'var(--transition)',
          }}
        >
          {profile ? '✓ Preferences set · Update' : '✦ Set Your Preferences'}
        </button>
      </div>

      {/* Risk Banner */}
      {risk && <RiskBanner risk={risk} />}

      {/* Main layout */}
      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: '4rem', alignItems: 'start' }}>

          {/* ── LEFT COLUMN ───────────────────────────────────────── */}
          <div>
            {/* Product Image Gallery */}
            <div style={{ position: 'relative', marginBottom: '1rem' }}>
              <div style={{
                background: 'var(--bg-subtle)',
                aspectRatio: '4/3',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: 'var(--radius-md)',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '7rem', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.1))' }}>{PRODUCT_IMAGES[activeImg]}</div>
                  <div style={{ fontSize: '0.72rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: '1rem' }}>
                    {p.category} · {p.product_name}
                  </div>
                </div>

                {/* VLM badge */}
                {p.vlm_discrepancy_index > 0.5 && (
                  <div style={{
                    position: 'absolute', bottom: '1rem', left: '1rem',
                    background: 'var(--status-med)', color: 'white',
                    padding: '5px 12px', fontSize: '0.68rem', fontWeight: 700,
                    letterSpacing: '0.5px', textTransform: 'uppercase',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex', gap: '0.4rem', alignItems: 'center',
                  }}>
                    ⚠ Visual-Text Gap Detected
                  </div>
                )}

                {/* Wishlist */}
                <button
                  onClick={() => setWishlist(w => !w)}
                  style={{
                    position: 'absolute', top: '1rem', right: '1rem',
                    width: '36px', height: '36px', borderRadius: '50%',
                    background: 'white', border: '1px solid var(--border-light)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'var(--transition)',
                  }}>
                  <Heart size={16} fill={wishlist ? 'var(--accent)' : 'none'} color={wishlist ? 'var(--accent)' : 'var(--text-muted)'} />
                </button>
              </div>

              {/* Thumbnail strip */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginTop: '0.75rem' }}>
                {PRODUCT_IMAGES.map((img, i) => (
                  <div key={i} onClick={() => setActiveImg(i)} style={{
                    background: 'var(--bg-subtle)',
                    aspectRatio: '1',
                    cursor: 'pointer',
                    borderRadius: 'var(--radius-sm)',
                    border: `2px solid ${i === activeImg ? 'var(--ws-espresso)' : 'transparent'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.8rem',
                    transition: 'var(--transition)',
                  }}>{img}</div>
                ))}
              </div>
            </div>

            {/* Customer Ratings */}
            <div style={{ marginTop: '2.5rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Customer Ratings
              </div>
              <ScoreBars scores={p.scores || {}} />
            </div>

            {/* Return Reason Summary */}
            <div style={{ marginTop: '2.5rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Why Customers Returned This
              </div>
              <ReturnReasonChart reasons={p.return_reasons || {}} />
            </div>

            {/* Review Summary */}
            {p.ai_summary && (
              <div style={{ marginTop: '2.5rem', padding: '1.5rem', background: 'var(--ws-linen)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--ws-stone)' }}>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--ws-mocha)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Star size={12} fill="var(--ws-mocha)" color="var(--ws-mocha)" /> AI Review Summary
                </div>
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', fontStyle: 'italic', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  "{p.ai_summary}"
                </p>
              </div>
            )}

            {/* Phantom Reviews */}
            <div style={{ marginTop: '2.5rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                The Silent Majority
              </div>
              <PhantomReviewCard phantom={p.phantom_review} />
            </div>

            {/* Personalised Reviews */}
            <div style={{ marginTop: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  {profile ? 'Buyers Like You' : 'Top Reviews'}
                </div>
                {profile && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {['personalised','all'].map(tab => (
                      <button key={tab} onClick={() => setActiveReviewTab(tab)}
                        style={{
                          fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase',
                          padding: '4px 10px', borderRadius: 'var(--radius-sm)',
                          background: activeReviewTab === tab ? 'var(--ws-espresso)' : 'transparent',
                          color: activeReviewTab === tab ? 'white' : 'var(--text-muted)',
                          border: '1px solid var(--border-medium)', cursor: 'pointer', transition: 'var(--transition)',
                        }}>
                        {tab === 'personalised' ? `Matched (${(p.personalised_reviews||[]).length})` : 'All Reviews'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <ReviewCards reviews={p.personalised_reviews || p.top_reviews || []} showMatchBadge={!!profile} />
            </div>

            {/* Bundle Suggestions */}
            {p.bundle_suggestions?.length > 0 && (
              <div style={{ marginTop: '2.5rem' }}>
                <div className="bundle-card">
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--ws-mocha)', marginBottom: '0.5rem' }}>
                    ✦ Smart Bundle — Reduce Your Return Risk
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.5 }}>
                    Customers who bought these items together returned 34% less often. AI-matched for your style and lighting profile.
                  </p>
                  <div className="bundle-items">
                    {p.bundle_suggestions.map((item, i) => (
                      <React.Fragment key={item.sku_id}>
                        {i > 0 && <span className="bundle-plus">+</span>}
                        <div className="bundle-item">
                          <span>{item.emoji}</span>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>{item.name}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>${item.price}</div>
                          </div>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary btn-sm">Add Bundle to Cart</button>
                    <span className="bundle-discount">Save 12%</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Co-return probability: 4% (vs 22% solo)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN (sticky purchase panel) ─────────────────────── */}
          <div style={{ position: 'sticky', top: '2rem' }}>
            <p style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
              {p.category}
            </p>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', fontWeight: 400, lineHeight: 1.2, marginBottom: '0.75rem' }}>
              {p.product_name}
            </h1>

            {/* Stars */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '2px', color: '#c9a45c' }}>
                {[1,2,3,4,5].map(i => <Star key={i} size={14} fill={i <= 4 ? 'currentColor' : 'none'} strokeWidth={i <= 4 ? 0 : 1.5} />)}
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>4.1 · 138 reviews</span>
            </div>

            <p style={{ fontSize: '1.6rem', fontWeight: 300, marginBottom: '1.25rem', letterSpacing: '-0.5px' }}>
              ${(p.price || 1299).toLocaleString()}<span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 400 }}>.00</span>
            </p>

            {/* Tags */}
            <TagPills tags={p.tags || []} />

            {/* Delivery */}
            <div style={{
              margin: '1.25rem 0',
              padding: '0.9rem 1rem',
              background: 'var(--bg-subtle)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex', gap: '0.75rem', alignItems: 'center',
              fontSize: '0.82rem',
            }}>
              <Truck size={16} color="var(--accent-sage)" style={{ flexShrink: 0 }} />
              <div>
                <span style={{ color: 'var(--accent-sage)', fontWeight: 600 }}>In Stock</span>
                {' — '}Estimated delivery in{' '}
                <strong>{p.delivery_eta_days || 7} business days</strong>
              </div>
            </div>

            {/* Qty + Add to Cart */}
            <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.6rem' }}>
              <div style={{ display: 'flex', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0 }}>
                <button onClick={() => setQty(q => Math.max(1, q-1))}
                  style={{ padding: '0 14px', fontSize: '1.1rem', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', transition: 'var(--transition)' }}
                  onMouseOver={e => e.target.style.background='var(--bg-subtle)'}
                  onMouseOut={e => e.target.style.background='none'}>−</button>
                <span style={{ padding: '0 14px', display: 'flex', alignItems: 'center', fontSize: '0.9rem', borderLeft: '1px solid var(--border-light)', borderRight: '1px solid var(--border-light)' }}>{qty}</span>
                <button onClick={() => setQty(q => q+1)}
                  style={{ padding: '0 14px', fontSize: '1.1rem', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', transition: 'var(--transition)' }}
                  onMouseOver={e => e.target.style.background='var(--bg-subtle)'}
                  onMouseOut={e => e.target.style.background='none'}>+</button>
              </div>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAddToCart}>
                {addedToCart ? '✓ Added to Cart' : 'Add to Cart'}
              </button>
            </div>
            <button className="btn btn-secondary" style={{ width: '100%', marginBottom: '1rem' }}>
              Add to Registry
            </button>

            {/* Conversational Return Initiation */}
            <button 
              className="btn" 
              onClick={() => setShowConversationalReturn(true)}
              style={{ width: '100%', marginBottom: '1.25rem', background: 'white', border: '1px outset var(--border-medium)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
              <MessageSquare size={16} /> Have an issue? Chat to start a return
            </button>

            {/* Return Risk mini-card */}
            {risk && (
              <div style={{
                border: '1px solid #eecaca',
                background: 'var(--status-high-bg)',
                borderRadius: 'var(--radius-sm)',
                padding: '1rem',
                marginBottom: '1rem',
              }}>
                <div style={{ fontWeight: 700, fontSize: '0.72rem', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--status-high)', marginBottom: '0.5rem' }}>
                  Return Intelligence Score
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '6px' }}>
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div className="progress-fill" style={{ width: `${Math.round((risk.personalised_score || 0.67) * 100)}%`, background: 'var(--status-high)' }} />
                  </div>
                  <span style={{ fontWeight: 800, color: 'var(--status-high)', fontSize: '0.9rem', flexShrink: 0 }}>
                    {Math.round((risk.personalised_score || 0.67) * 100)}%
                  </span>
                </div>
                <p style={{ fontSize: '0.78rem', color: '#7a2020', lineHeight: 1.5 }}>{risk.warning_message}</p>
              </div>
            )}

            {/* Trust badges */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {[
                { icon: <ShieldCheck size={14} />, text: 'Quality Guarantee' },
                { icon: <RotateCcw size={14} />,  text: '60-Day Returns' },
                { icon: <Package size={14} />,    text: 'White Glove Delivery' },
                { icon: <Share2 size={14} />,     text: 'Gift Wrap Available' },
              ].map((b, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.6rem 0.75rem',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500,
                }}>
                  {b.icon} {b.text}
                </div>
              ))}
            </div>

            {/* Profile personalisation note */}
            {!profile && (
              <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'var(--ws-linen)', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem', color: 'var(--ws-espresso)', lineHeight: 1.5 }}>
                <strong>✦ Personalise your view.</strong> Set your lighting and style preferences to see reviews from buyers just like you — and get an AI return-risk score tailored to your home.
                <button onClick={() => setShowOnboarding(true)} style={{ display: 'block', marginTop: '0.5rem', fontWeight: 700, color: 'var(--ws-terracotta)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.78rem', padding: 0 }}>
                  Set preferences →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
