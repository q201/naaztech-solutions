import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const patchUserSchema = z.object({
  role: z.enum(['CUSTOMER', 'ADMIN']).optional(),
  plan: z.string().trim().min(2).max(40).optional(),
  status: z.enum(['Active', 'Pending', 'Suspended']).optional(),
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
    const parsed = patchUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, message: 'Invalid user update.' }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        plan: true,
        status: true,
        company: true,
        country: true,
        phone: true,
        joined: true,
      },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH /api/admin/users/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update user.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    if (session?.user?.id === id) {
      return NextResponse.json(
        { success: false, message: 'You cannot delete your own active admin account.' },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'User deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/users/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete user.' }, { status: 500 });
  }
}
