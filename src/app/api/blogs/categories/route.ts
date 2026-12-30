import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const categories = await prisma.blogCategory.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            posts: {
              where: { published: true },
            },
          },
        },
      },
    });

    const data = categories.map((cat) => ({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      description: cat.description,
      icon: cat.icon,
      postCount: cat._count.posts,
    }));

    return NextResponse.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    console.error('GET /api/blogs/categories error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to load blog categories.' },
      { status: 500 }
    );
  }
}
