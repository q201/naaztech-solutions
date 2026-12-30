import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const [
      totalServices,
      totalBlogs,
      publishedBlogs,
      totalCategories,
      totalUsers,
      totalOrders,
      totalMessages,
      unreadMessages,
      recentMessages,
      recentOrders,
    ] = await Promise.all([
      prisma.service.count(),
      prisma.blogPost.count(),
      prisma.blogPost.count({ where: { published: true } }),
      prisma.blogCategory.count(),
      prisma.user.count(),
      prisma.order.count(),
      prisma.message.count(),
      prisma.message.count({ where: { status: 'unread' } }),
      prisma.message.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        counts: {
          totalServices,
          totalBlogs,
          publishedBlogs,
          totalCategories,
          totalUsers,
          totalOrders,
          totalMessages,
          unreadMessages,
        },
        recentMessages,
        recentOrders,
      },
    });
  } catch (err) {
    console.error('GET /api/admin/overview error:', err);
    return NextResponse.json({ success: false, message: 'Failed to load overview.' }, { status: 500 });
  }
}
