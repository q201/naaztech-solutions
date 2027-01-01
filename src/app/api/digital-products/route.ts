import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get('category')?.trim();
    const search = (searchParams.get('q') || searchParams.get('search') || '').trim();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '6', 10) || 6));

    const where = {
      published: true,
      ...(categorySlug && categorySlug !== 'all'
        ? { categoryRel: { slug: categorySlug } }
        : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              { tagline: { contains: search, mode: 'insensitive' as const } },
              { format: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [total, products] = await Promise.all([
      prisma.digitalProduct.count({ where }),
      prisma.digitalProduct.findMany({
        where,
        include: {
          categoryRel: { select: { id: true, slug: true, name: true, icon: true } },
        },
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      count: products.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasMore: page * limit < total,
      data: products,
    });
  } catch (err) {
    console.error('GET /api/digital-products error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to load digital products.' },
      { status: 500 }
    );
  }
}
