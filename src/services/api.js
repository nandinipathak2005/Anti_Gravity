const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function apiFetch(path, opts = {}) {
  try {
    const res = await fetch(`${BASE}${path}`, opts);
    if (!res.ok) throw new Error(`API ${res.status}`);
    return res.json();
  } catch (e) {
    console.warn(`[API] ${path} offline, using mock data`);
    return null;
  }
}

// ── Customer ──────────────────────────────────────────────────────────────────
export const getEnrichPersonalised = (skuId, custId) =>
  apiFetch(`/enrich/${skuId}/${custId}`);

export const postCheckoutRisk = (skuId, customerId) =>
  apiFetch('/checkout-risk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sku_id: skuId, customer_id: customerId }),
  });

// ── Merchant ──────────────────────────────────────────────────────────────────
export const getLossLedger     = ()        => apiFetch('/dashboard/loss-ledger');
export const getTopReturns     = ()        => apiFetch('/dashboard/top-returns');
export const getListingGaps    = ()        => apiFetch('/dashboard/listing-gaps');
export const getSupportTickets = ()        => apiFetch('/dashboard/support-resolutions');
export const getEWSAlerts      = ()        => apiFetch('/dashboard/ews-alerts');
export const getActionQueue    = ()        => apiFetch('/dashboard/action-queue');
export const getCategoryTrends = ()        => apiFetch('/dashboard/category-trends');

// ── Machine Learning & New Features ─────────────────────────────────────────────

export const postVlmGapAnalysis = async (skuId, descText, file) => {
  const formData = new FormData();
  formData.append('sku_id', skuId);
  formData.append('description_text', descText);
  formData.append('image', file);
  
  const res = await fetch(`${BASE}/ml/vlm-gap-analysis`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('VLM Error');
  return res.json();
};

export const postConversationalReturn = async (userInput, history = []) => {
  const res = await fetch(`${BASE}/ml/conversational-return`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_input: userInput, history }),
  });
  if (!res.ok) throw new Error('Conversational API Error');
  return res.json();
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MOCK DATA (used whenever the backend is offline)
// ═══════════════════════════════════════════════════════════════════════════════

export const MOCK_ENRICH = {
  sku_id: 'SKU-042',
  product_name: 'Dawson Teak Dining Table, 72"',
  category: 'Furniture',
  price: 1299,
  delivery_eta_days: 7,
  vlm_discrepancy_index: 0.81,
  tags: [
    { tag_name: 'Too Dark', tag_type: 'risk',     confidence_score: 0.87 },
    { tag_name: 'Colour Mismatch', tag_type: 'risk', confidence_score: 0.79 },
    { tag_name: 'Pet Friendly',    tag_type: 'positive', confidence_score: 0.72 },
    { tag_name: 'Solid Wood',      tag_type: 'quality',  confidence_score: 0.94 },
    { tag_name: 'Assembly Required', tag_type: 'info',  confidence_score: 0.88 },
    { tag_name: 'High Return Rate',tag_type: 'risk',     confidence_score: 0.91 },
  ],
  scores: {
    score_quality:      4.1,
    score_value:        3.6,
    score_as_described: 3.2,
    score_colour_match: 2.8,
  },
  return_reasons: {
    'Colour looks different in real life': 28,
    'Does not match description':          18,
    'Quality lower than expected':          9,
    'Changed my mind':                      7,
    'Defective product':                    4,
  },
  ai_summary:
    'Customers consistently love the craftsmanship and solid feel, but 34% report the teak tone shifts from warm amber in photos to cool grey in artificial lighting — particularly in north-facing rooms. Best experienced in natural daylight.',
  personalised_reviews: [
    {
      review_id: 'R1',
      reviewer_name: 'Sarah M.',
      rating: 5,
      review_title: 'Stunning in my breakfast nook',
      review_text:
        'I have south-facing windows and it looks exactly like the product photo — warm, rich and gorgeous. Worth every penny.',
      match_label: '98% profile match',
      lifestyle_tags: ['Bright Lighting', 'Pet Owner'],
    },
    {
      review_id: 'R2',
      reviewer_name: 'James T.',
      rating: 3,
      review_title: 'Beautiful table, darker than photos',
      review_text:
        'Our dining room has recessed LED lighting (cooler bulbs) and the grain looks noticeably grey-brown rather than the warm honey tone in pictures.',
      match_label: '91% profile match',
      lifestyle_tags: ['Apartment', 'Minimalist'],
    },
    {
      review_id: 'R3',
      reviewer_name: 'Priya K.',
      rating: 4,
      review_title: 'Solid quality, minor colour variance',
      review_text:
        'I have two large dogs and it holds up brilliantly. Colour is slightly different but I expected natural wood variation. The construction is exceptional.',
      match_label: '87% profile match',
      lifestyle_tags: ['Pet Owner', 'Large House'],
    },
  ],
  phantom_review: {
    text: "Based on buyers with similar warm-lighting apartments, this table's teak grain tends to read richer than under cool overhead lighting — overall sentiment skews positive once expectations are set correctly.",
    source_count: 12,
    sentiment: 'cautiously_positive',
  },
  bundle_suggestions: [
    { sku_id: 'SKU-105', name: 'Dawson Teak Bench', price: 449, emoji: '🪑' },
    { sku_id: 'SKU-088', name: 'Linen Table Runner', price: 79, emoji: '🧵' },
    { sku_id: 'SKU-201', name: 'Warm Edison Pendant', price: 199, emoji: '💡' },
  ],
};

