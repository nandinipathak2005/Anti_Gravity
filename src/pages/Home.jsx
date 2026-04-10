import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingDown, Zap, Shield, Users, BarChart2, FileText } from 'lucide-react';

const FEATURES = [
  {
    icon: <Shield size={20} />,
    title: 'Pre-Purchase Risk Score',
    desc: 'AI cross-references your lighting profile against the product\'s colour-mismatch history — surfacing a personalised warning before you buy.',
    tag: 'Novel Feature',
    color: '#8b3a2a',
  },
  {
    icon: <Users size={20} />,
    title: 'Phantom Reviews',
    desc: 'Synthesises "what buyers like you think but never wrote" from embedding clusters — labeled honestly as AI-inferred, not fabricated.',
    tag: 'AI-Powered',
    color: '#2d6a9f',
  },
  {
    icon: <BarChart2 size={20} />,
    title: 'Loss Ledger',
    desc: 'Transforms return dashboards from count-based to cost-based. Logistics + restocking + damage + lost value with 30-day forward projection.',
    tag: 'CFO-Level View',
    color: '#b8960c',
  },
  {
    icon: <Zap size={20} />,
    title: 'Listing Autopilot',
    desc: 'AI generates the actual description rewrite — side-by-side diff, old vs suggested, with one-click apply to the PDP.',
    tag: 'Actionable',
    color: '#5a7a5c',
  },
  {
    icon: <FileText size={20} />,
    title: 'Support Resolution Engine',
    desc: 'Detects when support tickets form patterns ("4th assembly ticket this week") and auto-suggests the resolution type.',
    tag: 'Closes the Loop',
    color: '#4a3728',
  },
  {
    icon: <TrendingDown size={20} />,
    title: 'Early Warning System',
    desc: 'Predicts 30-day return rates from 14-day post-launch velocity signals — catch problems before they scale.',
    tag: 'Predictive',
    color: '#8b3a2a',
  },
];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-eyebrow">Returns Intelligence Platform</div>

        <h1 className="hero-title">
          Every Return Is<br /><em>a Signal. We Read Them.</em>
        </h1>

        <p className="hero-sub">
          Williams Sonoma Inc processes thousands of returns every quarter. 
          Each one carries a signal buried in free text, disconnected systems, and imprecise dropdown reasons.
          We connect them — before the damage is done.
        </p>

        <div className="hero-cta-group">
          <Link to="/product/SKU-042" className="btn btn-primary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            Customer Experience <ArrowRight size={16} />
          </Link>
          <Link to="/merchant" className="btn btn-secondary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            Merchant Dashboard <BarChart2 size={16} />
          </Link>
        </div>

        <div className="hero-stats">
          <div>
            <div className="hero-stat-value">$180</div>
            <div className="hero-stat-label">Avg cost per return</div>
          </div>
          <div>
            <div className="hero-stat-value">34×</div>
            <div className="hero-stat-label">Same return, same SKU, per quarter</div>
          </div>
          <div>
            <div className="hero-stat-value">11</div>
            <div className="hero-stat-label">Reviews flag the same issue — unseen</div>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border-light)', padding: '5rem 2rem' }}>
        <div className="container-sm">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--ws-mocha)', marginBottom: '1rem' }}>
              The System
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.4rem', fontWeight: 400, maxWidth: '560px', margin: '0 auto', lineHeight: 1.2 }}>
              Five Features That Close the Loop
            </h2>
          </div>

          <div className="grid grid-3" style={{ gap: '1.25rem' }}>
            {FEATURES.map((f, i) => (
              <div key={i} className="card card-pad card-hover" style={{ animationDelay: `${i * 80}ms` }}>
                <div style={{
                  width: '40px', height: '40px',
                  borderRadius: 'var(--radius-md)',
                  background: `${f.color}18`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: f.color,
                  marginBottom: '1rem',
                }}>
                  {f.icon}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', fontWeight: 600, margin: 0 }}>{f.title}</h3>
                </div>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: f.color, display: 'block', marginBottom: '0.6rem' }}>
                  {f.tag}
                </span>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem statement */}
      <section style={{ background: 'var(--ws-espresso)', color: 'white', padding: '5rem 2rem' }}>
        <div className="container-sm" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--ws-stone)', marginBottom: '1.5rem' }}>
            The Problem
          </div>
          <blockquote style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.3rem, 3vw, 2rem)',
            fontWeight: 300,
            fontStyle: 'italic',
            lineHeight: 1.5,
            color: 'rgba(255,255,255,0.9)',
            maxWidth: '820px',
            margin: '0 auto 2rem',
          }}>
            "A customer orders a West Elm dining table. She returns it selecting 'does not match description.' The real reason: the tabletop looked warm in product photos but pulls cool and grey in her dining room. $180 in costs on a $640 sale. That same table has been returned 34 times this quarter. All this data exists in separate systems, completely unconnected."
          </blockquote>
          <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.5px' }}>
            — Williams Sonoma Inc, Supply Chain Returns Intelligence Brief
          </p>
          <div style={{ marginTop: '3rem', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/product/SKU-042" className="btn btn-primary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.95)', color: 'var(--ws-espresso)', border: 'none' }}>
              See the Customer Side <ArrowRight size={16} />
            </Link>
            <Link to="/merchant" className="btn btn-secondary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
              Open Merchant Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Data sources */}
      <section style={{ padding: '4rem 2rem', background: 'var(--bg-subtle)', borderTop: '1px solid var(--border-light)' }}>
        <div className="container-sm">
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--ws-mocha)', marginBottom: '0.75rem' }}>Data Sources</div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', fontWeight: 400 }}>13 Datasets. One Intelligence Layer.</h2>
          </div>
          <div className="grid grid-4" style={{ gap: '0.75rem' }}>
            {['Returns.csv', 'Reviews.csv', 'Customer_Support.csv', 'Products.csv', 'Orders.csv', 'Customers.csv', 'Product_Embeddings.csv', 'User_Profile_Embeddings.csv', 'Product_scores.csv', 'Product_tags.csv', 'Return_costs.csv', 'Order_items.csv', 'Tags.csv'].map(ds => (
              <div key={ds} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '0.65rem 1rem', fontSize: '0.75rem', fontFamily: 'Courier New', color: 'var(--text-secondary)', fontWeight: 500 }}>
                📄 {ds}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
