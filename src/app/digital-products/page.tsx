import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { detectCountryCode } from '@/lib/geo';
import { DigitalProductsCatalog } from '@/components/DigitalProductsCatalog';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Digital Products — eBooks, PPT Decks, Reels Bundles & Kits | NaazTech Solutions',
  description:
    'Ready-to-use digital products including eBooks, editable PowerPoint pitch decks, Instagram Reels & Shorts bundles, AI prompt packs, Next.js boilerplates, and business toolkits.',
  alternates: { canonical: '/digital-products' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Digital Products Store — NaazTech Solutions',
    description:
      'eBooks, editable PPT pitch decks, Instagram Reels & Shorts bundles, AI prompt packs, Next.js boilerplates & Notion kits.',
    url: 'https://naaztechsolutions.in/digital-products',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Digital Products Store — NaazTech Solutions',
    description:
      'eBooks, editable PPT pitch decks, Instagram Reels & Shorts bundles, AI prompt packs & starter kits.',
  },
};

const PAGE_SIZE = 6;

export default async function DigitalProductsPage() {
  const initialCountry = detectCountryCode(await headers());
  const [categories, totalProducts, products] = await Promise.all([
    prisma.digitalProductCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        _count: { select: { products: { where: { published: true } } } },
      },
    }),
    prisma.digitalProduct.count({ where: { published: true } }),
    prisma.digitalProduct.findMany({
      where: { published: true },
      include: {
        categoryRel: { select: { id: true, slug: true, name: true, icon: true } },
      },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      take: PAGE_SIZE,
    }),
  ]);

  const storeCategories = categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    icon: c.icon,
    description: c.description,
    productCount: c._count.products,
  }));

  const storeProducts = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    priceInr: p.priceInr,
    compareAtPriceInr: p.compareAtPriceInr,
    priceUsd: p.priceUsd,
    compareAtPriceUsd: p.compareAtPriceUsd,
    format: p.format,
    fileSize: p.fileSize,
    coverIcon: p.coverIcon,
    coverImage: p.coverImage,
    featured: p.featured,
    downloadsCount: p.downloadsCount,
    categoryRel: p.categoryRel,
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'NaazTech Solutions Digital Products Store',
    url: 'https://naaztechsolutions.in/digital-products',
    description:
      'Downloadable eBooks, editable PowerPoint pitch decks, Instagram Reels & Shorts bundles, AI prompt packs, code boilerplates, and business toolkits.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: storeProducts.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `https://naaztechsolutions.in/digital-products/${p.slug}`,
        name: p.title,
      })),
    },
  };

  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 48px)', minHeight: '100vh' }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container">
        <div className="section-header" style={{ maxWidth: 740, margin: '0 auto 36px' }}>
          <div className="section-eyebrow">Digital Store</div>
          <h1 className="display-lg">
            Ready-to-Use <span className="gradient-text">Digital Products</span>
          </h1>
          <p className="section-subtitle">
            Download practical eBooks, investor PPT decks, Instagram Reels &amp; Shorts bundles, AI
            prompt libraries, code boilerplates, and productivity kits crafted by NaazTech Solutions.
          </p>
        </div>

        <DigitalProductsCatalog
          categories={storeCategories}
          products={storeProducts}
          initialTotal={totalProducts}
          initialCountry={initialCountry}
        />

        {/* Custom Bundle CTA */}
        <div
          className="contact-form-card"
          style={{
            marginTop: 56,
            textAlign: 'center',
            padding: '40px 24px',
            background: 'var(--color-bg-alt)',
          }}
        >
          <h2 className="display-sm" style={{ marginBottom: 8 }}>
            Need a Custom Digital Kit or White-Label Bundle?
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: 560, margin: '0 auto 20px' }}>
            We create branded pitch decks, training eBooks, automation packs, and full-stack starter
            kits tailored for your business or creator brand.
          </p>
          <Link href="/contact" className="btn btn-primary">
            Request Custom Bundle →
          </Link>
        </div>
      </div>
    </section>
  );
}
