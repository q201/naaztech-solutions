import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.trendItem.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Trend deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/trends/[id] error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to delete trend.' },
      { status: 500 }
    );
  }
}
