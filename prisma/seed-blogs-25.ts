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

const CATEGORY_SEO: Record<
  BlogSeed['categorySlug'],
  { extraTags: string[]; footer: string }
> = {
  'ai-rag': {
    extraTags: ['Agentic AI', 'AI Chatbot Development India', 'Enterprise AI'],
    footer: `
## Frequently Asked Questions

### How much does custom AI chatbot or RAG pipeline development cost in India?
Focused MVP RAG assistants typically start around ₹45,000–₹1,20,000 depending on document volume, access controls, and integrations. Use our [interactive quote calculator](/services#quote-calculator) for a tailored estimate.

### Should we use agentic AI workflows or a single-step RAG prompt?
Start with single-step hybrid RAG for Q&A and policy lookup. Move to multi-agent workflows only when tasks require branching decisions, external tool execution, or separate verification steps.

## Related Services & Digital Resources

- Explore our [AI & RAG Engineering Services](/services/ai-rag-services) to ship reliable enterprise AI faster.
- Grab the [Production RAG & AI Systems Playbook](/digital-products/production-rag-ai-ebook) or the [1,000+ AI Prompt Pack](/digital-products/chatgpt-claude-business-prompt-pack).
- Browse more guides in the [AI & RAG blog category](/blogs/category/ai-rag).`,
  },
  'cloud-devops': {
    extraTags: ['Next.js 15 Render Deployment', 'Supabase PostgreSQL', 'Cloud Security'],
    footer: `
## Frequently Asked Questions

### What is the best free-tier stack to deploy Next.js 15 with PostgreSQL?
Pairing GitHub Actions CI/CD, Render web services, and Supabase managed PostgreSQL (with connection pooling) gives startups reliable zero-downtime deployments with minimal overhead.

### How do we avoid PostgreSQL connection limits in production?
Use a transaction pooler URL (PgBouncer) for runtime queries, keep direct connections for Prisma migrations, and reuse a singleton \`PrismaClient\` instance.

## Related Services & Digital Resources

- Need production deployment help? Check our [Cloud & DevOps Consulting](/services/cloud-devops-consulting).
- Launch faster with the [Next.js 15 + Prisma + Auth SaaS Boilerplate](/digital-products/nextjs-prisma-saas-starter-kit).
- Read more articles under [Cloud & DevOps](/blogs/category/cloud-devops).`,
  },
  engineering: {
    extraTags: ['Next.js App Router API', 'NextAuth RBAC', 'Zod Validation'],
    footer: `
## Frequently Asked Questions

### When should a team migrate from Express + JSON files to Next.js 15 and PostgreSQL?
Migrate once you need concurrent writes, user accounts, role-based access control, dynamic SEO, or a full-featured admin dashboard. Keep URLs consistent with redirects so SEO rankings carry over cleanly.

### How do we keep API routes safe across customer and admin roles?
Validate every payload with Zod on the server and run a centralized \`requireAdmin()\` session + role guard inside every \`/api/admin/*\` handler.

## Related Services & Digital Resources

- Planning a migration or custom portal? Explore [Custom SaaS Engineering](/services/custom-saas-engineering).
- Save weeks of boilerplate with our [Next.js 15 + Prisma SaaS Starter Kit](/digital-products/nextjs-prisma-saas-starter-kit).
- Explore more engineering deep dives in [Engineering](/blogs/category/engineering).`,
  },
  'saas-platforms': {
    extraTags: ['Micro-SaaS India', 'Custom LMS Development', 'Razorpay Stripe SaaS'],
    footer: `
## Frequently Asked Questions

### How much does a custom SaaS or LMS platform cost in India?
MVP SaaS or EdTech LMS platforms typically start around ₹50,000–₹1,60,000 depending on roles, video delivery, and billing workflows. Estimate your exact scope using our [project quote calculator](/services#quote-calculator).

### Should we choose Razorpay or Stripe for an Indian SaaS or digital store?
Use **Razorpay** for Indian customers (UPI, NetBanking, INR cards, GST flows) and add **Stripe** when serving international buyers. Verify webhooks server-side in both cases.

## Related Services & Digital Resources

- Building a learning platform or SaaS product? View [EdTech LMS Development](/services/edtech-lms-development) and [Custom SaaS Engineering](/services/custom-saas-engineering).
- Run your agency smoothly with the [Agency OS Notion Template](/digital-products/agency-os-notion-template) and [Startup Pitch Deck Bundle](/digital-products/startup-investor-pitch-deck-pack).
- Browse more playbooks in [SaaS & Platforms](/blogs/category/saas-platforms).`,
  },
  'web-mobile': {
    extraTags: ['Next.js Technical SEO', 'PWA vs Native App India', 'Core Web Vitals'],
    footer: `
## Frequently Asked Questions

### How can we make sure Google indexes every new page automatically?
Use dynamic \`sitemap.ts\`, clean \`robots.ts\`, canonical URLs, OpenGraph metadata, and Schema.org JSON-LD (\`Product\`, \`BreadcrumbList\`, \`Article\`) across every public route.

### Should startups build a PWA or a native mobile app first?
Start with a fast, mobile-first Next.js web app or PWA to validate demand at lower cost. Move to React Native or Flutter once offline workflows, push notifications, or app-store discovery directly drive retention.

## Related Services & Digital Resources

- Need a high-converting website or app? Explore [Web & Mobile App Development](/services/web-mobile-dev) and [E-Commerce Solutions](/services/ecommerce-solutions).
- Level up your content growth with our [500+ Reels & Shorts Bundle](/digital-products/viral-instagram-shorts-bundle-500) and [Canva Carousel Kit](/digital-products/canva-carousel-thumbnail-mega-kit).
- Read more guides in [Web & Mobile](/blogs/category/web-mobile).`,
  },
};

function enrichPost(post: BlogSeed): BlogSeed {
  const seo = CATEGORY_SEO[post.categorySlug];
  const mergedTags = Array.from(new Set([...post.tags, ...seo.extraTags]));
  const hasFaq = post.content.includes('## Frequently Asked Questions');
  return {
    ...post,
    tags: mergedTags,
    content: hasFaq ? post.content : `${post.content.trim()}\n${seo.footer}`,
  };
}

async function main() {
  console.log(`Seeding ${ALL_BLOGS.length} SEO-enriched long-form blog posts...`);

  const categories = await prisma.blogCategory.findMany();
  const catMap = new Map(categories.map((c) => [c.slug, c]));

  for (const rawPost of ALL_BLOGS) {
    const post = enrichPost(rawPost);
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
