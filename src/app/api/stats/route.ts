import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [servicesCount, usersCount, ordersCount, messagesCount, unreadMessages, blogCount] =
      await Promise.all([
        prisma.service.count(),
        prisma.user.count(),
        prisma.order.count(),
        prisma.message.count(),
        prisma.message.count({ where: { status: 'unread' } }),
        prisma.blogPost.count({ where: { published: true } }),
      ]);

    return NextResponse.json({
      success: true,
      data: {
        totalServices: servicesCount,
        totalUsers: usersCount,
        totalOrders: ordersCount,
        totalMessages: messagesCount,
        unreadMessages,
        totalBlogs: blogCount,
      },
    });
  } catch (err) {
    console.error('GET /api/stats error:', err);
    return NextResponse.json({ success: false, message: 'Database unavailable.' }, { status: 500 });
  }
}
