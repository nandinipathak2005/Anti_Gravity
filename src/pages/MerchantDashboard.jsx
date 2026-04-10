import React, { useState, useEffect } from 'react';
import {
  getLossLedger, getTopReturns, getListingGaps, getSupportTickets,
  getEWSAlerts, getActionQueue, getCategoryTrends,
  postVlmGapAnalysis,
  MOCK_LOSS_LEDGER, MOCK_TOP_RETURNS, MOCK_LISTING_GAPS,
  MOCK_SUPPORT_TICKETS, MOCK_EWS, MOCK_ACTION_QUEUE, MOCK_CATEGORY_TRENDS
} from '../services/api';
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend,
  AreaChart, Area
} from 'recharts';
import {
  DollarSign, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  Zap, FileText, Ticket, Eye, Settings, Bell, RefreshCw,
  ArrowRight, ExternalLink, ChevronDown, ChevronUp, Copy, Check, UploadCloud
} from 'lucide-react';

/* ── Shared helpers ──────────────────────────────────────────────────────────*/
function fmt(n) { return `$${Number(n).toLocaleString()}`; }
function pct(n) { return `${Math.round(n * 100)}%`; }

const URGENCY_COLOR = { High: 'high', Medium: 'med', Low: 'low' };

const TABS = [
  { id: 'ledger',   label: 'Loss Ledger',      icon: <DollarSign size={15} /> },
  { id: 'returns',  label: 'Top Returns',       icon: <TrendingDown size={15} /> },
  { id: 'autopilot',label: 'Listing Autopilot', icon: <Zap size={15} /> },
  { id: 'tickets',  label: 'Support Tickets',   icon: <Ticket size={15} /> },
  { id: 'ews',      label: 'Early Warning',     icon: <Bell size={15} /> },
  { id: 'actions',  label: 'Action Queue',      icon: <CheckCircle size={15} /> },
];

