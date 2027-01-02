import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { detectCountryCode } from '@/lib/geo';
import { DigitalOrderForm } from '@/components/DigitalOrderForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [hdrs, session] = await Promise.all([headers(), getServerSession(authOptions)]);
  const initialCountry = detectCountryCode(hdrs);
  const product = await prisma.digitalProduct.findFirst({ where: { slug, published: true } });
  if (!product) return { title: 'Product Not Found — NaazTech Solutions' };
  return {
    title: `${product.title} | Digital Products — NaazTech Solutions`,
    description: product.tagline,
    alternates: { canonical: `/digital-products/${product.slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${product.title} — NaazTech Solutions`,
      description: product.tagline,
      url: `https://naaztechsolutions.in/digital-products/${product.slug}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.title,
      description: product.tagline,
    },
  };
}

export default async function DigitalProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [hdrs, session] = await Promise.all([headers(), getServerSession(authOptions)]);
  const initialCountry = detectCountryCode(hdrs);
  const product = await prisma.digitalProduct.findFirst({
    where: { slug, published: true },
    include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
  });

  if (!product) notFound();

  const isIndia = initialCountry.trim().toUpperCase() === 'IN';
  const activePrice = isIndia ? product.priceInr : product.priceUsd;
  const activeCompare = isIndia ? product.compareAtPriceInr : product.compareAtPriceUsd;
  const currencySymbol = isIndia ? '₹' : '$';
  const discountPct =
    activeCompare && activeCompare > activePrice
      ? Math.round(((activeCompare - activePrice) / activeCompare) * 100)
      : 0;

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.tagline,
    url: `https://naaztechsolutions.in/digital-products/${product.slug}`,
    brand: { '@type': 'Brand', name: 'NaazTech Solutions' },
    category: product.categoryRel?.name || 'Digital Product',
    offers: {
      '@type': 'Offer',
      url: `https://naaztechsolutions.in/digital-products/${product.slug}`,
      priceCurrency: 'INR',
      price: product.priceInr,
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 40px)', minHeight: '100vh' }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <div className="container">
        <div style={{ marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/digital-products" className="btn btn-secondary btn-sm">
            ← Back to Digital Products
          </Link>
          {product.categoryRel && (
            <Link
              href={`/digital-products/category/${product.categoryRel.slug}`}
              className="btn btn-secondary btn-sm"
            >
              {product.categoryRel.icon} {product.categoryRel.name}
            </Link>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 32,
            alignItems: 'start',
          }}
        >
          {/* Left: Product Overview */}
          <div>
            <div
              style={{
                height: 240,
                borderRadius: 'var(--radius-lg)',
                background:
                  'linear-gradient(135deg, rgba(37,99,235,0.14) 0%, rgba(14,165,233,0.18) 100%)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 24,
                overflow: 'hidden',
              }}
            >
              {product.coverImage ? (
                <img
                  src={product.coverImage}
                  alt={product.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <>
                  <div style={{ fontSize: '4.2rem', lineHeight: 1 }}>{product.coverIcon}</div>
                  <div
                    style={{
                      marginTop: 12,
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--color-text-muted)',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {product.format}
                  </div>
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {product.categoryRel && (
                <span className="badge badge-saas">
                  {product.categoryRel.icon} {product.categoryRel.name}
                </span>
              )}
              {discountPct > 0 && <span className="badge badge-ecommerce">Save {discountPct}%</span>}
              {product.featured && <span className="badge badge-accent">Popular</span>}
            </div>

            <h1 className="display-md" style={{ marginBottom: 10 }}>
              {product.title}
            </h1>
            <p
              style={{
                fontSize: '1.05rem',
                color: 'var(--color-text-secondary)',
                marginBottom: 18,
                lineHeight: 1.6,
              }}
            >
              {product.tagline}
            </p>

            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 12,
                marginBottom: 24,
              }}
            >
              <strong style={{ fontSize: '2rem', color: 'var(--color-text)' }}>
                {activePrice === 0 ? 'Free' : `${currencySymbol}${activePrice}`}
              </strong>
              {activeCompare && activeCompare > activePrice && (
                <span
                  style={{
                    fontSize: '1.1rem',
                    color: 'var(--color-text-muted)',
                    textDecoration: 'line-through',
                  }}
                >
                  {currencySymbol}
                  {activeCompare}
                </span>
              )}
            </div>

            <div className="contact-form-card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 10 }}>
                About This Product
              </h2>
              <p
                style={{
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.7,
                  whiteSpace: 'pre-line',
                }}
              >
                {product.description}
              </p>
            </div>

            {product.highlights.length > 0 && (
              <div className="contact-form-card" style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 12 }}>
                  What&apos;s Included
                </h2>
                <ul style={{ display: 'grid', gap: 10, paddingLeft: 18, margin: 0 }}>
                  {product.highlights.map((item) => (
                    <li
                      key={item}
                      style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5 }}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div
              className="contact-form-card"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Format</div>
                <strong>{product.format}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Size</div>
                <strong>{product.fileSize || 'Digital Download'}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>License</div>
                <strong>{product.licenseType}</strong>
              </div>
            </div>
          </div>

          {/* Right: Order / Access Card */}
          <DigitalOrderForm
            productId={product.id}
            productTitle={product.title}
            priceInr={product.priceInr}
            priceUsd={product.priceUsd}
            initialCountry={initialCountry}
            initialName={session?.user?.name || ''}
            initialEmail={session?.user?.email || ''}
          />
        </div>
      </div>
    </section>
  );
}
