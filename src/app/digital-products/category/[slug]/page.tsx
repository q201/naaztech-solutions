import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { detectCountryCode } from '@/lib/geo';
import { DigitalProductsCatalog } from '@/components/DigitalProductsCatalog';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.digitalProductCategory.findUnique({ where: { slug } });
  if (!category) return { title: 'Category Not Found — NaazTech Solutions' };
  return {
    title: `${category.name} — Digital Products | NaazTech Solutions`,
    description: category.description || `Browse ${category.name} from NaazTech Solutions.`,
    alternates: { canonical: `/digital-products/category/${category.slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${category.name} — NaazTech Solutions`,
      description: category.description || `Browse ${category.name} from NaazTech Solutions.`,
      url: `https://naaztechsolutions.in/digital-products/category/${category.slug}`,
      type: 'website',
    },
  };
}

const PAGE_SIZE = 6;

export default async function DigitalProductCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const initialCountry = detectCountryCode(await headers());
  const where = { published: true, categoryRel: { slug } };
  const [categories, totalProducts, products] = await Promise.all([
    prisma.digitalProductCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: { where: { published: true } } } } },
    }),
    prisma.digitalProduct.count({ where }),
    prisma.digitalProduct.findMany({
      where,
      include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      take: PAGE_SIZE,
    }),
  ]);

  const activeCategory = categories.find((c) => c.slug === slug);
  if (!activeCategory) notFound();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://naaztechsolutions.in/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Digital Products',
        item: 'https://naaztechsolutions.in/digital-products',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: activeCategory.name,
        item: `https://naaztechsolutions.in/digital-products/category/${activeCategory.slug}`,
      },
    ],
  };

  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 48px)', minHeight: '100vh' }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="container">
        <div style={{ marginBottom: 16 }}>
          <Link href="/digital-products" className="btn btn-secondary btn-sm">
            ← All Digital Products
          </Link>
        </div>
        <div className="section-header" style={{ maxWidth: 740, margin: '0 auto 36px' }}>
          <div className="section-eyebrow">
            {activeCategory.icon} Category
          </div>
          <h1 className="display-lg">{activeCategory.name}</h1>
          {activeCategory.description && (
            <p className="section-subtitle">{activeCategory.description}</p>
          )}
        </div>

        <DigitalProductsCatalog
          categories={categories.map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            icon: c.icon,
            description: c.description,
            productCount: c._count.products,
          }))}
          products={products.map((p) => ({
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
          }))}
          initialCategory={slug}
          initialTotal={totalProducts}
          initialCountry={initialCountry}
        />
      </div>
    </section>
  );
}
