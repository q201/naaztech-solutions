'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CategorySelect } from './CategorySelect';
import { RecentBlogsSidebar, type RecentBlogItem } from './RecentBlogsSidebar';

export interface BlogCategoryItem {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string;
  postCount: number;
}

export interface BlogListItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverIcon: string;
  coverImage?: string | null;
  category: string;
  categorySlug: string | null;
  tags: string[];
  authorName: string;
  authorRole: string;
  readTime: string;
  featured: boolean;
  createdAt: string;
}

export function BlogsList({
  initialPosts,
  initialTotal,
  recentPosts,
  categories,
  initialCategory = 'all',
  heroEyebrow = 'Engineering & Insights',
  heroTitle,
  heroSubtitle = 'Practical guides on RAG pipelines, Next.js, cloud architecture, and building software that scales in production.',
}: {
  initialPosts: BlogListItem[];
  initialTotal?: number;
  recentPosts?: RecentBlogItem[];
  categories: BlogCategoryItem[];
  initialCategory?: string;
  heroEyebrow?: string;
  heroTitle?: string;
  heroSubtitle?: string;
}) {
  const PAGE_SIZE = 6;
  const [posts, setPosts] = useState<BlogListItem[]>(initialPosts);
  const [total, setTotal] = useState<number>(initialTotal ?? initialPosts.length);
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === initialCategory) || null,
    [categories, initialCategory]
  );

  const sidebarPosts: RecentBlogItem[] = useMemo(() => {
    if (recentPosts && recentPosts.length > 0) return recentPosts;
    return initialPosts.slice(0, 5);
  }, [recentPosts, initialPosts]);

  async function fetchBlogs(opts: { nextSearch: string; nextPage: number; append: boolean }) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        category: initialCategory,
        search: opts.nextSearch.trim(),
        page: String(opts.nextPage),
        limit: String(PAGE_SIZE),
      });
      const res = await fetch(`/api/blogs?${qs.toString()}`);
      const data = await res.json();
      if (!data.success) return;

      const mapped: BlogListItem[] = (data.data || []).map(
        (p: {
          id: string;
          slug: string;
          title: string;
          excerpt: string;
          coverIcon: string;
          coverImage?: string | null;
          category: string;
          categoryRel?: { slug: string } | null;
          tags: string[];
          authorName: string;
          authorRole: string;
          readTime: string;
          featured: boolean;
          createdAt: string;
        }) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          coverIcon: p.coverIcon,
          coverImage: p.coverImage,
          category: p.category,
          categorySlug: p.categoryRel?.slug || null,
          tags: p.tags,
          authorName: p.authorName,
          authorRole: p.authorRole,
          readTime: p.readTime,
          featured: p.featured,
          createdAt: p.createdAt,
        })
      );

      setPosts((prev) => (opts.append ? [...prev, ...mapped] : mapped));
      setTotal(data.total ?? 0);
      setPage(opts.nextPage);
    } finally {
      setLoading(false);
    }
  }

  const hasMore = posts.length < total;
  const remaining = Math.max(0, total - posts.length);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-eyebrow">{heroEyebrow}</div>
          <h1 className="display-xl page-hero-title">
            {heroTitle ? (
              <>
                {activeCategoryObj ? `${activeCategoryObj.icon} ` : ''}
                <span className="gradient-text">{heroTitle}</span>
              </>
            ) : (
              <>
                Our <span className="gradient-text">Blogs</span>
              </>
            )}
          </h1>
          <p className="page-hero-sub">{heroSubtitle}</p>
          <form
            className="search-wrapper"
            style={{ margin: '0 auto' }}
            onSubmit={(e) => {
              e.preventDefault();
              void fetchBlogs({ nextSearch: search, nextPage: 1, append: false });
            }}
          >
            <span className="search-icon">🔍</span>
            <input
              type="search"
              className="search-input"
              placeholder="Search articles, topics, tags..."
              value={search}
              onChange={(e) => {
                const val = e.target.value;
                setSearch(val);
                if (val === '') {
                  void fetchBlogs({ nextSearch: '', nextPage: 1, append: false });
                }
              }}
            />
          </form>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Toolbar with Category Dropdown */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 28,
              flexWrap: 'wrap',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <label
                htmlFor="blog-category-select"
                style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}
              >
                Category:
              </label>
              <CategorySelect categories={categories} value={initialCategory} />
              {activeCategoryObj && (
                <Link
                  href="/blogs"
                  style={{ fontSize: '0.85rem', color: 'var(--color-accent)', fontWeight: 600 }}
                >
                  Clear ×
                </Link>
              )}
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              Showing {posts.length} of {total}{' '}
              {total === 1 ? 'article' : 'articles'}
              {activeCategoryObj ? ` in ${activeCategoryObj.name}` : ''}
            </p>
          </div>

          {/* 2-column layout: Articles grid + sticky Recent Blogs sidebar on right */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 320px',
              gap: 32,
              alignItems: 'start',
            }}
            className="blogs-layout-grid"
          >
            <div>
              {posts.length > 0 ? (
                <>
                <div
                  className="product-grid"
                  style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}
                >
                  {posts.map((post) => (
                    <article key={post.id} className="product-card" style={{ overflow: 'hidden' }}>
                      {post.coverImage ? (
                        <Link
                          href={`/blogs/${post.slug}`}
                          style={{
                            display: 'block',
                            margin: '-28px -28px 20px -28px',
                            overflow: 'hidden',
                            borderBottom: '1px solid var(--color-border)',
                          }}
                        >
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            style={{
                              width: '100%',
                              height: 170,
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                        </Link>
                      ) : (
                        <div className="card-header">
                          <div
                            className="card-icon"
                            style={{
                              background: 'var(--color-accent-light)',
                              color: 'var(--color-accent)',
                            }}
                          >
                            {post.coverIcon}
                          </div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            {post.readTime}
                          </span>
                        </div>
                      )}
                      {post.coverImage && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>
                          {post.readTime}
                        </div>
                      )}
                      <div className="card-badge">
                        {post.categorySlug ? (
                          <Link
                            href={`/blogs/category/${post.categorySlug}`}
                            className="badge badge-saas"
                            style={{ textDecoration: 'none' }}
                          >
                            {post.category}
                          </Link>
                        ) : (
                          <span className="badge badge-saas">{post.category}</span>
                        )}
                        {post.featured && (
                          <span className="badge badge-accent" style={{ marginLeft: 6 }}>
                            Featured
                          </span>
                        )}
                      </div>
                      <h2 className="card-name">
                        <Link href={`/blogs/${post.slug}`} style={{ color: 'inherit' }}>
                          {post.title}
                        </Link>
                      </h2>
                      <p className="card-tagline">{post.excerpt}</p>
                      <div className="card-tech">
                        {post.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="card-footer">
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          <strong style={{ color: 'var(--color-text-primary)' }}>
                            {post.authorName}
                          </strong>
                          <br />
                          {post.authorRole}
                        </div>
                        <Link href={`/blogs/${post.slug}`} className="btn btn-primary btn-sm">
                          Read Article →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>

                {hasMore && (
                  <div style={{ textAlign: 'center', marginTop: 32 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-lg"
                      disabled={loading}
                      onClick={() =>
                        void fetchBlogs({ nextSearch: search, nextPage: page + 1, append: true })
                      }
                    >
                      {loading ? 'Loading...' : `Load More Articles (${remaining} remaining)`}
                    </button>
                  </div>
                )}
                </>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">📝</div>
                  <h2 className="empty-state-title">
                    {activeCategoryObj
                      ? `No articles in ${activeCategoryObj.name} yet`
                      : 'No blog posts found'}
                  </h2>
                  <p className="empty-state-desc">
                    {activeCategoryObj
                      ? 'Check back soon or pick another category from the dropdown.'
                      : 'Try adjusting your search query or switching categories.'}
                  </p>
                  {activeCategoryObj && (
                    <Link href="/blogs" className="btn btn-primary" style={{ marginTop: 16 }}>
                      View All Articles →
                    </Link>
                  )}
                </div>
              )}
            </div>

            <RecentBlogsSidebar
              recentPosts={sidebarPosts}
              categories={categories}
              activeCategory={initialCategory}
            />
          </div>
        </div>
      </section>

      <style jsx>{`
        @media (max-width: 960px) {
          .blogs-layout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
}
