import { PrismaClient } from '@prisma/client';
import { aiRagBlogs } from './blogs/ai-rag';
import { cloudDevopsBlogs } from './blogs/cloud-devops';
import { engineeringBlogs } from './blogs/engineering';
import { saasPlatformsBlogs } from './blogs/saas-platforms';
import { webMobileBlogs } from './blogs/web-mobile';
import type { BlogSeed } from './blogs/types';

const prisma = new PrismaClient();

const ALL_BLOGS: BlogSeed[] = [
  ...aiRagBlogs,
  ...cloudDevopsBlogs,
  ...engineeringBlogs,
  ...saasPlatformsBlogs,
  ...webMobileBlogs,
];

async function main() {
  console.log(`Seeding ${ALL_BLOGS.length} long-form blog posts across 5 categories...`);

  const categories = await prisma.blogCategory.findMany();
  const catMap = new Map(categories.map((c) => [c.slug, c]));

  for (const post of ALL_BLOGS) {
    const category = catMap.get(post.categorySlug);
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverIcon: post.coverIcon,
        coverImage: post.coverImage ?? null,
        category: category?.name ?? post.categorySlug,
        categoryId: category?.id ?? null,
        tags: post.tags,
        authorName: post.authorName,
        authorRole: post.authorRole,
        readTime: post.readTime,
        published: true,
        featured: Boolean(post.featured),
      },
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverIcon: post.coverIcon,
        coverImage: post.coverImage ?? null,
        category: category?.name ?? post.categorySlug,
        categoryId: category?.id ?? null,
        tags: post.tags,
        authorName: post.authorName,
        authorRole: post.authorRole,
        readTime: post.readTime,
        published: true,
        featured: Boolean(post.featured),
      },
    });
  }

  const summary = await prisma.blogCategory.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { posts: true } } },
  });

  console.log('Blog counts per category:');
  for (const c of summary) {
    console.log(`  - ${c.name} (${c.slug}): ${c._count.posts} posts`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
