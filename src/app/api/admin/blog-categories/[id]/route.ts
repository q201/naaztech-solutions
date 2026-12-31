import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const updateCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(60),
  icon: z.string().trim().max(10).optional(),
  description: z.string().trim().max(240).optional().nullable(),
});

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid category data.' },
        { status: 400 }
      );
    }

    const updated = await prisma.blogCategory.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        icon: parsed.data.icon || '📂',
        description: parsed.data.description ?? null,
      },
      include: { _count: { select: { posts: true } } },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PUT /api/admin/blog-categories/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update category.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.blogCategory.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/blog-categories/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete category.' }, { status: 500 });
  }
}
