'use client';

import Link from 'next/link';
import { useState } from 'react';

export interface StoreCategory {
  id: string;
  slug: string;
  name: string;
  icon: string;
  description: string | null;
  productCount: number;
}

export interface StoreProduct {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  priceInr: number;
  compareAtPriceInr: number | null;
  format: string;
  fileSize: string | null;
  coverIcon: string;
  coverImage: string | null;
  featured: boolean;
  downloadsCount: number;
  categoryRel: { id: string; slug: string; name: string; icon: string } | null;
}

export function DigitalProductsCatalog({
  categories,
  products,
  initialCategory = 'all',
}: {
  categories: StoreCategory[];
  products: StoreProduct[];
  initialCategory?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');

  const filtered = products.filter((p) => {
    const matchesCat =
      selectedCategory === 'all' || p.categoryRel?.slug === selectedCategory;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.format.toLowerCase().includes(q) ||
      (p.categoryRel?.name || '').toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div>
      {/* Search + Category Filter Pills */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: 20,
        }}
      >
        <input
          type="search"
          className="form-input"
          style={{ maxWidth: 440, borderRadius: 999, padding: '12px 20px' }}
          placeholder="Search eBooks, PPT decks, Reels bundles, templates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="filter-bar" style={{ marginBottom: 36, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`filter-pill${selectedCategory === 'all' ? ' active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          All Products ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`filter-pill${selectedCategory === cat.slug ? ' active' : ''}`}
            onClick={() => setSelectedCategory(cat.slug)}
          >
            {cat.icon} {cat.name} ({cat.productCount})
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div
          className="contact-form-card"
          style={{ textAlign: 'center', padding: 48, maxWidth: 560, margin: '0 auto' }}
        >
          <div style={{ fontSize: '2.2rem', marginBottom: 10 }}>🔍</div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 6 }}>
            No digital products found
          </h3>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 16 }}>
            Try clearing your search or selecting another category.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSelectedCategory('all');
              setSearch('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-3" style={{ gap: 24 }}>
          {filtered.map((p) => {
            const discountPct =
              p.compareAtPriceInr && p.compareAtPriceInr > p.priceInr
                ? Math.round(((p.compareAtPriceInr - p.priceInr) / p.compareAtPriceInr) * 100)
                : 0;

            return (
              <article
                key={p.id}
                className="product-card"
                style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
              >
                <div
                  style={{
                    height: 150,
                    borderRadius: 'var(--radius-md)',
                    background:
                      'linear-gradient(135deg, rgba(37,99,235,0.12) 0%, rgba(14,165,233,0.16) 100%)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {p.coverImage ? (
                    <img
                      src={p.coverImage}
                      alt={p.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <>
                      <div style={{ fontSize: '2.8rem', lineHeight: 1 }}>{p.coverIcon}</div>
                      <span
                        style={{
                          marginTop: 8,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: 'var(--color-text-muted)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                        }}
                      >
                        {p.format}
                      </span>
                    </>
                  )}
                  {discountPct > 0 && (
                    <span
                      className="badge badge-ecommerce"
                      style={{ position: 'absolute', top: 10, right: 10 }}
                    >
                      {discountPct}% OFF
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  {p.categoryRel && (
                    <span className="badge badge-saas">
                      {p.categoryRel.icon} {p.categoryRel.name}
                    </span>
                  )}
                  {p.featured && <span className="badge badge-accent">Popular</span>}
                </div>

                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>
                  <Link
                    href={`/digital-products/${p.slug}`}
                    style={{ color: 'inherit', textDecoration: 'none' }}
                  >
                    {p.title}
                  </Link>
                </h3>
                <p
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--color-text-secondary)',
                    lineHeight: 1.55,
                    marginBottom: 16,
                    flex: 1,
                  }}
                >
                  {p.tagline}
                </p>

                <div
                  style={{
                    paddingTop: 14,
                    borderTop: '1px solid var(--color-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <strong style={{ fontSize: '1.25rem', color: 'var(--color-text)' }}>
                        {p.priceInr === 0 ? 'Free' : `₹${p.priceInr}`}
                      </strong>
                      {p.compareAtPriceInr && p.compareAtPriceInr > p.priceInr && (
                        <span
                          style={{
                            fontSize: '0.82rem',
                            color: 'var(--color-text-muted)',
                            textDecoration: 'line-through',
                          }}
                        >
                          ₹{p.compareAtPriceInr}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                      {p.fileSize || p.format}
                    </div>
                  </div>
                  <Link href={`/digital-products/${p.slug}`} className="btn btn-primary btn-sm">
                    View Details →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
