'use client';

import { useState, type FormEvent } from 'react';

const SERVICE_OPTIONS = [
  { label: 'AI & RAG Pipeline Development', baseMin: 45000, baseMax: 120000 },
  { label: 'Custom Web & Mobile App Development', baseMin: 40000, baseMax: 150000 },
  { label: 'EdTech LMS Platform', baseMin: 50000, baseMax: 160000 },
  { label: 'Enterprise SaaS Engineering', baseMin: 65000, baseMax: 220000 },
  { label: 'Cloud & DevOps Consulting', baseMin: 25000, baseMax: 85000 },
  { label: 'E-Commerce Solutions', baseMin: 35000, baseMax: 110000 },
];

const TIER_MULTIPLIER: Record<string, { label: string; factor: number }> = {
  mvp: { label: 'MVP / Starter', factor: 1.0 },
  growth: { label: 'Growth / Business', factor: 1.6 },
  enterprise: { label: 'Enterprise / Custom Scale', factor: 2.4 },
};

const ADDONS = [
  { id: 'auth', label: 'Role-Based Auth & Admin Portal', addMin: 12000, addMax: 25000 },
  { id: 'payments', label: 'Payment Gateway (Razorpay/Stripe)', addMin: 8000, addMax: 18000 },
  { id: 'seo', label: 'SEO, Blog CMS & Analytics', addMin: 7000, addMax: 15000 },
  { id: 'ai', label: 'AI Chatbot / RAG Search Integration', addMin: 18000, addMax: 45000 },
];

function formatInr(n: number) {
  return `₹${Math.round(n / 1000) * 1000}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function QuoteCalculator() {
  const [serviceIndex, setServiceIndex] = useState(0);
  const [tier, setTier] = useState<'mvp' | 'growth' | 'enterprise'>('growth');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['auth']);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [timeline, setTimeline] = useState('4–6 weeks');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const selectedService = SERVICE_OPTIONS[serviceIndex];
  const tierInfo = TIER_MULTIPLIER[tier];
  const addonsCost = selectedAddons.reduce(
    (acc, id) => {
      const found = ADDONS.find((a) => a.id === id);
      return found ? { min: acc.min + found.addMin, max: acc.max + found.addMax } : acc;
    },
    { min: 0, max: 0 }
  );

  const estMin = selectedService.baseMin * tierInfo.factor + addonsCost.min;
  const estMax = selectedService.baseMax * tierInfo.factor + addonsCost.max;
  const estimateText = `${formatInr(estMin)} – ${formatInr(estMax)}`;

  function toggleAddon(id: string) {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const addonNames = selectedAddons
        .map((id) => ADDONS.find((a) => a.id === id)?.label)
        .filter(Boolean)
        .join(', ');

      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: clientName.trim(),
          clientEmail: clientEmail.trim(),
          serviceName: selectedService.label,
          plan: tierInfo.label,
          estimatedBudget: estimateText,
          timeline,
          notes: [addonNames ? `Add-ons: ${addonNames}` : null, notes.trim() || null]
            .filter(Boolean)
            .join('\n'),
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setResult({ ok: false, text: data.message || 'Could not submit quote request.' });
        return;
      }
      setResult({ ok: true, text: `${data.message} (Ref: ${data.data?.orderId})` });
      setClientName('');
      setClientEmail('');
      setNotes('');
    } catch {
      setResult({ ok: false, text: 'Network error. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section" id="quote-calculator" style={{ background: 'var(--color-bg-alt)' }}>
      <div className="container">
        <div className="section-header" style={{ maxWidth: 680, margin: '0 auto 36px' }}>
          <div className="section-eyebrow">Interactive Estimator</div>
          <h2 className="display-md">
            Get a Custom <span className="gradient-text">Project Quote</span>
          </h2>
          <p className="section-subtitle">
            Pick your service, project scope, and optional features to get an instant INR budget
            range and send a structured request directly to our team.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 28,
            alignItems: 'start',
          }}
        >
          {/* Left: Calculator Controls */}
          <div className="contact-form-card">
            <div className="form-group">
              <label className="form-label">1. Select Core Service</label>
              <select
                className="form-select"
                value={serviceIndex}
                onChange={(e) => setServiceIndex(Number(e.target.value))}
              >
                {SERVICE_OPTIONS.map((opt, idx) => (
                  <option key={opt.label} value={idx}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">2. Project Scope</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(['mvp', 'growth', 'enterprise'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`filter-pill${tier === key ? ' active' : ''}`}
                    onClick={() => setTier(key)}
                  >
                    {TIER_MULTIPLIER[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">3. Optional Add-Ons</label>
              <div style={{ display: 'grid', gap: 10 }}>
                {ADDONS.map((addon) => (
                  <label
                    key={addon.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '10px 12px',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={selectedAddons.includes(addon.id)}
                        onChange={() => toggleAddon(addon.id)}
                      />
                      {addon.label}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      +{formatInr(addon.addMin)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div
              style={{
                marginTop: 18,
                padding: 18,
                borderRadius: 'var(--radius-md)',
                background:
                  'linear-gradient(135deg, rgba(37,99,235,0.08) 0%, rgba(14,165,233,0.12) 100%)',
                border: '1px solid var(--color-border)',
              }}
            >
              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                Estimated Investment Range
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-accent)' }}>
                {estimateText}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                Final proposal depends on exact scope, integrations &amp; delivery timeline.
              </div>
            </div>
          </div>

          {/* Right: Submit Form */}
          <div className="contact-form-card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 14 }}>
              Send This Quote Request
            </h3>
            {result && (
              <div
                className={result.ok ? 'form-success' : 'form-error'}
                style={{ display: 'block', marginBottom: 14 }}
              >
                {result.text}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Your Name *</label>
                <input
                  className="form-input"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  className="form-input"
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="you@company.com"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Timeline</label>
                <select
                  className="form-select"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                >
                  <option value="2–3 weeks (Urgent)">2–3 weeks (Urgent)</option>
                  <option value="4–6 weeks">4–6 weeks</option>
                  <option value="2–3 months">2–3 months</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Project Details (optional)</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 88 }}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Briefly describe your goals, existing stack, or references..."
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
                {busy ? 'Sending Request...' : 'Request Official Proposal →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
