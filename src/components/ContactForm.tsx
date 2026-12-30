'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useSession } from 'next-auth/react';

export function ContactForm() {
  const { data: session } = useSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (session?.user) {
      setName((prev) => prev || session.user.name || '');
      setEmail((prev) => prev || session.user.email || '');
    }
  }, [session]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("✓ Your message was sent successfully! We'll be in touch within 24 hours.");
        setSubject('');
        setMessage('');
      } else {
        setError(data.message || 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="contact-form-card">
      <h2 style={{ fontSize: '1.375rem', fontWeight: 700, marginBottom: 8 }}>Send Us a Message</h2>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginBottom: 32 }}>
        Fill out the form below and we&apos;ll get back to you promptly.
      </p>

      {success && (
        <div className="form-success" style={{ display: 'block' }}>
          {success}
        </div>
      )}
      {error && (
        <div className="form-error" style={{ display: 'block' }}>
          {error}
        </div>
      )}

      <form id="contact-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="contact-name">
              Full Name *
            </label>
            <input
              type="text"
              id="contact-name"
              className="form-input"
              placeholder="John Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="contact-email">
              Email Address *
            </label>
            <input
              type="email"
              id="contact-email"
              className="form-input"
              placeholder="john@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="contact-subject">
            Subject
          </label>
          <select
            id="contact-subject"
            className="form-select"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="">Select a topic...</option>
            <option value="Product Inquiry">Product Inquiry</option>
            <option value="Enterprise Pricing">Enterprise Pricing</option>
            <option value="Technical Support">Technical Support</option>
            <option value="Partnership">Partnership Opportunity</option>
            <option value="Demo Request">Request a Demo</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="contact-message">
            Message *
          </label>
          <textarea
            id="contact-message"
            className="form-textarea"
            placeholder="Tell us how we can help you..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>
        <div className="form-submit-row">
          <button type="submit" className="btn btn-primary btn-lg" id="submit-btn" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message →'}
          </button>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
            We&apos;ll respond within 24 hours
          </p>
        </div>
      </form>
    </div>
  );
}
