import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { BlogsList, type BlogCategoryItem, type BlogListItem } from '@/components/BlogsList';
import type { RecentBlogItem } from '@/components/RecentBlogsSidebar';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Blogs & Insights — NaazTech Solutions',
  description:
    'Engineering guides, AI & RAG architecture deep dives, and updates from the NaazTech Solutions team.',
};

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const activeSlug = params.category?.trim() || 'all';

  let categories: BlogCategoryItem[] = [];
  let posts: BlogListItem[] = [];
  let recentPosts: RecentBlogItem[] = [];
  let totalPosts = 0;
  const PAGE_SIZE = 6;

  try {
    const postWhere = {
      published: true,
      ...(activeSlug !== 'all'
        ? {
            OR: [
              { categoryRel: { slug: activeSlug } },
              { category: { equals: activeSlug, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [rawCats, count, rawPosts, rawRecent] = await Promise.all([
      prisma.blogCategory.findMany({
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { posts: { where: { published: true } } },
          },
        },
      }),
      prisma.blogPost.count({ where: postWhere }),
      prisma.blogPost.findMany({
        where: postWhere,
        include: {
          categoryRel: { select: { slug: true } },
        },
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
        take: PAGE_SIZE,
      }),
      prisma.blogPost.findMany({
        where: { published: true },
        include: { categoryRel: { select: { slug: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    totalPosts = count;

    categories = rawCats.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      icon: c.icon,
      postCount: c._count.posts,
    }));

    posts = rawPosts.map((p) => ({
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
      createdAt: p.createdAt.toISOString(),
    }));

    recentPosts = rawRecent.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      coverIcon: p.coverIcon,
      category: p.category,
      categorySlug: p.categoryRel?.slug || null,
      readTime: p.readTime,
      createdAt: p.createdAt.toISOString(),
    }));
  } catch {
    categories = [];
    posts = [];
    recentPosts = [];
  }

  const activeCategory = categories.find((c) => c.slug === activeSlug);

  return (
    <BlogsList
      initialPosts={posts}
      initialTotal={totalPosts}
      recentPosts={recentPosts}
      categories={categories}
      initialCategory={activeSlug}
      heroTitle={activeCategory?.name}
      heroSubtitle={activeCategory?.description || undefined}
    />
  );
}
