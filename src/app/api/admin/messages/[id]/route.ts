import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const patchSchema = z.object({
  status: z.enum(['unread', 'read', 'replied']),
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

    const updated = await prisma.message.update({
      where: { id },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH /api/admin/messages/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update message.' }, { status: 500 });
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
    await prisma.message.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Message deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/messages/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete message.' }, { status: 500 });
  }
}
