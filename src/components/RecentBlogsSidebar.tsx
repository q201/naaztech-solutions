import Link from 'next/link';
import { CategorySelect } from './CategorySelect';
import type { BlogCategoryItem } from './BlogsList';

export interface RecentBlogItem {
  id: string;
  slug: string;
  title: string;
  coverIcon: string;
  category: string;
  categorySlug: string | null;
  readTime: string;
  createdAt: string;
}

export function RecentBlogsSidebar({
  recentPosts,
  categories,
  activeCategory = 'all',
  currentSlug,
}: {
  recentPosts: RecentBlogItem[];
  categories: BlogCategoryItem[];
  activeCategory?: string;
  currentSlug?: string;
}) {
  return (
    <aside
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        position: 'sticky',
        top: 'calc(var(--nav-height) + 24px)',
      }}
    >
      {/* Category Dropdown Card */}
      <div className="contact-form-card" style={{ padding: '22px 24px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>
          Categories
        </h3>
        <div style={{ width: '100%' }}>
          <CategorySelect
            categories={categories}
            value={activeCategory}
            id="sidebar-category-select"
          />
        </div>
      </div>

      {/* Recent Blogs Card */}
      <div className="contact-form-card" style={{ padding: '22px 24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Blogs</h3>
          <Link
            href="/blogs"
            style={{ fontSize: '0.8rem', color: 'var(--color-accent)', fontWeight: 600 }}
          >
            View all →
          </Link>
        </div>

        {recentPosts.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {recentPosts.map((post) => {
              const isCurrent = currentSlug === post.slug;
              return (
                <Link
                  key={post.id}
                  href={`/blogs/${post.slug}`}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: isCurrent
                      ? '1px solid var(--color-accent)'
                      : '1px solid var(--color-border)',
                    background: isCurrent
                      ? 'var(--color-accent-light)'
                      : 'var(--color-bg-alt)',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'border-color 0.2s ease',
                  }}
                >
                  <span style={{ fontSize: '1.25rem', lineHeight: 1.2, flexShrink: 0 }}>
                    {post.coverIcon}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        lineHeight: 1.4,
                        color: 'var(--color-text-primary)',
                        marginBottom: 4,
                      }}
                    >
                      {post.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      {post.category} · {post.readTime}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            No recent posts yet.
          </p>
        )}
      </div>
    </aside>
  );
}