export const MOCK_RISK = {
  risk_score:        0.67,
  personalised_score: 0.78,
  risk_level:        'High',
  warning_message:
    "67% of buyers with your lighting profile found this lamp 'too dark' in practice. Consider requesting a swatch or viewing in-store.",
  top_tags_triggering: ['Too Dark', 'Colour Mismatch'],
};

export const MOCK_LOSS_LEDGER = [
  { category: 'Furniture',  total_cost: 38200, return_count: 178, projection_30d: 18400, avg_cost_per_return: 215, logistics: 12800, restocking: 9400, damage: 8000, lost_value: 8000 },
  { category: 'Lighting',   total_cost: 42800, return_count: 234, projection_30d: 15200, avg_cost_per_return: 183, logistics: 16200, restocking: 11000, damage: 7600, lost_value: 8000 },
  { category: 'Textiles',   total_cost: 21600, return_count: 302, projection_30d: 8200,  avg_cost_per_return:  71, logistics:  8400, restocking:  6200, damage: 3800, lost_value: 3200 },
  { category: 'Outdoor',    total_cost: 15300, return_count:  89, projection_30d: 6100,  avg_cost_per_return: 172, logistics:  5800, restocking:  4200, damage: 2900, lost_value: 2400 },
  { category: 'Kitchen',    total_cost:  9200, return_count: 156, projection_30d: 3800,  avg_cost_per_return:  59, logistics:  3400, restocking:  2600, damage: 1600, lost_value: 1600 },
];

export const MOCK_TOP_RETURNS = [
  { sku_id: 'SKU-042', product_name: 'Teak Dining Table 72"',       category: 'Furniture', brand: 'West Elm',    price: 1299, return_count: 34, total_return_cost: 12420, return_rate: 0.22, emoji: '🪵' },
  { sku_id: 'SKU-018', product_name: 'Havenly Ceramic Floor Lamp',   category: 'Lighting',  brand: 'Pottery Barn', price: 289,  return_count: 52, total_return_cost:  9516, return_rate: 0.29, emoji: '🔆' },
  { sku_id: 'SKU-091', product_name: 'Willoughby Velvet Sectional',  category: 'Furniture', brand: 'CB2',          price: 2499, return_count: 18, total_return_cost:  8964, return_rate: 0.18, emoji: '🛋️' },
  { sku_id: 'SKU-063', product_name: 'Belgian Linen Duvet, King',    category: 'Textiles',  brand: 'West Elm',    price: 149,  return_count: 88, total_return_cost:  6512, return_rate: 0.31, emoji: '🛏️' },
  { sku_id: 'SKU-117', product_name: 'Heritage Matte Black Faucet',  category: 'Kitchen',   brand: 'Pottery Barn', price: 399,  return_count: 29, total_return_cost:  5568, return_rate: 0.24, emoji: '🚿' },
  { sku_id: 'SKU-055', product_name: 'Shibori Indigo Throw Rug',     category: 'Textiles',  brand: 'West Elm',    price: 349,  return_count: 41, total_return_cost:  4920, return_rate: 0.27, emoji: '🪺' },
];

export const MOCK_LISTING_GAPS = [
  {
    sku_id: 'SKU-042',
    product_name: 'Teak Dining Table 72"',
    gap_score: 0.78,
    vlm_discrepancy_index: 0.81,
    gap_identified: 'Product description omits warm vs cool tonal shift of teak grain under different lighting.',
    current_description:
      'Crafted from sustainably sourced teak, this 72-inch dining table brings natural warmth to any space. Features a smooth finish and solid construction.',
    suggested_description:
      'Crafted from sustainably sourced teak, this 72-inch dining table showcases the natural variation of teak grain — which appears **warm amber in natural daylight** but may read as **cool grey-brown in artificial or cooler lighting**. We recommend viewing in your intended lighting environment before purchase. Features a smooth satin finish and mortise-tenon joinery rated for 10+ years.',
    change_type: 'Colour/Tone Disclosure',
    top_return_reasons: ['Colour looks different in real life', 'Does not match description'],
    emoji: '🪵',
  },
  {
    sku_id: 'SKU-018',
    product_name: 'Havenly Ceramic Floor Lamp',
    gap_score: 0.65,
    vlm_discrepancy_index: 0.69,
    gap_identified: 'Shade opacity and light output not described. Visual tokens show opaque drum shade.',
    current_description:
      'A modern ceramic-based floor lamp with a warm-white drum shade. Perfect for living room or bedroom accent use.',
    suggested_description:
      'A modern ceramic-based floor lamp featuring a **semi-opaque warm-white drum shade** that diffuses light softly rather than projecting bright focused illumination. Ideal for ambient and mood lighting — for task reading, pair with a 800+ lumen warm-white LED bulb. Shade diameter 18", overall height 62".',
    change_type: 'Opacity/Brightness Disclosure',
    top_return_reasons: ['Too dark for reading', 'Does not match description'],
    emoji: '🔆',
  },
];

