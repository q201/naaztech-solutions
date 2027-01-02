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
  priceUsd?: number;
  compareAtPriceUsd?: number | null;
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
  initialTotal,
  initialCountry = 'IN',
}: {
  categories: StoreCategory[];
  products: StoreProduct[];
  initialCategory?: string;
  initialTotal?: number;
  initialCountry?: string;
}) {
  const PAGE_SIZE = 6;
  const [items, setItems] = useState<StoreProduct[]>(products);
  const [total, setTotal] = useState<number>(initialTotal ?? products.length);
  const [page, setPage] = useState<number>(1);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [currency, setCurrency] = useState<'INR' | 'USD'>(
    initialCountry.trim().toUpperCase() === 'IN' ? 'INR' : 'USD'
  );
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  async function fetchProducts(opts: {
    nextCategory: string;
    nextSearch: string;
    nextPage: number;
    append: boolean;
  }) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        category: opts.nextCategory,
        q: opts.nextSearch.trim(),
        page: String(opts.nextPage),
        limit: String(PAGE_SIZE),
      });
      const res = await fetch(`/api/digital-products?${qs.toString()}`);
      const data = await res.json();
      if (!data.success) return;
      setItems((prev) => (opts.append ? [...prev, ...data.data] : data.data));
      setTotal(data.total ?? 0);
      setPage(opts.nextPage);
    } finally {
      setLoading(false);
    }
  }

  const totalAll = categories.reduce((sum, c) => sum + c.productCount, 0) || total;
  const hasMore = items.length < total;
  const remaining = Math.max(0, total - items.length);

  return (
    <div>
      {/* Search + Category Dropdown Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 28,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <label
            htmlFor="digital-category-select"
            style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}
          >
            Category:
          </label>
          <select
            id="digital-category-select"
            className="form-select"
            style={{ minWidth: 230, width: 'auto' }}
            value={selectedCategory}
            onChange={(e) => {
              const nextCat = e.target.value;
              setSelectedCategory(nextCat);
              void fetchProducts({
                nextCategory: nextCat,
                nextSearch: search,
                nextPage: 1,
                append: false,
              });
            }}
          >
            <option value="all">All Products ({totalAll})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.icon} {cat.name} ({cat.productCount})
              </option>
            ))}
          </select>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                void fetchProducts({
                  nextCategory: 'all',
                  nextSearch: search,
                  nextPage: 1,
                  append: false,
                });
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                fontSize: '0.85rem',
                color: 'var(--color-accent)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Clear ×
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchProducts({
              nextCategory: selectedCategory,
              nextSearch: search,
              nextPage: 1,
              append: false,
            });
          }}
          style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}
        >
          <input
            type="search"
            className="form-input"
            style={{ width: 250, maxWidth: '100%', padding: '9px 14px' }}
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              if (val === '') {
                void fetchProducts({
                  nextCategory: selectedCategory,
                  nextSearch: '',
                  nextPage: 1,
                  append: false,
                });
              }
            }}
          />
          <button type="submit" className="btn btn-secondary btn-sm" disabled={loading}>
            Search
          </button>
          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', margin: 0 }}>
            Showing {items.length} of {total}
          </p>
          <div
            style={{
              display: 'inline-flex',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
            }}
            aria-label="Select currency"
          >
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              style={{
                padding: '6px 10px',
                fontSize: '0.78rem',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: currency === 'INR' ? 'var(--color-accent)' : 'transparent',
                color: currency === 'INR' ? '#fff' : 'var(--color-text-secondary)',
              }}
            >
              🇮🇳 ₹ INR
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              style={{
                padding: '6px 10px',
                fontSize: '0.78rem',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: currency === 'USD' ? 'var(--color-accent)' : 'transparent',
                color: currency === 'USD' ? '#fff' : 'var(--color-text-secondary)',
              }}
            >
              🌍 $ USD
            </button>
          </div>
        </form>
      </div>

      {/* Product Grid */}
      {items.length === 0 && !loading ? (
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
              void fetchProducts({
                nextCategory: 'all',
                nextSearch: '',
                nextPage: 1,
                append: false,
              });
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
        <div className="grid-3" style={{ gap: 24, opacity: loading && items.length === 0 ? 0.6 : 1 }}>
          {items.map((p) => {
            const isInr = currency === 'INR';
            const displayAmount = isInr
              ? p.priceInr
              : p.priceUsd ?? Math.max(1, Math.round(p.priceInr / 80));
            const displayCompare = isInr ? p.compareAtPriceInr : p.compareAtPriceUsd ?? null;
            const sym = isInr ? '₹' : '$';
            const discountPct =
              displayCompare && displayCompare > displayAmount
                ? Math.round(((displayCompare - displayAmount) / displayCompare) * 100)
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
                        {displayAmount === 0 ? 'Free' : `${sym}${displayAmount}`}
                      </strong>
                      {displayCompare && displayCompare > displayAmount && (
                        <span
                          style={{
                            fontSize: '0.82rem',
                            color: 'var(--color-text-muted)',
                            textDecoration: 'line-through',
                          }}
                        >
                          {sym}
                          {displayCompare}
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

        {hasMore && (
          <div style={{ textAlign: 'center', marginTop: 36 }}>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              disabled={loading}
              onClick={() =>
                void fetchProducts({
                  nextCategory: selectedCategory,
                  nextSearch: search,
                  nextPage: page + 1,
                  append: true,
                })
              }
            >
              {loading ? 'Loading...' : `Load More Products (${remaining} remaining)`}
            </button>
          </div>
        )}
        </>
      )}
    </div>
  );
}
