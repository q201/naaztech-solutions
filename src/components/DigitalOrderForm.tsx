'use client';

import { useState, type FormEvent } from 'react';

export function DigitalOrderForm({
  productId,
  productTitle,
  priceInr,
}: {
  productId: string;
  productTitle: string;
  priceInr: number;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    message: string;
    orderId?: string;
    downloadUrl?: string | null;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch('/api/digital-products/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          buyerName: name.trim(),
          buyerEmail: email.trim(),
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setResult({ ok: false, message: data.message || 'Could not place order request.' });
        return;
      }
      setResult({
        ok: true,
        message: data.message,
        orderId: data.data?.orderId,
        downloadUrl: data.data?.downloadUrl,
      });
      setName('');
      setEmail('');
    } catch {
      setResult({ ok: false, message: 'Network error. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="contact-form-card" style={{ position: 'sticky', top: 'calc(var(--nav-height) + 24px)' }}>
      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
        Instant Digital Delivery
      </div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>
        {priceInr === 0 ? 'Get Free Access' : `Order for ₹${priceInr}`}
      </h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 18 }}>
        Enter your details to receive the payment &amp; download link for{' '}
        <strong>{productTitle}</strong>.
      </p>

      {result && (
        <div
          className={result.ok ? 'form-success' : 'form-error'}
          style={{ display: 'block', marginBottom: 16, fontSize: '0.86rem' }}
        >
          <div>{result.message}</div>
          {result.orderId && (
            <div style={{ marginTop: 6, fontSize: '0.78rem' }}>
              Order ID: <code>{result.orderId}</code>
            </div>
          )}
          {result.downloadUrl && (
            <div style={{ marginTop: 10 }}>
              <a
                href={result.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                Download Now ↓
              </a>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="dp-buyer-name">
            Full Name *
          </label>
          <input
            id="dp-buyer-name"
            className="form-input"
            required
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="dp-buyer-email">
            Email Address *
          </label>
          <input
            id="dp-buyer-email"
            type="email"
            className="form-input"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={busy}
        >
          {busy
            ? 'Submitting...'
            : priceInr === 0
            ? 'Get Free Download →'
            : `Request Access (₹${priceInr}) →`}
        </button>
      </form>

      <div
        style={{
          marginTop: 16,
          paddingTop: 14,
          borderTop: '1px solid var(--color-border)',
          fontSize: '0.78rem',
          color: 'var(--color-text-muted)',
          display: 'grid',
          gap: 6,
        }}
      >
        <div>✓ UPI / Bank Transfer / Card link sent via email</div>
        <div>✓ Instant lifetime download access</div>
        <div>✓ Dedicated support: support@naaztechsolutions.in</div>
      </div>
    </div>
  );
}
