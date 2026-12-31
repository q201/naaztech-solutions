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

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const categories = await prisma.digitalProductCategory.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ success: true, data: categories });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = catSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid category data.' },
        { status: 400 }
      );
    }

    const created = await prisma.digitalProductCategory.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        icon: parsed.data.icon || '📦',
        description: parsed.data.description ?? null,
        sortOrder: parsed.data.sortOrder ?? 0,
      },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/digital-product-categories error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to create category.' },
      { status: 500 }
    );
  }
}
