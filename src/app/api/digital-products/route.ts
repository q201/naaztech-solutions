import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get('category')?.trim();
    const search = searchParams.get('q')?.trim();

    const products = await prisma.digitalProduct.findMany({
      where: {
        published: true,
        ...(categorySlug && categorySlug !== 'all'
          ? { categoryRel: { slug: categorySlug } }
          : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { tagline: { contains: search, mode: 'insensitive' } },
                { format: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        categoryRel: { select: { id: true, slug: true, name: true, icon: true } },
      },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ success: true, data: products });
  } catch (err) {
    console.error('GET /api/digital-products error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to load digital products.' },
      { status: 500 }
    );
  }
}
