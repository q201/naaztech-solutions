import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.digitalProduct.findFirst({
      where: { slug, published: true },
      include: {
        categoryRel: { select: { id: true, slug: true, name: true, icon: true } },
      },
    });
    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: product });
  } catch (err) {
    console.error('GET /api/digital-products/[slug] error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to load product.' },
      { status: 500 }
    );
  }
}
