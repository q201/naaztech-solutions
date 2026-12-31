import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { notifyDigitalOrder } from '@/lib/email';

const orderSchema = z.object({
  productId: z.string().trim().min(1),
  buyerName: z.string().trim().min(2, 'Please enter your name.').max(120),
  buyerEmail: z.string().trim().email('Please enter a valid email address.'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid order details.' },
        { status: 400 }
      );
    }

    const product = await prisma.digitalProduct.findFirst({
      where: { id: parsed.data.productId, published: true },
    });
    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Product is not available.' },
        { status: 404 }
      );
    }

    const order = await prisma.digitalOrder.create({
      data: {
        productId: product.id,
        buyerName: parsed.data.buyerName,
        buyerEmail: parsed.data.buyerEmail.toLowerCase(),
        amountInr: product.priceInr,
        paymentProvider: product.priceInr === 0 ? 'free' : 'manual',
        status: product.priceInr === 0 ? 'paid' : 'pending',
      },
    });

    await prisma.digitalProduct.update({
      where: { id: product.id },
      data: { downloadsCount: { increment: 1 } },
    });

    await notifyDigitalOrder({
      buyerName: parsed.data.buyerName,
      buyerEmail: parsed.data.buyerEmail,
      productTitle: product.title,
      amountInr: product.priceInr,
      orderId: order.id,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          product.priceInr === 0
            ? 'Your free download request is ready!'
            : 'Order request received! Our team will send payment & instant download link to your email.',
        data: {
          orderId: order.id,
          status: order.status,
          amountInr: order.amountInr,
          downloadUrl: product.priceInr === 0 ? product.downloadUrl : null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/digital-products/order error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to submit order request.' },
      { status: 500 }
    );
  }
}
