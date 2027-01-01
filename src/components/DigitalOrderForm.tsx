'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

type PaymentMethod = 'razorpay' | 'card' | 'stripe' | 'payoneer';

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; sub: string; icon: string }[] = [
  { id: 'razorpay', label: 'Razorpay', sub: 'UPI, NetBanking, Wallets', icon: '⚡' },
  { id: 'card', label: 'Cards', sub: 'Credit / Debit Cards', icon: '💳' },
  { id: 'stripe', label: 'Stripe', sub: 'International Cards', icon: '🌐' },
  { id: 'payoneer', label: 'Payoneer', sub: 'Global Transfer / Invoice', icon: '🏦' },
];

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function DigitalOrderForm({
  productId,
  productTitle,
  priceInr,
}: {
  productId: string;
  productTitle: string;
  priceInr: number;
}) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoStep, setDemoStep] = useState<{
    orderId: string;
    amountInr: number;
    label: string;
  } | null>(null);
  const [payoneerStep, setPayoneerStep] = useState<{
    orderId: string;
    amountInr: number;
    payoneerEmail: string;
  } | null>(null);

  async function completeVerification(payload: {
    orderId: string;
    mode: 'free' | 'razorpay' | 'demo';
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  }) {
    const verifyRes = await fetch('/api/digital-products/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const verifyData = await verifyRes.json();
    if (!verifyData.success) {
      setError(verifyData.message || 'Payment verification failed.');
      return;
    }
    router.push(
      `/digital-products/thank-you?order=${encodeURIComponent(
        verifyData.data.orderId
      )}&token=${encodeURIComponent(verifyData.data.downloadToken)}`
    );
  }

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setPayoneerStep(null);
    setDemoStep(null);

    try {
      const res = await fetch('/api/digital-products/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          buyerName: name.trim(),
          buyerEmail: email.trim(),
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.message || 'Could not start checkout.');
        return;
      }

      const info = data.data as {
        mode: 'free' | 'razorpay' | 'stripe' | 'payoneer' | 'demo';
        orderId: string;
        amountInr: number;
        amountPaise: number;
        keyId?: string | null;
        razorpayOrderId?: string | null;
        stripeUrl?: string;
        payoneerEmail?: string;
      };

      if (info.mode === 'free') {
        await completeVerification({ orderId: info.orderId, mode: 'free' });
        return;
      }

      if (info.mode === 'payoneer') {
        setPayoneerStep({
          orderId: info.orderId,
          amountInr: info.amountInr,
          payoneerEmail: info.payoneerEmail || 'support@naaztechsolutions.in',
        });
        return;
      }

      if (info.mode === 'stripe' && info.stripeUrl) {
        window.location.href = info.stripeUrl;
        return;
      }

      if (info.mode === 'demo') {
        const label = PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label || 'Card';
        setDemoStep({ orderId: info.orderId, amountInr: info.amountInr, label });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError('Could not load Razorpay checkout. Please disable blockers and try again.');
        return;
      }

      const rzp = new window.Razorpay({
        key: info.keyId,
        amount: info.amountPaise,
        currency: 'INR',
        name: 'NaazTech Solutions',
        description: productTitle,
        order_id: info.razorpayOrderId,
        prefill: {
          name: name.trim(),
          email: email.trim(),
        },
        method: paymentMethod === 'card' ? { card: true } : undefined,
        theme: { color: '#2563eb' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setBusy(true);
          try {
            await completeVerification({
              orderId: info.orderId,
              mode: 'razorpay',
              ...response,
            });
          } finally {
            setBusy(false);
          }
        },
      });
      rzp.open();
    } catch {
      setError('Network error while starting payment. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoConfirm() {
    if (!demoStep) return;
    setBusy(true);
    setError(null);
    try {
      await completeVerification({ orderId: demoStep.orderId, mode: 'demo' });
    } catch {
      setError('Could not complete test payment.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="contact-form-card"
      style={{ position: 'sticky', top: 'calc(var(--nav-height) + 24px)' }}
    >
      <div
        style={{
          fontSize: '0.78rem',
          fontWeight: 700,
          color: 'var(--color-accent)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 6,
        }}
      >
        Instant Digital Delivery
      </div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>
        {priceInr === 0 ? 'Get Free Download' : `Buy Now — ₹${priceInr}`}
      </h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 18 }}>
        Complete payment to unlock <strong>{productTitle}</strong> immediately and receive the
        download link in your email.
      </p>

      {error && (
        <div className="form-error" style={{ display: 'block', marginBottom: 14 }}>
          {error}
        </div>
      )}

      {payoneerStep ? (
        <div
          style={{
            padding: 18,
            borderRadius: 'var(--radius-md)',
            border: '1px solid #bfdbfe',
            background: '#eff6ff',
            color: '#1e3a8a',
            fontSize: '0.86rem',
            lineHeight: 1.6,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: 6 }}>
            🏦 Payoneer Order Created
          </div>
          <p style={{ marginBottom: 10 }}>
            Order ID: <code>{payoneerStep.orderId}</code>
            <br />
            Amount: <strong>₹{payoneerStep.amountInr}</strong>
            <br />
            Payoneer Account: <strong>{payoneerStep.payoneerEmail}</strong>
          </p>
          <p style={{ marginBottom: 12 }}>
            Confirmation email has been sent to <strong>{email}</strong>. Once your Payoneer
            transfer is verified, your instant download link will be emailed automatically.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPayoneerStep(null)}
          >
            Choose Another Method
          </button>
        </div>
      ) : demoStep ? (
        <div
          style={{
            padding: 18,
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-bg-alt)',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 6 }}>
            Test Payment Step ({demoStep.label})
          </div>
          <p
            style={{
              fontSize: '0.84rem',
              color: 'var(--color-text-secondary)',
              marginBottom: 14,
            }}
          >
            Live gateway keys aren&apos;t set in this environment yet. Click below to simulate a
            successful <strong>₹{demoStep.amountInr}</strong> payment, email confirmation, and
            instant download link.
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={handleDemoConfirm}
            >
              {busy ? 'Confirming Payment...' : `Pay ₹${demoStep.amountInr} & Complete Order →`}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={busy}
              onClick={() => setDemoStep(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleCheckout}>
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

          {priceInr > 0 && (
            <div className="form-group">
              <label className="form-label">Select Payment Method</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {PAYMENT_OPTIONS.map((opt) => {
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: active
                          ? '2px solid var(--color-accent)'
                          : '1px solid var(--color-border)',
                        background: active ? 'var(--color-accent-light)' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--color-text)' }}>
                        {opt.icon} {opt.label}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={busy}
          >
            {busy
              ? 'Preparing Checkout...'
              : priceInr === 0
              ? 'Get Free Download →'
              : `Pay ₹${priceInr} with ${
                  PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label
                } →`}
          </button>
        </form>
      )}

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
        <div>✓ Razorpay, Cards, Stripe &amp; Payoneer supported</div>
        <div>✓ Confirmation email sent instantly with download link</div>
        <div>✓ Support: support@naaztechsolutions.in</div>
      </div>
    </div>
  );
}
