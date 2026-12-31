import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const updateServiceSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  categoryLabel: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().min(5).optional(),
  features: z.array(z.string().trim().min(1)).optional(),
  tech: z.array(z.string().trim().min(1)).optional(),
  rating: z.number().min(0).max(5).optional(),
  clients: z.number().int().min(0).optional(),
  featured: z.boolean().optional(),
});

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid service data.' },
        { status: 400 }
      );
    }

    const updated = await prisma.service.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PUT /api/admin/services/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update service.' }, { status: 500 });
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
    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Service deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/services/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete service.' }, { status: 500 });
  }
}
