import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const blogSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),
  title: z.string().trim().min(3).max(180),
  excerpt: z.string().trim().min(5).max(500),
  content: z.string().trim().min(10),
  coverIcon: z.string().trim().max(10).default('📝'),
  coverImage: z.string().trim().optional().or(z.literal('')),
  categoryId: z.string().trim().optional().or(z.literal('')),
  category: z.string().trim().min(2).max(80).default('Engineering'),
  tags: z.array(z.string().trim().min(1)).default([]),
  authorName: z.string().trim().min(2).max(80).default('Quasim Ali'),
  authorRole: z.string().trim().min(2).max(80).default('Founder & CEO'),
  readTime: z.string().trim().max(30).default('5 min read'),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const posts = await prisma.blogPost.findMany({
    include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ success: true, data: posts });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = blogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid blog post data.' },
        { status: 400 }
      );
    }

    const exists = await prisma.blogPost.findUnique({ where: { slug: parsed.data.slug } });
    if (exists) {
      return NextResponse.json(
        { success: false, message: 'A blog post with this slug already exists.' },
        { status: 409 }
      );
    }

    let categoryName = parsed.data.category;
    const categoryId = parsed.data.categoryId || null;
    if (categoryId) {
      const cat = await prisma.blogCategory.findUnique({ where: { id: categoryId } });
      if (cat) categoryName = cat.name;
    }

    const created = await prisma.blogPost.create({
      data: {
        slug: parsed.data.slug,
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        content: parsed.data.content,
        coverIcon: parsed.data.coverIcon,
        coverImage: parsed.data.coverImage || null,
        category: categoryName,
        categoryId,
        tags: parsed.data.tags,
        authorName: parsed.data.authorName,
        authorRole: parsed.data.authorRole,
        readTime: parsed.data.readTime,
        published: parsed.data.published,
        featured: parsed.data.featured,
      },
      include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/blogs error:', err);
    return NextResponse.json({ success: false, message: 'Failed to create blog post.' }, { status: 500 });
  }
}
