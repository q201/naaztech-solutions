import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const categorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional().or(z.literal('')),
  icon: z.string().trim().max(10).default('📂'),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const categories = await prisma.blogCategory.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { posts: true } } },
  });
  return NextResponse.json({ success: true, data: categories });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid category data.' },
        { status: 400 }
      );
    }

    const exists = await prisma.blogCategory.findFirst({
      where: { OR: [{ slug: parsed.data.slug }, { name: parsed.data.name }] },
    });
    if (exists) {
      return NextResponse.json(
        { success: false, message: 'A category with this name or slug already exists.' },
        { status: 409 }
      );
    }

    const created = await prisma.blogCategory.create({
      data: {
        slug: parsed.data.slug,
        name: parsed.data.name,
        description: parsed.data.description || null,
        icon: parsed.data.icon || '📂',
      },
      include: { _count: { select: { posts: true } } },
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/blog-categories error:', err);
    return NextResponse.json({ success: false, message: 'Failed to create category.' }, { status: 500 });
  }
}
