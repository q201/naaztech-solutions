import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { RecentBlogsSidebar } from '@/components/RecentBlogsSidebar';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost
    .findUnique({ where: { slug }, select: { title: true, excerpt: true, tags: true, slug: true } })
    .catch(() => null);

  if (!post) {
    return { title: 'Article Not Found — NaazTech Solutions' };
  }
  return {
    title: `${post.title} — NaazTech Solutions Blog`,
    description: post.excerpt,
    keywords: post.tags,
    alternates: { canonical: `/blogs/${post.slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `https://naaztechsolutions.in/blogs/${post.slug}`,
      type: 'article',
    },
  };
}

function renderInlineCode(text: string): ReactNode[] {
  const tokens = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((part, i) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isInternal = href.startsWith('/');
      if (isInternal) {
        return (
          <Link
            key={i}
            href={href}
            style={{ color: 'var(--color-accent)', fontWeight: 600, textDecoration: 'underline' }}
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'var(--color-accent)', fontWeight: 600, textDecoration: 'underline' }}
        >
          {label}
        </a>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          style={{
            background: 'var(--color-bg-alt)',
            border: '1px solid var(--color-border)',
            borderRadius: 5,
            padding: '1px 6px',
            fontSize: '0.88em',
            color: 'var(--color-accent)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function renderArticleContent(content: string): ReactNode[] {
  const lines = content.split('\n');
  const nodes: ReactNode[] = [];
  let listItems: string[] = [];
  let key = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    nodes.push(
      <ul
        key={`ul-${key++}`}
        style={{
          paddingLeft: 22,
          marginBottom: 20,
          color: 'var(--color-text-secondary)',
          lineHeight: 1.85,
          fontSize: '1.02rem',
          fontWeight: 400,
          listStyle: 'disc',
        }}
      >
        {listItems.map((item, idx) => (
          <li key={idx} style={{ marginBottom: 8 }}>
            {renderInlineCode(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith('## ')) {
      flushList();
      nodes.push(
        <h2
          key={`h2-${key++}`}
          style={{
            fontSize: '1.35rem',
            fontWeight: 700,
            marginTop: nodes.length === 0 ? 0 : 32,
            marginBottom: 12,
            color: 'var(--color-text-primary)',
            lineHeight: 1.35,
          }}
        >
          {line.replace(/^##\s+/, '')}
        </h2>
      );
      continue;
    }

    if (line.startsWith('### ')) {
      flushList();
      nodes.push(
        <h3
          key={`h3-${key++}`}
          style={{
            fontSize: '1.15rem',
            fontWeight: 600,
            marginTop: 24,
            marginBottom: 10,
            color: 'var(--color-text-primary)',
            lineHeight: 1.4,
          }}
        >
          {line.replace(/^###\s+/, '')}
        </h3>
      );
      continue;
    }

    if (line.startsWith('- ')) {
      listItems.push(line.replace(/^-\s+/, '').trim());
      continue;
    }

    flushList();
    nodes.push(
      <p
        key={`p-${key++}`}
        style={{
          color: 'var(--color-text-secondary)',
          lineHeight: 1.85,
          fontSize: '1.02rem',
          fontWeight: 400,
          marginBottom: 16,
        }}
      >
        {renderInlineCode(line)}
      </p>
    );
  }

  flushList();
  return nodes;
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const post = await prisma.blogPost
    .findUnique({
      where: { slug },
      include: {
        categoryRel: { select: { id: true, slug: true, name: true, icon: true, description: true } },
      },
    })
    .catch(() => null);

  if (!post || !post.published) {
    notFound();
  }

  const [allCategories, recentPosts, relatedPosts] = await Promise.all([
    prisma.blogCategory
      .findMany({
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { posts: { where: { published: true } } },
          },
        },
      })
      .catch(() => []),
    prisma.blogPost
      .findMany({
        where: { published: true },
        include: { categoryRel: { select: { slug: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      })
      .catch(() => []),
    prisma.blogPost
      .findMany({
        where: {
          published: true,
          id: { not: post.id },
          ...(post.categoryId
            ? { categoryId: post.categoryId }
            : { category: { equals: post.category, mode: 'insensitive' } }),
        },
        include: { categoryRel: { select: { slug: true } } },
        orderBy: { createdAt: 'desc' },
        take: 3,
      })
      .catch(() => []),
  ]);

  const categorySlug = post.categoryRel?.slug || 'all';
  const categoryName = post.categoryRel?.name || post.category;
  const categoryIcon = post.categoryRel?.icon || '📂';

  const sidebarCategories = allCategories.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description,
    icon: cat.icon,
    postCount: cat._count.posts,
  }));

  const sidebarRecent = recentPosts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    coverIcon: p.coverIcon,
    category: p.category,
    categorySlug: p.categoryRel?.slug || null,
    readTime: p.readTime,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <>
      <section className="detail-hero">
        <div className="container">
          <div className="detail-breadcrumb">
            <Link href="/">Home</Link>
            <span className="detail-breadcrumb-sep">›</span>
            <Link href="/blogs">Blogs</Link>
            <span className="detail-breadcrumb-sep">›</span>
            {categorySlug !== 'all' ? (
              <Link href={`/blogs/category/${categorySlug}`}>{categoryName}</Link>
            ) : (
              <span>{categoryName}</span>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16,
              flexWrap: 'wrap',
            }}
          >
            {categorySlug !== 'all' ? (
              <Link
                href={`/blogs/category/${categorySlug}`}
                className="badge badge-saas"
                style={{ textDecoration: 'none' }}
              >
                {categoryIcon} {categoryName}
              </Link>
            ) : (
              <span className="badge badge-saas">
                {categoryIcon} {categoryName}
              </span>
            )}
            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              {post.readTime}
            </span>
            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              ·{' '}
              {post.createdAt.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>

          <h1 className="display-lg" style={{ marginBottom: 16, maxWidth: 860 }}>
            {post.coverIcon} {post.title}
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.7,
              marginBottom: 24,
              maxWidth: 820,
            }}
          >
            {post.excerpt}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div
              className="team-avatar"
              style={{
                width: 44,
                height: 44,
                margin: 0,
                fontSize: '0.95rem',
                background: 'linear-gradient(135deg,#6366F1,#818CF8)',
              }}
            >
              {post.authorName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{post.authorName}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                {post.authorRole}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 320px',
              gap: 32,
              alignItems: 'start',
            }}
            className="detail-grid"
          >
            <div>
              <article
                className="contact-form-card"
                style={{ padding: 0, overflow: 'hidden' }}
              >
                {post.coverImage && (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    style={{
                      width: '100%',
                      maxHeight: 380,
                      objectFit: 'cover',
                      display: 'block',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  />
                )}

                <div style={{ padding: '36px 42px' }}>
                  {renderArticleContent(post.content)}

                  <div className="tech-stack" style={{ marginTop: 32 }}>
                    {post.tags.map((tag) => (
                      <span key={tag} className="tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>

              {relatedPosts.length > 0 && (
                <div style={{ marginTop: 40 }}>
                  <h3 style={{ fontSize: '1.375rem', fontWeight: 700, marginBottom: 20 }}>
                    More in {categoryName}
                  </h3>
                  <div className="product-grid">
                    {relatedPosts.map((rel) => (
                      <article key={rel.id} className="product-card reveal">
                        <div className="card-header">
                          <div
                            className="card-icon"
                            style={{
                              background: 'var(--color-accent-light)',
                              color: 'var(--color-accent)',
                            }}
                          >
                            {rel.coverIcon}
                          </div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            {rel.readTime}
                          </span>
                        </div>
                        <h4 className="card-name">
                          <Link href={`/blogs/${rel.slug}`} style={{ color: 'inherit' }}>
                            {rel.title}
                          </Link>
                        </h4>
                        <p className="card-tagline">{rel.excerpt}</p>
                        <div className="card-footer">
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            {rel.authorName}
                          </span>
                          <Link href={`/blogs/${rel.slug}`} className="btn btn-primary btn-sm">
                            Read →
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 32,
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <Link href="/blogs" className="btn btn-secondary">
                  ← Back to All Blogs
                </Link>
                <Link href="/contact" className="btn btn-primary">
                  Talk to Our Engineering Team →
                </Link>
              </div>
            </div>

            <RecentBlogsSidebar
              recentPosts={sidebarRecent}
              categories={sidebarCategories}
              activeCategory={categorySlug}
              currentSlug={post.slug}
            />
          </div>
        </div>
      </section>
    </>
  );
}
