import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const updateBlogSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  title: z.string().trim().min(3).max(180).optional(),
  excerpt: z.string().trim().min(5).max(500).optional(),
  content: z.string().trim().min(10).optional(),
  coverIcon: z.string().trim().max(10).optional(),
  coverImage: z.string().trim().nullable().optional(),
  categoryId: z.string().trim().nullable().optional(),
  category: z.string().trim().min(2).max(80).optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
  authorName: z.string().trim().min(2).max(80).optional(),
  authorRole: z.string().trim().min(2).max(80).optional(),
  readTime: z.string().trim().max(30).optional(),
  published: z.boolean().optional(),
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
    const parsed = updateBlogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid blog data.' },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.categoryId) {
      const cat = await prisma.blogCategory.findUnique({ where: { id: parsed.data.categoryId } });
      if (cat) updateData.category = cat.name;
    }
    if (parsed.data.coverImage === '') updateData.coverImage = null;

    const updated = await prisma.blogPost.update({
      where: { id },
      data: updateData,
      include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PUT /api/admin/blogs/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update blog post.' }, { status: 500 });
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
    await prisma.blogPost.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Blog post deleted.' });
  } catch (err) {
    console.error('DELETE /api/admin/blogs/[id] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete blog post.' }, { status: 500 });
  }
}