export const MOCK_SUPPORT_TICKETS = [
  {
    ticket_id: 'T-1041',
    sku_id: 'SKU-091',
    product_name: 'Willoughby Velvet Sectional',
    issue_type: 'Assembly',
    status: 'Open',
    urgency: 'High',
    resolution_action: 'Add assembly video',
    resolution_text:
      'Add step-by-step assembly video to the PDP. This is the 4th ticket about "missing bracket" for this SKU this week — update the FAQ within 24h.',
    pattern_count: 4,
    pattern_note: '4th assembly complaint in 7 days',
    emoji: '🔧',
  },
  {
    ticket_id: 'T-1038',
    sku_id: 'SKU-042',
    product_name: 'Teak Dining Table 72"',
    issue_type: 'Colour Mismatch',
    status: 'Open',
    urgency: 'High',
    resolution_action: 'Update hero image',
    resolution_text:
      'Reshoot the hero image under neutral 5000K lighting. 11 colour-mismatch tickets in 30 days — the warm-lit studio photo is creating a 31% return rate.',
    pattern_count: 11,
    pattern_note: '11 colour tickets in 30 days',
    emoji: '🎨',
  },
  {
    ticket_id: 'T-1027',
    sku_id: 'SKU-063',
    product_name: 'Belgian Linen Duvet, King',
    issue_type: 'Size Perception',
    status: 'In Review',
    urgency: 'Medium',
    resolution_action: 'Add scale reference image',
    resolution_text:
      'Add ruler or on-model reference image. Pattern repeat looks larger in photos than reality — 6 size-related tickets this month.',
    pattern_count: 6,
    pattern_note: '6 size tickets this month',
    emoji: '📐',
  },
];

export const MOCK_EWS = [
  { sku_id: 'SKU-201', product_name: 'Linen Bar Stool Set/2',      category: 'Furniture', predicted_30d_return_rate: 0.31, risk_level: 'High',   early_return_rate: 0.22, n_orders_14d: 45, sparkline: [12,15,18,22,28,31], emoji: '🪑' },
  { sku_id: 'SKU-198', product_name: 'Outdoor Rope Ottoman',        category: 'Outdoor',   predicted_30d_return_rate: 0.19, risk_level: 'Medium', early_return_rate: 0.11, n_orders_14d: 28, sparkline: [ 8, 9,10,11,15,19], emoji: '🪴' },
  { sku_id: 'SKU-205', product_name: 'Enamelled Cast Iron Set/5',   category: 'Kitchen',   predicted_30d_return_rate: 0.08, risk_level: 'Low',    early_return_rate: 0.04, n_orders_14d: 62, sparkline: [ 4, 5, 5, 6, 7, 8], emoji: '🍳' },
  { sku_id: 'SKU-214', product_name: 'Marble Hexagon Side Table',   category: 'Furniture', predicted_30d_return_rate: 0.24, risk_level: 'Medium', early_return_rate: 0.16, n_orders_14d: 33, sparkline: [10,12,15,18,21,24], emoji: '🪨' },
];

export const MOCK_ACTION_QUEUE = [
  { sku_id: 'SKU-042', action: 'Update Photos',       detail: 'Colour temp mismatch between studio image and in-home result.', urgency: 'High',   cost_at_risk: 12420, emoji: '📸' },
  { sku_id: 'SKU-018', action: 'Rewrite Description',  detail: 'Shade opacity undescribed — 29% return rate driven by "too dark".', urgency: 'High',   cost_at_risk:  9516, emoji: '✍️'  },
  { sku_id: 'SKU-091', action: 'Add Assembly Video',   detail: 'Assembly complaints spiking — 4 support tickets this week.', urgency: 'High',   cost_at_risk:  8964, emoji: '🎬' },
  { sku_id: 'SKU-063', action: 'Add Size Reference',   detail: 'Pattern scale differs from photo perception.', urgency: 'Medium', cost_at_risk:  6512, emoji: '📐' },
  { sku_id: 'SKU-117', action: 'Update Finish Labels', detail: '"Matte" finish described as "glossy" in 11 reviews.',   urgency: 'Low',    cost_at_risk:  5568, emoji: '🏷️'  },
];

export const MOCK_CATEGORY_TRENDS = [
  { month: 'Nov', Furniture: 28, Lighting: 31, Textiles: 18, Kitchen: 12 },
  { month: 'Dec', Furniture: 32, Lighting: 38, Textiles: 22, Kitchen: 15 },
  { month: 'Jan', Furniture: 29, Lighting: 34, Textiles: 19, Kitchen: 11 },
  { month: 'Feb', Furniture: 34, Lighting: 36, Textiles: 24, Kitchen: 14 },
  { month: 'Mar', Furniture: 38, Lighting: 41, Textiles: 28, Kitchen: 17 },
  { month: 'Apr', Furniture: 36, Lighting: 39, Textiles: 26, Kitchen: 16 },
];
