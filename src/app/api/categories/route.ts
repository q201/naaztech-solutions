import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      select: { category: true, categoryLabel: true },
    });

    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const p of services) {
      const existing = map.get(p.category);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(p.category, { id: p.category, label: p.categoryLabel, count: 1 });
      }
    }

    return NextResponse.json({
      success: true,
      data: [{ id: 'all', label: 'All Services', count: services.length }, ...Array.from(map.values())],
    });
  } catch (err) {
    console.error('GET /api/categories error:', err);
    return NextResponse.json({ success: false, message: 'Failed to load categories.' }, { status: 500 });
  }
}
