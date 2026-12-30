import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us — NaazTech Solutions',
  description:
    "Get in touch with NaazTech Solutions. We're here to help you find the right software solution for your business.",
};

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-eyebrow">Get in Touch</div>
          <h1 className="display-xl page-hero-title">
            Let&apos;s <span className="gradient-text">Talk</span>
          </h1>
          <p className="page-hero-sub">
            Have a question about our services? Want a custom quote? Our team responds within 24
            hours.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 32 }}>
                Contact Information
              </h2>

              <div className="contact-info-item reveal">
                <div className="contact-info-icon">📧</div>
                <div>
                  <div className="contact-info-label">Email</div>
                  <div className="contact-info-value">quasim123@zohomail.in</div>
                </div>
              </div>
              <div className="contact-info-item reveal">
                <div className="contact-info-icon">📞</div>
                <div>
                  <div className="contact-info-label">Phone</div>
                  <div className="contact-info-value">+91 8439526972</div>
                </div>
              </div>
              <div className="contact-info-item reveal">
                <div className="contact-info-icon">📍</div>
                <div>
                  <div className="contact-info-label">Headquarters</div>
                  <div className="contact-info-value">
                    Mohalla Lalabagh, Islam Nagar
                    <br />
                    Budaun, Uttar Pradesh, India
                  </div>
                </div>
              </div>
              <div className="contact-info-item reveal">
                <div className="contact-info-icon">🕐</div>
                <div>
                  <div className="contact-info-label">Response Time</div>
                  <div className="contact-info-value">Within 24 hours</div>
                </div>
              </div>

              <div style={{ marginTop: 40 }} className="reveal">
                <h3
                  style={{
                    fontSize: '1rem',
                    fontWeight: 700,
                    marginBottom: 16,
                    color: 'var(--color-text-primary)',
                  }}
                >
                  Regional Office
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div
                    style={{
                      padding: 16,
                      background: 'var(--color-bg-alt)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>
                      🇮🇳 Aligarh, UP (India)
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                      Aligarh, Uttar Pradesh, India
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="reveal">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm services-bg">
        <div className="container">
          <div className="section-header text-center reveal" style={{ marginBottom: 36 }}>
            <h2 className="display-md">Frequently Asked Questions</h2>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 20,
            }}
          >
            <div className="service-card reveal" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8 }}>
                How do we get started?
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                Send us your requirements for a free discovery call. We&apos;ll share a clear scope,
                timeline, and custom quote within 24 hours.
              </p>
            </div>
            <div className="service-card reveal" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8 }}>
                How is pricing structured?
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                Every project is scoped transparently with fixed milestones or monthly retainer
                options depending on your needs.
              </p>
            </div>
            <div className="service-card reveal" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8 }}>
                Do you provide post-launch support?
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                Yes — we offer ongoing maintenance, monitoring, bug fixes, and feature updates
                after deployment.
              </p>
            </div>
            <div className="service-card reveal" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8 }}>
                What tech stacks &amp; integrations do you support?
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                Next.js, Node.js, Python/FastAPI, PostgreSQL, RAG pipelines, Razorpay/Stripe, and
                REST/GraphQL integrations with your existing tools.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
