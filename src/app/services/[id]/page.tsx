import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { CATEGORY_BADGE, CATEGORY_ICONS, ICON_BG_STYLES } from '@/lib/constants';
import { ProductCard } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

interface PricingTier {
  tier: string;
  price: string;
  features: string[];
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await prisma.service.findUnique({ where: { id } }).catch(() => null);
  if (!product) {
    notFound();
  }

  const related = await prisma.service
    .findMany({
      where: { id: { not: id } },
      take: 3,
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
    })
    .catch(() => []);

  const icon = CATEGORY_ICONS[product.category] || '💡';
  const badgeClass = CATEGORY_BADGE[product.category] || 'badge-accent';
  const iconStyle = ICON_BG_STYLES[product.category] || undefined;
  const pricing = Array.isArray(product.pricing) ? (product.pricing as unknown as PricingTier[]) : [];

  return (
    <>
      <section className="detail-hero">
        <div className="container">
          <div className="detail-breadcrumb">
            <Link href="/">Home</Link>
            <span className="detail-breadcrumb-sep">›</span>
            <Link href="/services">Services</Link>
            <span className="detail-breadcrumb-sep">›</span>
            <span>{product.name}</span>
          </div>
          <div className="detail-header">
            <div>
              <div className="detail-icon" style={iconStyle}>
                {icon}
              </div>
              <div>
                <span className={`badge ${badgeClass}`}>{product.categoryLabel}</span>
              </div>
              <h1 className="detail-name">{product.name}</h1>
              <p className="detail-tagline">{product.tagline}</p>
              <div className="detail-meta">
                <div className="detail-rating">
                  <span style={{ color: '#F59E0B' }}>★</span>
                  <span>{product.rating} / 5</span>
                </div>
                <span className="detail-clients">Tailored to your scope</span>
              </div>
              <div className="tech-stack">
                {product.tech.map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="detail-cta-box">
              <div className="detail-cta-price">{pricing[0]?.price || 'Custom Quote'}</div>
              <div className="detail-cta-from">Requirement-based pricing</div>
              <Link href="/contact" className="btn btn-primary">
                Request Custom Quote →
              </Link>
              <Link href="/contact" className="btn btn-secondary">
                Contact Sales Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="detail-body">
        <div className="container">
          <div className="detail-grid">
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 16 }}>
                About This Service
              </h2>
              <p
                style={{
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.8,
                  fontSize: '1rem',
                  marginBottom: 40,
                }}
              >
                {product.description}
              </p>

              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>Key Features</h2>
              <div className="features-list">
                {product.features.map((feat) => (
                  <div key={feat} className="feature-item">
                    <span className="feature-check">✓</span>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div style={{ position: 'sticky', top: 'calc(var(--nav-height) + 24px)' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 4 }}>
                  Engagement Models
                </h3>
                <p
                  style={{
                    fontSize: '0.875rem',
                    color: 'var(--color-text-muted)',
                    marginBottom: 16,
                  }}
                >
                  Choose the engagement tier that fits your project.
                </p>
                <div className="pricing-cards">
                  {pricing.map((tier, idx) => (
                    <div
                      key={tier.tier}
                      className={`pricing-card${idx === 1 ? ' featured' : ''}`}
                    >
                      <div className="pricing-tier">{tier.tier}</div>
                      <div className="pricing-price">{tier.price}</div>
                      <ul className="pricing-features">
                        {(tier.features || []).map((f) => (
                          <li key={f}>✓ {f}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    marginTop: 20,
                    padding: 16,
                    background: 'var(--color-bg-alt)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <p
                    style={{
                      fontSize: '0.8125rem',
                      color: 'var(--color-text-muted)',
                      textAlign: 'center',
                    }}
                  >
                    ✓ Free discovery call &nbsp;·&nbsp; ✓ Milestone-based billing
                    <br />✓ Post-launch support included
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section services-bg">
          <div className="container">
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: 32 }}>
              Related Services
            </h2>
            <div className="product-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