/* ─────────────────────────────────────────────────────────────────────────────
   TAB 1 — LOSS LEDGER
───────────────────────────────────────────────────────────────────────────── */
function LossLedgerTab({ data, trends }) {
  const total30d = data.reduce((s, r) => s + r.projection_30d, 0);
  const totalLost = data.reduce((s, r) => s + r.total_cost, 0);
  const totalReturns = data.reduce((s, r) => s + r.return_count, 0);

  const costBreakdown = data[0] ? [
    { name: 'Logistics',   value: data[0].logistics,   fill: '#8b3a2a' },
    { name: 'Restocking',  value: data[0].restocking,  fill: '#b8960c' },
    { name: 'Damage',      value: data[0].damage,      fill: '#2d6a9f' },
    { name: 'Lost Value',  value: data[0].lost_value,  fill: '#5a7a5c' },
  ] : [];

  return (
    <div className="animate-in">
      {/* CFO Projection Banner */}
      <div className="ledger-projection">
        <div>
          <div className="ledger-projection-label">30-Day Forward Projection</div>
          <div className="ledger-projection-value">{fmt(total30d)}</div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.55)', marginTop: '0.25rem' }}>
            If current return trends continue across all categories
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="ledger-projection-label">Total YTD Loss</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>
            {fmt(totalLost)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.25rem' }}>
            Across {totalReturns} return incidents
          </div>
        </div>
      </div>

      {/* Stat row */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        {data.slice(0,4).map(cat => (
          <div key={cat.category} className="stat-card">
            <div className="stat-label">{cat.category}</div>
            <div className="stat-value" style={{ fontSize: '1.6rem' }}>{fmt(cat.total_cost)}</div>
            <div className="stat-delta up" style={{ marginTop: '0.35rem' }}>
              <TrendingUp size={12} />
              {fmt(cat.projection_30d)} projected / 30d
            </div>
            <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Avg {fmt(cat.avg_cost_per_return)} / return
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-2" style={{ marginBottom: '2rem' }}>
        {/* Bar chart */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: '0.25rem' }}>Cost by Category</div>
          <div className="card-subtitle" style={{ marginBottom: '1.25rem' }}>Total logistics + restocking + damage + lost value</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data} layout="vertical" margin={{ left: 10, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-light)" />
              <XAxis type="number" tickFormatter={v => `$${(v/1000).toFixed(0)}k`} fontSize={11} />
              <YAxis dataKey="category" type="category" fontSize={12} width={80} />
              <Tooltip formatter={v => fmt(v)} contentStyle={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', border: '1px solid var(--border-light)', borderRadius: '6px' }} />
              <Bar dataKey="total_cost" fill="var(--ws-espresso)" radius={[0, 4, 4, 0]} name="Total Cost" />
              <Bar dataKey="projection_30d" fill="var(--ws-mocha)" radius={[0, 4, 4, 0]} name="30d Projection" opacity={0.6} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Score trend over time */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: '0.25rem' }}>Return Rate Trend by Category</div>
          <div className="card-subtitle" style={{ marginBottom: '1.25rem' }}>Monthly return % over past 6 months</div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trends || MOCK_CATEGORY_TRENDS}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="month" fontSize={11} />
              <YAxis fontSize={11} tickFormatter={v => `${v}%`} />
              <Tooltip formatter={v => `${v}%`} contentStyle={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', border: '1px solid var(--border-light)', borderRadius: '6px' }} />
              <Legend wrapperStyle={{ fontSize: '0.72rem' }} />
              <Line type="monotone" dataKey="Furniture" stroke="#8b3a2a" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Lighting"  stroke="#b8960c" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Textiles"  stroke="#2d6a9f" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Kitchen"   stroke="#5a7a5c" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Per-return cost breakdown */}
      {data[0] && (
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: '0.25rem' }}>Cost Anatomy — {data[0].category} (Highest Loss)</div>
          <div className="card-subtitle" style={{ marginBottom: '1.25rem' }}>Where the money goes per return incident</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={costBreakdown}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis tickFormatter={v => `$${v.toLocaleString()}`} fontSize={11} />
              <Tooltip formatter={v => fmt(v)} contentStyle={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem' }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {costBreakdown.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   TAB 2 — TOP RETURNS TABLE
───────────────────────────────────────────────────────────────────────────── */
function TopReturnsTab({ data }) {
  const [sort, setSort] = useState('total_return_cost');

  const sortKey = sort === 'total_return_cost' ? 'total_return_cost' : sort;
  const sorted = [...data].sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0));

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <div className="card-title">Top Returned SKUs</div>
          <div className="card-subtitle">Ranked by total economic damage — logistics + restocking + damage</div>
        </div>
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="input" style={{ width: 'auto' }}
        >
          <option value="total_return_cost">Sort by Total Cost</option>
          <option value="return_count">Sort by Volume</option>
          <option value="return_rate">Sort by Return Rate</option>
        </select>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Category</th>
              <th>Brand</th>
              <th>Return Rate</th>
              <th>Volume</th>
              <th>Total Cost</th>
              <th>Criticality</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, i) => {
              const severity = row.return_rate > 0.25 ? 'High' : row.return_rate > 0.18 ? 'Medium' : 'Low';
              return (
                <tr key={row.sku_id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-muted)', width: '32px' }}>{i + 1}</td>
                  <td>
                    <div className="product-cell">
                      <div className="product-thumb">{row.emoji}</div>
                      <div>
                        <div className="sku-name">{row.product_name}</div>
                        <div className="sku-id">{row.sku_id}</div>
                      </div>
                    </div>
                  </td>
                  <td>{row.category}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{row.brand}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div className="score-track" style={{ width: '48px' }}>
                        <div className="score-fill score-fill-bad" style={{ width: `${row.return_rate * 100 / 0.4 * 100}%` }} />
                      </div>
                      <span style={{ fontWeight: 700, color: row.return_rate > 0.25 ? 'var(--status-high)' : 'var(--text-secondary)' }}>
                        {pct(row.return_rate)}
                      </span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{row.return_count}</td>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{fmt(row.total_return_cost)}</td>
                  <td><span className={`badge badge-${URGENCY_COLOR[severity]}`}>{severity}</span></td>
                  <td>
                    <button className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }}>
                      <ArrowRight size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   TAB 3 — LISTING AUTOPILOT
───────────────────────────────────────────────────────────────────────────── */
function ListingAutopilotTab({ data }) {
  const [active, setActive]   = useState(0);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied]   = useState({});
  const [copied, setCopied]   = useState(false);

  // VLM State
  const [vlmUploading, setVlmUploading] = useState(false);
  const [vlmResult, setVlmResult] = useState(null);

  const item = vlmResult || data[active];

  const handleApply = (idx) => {
    setApplying(true);
    setTimeout(() => { setApplying(false); setApplied(prev => ({ ...prev, [idx]: true })); }, 1200);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(item.suggested_description.replace(/\*\*/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVlmUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setVlmUploading(true);
    try {
      const res = await postVlmGapAnalysis(
        data[active]?.sku_id || 'SKU-000',
        data[active]?.current_description || 'Product desc',
        file
      );
      // Construct a compatible item object from the response
      setVlmResult({ ...data[active], ...res, gap_score: res.vlm_discrepancy_score, gap_identified: res.identified_gap, vlm_discrepancy_index: res.vlm_discrepancy_score, top_return_reasons: res.missing_tags });
    } catch (err) {
      console.error(err);
      alert("Failed to analyze image with VLM backend.");
    }
    setVlmUploading(false);
  };

  return (
    <div className="animate-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <div className="card-title">AI Listing Autopilot</div>
        <div className="card-subtitle">Compare current descriptions against return pain points and apply AI-generated rewrites in one click</div>
      </div>

      {/* SKU Selector */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {data.map((dsItem, i) => (
          <button key={dsItem.sku_id} onClick={() => { setActive(i); setVlmResult(null); }}
            style={{
              padding: '0.6rem 1rem',
              border: `2px solid ${active === i && !vlmResult ? 'var(--ws-espresso)' : 'var(--border-light)'}`,
              borderRadius: 'var(--radius-md)',
              background: active === i ? 'var(--ws-linen)' : 'white',
              cursor: 'pointer',
              transition: 'var(--transition)',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
            <span>{dsItem.emoji}</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>{dsItem.product_name}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Gap score: {Math.round(dsItem.gap_score * 100)}%</div>
            </div>
            {applied[i] && <Check size={14} color="var(--accent-sage)" />}
          </button>
        ))}
      </div>

      {/* VLM Image Upload area */}
      <div style={{ 
        border: '2px dashed var(--border-medium)', borderRadius: 'var(--radius-md)', 
        padding: '1.5rem', marginBottom: '2rem', textAlign: 'center', background: 'var(--bg-subtle)'
      }}>
        <input type="file" accept="image/*" id="vlm-upload" style={{ display: 'none' }} onChange={handleVlmUpload} />
        <label htmlFor="vlm-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <UploadCloud size={28} color="var(--ws-espresso)" />
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
            {vlmUploading ? 'Analyzing Image via VLM...' : 'Upload Real-World Photo to find semantic gaps'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Compare a photo against the current textual description to see what's missing
          </div>
        </label>
      </div>

      {item && (
        <>
          {/* VLM Discrepancy Alert */}
          {item.vlm_discrepancy_index > 0.6 && (
            <div style={{ background: 'var(--status-med-bg)', border: '1px solid #e6c84a', borderRadius: 'var(--radius-md)', padding: '0.9rem 1.2rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <Eye size={16} color="var(--status-med)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.78rem', color: '#7a5c00', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>
                  Visual-Text Discrepancy Index: {Math.round(item.vlm_discrepancy_index * 100)}%
                </div>
                <div style={{ fontSize: '0.82rem', color: '#7a5c00' }}>{item.gap_identified}</div>
              </div>
            </div>
          )}

          {/* Top return triggers */}
          <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Return triggers:</span>
            {(item.top_return_reasons || []).map(r => (
              <span key={r} className="tag-pill tag-risk">{r}</span>
            ))}
          </div>

          {/* Side-by-side diff */}
          <div className="grid grid-2" style={{ marginBottom: '1.25rem' }}>
            <div>
              <div className="diff-label" style={{ color: 'var(--text-muted)' }}>Current Description</div>
              <div className="diff-pane">{item.current_description}</div>
            </div>
            <div>
              <div className="diff-label" style={{ color: 'var(--accent-sage)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Zap size={12} /> AI-Suggested Rewrite <span className="badge badge-info" style={{ fontSize: '0.6rem' }}>GPT-4o Enhanced</span>
              </div>
              <div className="diff-pane suggested">
                {item.suggested_description.split(/(\*\*[^*]+\*\*)/).map((seg, j) => {
                  const isStrong = seg.startsWith('**') && seg.endsWith('**');
                  return isStrong
                    ? <strong key={j}>{seg.slice(2, -2)}</strong>
                    : <span key={j}>{seg}</span>;
                })}
              </div>
            </div>
          </div>

          {/* Action row */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button className="btn btn-primary" onClick={() => handleApply(active)} disabled={applying || applied[active]}>
              {applied[active] ? <><Check size={14} /> Applied to PDP</> : applying ? 'Applying…' : 'One-Click Apply →'}
            </button>
            <button className="btn btn-secondary" onClick={handleCopy}>
              {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Text</>}
            </button>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.3px' }}>
              Change type: <strong>{item.change_type}</strong>
            </span>
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   TAB 4 — SUPPORT TICKETS
───────────────────────────────────────────────────────────────────────────── */
function SupportTicketsTab({ data }) {
  const [applying, setApplying] = useState({});
  const [resolved, setResolved] = useState({});

  const handleResolve = (id) => {
    setApplying(p => ({ ...p, [id]: true }));
    setTimeout(() => {
      setApplying(p => ({ ...p, [id]: false }));
      setResolved(p => ({ ...p, [id]: true }));
    }, 1200);
  };

  return (
    <div className="animate-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <div className="card-title">Support Ticket Resolution Engine</div>
        <div className="card-subtitle">Pattern-detected tickets with AI-suggested resolutions — closes the loop between support, reviews, and returns</div>
      </div>

      {/* Header stats */}
      <div className="grid grid-3" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Open Tickets',    value: data.filter(d => d.status === 'Open').length,     color: 'var(--status-high)' },
          { label: 'Pattern Clusters', value: data.length,                                      color: 'var(--status-med)'  },
          { label: 'Suggested Actions', value: data.length,                                     color: 'var(--accent-sage)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ fontSize: '2rem', color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {data.map(ticket => (
        <div key={ticket.ticket_id} className="ticket-card">
          <div className="ticket-header">
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <span className="ticket-id">{ticket.ticket_id}</span>
              <span style={{ fontSize: '1.2rem' }}>{ticket.emoji}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {ticket.product_name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Issue: {ticket.issue_type} · SKU {ticket.sku_id}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className={`badge badge-${URGENCY_COLOR[ticket.urgency]}`}>{ticket.urgency}</span>
              <span className="ticket-pattern">🔁 {ticket.pattern_note}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className={`tag-pill tag-risk`}>Pattern: {ticket.pattern_count}x in 7 days</span>
          </div>

          <div className="ticket-resolution">
            <div style={{ fontWeight: 700, fontSize: '0.72rem', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--accent-sage)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle size={12} /> AI Suggested Resolution: {ticket.resolution_action}
            </div>
            <div style={{ fontSize: '0.82rem', lineHeight: 1.6 }}>{ticket.resolution_text}</div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.9rem' }}>
            <button
              className="btn btn-sm"
              style={{ background: resolved[ticket.ticket_id] ? 'var(--accent-sage)' : 'var(--ws-charcoal)', color: 'white', border: 'none' }}
              onClick={() => handleResolve(ticket.ticket_id)}
              disabled={resolved[ticket.ticket_id]}
            >
              {resolved[ticket.ticket_id] ? <><Check size={12} /> Resolved</> : applying[ticket.ticket_id] ? 'Applying…' : `Apply: ${ticket.resolution_action}`}
            </button>
            <button className="btn btn-secondary btn-sm">View Full Thread</button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   TAB 5 — EARLY WARNING SYSTEM
───────────────────────────────────────────────────────────────────────────── */
function EWSTab({ data, trends }) {
  const [expanded, setExpanded] = useState({});

  return (
    <div className="animate-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <div className="card-title">Early Warning System</div>
        <div className="card-subtitle">AI predicts 30-day return rates from first 14-day sales velocity — catch problems before they scale</div>
      </div>

      {/* Category trend chart */}
      <div className="card card-pad" style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Score vs Time — All Categories
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={trends || MOCK_CATEGORY_TRENDS}>
            <defs>
              <linearGradient id="furniture" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b3a2a" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#8b3a2a" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="lighting" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#b8960c" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#b8960c" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
            <XAxis dataKey="month" fontSize={11} />
            <YAxis fontSize={11} tickFormatter={v => `${v}%`} />
            <Tooltip formatter={v => `${v}%`} contentStyle={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', border: '1px solid var(--border-light)', borderRadius: '6px' }} />
            <Legend wrapperStyle={{ fontSize: '0.72rem' }} />
            <Area type="monotone" dataKey="Furniture" stroke="#8b3a2a" fill="url(#furniture)" strokeWidth={2} />
            <Area type="monotone" dataKey="Lighting"  stroke="#b8960c" fill="url(#lighting)"  strokeWidth={2} />
            <Area type="monotone" dataKey="Textiles"  stroke="#2d6a9f" fill="none"             strokeWidth={2} strokeDasharray="4 2" />
            <Area type="monotone" dataKey="Kitchen"   stroke="#5a7a5c" fill="none"             strokeWidth={2} strokeDasharray="4 2" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* EWS Product cards */}
      {data.map(item => {
        const isHigh = item.risk_level === 'High';
        const isMed  = item.risk_level === 'Medium';
        const riskColor = isHigh ? 'high' : isMed ? 'med' : 'low';
        return (
          <div key={item.sku_id} className="ews-card">
            <div style={{ fontSize: '1.8rem', flexShrink: 0 }}>{item.emoji}</div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{item.product_name}</div>
                <span className={`badge badge-${riskColor}`}>{item.risk_level} Risk</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.category} · {item.sku_id}</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                {item.n_orders_14d} orders in first 14 days · Early return rate: {pct(item.early_return_rate)}
              </div>
              {/* Sparkline */}
              <div className="sparkline-wrap">
                {(item.sparkline || [8,10,12,15,18,20]).map((h, i) => {
                  const max = Math.max(...(item.sparkline || [20]));
                  return (
                    <div key={i} className={`sparkline-bar ${i === (item.sparkline||[]).length-1 ? 'active' : ''}`}
                      style={{ height: `${Math.round((h / max) * 24)}px`, alignSelf: 'flex-end' }} />
                  );
                })}
              </div>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div className={`ews-risk-score ${item.risk_level.toLowerCase()}`}>
                {pct(item.predicted_30d_return_rate)}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>predicted 30d rate</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   TAB 6 — ACTION QUEUE
───────────────────────────────────────────────────────────────────────────── */
function ActionQueueTab({ data }) {
  const [done, setDone]     = useState({});
  const [loading, setLoading] = useState({});

  const handleDone = (idx) => {
    setLoading(p => ({ ...p, [idx]: true }));
    setTimeout(() => {
      setLoading(p => ({ ...p, [idx]: false }));
      setDone(p => ({ ...p, [idx]: true }));
    }, 900);
  };

  const pending  = data.filter((_, i) => !done[i]);
  const resolved = data.filter((_, i) => done[i]);
  const savings  = resolved.reduce((s, item) => s + item.cost_at_risk, 0);

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div className="card-title">Priority Action Queue</div>
          <div className="card-subtitle">Urgency-sorted interventions ranked by dollar-at-risk — resolve high-impact issues first</div>
        </div>
        {savings > 0 && (
          <div style={{ background: 'var(--status-low-bg)', border: '1px solid #c3ddc5', borderRadius: 'var(--radius-md)', padding: '0.75rem 1.25rem', textAlign: 'right' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--accent-sage)', marginBottom: '0.2rem' }}>
              Savings Recovered
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 600, color: 'var(--accent-sage)' }}>
              {fmt(savings)}
            </div>
          </div>
        )}
      </div>

      {/* Summary stat */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['High','Medium','Low'].map(u => {
          const count = pending.filter(d => d.urgency === u).length;
          return (
            <div key={u} style={{
              padding: '0.5rem 1rem',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex', gap: '0.5rem', alignItems: 'center',
              fontSize: '0.8rem',
            }}>
              <span className={`badge badge-${URGENCY_COLOR[u]}`}>{u}</span>
              <span style={{ fontWeight: 600 }}>{count} pending</span>
            </div>
          );
        })}
      </div>

      {data.map((action, i) => {
        const urgCls = URGENCY_COLOR[action.urgency] || 'low';
        return (
          <div key={i} className={`action-row ${action.urgency.toLowerCase()}-urgency`}
            style={{ opacity: done[i] ? 0.45 : 1, transition: 'opacity 0.4s' }}>
            <div className={`action-icon ${urgCls}`}>
              <span style={{ fontSize: '1.1rem' }}>{action.emoji}</span>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.2rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{action.action}</span>
                <span className={`badge badge-${urgCls}`}>{action.urgency}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'Courier New' }}>{action.sku_id}</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{action.detail}</div>
            </div>

            <div className="action-cost">{fmt(action.cost_at_risk)}</div>

            <button
              className="btn btn-sm"
              style={{
                flexShrink: 0,
                background: done[i] ? 'var(--accent-sage)' : 'var(--ws-charcoal)',
                color: 'white', border: 'none',
              }}
              onClick={() => handleDone(i)}
              disabled={done[i]}
            >
              {done[i] ? <><Check size={12} /> Done</> : loading[i] ? '…' : 'Mark Done'}
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN MERCHANT DASHBOARD
───────────────────────────────────────────────────────────────────────────── */
export default function MerchantDashboard() {
  const [activeTab, setActiveTab]   = useState('ledger');
  const [ledger,    setLedger]      = useState(MOCK_LOSS_LEDGER);
  const [returns,   setReturns]     = useState(MOCK_TOP_RETURNS);
  const [gaps,      setGaps]        = useState(MOCK_LISTING_GAPS);
  const [tickets,   setTickets]     = useState(MOCK_SUPPORT_TICKETS);
  const [ews,       setEws]         = useState(MOCK_EWS);
  const [actions,   setActions]     = useState(MOCK_ACTION_QUEUE);
  const [trends,    setTrends]      = useState(MOCK_CATEGORY_TRENDS);

  useEffect(() => {
    getLossLedger()     .then(d => d && setLedger(d));
    getTopReturns()     .then(d => d && setReturns(d));
    getListingGaps()    .then(d => d && setGaps(d));
    getSupportTickets() .then(d => d && setTickets(d));
    getEWSAlerts()      .then(d => d && setEws(d));
    getActionQueue()    .then(d => d && setActions(d));
    getCategoryTrends() .then(d => d && setTrends(d));
  }, []);

  const totalAt30d = ledger.reduce((s, r) => s + r.projection_30d, 0);

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Dashboard Sidebar */}
      <div className="sidebar">
        <div className="sidebar-section-label">Overview</div>
        {TABS.map(tab => (
          <div key={tab.id}
            className={`sidebar-link ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}>
            {tab.icon} {tab.label}
          </div>
        ))}

        <div className="sidebar-section-label" style={{ marginTop: '1.5rem' }}>Summary</div>
        <div style={{ padding: '0.75rem 1.5rem' }}>
          <div style={{ fontSize: '0.68rem', letterSpacing: '0.5px', color: 'rgba(255,255,255,0.4)', marginBottom: '0.3rem' }}>
            30-Day Projection
          </div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: '#f5c842', fontWeight: 600 }}>
            ${(totalAt30d / 1000).toFixed(1)}k
          </div>
          <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', marginTop: '0.25rem' }}>
            total cost at risk
          </div>
        </div>

        <div style={{ padding: '0 1.5rem', marginTop: '1rem' }}>
          {[
            { label: 'Critical SKUs',  value: returns.filter(r => r.return_rate > 0.25).length, color: '#e85c4e' },
            { label: 'Open Tickets',   value: tickets.filter(t => t.status === 'Open').length,   color: '#e6a817' },
            { label: 'EWS Alerts',     value: ews.filter(e => e.risk_level === 'High').length,   color: '#e85c4e' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{s.label}</span>
              <span style={{ fontWeight: 700, fontSize: '0.85rem', color: s.color }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="page-content" style={{ flex: 1, padding: '2rem 2.5rem', background: 'var(--bg-page)' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', fontWeight: 400 }}>
              Returns Intelligence Dashboard
            </h1>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-ghost btn-sm"><RefreshCw size={14} /> Refresh</button>
              <button className="btn btn-secondary btn-sm"><Settings size={14} /> Settings</button>
            </div>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Williams Sonoma Inc · Williams Sonoma, Pottery Barn, CB2, West Elm · Updated 2 min ago
          </p>
        </div>

        {/* Tab bar */}
        <div className="tab-bar">
          {TABS.map(tab => (
            <button key={tab.id} className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tab panels */}
        {activeTab === 'ledger'    && <LossLedgerTab      data={ledger}  trends={trends} />}
        {activeTab === 'returns'   && <TopReturnsTab       data={returns} />}
        {activeTab === 'autopilot' && <ListingAutopilotTab data={gaps}   />}
        {activeTab === 'tickets'   && <SupportTicketsTab   data={tickets} />}
        {activeTab === 'ews'       && <EWSTab              data={ews}    trends={trends} />}
        {activeTab === 'actions'   && <ActionQueueTab      data={actions} />}
      </div>
    </div>
  );
}
