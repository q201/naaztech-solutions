import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const patchSchema = z.object({
  status: z.enum(['pending', 'paid', 'fulfilled', 'cancelled']),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, message: 'Invalid status.' }, { status: 400 });
    }

    const updated = await prisma.digitalOrder.update({
      where: { id },
      data: { status: parsed.data.status },
      include: { product: { select: { id: true, title: true, slug: true } } },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH /api/admin/digital-orders/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update order.' }, { status: 500 });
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
    await prisma.digitalOrder.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Order deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/digital-orders/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete order.' }, { status: 500 });
  }
}
