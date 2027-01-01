import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const checkoutSchema = z.object({
  productId: z.string().trim().min(1),
  buyerName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  buyerEmail: z.string().trim().email('Please enter a valid email address.'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid checkout input.' },
        { status: 400 }
      );
    }

    const product = await prisma.digitalProduct.findFirst({
      where: { id: parsed.data.productId, published: true },
    });
    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Product is unavailable.' },
        { status: 404 }
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const isFree = product.priceInr === 0;
    const useRazorpay = !isFree && Boolean(keyId && keySecret);

    let razorpayOrderId: string | null = null;
    if (useRazorpay) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: product.priceInr * 100, // paise
          currency: 'INR',
          receipt: `dp_${Date.now()}`,
          notes: {
            productId: product.id,
            productSlug: product.slug,
            buyerEmail: parsed.data.buyerEmail.toLowerCase(),
          },
        }),
      });

      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        console.error('Razorpay order creation failed:', errText);
        return NextResponse.json(
          { success: false, message: 'Payment gateway error. Please try again.' },
          { status: 502 }
        );
      }

      const rzpOrder = (await rzpRes.json()) as { id: string };
      razorpayOrderId = rzpOrder.id;
    }

    const order = await prisma.digitalOrder.create({
      data: {
        productId: product.id,
        buyerName: parsed.data.buyerName,
        buyerEmail: parsed.data.buyerEmail.toLowerCase(),
        amountInr: product.priceInr,
        paymentProvider: isFree ? 'free' : useRazorpay ? 'razorpay' : 'demo',
        paymentId: razorpayOrderId,
        status: isFree ? 'paid' : 'pending',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        mode: isFree ? 'free' : useRazorpay ? 'razorpay' : 'demo',
        orderId: order.id,
        downloadToken: isFree ? order.downloadToken : null,
        amountInr: product.priceInr,
        amountPaise: product.priceInr * 100,
        productTitle: product.title,
        keyId: useRazorpay ? keyId : null,
        razorpayOrderId,
      },
    });
  } catch (err) {
    console.error('POST /api/digital-products/checkout error:', err);
    return NextResponse.json(
      { success: false, message: 'Could not initialize payment.' },
      { status: 500 }
    );
  }
}
