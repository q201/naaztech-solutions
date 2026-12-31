import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const patchOrderSchema = z.object({
  clientName: z.string().trim().min(2).max(120).optional(),
  clientEmail: z.string().trim().email().optional(),
  serviceName: z.string().trim().min(2).max(160).optional(),
  plan: z.string().trim().min(1).max(80).optional(),
  amount: z.string().trim().min(1).max(80).optional(),
  status: z.enum(['pending', 'processing', 'completed', 'cancelled']).optional(),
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
    const parsed = patchOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid order update.' },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH /api/admin/orders/[id] error:', err);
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
    await prisma.order.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Order deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/orders/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete order.' }, { status: 500 });
  }
}
