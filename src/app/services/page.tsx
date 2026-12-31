import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ProductsCatalog } from '@/components/ProductsCatalog';
import { QuoteCalculator } from '@/components/QuoteCalculator';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Services & Solutions — NaazTech Solutions',
  description:
    "Explore NaazTech Solutions's full suite of Custom AI, RAG Pipelines, Web & Mobile App Development, LMS, and Cloud Engineering Services.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  let products: Array<{
    id: string;
    name: string;
    tagline: string;
    category: string;
    categoryLabel: string;
    tech: string[];
    rating: number;
    clients: number;
    featured: boolean;
  }> = [];

  try {
    products = await prisma.service.findMany({
      orderBy: [{ featured: 'desc' }, { rating: 'desc' }],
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
  } catch {
    products = [];
  }

  return (
    <>
      <ProductsCatalog initialProducts={products} initialCategory={params.category || 'all'} />

      <QuoteCalculator />

      <section className="cta-section">
        <div className="container cta-inner">
          <h2 className="display-md cta-title">Can&apos;t find what you need?</h2>
          <p className="cta-subtitle">
            We build custom solutions tailored to your business. Let&apos;s talk.
          </p>
          <div className="cta-actions">
            <Link href="/contact" className="btn btn-white btn-lg">
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
