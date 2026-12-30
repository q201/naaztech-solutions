import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { TEAM_MEMBERS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us — NaazTech Solutions',
  description:
    'Learn about NaazTech Solutions — our story, our mission, and the team behind our software and AI services.',
};

export default async function AboutPage() {
  const totalServices = await prisma.service.count().catch(() => 0);
  return (
    <>
      <section className="page-hero about-hero">
        <div className="container">
          <div className="page-hero-eyebrow">Our Story</div>
          <h1 className="display-xl page-hero-title">
            Built by <span className="gradient-text">Builders</span>,
            <br />
            for Builders
          </h1>
          <p className="page-hero-sub">
            NaazTech Solutions was founded with one belief: great software should be accessible,
            powerful, and built for the real world — not just on paper.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 72,
              alignItems: 'center',
            }}
          >
            <div className="reveal">
              <div className="section-eyebrow">Our Mission</div>
              <h2 className="display-md" style={{ marginBottom: 20 }}>
                Empowering businesses with software that{' '}
                <span className="gradient-text">actually works</span>
              </h2>
              <p
                style={{
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.8,
                  marginBottom: 20,
                  fontSize: '1rem',
                }}
              >
                Founded in 2026, NaazTech Solutions started with a simple goal: build clean, reliable
                software without bloat. We set out to build tools that are intuitive, practical, and
                actually solve business problems.
              </p>
              <p
                style={{
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.8,
                  fontSize: '1rem',
                }}
              >
                Today, we serve 1 client in 1 country — and we&apos;re just getting started.
              </p>
            </div>
            <div className="reveal" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div
                style={{
                  padding: 28,
                  background: 'var(--color-accent-light)',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid rgba(99,102,241,0.15)',
                }}
              >
                <div
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 800,
                    color: 'var(--color-accent)',
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  2026
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: 6 }}>
                  Year Founded
                </div>
              </div>
              <div
                style={{
                  padding: 28,
                  background: '#F0FDF4',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid rgba(16,185,129,0.15)',
                }}
              >
                <div
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 800,
                    color: '#10B981',
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  {totalServices}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: 6 }}>
                  Core Services
                </div>
              </div>
              <div
                style={{
                  padding: 28,
                  background: '#FFF7ED',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid rgba(245,158,11,0.15)',
                }}
              >
                <div
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 800,
                    color: '#F59E0B',
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  1
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: 6 }}>
                  Client
                </div>
              </div>
              <div
                style={{
                  padding: 28,
                  background: '#EFF6FF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid rgba(59,130,246,0.15)',
                }}
              >
                <div
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 800,
                    color: '#3B82F6',
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  1
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: 6 }}>
                  Country
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section services-bg">
        <div className="container">
          <div className="section-header text-center reveal">
            <div className="section-eyebrow">What Drives Us</div>
            <h2 className="display-lg section-title">Our Core Values</h2>
          </div>
          <div className="values-grid">
            <div className="value-card reveal">
              <div className="value-icon">🎯</div>
              <h3 className="value-title">Precision First</h3>
              <p className="value-desc">
                We sweat every detail — from API response times to button hover states. Mediocre is
                not in our vocabulary.
              </p>
            </div>
            <div className="value-card reveal">
              <div className="value-icon">🔒</div>
              <h3 className="value-title">Security by Design</h3>
              <p className="value-desc">
                Every solution is built with security at its core. GDPR, SOC2, HIPAA — compliance is
                our baseline, not an afterthought.
              </p>
            </div>
            <div className="value-card reveal">
              <div className="value-icon">⚡</div>
              <h3 className="value-title">Move Fast, Build Right</h3>
              <p className="value-desc">
                We ship fast without cutting corners. Continuous delivery, automated testing, and
                real customer feedback drive every release.
              </p>
            </div>
            <div className="value-card reveal">
              <div className="value-icon">🤝</div>
              <h3 className="value-title">Customer Obsession</h3>
              <p className="value-desc">
                Our customers&apos; success is our success. 24/7 support, transparent roadmaps, and
                genuine partnerships — that&apos;s the NaazTech way.
              </p>
            </div>
            <div className="value-card reveal">
              <div className="value-icon">🌍</div>
              <h3 className="value-title">Global Mindset</h3>
              <p className="value-desc">
                Built with global standards from day one — multi-language, multi-currency,
                multi-timezone. We think globally, act locally.
              </p>
            </div>
            <div className="value-card reveal">
              <div className="value-icon">📈</div>
              <h3 className="value-title">Scale by Default</h3>
              <p className="value-desc">
                Every architecture decision is made with 10x growth in mind. Your startup-tier plan
                runs on the same infrastructure as enterprise.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="team">
        <div className="container">
          <div className="section-header text-center reveal">
            <div className="section-eyebrow">The People</div>
            <h2 className="display-lg section-title">Meet Our Team</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              World-class engineers, designers, and product thinkers united by one goal: shipping
              great software.
            </p>
          </div>
          <div className="team-grid">
            {TEAM_MEMBERS.map((member) => (
              <div key={member.name} className="team-card reveal">
                <div className="team-avatar" style={{ background: member.gradient }}>
                  {member.initials}
                </div>
                <div className="team-name">{member.name}</div>
                <div className="team-role">{member.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-inner">
          <h2 className="display-lg cta-title">Want to Build With Us?</h2>
          <p className="cta-subtitle">
            We&apos;re always looking for talented people who want to make an impact.
          </p>
          <div className="cta-actions">
            <Link href="/contact" className="btn btn-white btn-lg">
              Get in Touch
            </Link>
            <Link href="/services" className="btn btn-outline-white btn-lg">
              Browse Services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
