import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search')?.trim();
    const featured = searchParams.get('featured');

    const services = await prisma.service.findMany({
      where: {
        ...(category && category !== 'all' ? { category } : {}),
        ...(featured === 'true' ? { featured: true } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { tagline: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
                { categoryLabel: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ featured: 'desc' }, { rating: 'desc' }],
    });

    return NextResponse.json({ success: true, count: services.length, data: services });
  } catch (err) {
    console.error('GET /api/services error:', err);
    return NextResponse.json({ success: false, message: 'Failed to load services.' }, { status: 500 });
  }
}
