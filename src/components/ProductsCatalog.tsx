'use client';

import { useMemo, useState } from 'react';
import { ProductCard, type ProductCardData } from './ProductCard';

export function ProductsCatalog({
  initialProducts,
  initialCategory = 'all',
}: {
  initialProducts: ProductCardData[];
  initialCategory?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    initialProducts.forEach((p) => {
      if (!map.has(p.category)) map.set(p.category, p.categoryLabel);
    });
    return [
      { id: 'all', label: 'All Services' },
      ...Array.from(map.entries()).map(([id, label]) => ({ id, label })),
    ];
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = initialProducts.filter((p) => {
      const matchCat = category === 'all' || p.category === category;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.tech.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQ;
    });

    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'clients') list = [...list].sort((a, b) => b.clients - a.clients);
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [initialProducts, category, search, sort]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-eyebrow">Our Core Expertise</div>
          <h1 className="display-xl page-hero-title">
            Services &amp; <span className="gradient-text">Solutions</span>
          </h1>
          <p className="page-hero-sub">
            From Enterprise RAG AI Pipelines to Custom Web, Mobile &amp; LMS platforms, we engineer
            bespoke digital solutions that scale with your business.
          </p>
          <div className="search-wrapper" style={{ margin: '0 auto' }}>
            <span className="search-icon">🔍</span>
            <input
              type="search"
              className="search-input"
              id="product-search"
              placeholder="Search services, tech stack, solutions..."
              autoComplete="off"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="filter-bar" id="filter-bar">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`filter-pill${category === cat.id ? ' active' : ''}`}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 24,
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <p id="results-count" style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              Showing {filtered.length} {filtered.length === 1 ? 'service' : 'services'}
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.875rem',
                color: 'var(--color-text-muted)',
              }}
            >
              Sort by:
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: 6,
                  padding: '6px 10px',
                  fontSize: '0.875rem',
                  background: 'var(--color-bg)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <option value="default">Default</option>
                <option value="rating">Top Rated</option>
                <option value="clients">Most Popular</option>
                <option value="name">A – Z</option>
              </select>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="product-grid" id="product-grid">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h2 className="empty-state-title">No services found</h2>
              <p className="empty-state-desc">
                {initialProducts.length === 0
                  ? 'Connect PostgreSQL and run npm run db:seed to populate services.'
                  : 'Try clearing your search or switching category filters.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
