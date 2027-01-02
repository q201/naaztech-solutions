import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const productSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  title: z.string().trim().min(3).max(160),
  tagline: z.string().trim().min(5).max(260),
  description: z.string().trim().min(10),
  categoryId: z.string().trim().optional().nullable(),
  priceInr: z.number().int().min(0),
  compareAtPriceInr: z.number().int().min(0).optional().nullable(),
  priceUsd: z.number().int().min(0).optional(),
  compareAtPriceUsd: z.number().int().min(0).optional().nullable(),
  format: z.string().trim().min(1).max(60),
  fileSize: z.string().trim().max(60).optional().nullable(),
  coverIcon: z.string().trim().max(10).optional(),
  coverImage: z.string().trim().max(300).optional().nullable(),
  highlights: z.array(z.string()).optional(),
  downloadUrl: z.string().trim().max(500).optional().nullable(),
  licenseType: z.string().trim().max(120).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const products = await prisma.digitalProduct.findMany({
    include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ success: true, data: products });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid product data.' },
        { status: 400 }
      );
    }

    const created = await prisma.digitalProduct.create({
      data: {
        slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        title: parsed.data.title,
        tagline: parsed.data.tagline,
        description: parsed.data.description,
        categoryId: parsed.data.categoryId || null,
        priceInr: parsed.data.priceInr,
        compareAtPriceInr: parsed.data.compareAtPriceInr ?? null,
        priceUsd: parsed.data.priceUsd ?? 0,
        compareAtPriceUsd: parsed.data.compareAtPriceUsd ?? null,
        format: parsed.data.format,
        fileSize: parsed.data.fileSize || null,
        coverIcon: parsed.data.coverIcon || '📦',
        coverImage: parsed.data.coverImage || null,
        highlights: parsed.data.highlights ?? [],
        downloadUrl: parsed.data.downloadUrl || null,
        licenseType: parsed.data.licenseType || 'Personal & Commercial Use',
        featured: parsed.data.featured ?? false,
        published: parsed.data.published ?? true,
      },
      include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/digital-products error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to create digital product.' },
      { status: 500 }
    );
  }
}
