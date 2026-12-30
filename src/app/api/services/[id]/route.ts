import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) {
      return NextResponse.json({ success: false, message: 'Service not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: service });
  } catch (err) {
    console.error('GET /api/services/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to load service.' }, { status: 500 });
  }
}
