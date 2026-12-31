import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const catSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80),
  icon: z.string().trim().max(10).optional(),
  description: z.string().trim().max(260).optional().nullable(),
  sortOrder: z.number().int().min(0).optional(),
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
    const parsed = catSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid category data.' },
        { status: 400 }
      );
    }

    const updated = await prisma.digitalProductCategory.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        icon: parsed.data.icon || '📦',
        description: parsed.data.description ?? null,
        sortOrder: parsed.data.sortOrder ?? 0,
      },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PUT /api/admin/digital-product-categories/[id] error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to update category.' },
      { status: 500 }
    );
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
    await prisma.digitalProductCategory.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/digital-product-categories/[id] error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to delete category.' },
      { status: 500 }
    );
  }
}
