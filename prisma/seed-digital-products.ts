import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CATEGORIES = [
  {
    slug: 'ebooks-guides',
    name: 'eBooks & Guides',
    icon: '📘',
    description: 'In-depth PDF/EPUB playbooks covering AI engineering, software architecture, and digital growth.',
    sortOrder: 1,
  },
  {
    slug: 'ppt-pitch-decks',
    name: 'PPT & Pitch Decks',
    icon: '📊',
    description: 'Editable PowerPoint, Keynote, and Google Slides decks for startups, agencies, and founders.',
    sortOrder: 2,
  },
  {
    slug: 'reels-shorts-bundles',
    name: 'Instagram Reels & Shorts Bundles',
    icon: '🎬',
    description: 'Ready-to-post vertical video packs, viral hook scripts, captions, and editable templates.',
    sortOrder: 3,
  },
  {
    slug: 'ai-prompt-packs',
    name: 'AI Prompt Packs & Automations',
    icon: '🤖',
    description: 'Curated ChatGPT/Claude prompt libraries, RAG workflow blueprints, and automation JSON templates.',
    sortOrder: 4,
  },
  {
    slug: 'code-boilerplates',
    name: 'Code Boilerplates & Starter Kits',
    icon: '💻',
    description: 'Production-ready Next.js SaaS starters, Prisma schemas, REST APIs, and admin dashboards.',
    sortOrder: 5,
  },
  {
    slug: 'notion-templates',
    name: 'Notion & Productivity Templates',
    icon: '🗂️',
    description: 'Client CRMs, agency operating systems, content calendars, and personal finance trackers.',
    sortOrder: 6,
  },
  {
    slug: 'social-media-kits',
    name: 'Social Media & Canva Kits',
    icon: '🎨',
    description: 'Editable carousel templates, YouTube thumbnails, brand kits, and Instagram story packs.',
    sortOrder: 7,
  },
  {
    slug: 'business-toolkits',
    name: 'Spreadsheets & Business Toolkits',
    icon: '📈',
    description: 'Project estimation sheets, invoice templates, SOP checklists, and financial calculators.',
    sortOrder: 8,
  },
];

