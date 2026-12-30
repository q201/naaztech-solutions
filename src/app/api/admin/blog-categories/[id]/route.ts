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
    await prisma.blogCategory.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/blog-categories/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete category.' }, { status: 500 });
  }
}
