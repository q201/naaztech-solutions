import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ProductCard, type ProductCardData } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

const CHART_HEIGHTS = [35, 55, 45, 70, 60, 85, 65, 90, 75, 95];

async function getHomeData(): Promise<{
  featured: ProductCardData[];
  totalServices: number;
  avgRating: string;
}> {
  try {
    const services = await prisma.service.findMany({
      orderBy: { rating: 'desc' },
      select: {
        id: true,
        name: true,
        tagline: true,
        category: true,
        categoryLabel: true,
        tech: true,
        rating: true,
        clients: true,
        featured: true,
      },
    });
    const totalServices = services.length;
    const avgRating = totalServices
      ? (services.reduce((sum, p) => sum + p.rating, 0) / totalServices).toFixed(1)
      : '0.0';
    return {
      featured: services.filter((p) => p.featured),
      totalServices,
      avgRating,
    };
  } catch {
    return { featured: [], totalServices: 0, avgRating: '0.0' };
  }
}

export default async function HomePage() {
  const { featured, totalServices, avgRating } = await getHomeData();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ProfessionalService',
            name: 'NaazTech Solutions',
            description:
              'Enterprise RAG AI pipelines, custom web & mobile app development, LMS portals, and cloud engineering.',
            telephone: '+91-8439526972',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Mohalla Lalabagh, Islam Nagar',
              addressLocality: 'Budaun',
              addressRegion: 'Uttar Pradesh',
              addressCountry: 'IN',
            },
            url: 'https://naaztechsolutions.in/',
          }),
        }}
      />

      {/* HERO */}
      <section className="hero" id="hero">
        <div className="hero-bg" />
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-eyebrow">
                <span className="hero-eyebrow-dot" />
                Founded in 2026 · Serving businesses in India
              </div>
              <h1 className="display-xl hero-title">
                Custom Software &amp; AI
                <br />
                <span className="gradient-text">Development Services</span>
              </h1>
              <p className="hero-description">
                From Enterprise RAG AI Pipelines to Custom Web, Mobile &amp; LMS platforms, NaazTech
                Solutions engineers bespoke software solutions that transform how modern businesses
                compete and scale.
              </p>
              <div className="hero-cta">
                <Link href="/services" className="btn btn-primary btn-lg" id="hero-cta-primary">
                  Explore Our Services →
                </Link>
                <Link href="/about" className="btn btn-secondary btn-lg" id="hero-cta-secondary">
                  Our Story
                </Link>
              </div>
              <div className="hero-trust">
                <div className="hero-trust-avatars">
                  <div
                    className="hero-trust-avatar"
                    style={{ background: 'linear-gradient(135deg,#6366F1,#818CF8)' }}
                  >
                    A
                  </div>
                  <div
                    className="hero-trust-avatar"
                    style={{ background: 'linear-gradient(135deg,#06B6D4,#38BDF8)' }}
                  >
                    S
                  </div>
                  <div
                    className="hero-trust-avatar"
                    style={{ background: 'linear-gradient(135deg,#10B981,#34D399)' }}
                  >
                    M
                  </div>
                  <div
                    className="hero-trust-avatar"
                    style={{ background: 'linear-gradient(135deg,#F59E0B,#FCD34D)' }}
                  >
                    R
                  </div>
                </div>
                <p className="hero-trust-text">
                  <strong>{avgRating}/5 avg rating</strong> across all {totalServices} services
                </p>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-float-badge hero-float-badge-1">
                <div className="float-badge-icon" style={{ background: '#ECFDF5', color: '#10B981' }}>
                  ⚡
                </div>
                <div>
                  <div className="float-badge-label">Response Time</div>
                  <div className="float-badge-value">Within 24 hours</div>
                </div>
              </div>

              <div className="hero-mockup">
                <div className="hero-mockup-header">
                  <div className="mockup-dots">
                    <span className="mockup-dot" />
                    <span className="mockup-dot" />
                    <span className="mockup-dot" />
                  </div>
                  <div className="mockup-bar">naaztechsolutions.in/dashboard</div>
                </div>
                <div className="hero-mockup-body">
                  <div className="mockup-stat-row">
                    <div className="mockup-stat">
                      <div className="mockup-stat-val">{totalServices}</div>
                      <div className="mockup-stat-lbl">
                        {totalServices === 1 ? 'Service' : 'Services'}
                      </div>
                    </div>
                    <div className="mockup-stat">
                      <div className="mockup-stat-val">1</div>
                      <div className="mockup-stat-lbl">Client</div>
                    </div>
                    <div className="mockup-stat">
                      <div className="mockup-stat-val">1</div>
                      <div className="mockup-stat-lbl">Country</div>
                    </div>
                  </div>
                  <div className="mockup-chart" id="mockup-chart-bars">
                    {CHART_HEIGHTS.map((h, i) => (
                      <div key={i} className="chart-bar" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                  <div className="mockup-product-list">
                    <div className="mockup-product-item">
                      <div
                        className="mockup-product-icon"
                        style={{ background: '#F5F3FF', color: '#8B5CF6' }}
                      >
                        🤖
                      </div>
                      <div>
                        <div className="mockup-product-name">AI &amp; RAG Pipeline Dev</div>
                        <div className="mockup-product-cat">AI / ML</div>
                      </div>
                      <div className="mockup-product-price">Custom Quote</div>
                    </div>
                    <div className="mockup-product-item">
                      <div
                        className="mockup-product-icon"
                        style={{ background: '#EEF2FF', color: '#6366F1' }}
                      >
                        💻
                      </div>
                      <div>
                        <div className="mockup-product-name">Full-Stack Web &amp; Mobile</div>
                        <div className="mockup-product-cat">Web &amp; App</div>
                      </div>
                      <div className="mockup-product-price">Custom Quote</div>
                    </div>
                    <div className="mockup-product-item">
                      <div
                        className="mockup-product-icon"
                        style={{ background: '#ECFDF5', color: '#10B981' }}
                      >
                        🎓
                      </div>
                      <div>
                        <div className="mockup-product-name">LMS &amp; EdTech Platforms</div>
                        <div className="mockup-product-cat">SaaS Platform</div>
                      </div>
                      <div className="mockup-product-price">Custom Quote</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="hero-float-badge hero-float-badge-2">
                <div className="float-badge-icon" style={{ background: '#EEF2FF', color: '#6366F1' }}>
                  🚀
                </div>
                <div>
                  <div className="float-badge-label">Core Offerings</div>
                  <div className="float-badge-value">
                    {totalServices} {totalServices === 1 ? 'service' : 'services'} available
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="stats-bar" id="stats-bar">
        <div className="container">
          <div className="stats-bar-grid">
            <div className="stat-item">
              <div className="stat-item-val" data-counter="1">
                1
              </div>
              <div className="stat-item-label">Clients</div>
            </div>
            <div className="stat-item">
              <div className="stat-item-val" data-counter={totalServices}>
                {totalServices}
              </div>
              <div className="stat-item-label">Core Services</div>
            </div>
            <div className="stat-item">
              <div className="stat-item-val" data-counter="1">
                1
              </div>
              <div className="stat-item-label">Country Served</div>
            </div>
            <div className="stat-item">
              <div className="stat-item-val">99.9%</div>
              <div className="stat-item-label">Average Uptime SLA</div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS (SSR from PostgreSQL) */}
      <section className="section" id="featured-products">
        <div className="container">
          <div className="section-header text-center reveal">
            <div className="section-eyebrow">Our Portfolio</div>
            <h2 className="display-lg section-title">Featured Services</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Explore our core software and AI engineering solutions, built for growing businesses.
            </p>
          </div>
          <div className="product-grid" id="featured-grid">
            {featured.length > 0 ? (
              featured.map((product) => <ProductCard key={product.id} product={product} />)
            ) : (
              <p
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  color: 'var(--color-text-muted)',
                }}
              >
                Connect your PostgreSQL database and run <code>npm run db:seed</code> to display
                featured services.
              </p>
            )}
          </div>
          <div className="text-center" style={{ marginTop: 48 }}>
            <Link href="/services" className="btn btn-secondary btn-lg" id="view-all-btn">
              View All {totalServices} Services →
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="section services-bg" id="services">
        <div className="container">
          <div className="section-header text-center reveal">
            <div className="section-eyebrow">What We Build</div>
            <h2 className="display-lg section-title">5 Core Service Areas</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Every solution we build is engineered for performance, reliability, and business impact.
            </p>
          </div>
          <div className="services-grid">
            <div className="service-card reveal">
              <div className="service-icon" style={{ background: '#F5F3FF', color: '#8B5CF6' }}>
                🤖
              </div>
              <h3 className="service-title">AI Chatbots &amp; RAG Pipelines</h3>
              <p className="service-desc">
                Enterprise RAG (Retrieval-Augmented Generation) pipelines, custom AI Chatbot
                development, autonomous agents, vector databases, and predictive ML models.
              </p>
            </div>
            <div className="service-card reveal">
              <div className="service-icon" style={{ background: '#ECFEFF', color: '#06B6D4' }}>
                📱
              </div>
              <h3 className="service-title">Mobile &amp; Web Development</h3>
              <p className="service-desc">
                Cross-platform apps and no-code builders that help teams ship faster — for iOS,
                Android, and the modern web.
              </p>
            </div>
            <div className="service-card reveal">
              <div className="service-icon" style={{ background: '#EEF2FF', color: '#6366F1' }}>
                ☁️
              </div>
              <h3 className="service-title">SaaS Platforms</h3>
              <p className="service-desc">
                CRM, ERP, analytics dashboards — battle-tested SaaS platforms built to handle
                everything from startups to enterprise scale.
              </p>
            </div>
            <div className="service-card reveal">
              <div className="service-icon" style={{ background: '#EFF6FF', color: '#3B82F6' }}>
                ⚙️
              </div>
              <h3 className="service-title">Cloud &amp; DevOps</h3>
              <p className="service-desc">
                Automated CI/CD, infrastructure-as-code, and secure cloud storage — we modernize how
                your team builds and deploys software.
              </p>
            </div>
            <div className="service-card reveal">
              <div className="service-icon" style={{ background: '#ECFDF5', color: '#10B981' }}>
                🛍️
              </div>
              <h3 className="service-title">E-Commerce Solutions</h3>
              <p className="service-desc">
                Full-stack storefronts and payment gateways with AI-powered recommendations —
                everything you need to sell online at scale.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section testimonials-bg" id="testimonials">
        <div className="container">
          <div className="section-header text-center reveal">
            <div className="section-eyebrow">How We Deliver</div>
            <h2 className="display-lg section-title" style={{ color: '#fff' }}>
              Why Teams Choose NaazTech
            </h2>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card reveal">
              <div className="testimonial-stars">🤖 AI &amp; RAG Specialists</div>
              <p className="testimonial-text">
                We build production RAG pipelines, vector search systems, and custom AI assistants
                grounded directly on your private company documents and databases.
              </p>
              <div className="testimonial-author">
                <div
                  className="testimonial-avatar"
                  style={{ background: 'linear-gradient(135deg,#6366F1,#818CF8)' }}
                >
                  AI
                </div>
                <div>
                  <div className="testimonial-name">Custom AI &amp; RAG</div>
                  <div className="testimonial-role">Python · LangChain · pgvector</div>
                </div>
              </div>
            </div>
            <div className="testimonial-card reveal">
              <div className="testimonial-stars">💻 Full-Stack Engineering</div>
              <p className="testimonial-text">
                From Next.js SSR web platforms and mobile apps to multi-tenant LMS portals, we ship
                clean, maintainable code backed by PostgreSQL and typed APIs.
              </p>
              <div className="testimonial-author">
                <div
                  className="testimonial-avatar"
                  style={{ background: 'linear-gradient(135deg,#10B981,#34D399)' }}
                >
                  FS
                </div>
                <div>
                  <div className="testimonial-name">Web, Mobile &amp; SaaS</div>
                  <div className="testimonial-role">Next.js · Node.js · PostgreSQL</div>
                </div>
              </div>
            </div>
            <div className="testimonial-card reveal">
              <div className="testimonial-stars">⚙️ Reliable Delivery</div>
              <p className="testimonial-text">
                Transparent milestone pricing, automated CI/CD pipelines, containerized cloud
                deployments, and direct communication with the engineers building your product.
              </p>
              <div className="testimonial-author">
                <div
                  className="testimonial-avatar"
                  style={{ background: 'linear-gradient(135deg,#F59E0B,#FCD34D)' }}
                >
                  CD
                </div>
                <div>
                  <div className="testimonial-name">Cloud &amp; DevOps</div>
                  <div className="testimonial-role">Docker · CI/CD · AWS / GCP</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section" id="cta">
        <div className="container cta-inner">
          <h2 className="display-lg cta-title reveal">
            Ready to Build Something <br />
            Extraordinary?
          </h2>
          <p className="cta-subtitle reveal">
            Partner with NaazTech Solutions to build custom software and AI solutions for your
            business.
          </p>
          <div className="cta-actions reveal">
            <Link href="/services" className="btn btn-white btn-lg" id="cta-explore">
              Browse All Services
            </Link>
            <Link href="/contact" className="btn btn-outline-white btn-lg" id="cta-contact">
              Talk to Our Team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