const PRODUCTS = [
  {
    slug: 'production-rag-ai-ebook',
    title: 'Production RAG & AI Systems Playbook',
    tagline: 'A practical 180-page handbook for shipping reliable enterprise AI chatbots and search pipelines.',
    description:
      'Skip fragile demos and learn how to architect production-grade Retrieval-Augmented Generation (RAG) systems. Covers document ingestion, semantic chunking, hybrid search (vector + BM25), reranking, hallucination guardrails, evaluation suites, and cloud cost optimization with real TypeScript & Python examples.',
    categorySlug: 'ebooks-guides',
    priceInr: 499,
    compareAtPriceInr: 1299,
    priceUsd: 19,
    compareAtPriceUsd: 39,
    format: 'PDF + EPUB',
    fileSize: '18 MB',
    coverIcon: '📘',
    highlights: [
      '180+ illustrated pages with architecture diagrams',
      'Chunking, embedding & reranking decision matrices',
      'Evaluation rubric & regression testing checklist',
      'Production code snippets in TypeScript & Python',
      'Free lifetime updates',
    ],
    licenseType: 'Personal & Team Use',
    featured: true,
    published: true,
  },
  {
    slug: 'startup-investor-pitch-deck-pack',
    title: 'Startup & Agency Pitch Deck Bundle (50+ Slides)',
    tagline: 'Clean, investor-ready PowerPoint & Google Slides templates built for storytelling and conversion.',
    description:
      'Save 30+ hours designing presentations from scratch. Includes 50+ modular slides covering problem, solution, traction, market sizing, unit economics, product roadmap, pricing tiers, case studies, and team highlights. Works seamlessly in PowerPoint, Keynote, and Google Slides.',
    categorySlug: 'ppt-pitch-decks',
    priceInr: 699,
    compareAtPriceInr: 1999,
    priceUsd: 29,
    compareAtPriceUsd: 69,
    format: 'PPTX + Google Slides',
    fileSize: '42 MB',
    coverIcon: '📊',
    highlights: [
      '50+ unique editable slide layouts (16:9 widescreen)',
      'Dark & light corporate color themes included',
      'Charts, timelines, pricing tables & mockups',
      'Free Google Fonts pairing guide',
      'Commercial client-presentation license',
    ],
    licenseType: 'Personal & Commercial Use',
    featured: true,
    published: true,
  },
  {
    slug: 'viral-instagram-shorts-bundle-500',
    title: '500+ Tech, AI & Business Reels / Shorts Bundle',
    tagline: 'Ready-to-post vertical videos, scroll-stopping hooks, captions & Canva/CapCut templates.',
    description:
      'Grow your Instagram, YouTube Shorts, and LinkedIn audience consistently without spending hours editing. Includes 500+ vertical short-form video assets, 200 proven viral opening hooks, caption frameworks, hashtag sets, and editable cover thumbnails for creators and agencies.',
    categorySlug: 'reels-shorts-bundles',
    priceInr: 499,
    compareAtPriceInr: 1499,
    priceUsd: 19,
    compareAtPriceUsd: 49,
    format: 'MP4 + Canva ZIP',
    fileSize: '1.2 GB (Cloud Link)',
    coverIcon: '🎬',
    highlights: [
      '500+ high-retention vertical clips (9:16, 1080p)',
      '200+ viral hook scripts & caption templates',
      'Editable Reel cover templates in Canva',
      '30-day posting calendar for creators & brands',
      'Instant cloud download access',
    ],
    licenseType: 'Commercial Use (Resell Excluded)',
    featured: true,
    published: true,
  },
  {
    slug: 'chatgpt-claude-business-prompt-pack',
    title: '1,000+ AI Prompt Pack for Founders, Devs & Marketers',
    tagline: 'Battle-tested prompts for coding, SEO blogs, sales outreach, ad copy, and SOP automation.',
    description:
      'Stop getting generic AI responses. This structured Notion + PDF prompt library organizes 1,000+ role-based prompts for ChatGPT, Claude, and Gemini — covering full-stack debugging, system design, SEO content creation, cold email outreach, LinkedIn posts, proposal writing, and workflow automation.',
    categorySlug: 'ai-prompt-packs',
    priceInr: 299,
    compareAtPriceInr: 999,
    priceUsd: 12,
    compareAtPriceUsd: 29,
    format: 'Notion + PDF + CSV',
    fileSize: '8 MB',
    coverIcon: '🤖',
    highlights: [
      '1,000+ categorized, copy-paste-ready prompts',
      'Dedicated sections for Coding, SEO, Marketing & Sales',
      'Includes RAG system-prompt templates & guardrails',
      'Searchable Notion database + downloadable PDF',
      'Quarterly bonus prompt updates',
    ],
    licenseType: 'Personal & Commercial Use',
    featured: true,
    published: true,
  },
  {
    slug: 'nextjs-prisma-saas-starter-kit',
    title: 'Next.js 15 + Prisma + Auth SaaS Boilerplate',
    tagline: 'Ship your next web app or client portal in days instead of weeks.',
    description:
      'A clean, production-ready starter kit built with Next.js 15 App Router, TypeScript, Prisma + PostgreSQL, NextAuth v4 role-based authentication, a standalone dark-sidebar Admin Console, Blog CMS, Contact/Inquiry management, and dynamic SEO (sitemap + robots + metadata).',
    categorySlug: 'code-boilerplates',
    priceInr: 1999,
    compareAtPriceInr: 4999,
    priceUsd: 49,
    compareAtPriceUsd: 119,
    format: 'ZIP (Source Code)',
    fileSize: '12 MB',
    coverIcon: '💻',
    highlights: [
      'Next.js 15 App Router + TypeScript + Prisma ORM',
      'Role-based Auth (Admin & Customer) with NextAuth',
      'Vertical-sidebar Admin Dashboard with full CRUD',
      'Render / Vercel deployment config & .env.example',
      'Clean documentation & setup guide',
    ],
    licenseType: 'Unlimited Personal & Client Projects',
    featured: true,
    published: true,
  },
  {
    slug: 'agency-os-notion-template',
    title: 'Freelancer & Agency OS — Notion Workspace',
    tagline: 'Run leads, proposals, client projects, invoices, and content from one clean Notion dashboard.',
    description:
      'Built for solo founders, freelancers, and boutique software agencies. Track your entire pipeline from initial inquiry to delivery, manage sprint tasks, store SOPs, log monthly income/expenses, and keep your social content calendar organized in a single interconnected Notion system.',
    categorySlug: 'notion-templates',
    priceInr: 399,
    compareAtPriceInr: 899,
    priceUsd: 15,
    compareAtPriceUsd: 29,
    format: 'Notion Template Link',
    fileSize: 'Instant Duplicate',
    coverIcon: '🗂️',
    highlights: [
      'CRM & lead pipeline with follow-up reminders',
      'Project tracker, milestone board & client portal view',
      'Income, expense & invoice tracking database',
      '30-day content calendar for Instagram & LinkedIn',
      'Setup walkthrough guide included',
    ],
    licenseType: 'Personal & Team Use',
    featured: false,
    published: true,
  },
  {
    slug: 'canva-carousel-thumbnail-mega-kit',
    title: '120+ Social Media Carousel & Thumbnail Canva Kit',
    tagline: 'Cohesive Instagram carousels, LinkedIn slides, and YouTube thumbnails that drive clicks.',
    description:
      'Level up your visual brand across Instagram, LinkedIn, and YouTube with 120+ customizable Canva templates designed specifically for tech creators, educators, SaaS founders, and digital agencies. Swap colors, fonts, and logos in under two minutes.',
    categorySlug: 'social-media-kits',
    priceInr: 499,
    compareAtPriceInr: 1299,
    priceUsd: 19,
    compareAtPriceUsd: 39,
    format: 'Canva Template Links',
    fileSize: 'PDF Access Pack',
    coverIcon: '🎨',
    highlights: [
      '60+ Instagram & LinkedIn carousel layouts',
      '40+ high-CTR YouTube thumbnail templates',
      '20+ Instagram story & promo banners',
      'Works with free Canva accounts (no Pro required)',
      'Commercial brand usage license',
    ],
    licenseType: 'Personal & Commercial Use',
    featured: false,
    published: true,
  },
  {
    slug: 'agency-estimation-invoice-spreadsheet-pack',
    title: 'Software Agency Estimation, Pricing & Invoice Toolkit',
    tagline: 'Excel & Google Sheets calculators for project scoping, margin planning, and GST invoicing.',
    description:
      'Stop underpricing custom software and consulting work. This ready-to-use spreadsheet suite helps you calculate hourly/fixed project quotes, compare profit margins, plan cash flow, and generate clean INR/USD invoices with built-in tax formulas.',
    categorySlug: 'business-toolkits',
    priceInr: 299,
    compareAtPriceInr: 799,
    priceUsd: 9,
    compareAtPriceUsd: 19,
    format: 'XLSX + Google Sheets',
    fileSize: '4 MB',
    coverIcon: '📈',
    highlights: [
      'Interactive software project estimator (features × hours)',
      'Client proposal & scope-of-work checklist',
      'GST-ready INR & international USD invoice templates',
      'Monthly revenue & expense tracker with charts',
      'Zero macros — works cleanly in Excel & Google Sheets',
    ],
    licenseType: 'Personal & Commercial Use',
    featured: false,
    published: true,
  },
];

