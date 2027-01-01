import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { BlogsList, type BlogCategoryItem, type BlogListItem } from '@/components/BlogsList';
import type { RecentBlogItem } from '@/components/RecentBlogsSidebar';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await prisma.blogCategory.findUnique({ where: { slug } }).catch(() => null);
  if (!cat) {
    return { title: 'Category Not Found — NaazTech Solutions' };
  }
  return {
    title: `${cat.name} Blogs — NaazTech Solutions`,
    description:
      cat.description || `Browse all ${cat.name} articles and engineering guides from NaazTech Solutions.`,
  };
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [category, rawCats, rawRecent] = await Promise.all([
    prisma.blogCategory.findUnique({ where: { slug } }).catch(() => null),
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
  ]);

  if (!category) {
    notFound();
  }

  const PAGE_SIZE = 6;
  const postWhere = {
    published: true,
    OR: [
      { categoryId: category.id },
      { category: { equals: category.name, mode: 'insensitive' as const } },
    ],
  };

  const [totalPosts, rawPosts] = await Promise.all([
    prisma.blogPost.count({ where: postWhere }).catch(() => 0),
    prisma.blogPost
      .findMany({
        where: postWhere,
        include: { categoryRel: { select: { slug: true } } },
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
        take: PAGE_SIZE,
      })
      .catch(() => []),
  ]);

  const categories: BlogCategoryItem[] = rawCats.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    icon: c.icon,
    postCount: c._count.posts,
  }));

  const posts: BlogListItem[] = rawPosts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    coverIcon: p.coverIcon,
    coverImage: p.coverImage,
    category: p.category,
    categorySlug: p.categoryRel?.slug || category.slug,
    tags: p.tags,
    authorName: p.authorName,
    authorRole: p.authorRole,
    readTime: p.readTime,
    featured: p.featured,
    createdAt: p.createdAt.toISOString(),
  }));

  const recentPosts: RecentBlogItem[] = rawRecent.map((p) => ({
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
    <BlogsList
      initialPosts={posts}
      initialTotal={totalPosts}
      recentPosts={recentPosts}
      categories={categories}
      initialCategory={category.slug}
      heroEyebrow="Blog Category"
      heroTitle={category.name}
      heroSubtitle={
        category.description || `Explore all published articles in ${category.name}.`
      }
    />
  );
}
