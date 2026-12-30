import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const post = await prisma.blogPost.findUnique({ where: { slug } });
    if (!post || !post.published) {
      return NextResponse.json({ success: false, message: 'Blog post not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: post });
  } catch (err) {
    console.error('GET /api/blogs/[slug] error:', err);
    return NextResponse.json({ success: false, message: 'Failed to load blog post.' }, { status: 500 });
  }
}