async function main() {
  console.log('Seeding Digital Product Categories...');
  const categoryMap = new Map<string, string>();

  for (const cat of CATEGORIES) {
    const saved = await prisma.digitalProductCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        icon: cat.icon,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categoryMap.set(cat.slug, saved.id);
  }

  console.log(`Seeded ${categoryMap.size} categories.`);
  console.log('Seeding Digital Products...');

  for (const p of PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug) ?? null;
    await prisma.digitalProduct.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        tagline: p.tagline,
        description: p.description,
        categoryId,
        priceInr: p.priceInr,
        compareAtPriceInr: p.compareAtPriceInr,
        priceUsd: p.priceUsd,
        compareAtPriceUsd: p.compareAtPriceUsd,
        format: p.format,
        fileSize: p.fileSize,
        coverIcon: p.coverIcon,
        highlights: p.highlights,
        licenseType: p.licenseType,
        featured: p.featured,
        published: p.published,
      },
      create: {
        slug: p.slug,
        title: p.title,
        tagline: p.tagline,
        description: p.description,
        categoryId,
        priceInr: p.priceInr,
        compareAtPriceInr: p.compareAtPriceInr,
        priceUsd: p.priceUsd,
        compareAtPriceUsd: p.compareAtPriceUsd,
        format: p.format,
        fileSize: p.fileSize,
        coverIcon: p.coverIcon,
        highlights: p.highlights,
        licenseType: p.licenseType,
        featured: p.featured,
        published: p.published,
      },
    });
  }

  console.log(`Seeded ${PRODUCTS.length} digital products.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
