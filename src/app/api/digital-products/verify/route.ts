import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { notifyDigitalOrderPaid } from '@/lib/email';

const verifySchema = z.object({
  orderId: z.string().trim().min(1),
  mode: z.enum(['free', 'razorpay', 'stripe']),
  razorpay_order_id: z.string().optional(),
  razorpay_payment_id: z.string().optional(),
  razorpay_signature: z.string().optional(),
  stripe_session_id: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: 'Invalid verification payload.' },
        { status: 400 }
      );
    }

    const order = await prisma.digitalOrder.findUnique({
      where: { id: parsed.data.orderId },
      include: { product: true },
    });
    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found.' }, { status: 404 });
    }

    let finalPaymentId = order.paymentId;

    if (parsed.data.mode === 'razorpay') {
      const secret = process.env.RAZORPAY_KEY_SECRET;
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
      if (!secret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json(
          { success: false, message: 'Missing Razorpay verification details.' },
          { status: 400 }
        );
      }

      const expected = crypto
        .createHmac('sha256', secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const valid =
        expected.length === razorpay_signature.length &&
        crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));

      if (!valid) {
        return NextResponse.json(
          { success: false, message: 'Payment signature verification failed.' },
          { status: 400 }
        );
      }
      finalPaymentId = razorpay_payment_id;
    } else if (parsed.data.mode === 'stripe') {
      const stripeKey = process.env.STRIPE_SECRET_KEY;
      const sessionId = parsed.data.stripe_session_id || order.paymentId;
      if (!stripeKey || !sessionId) {
        return NextResponse.json(
          { success: false, message: 'Missing Stripe verification details.' },
          { status: 400 }
        );
      }

      const stripeRes = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
        { headers: { Authorization: `Bearer ${stripeKey}` } }
      );
      if (!stripeRes.ok) {
        return NextResponse.json(
          { success: false, message: 'Could not verify Stripe session.' },
          { status: 502 }
        );
      }
      const session = (await stripeRes.json()) as { payment_status?: string; id: string };
      if (session.payment_status !== 'paid') {
        return NextResponse.json(
          { success: false, message: 'Stripe payment has not completed yet.' },
          { status: 400 }
        );
      }
      finalPaymentId = session.id;
    } else if (order.amountInr > 0) {
      return NextResponse.json(
        { success: false, message: 'Paid orders require gateway verification.' },
        { status: 400 }
      );
    }

    const updated = await prisma.digitalOrder.update({
      where: { id: order.id },
      data: {
        status: 'paid',
        paymentId: finalPaymentId,
      },
    });

    if (order.status !== 'paid') {
      await prisma.digitalProduct.update({
        where: { id: order.productId },
        data: { downloadsCount: { increment: 1 } },
      });

      const origin =
        process.env.NEXTAUTH_URL || new URL(req.url).origin || 'https://naaztechsolutions.in';
      const downloadLink = `${origin}/api/digital-products/download/${updated.downloadToken}`;

      await notifyDigitalOrderPaid({
        buyerName: updated.buyerName,
        buyerEmail: updated.buyerEmail,
        productTitle: order.product.title,
        amountInr: updated.amountInr,
        orderId: updated.id,
        downloadLink,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Payment successful! Confirmation email with your download link has been sent to ${updated.buyerEmail}.`,
      data: {
        orderId: updated.id,
        downloadToken: updated.downloadToken,
        downloadUrl: `/api/digital-products/download/${updated.downloadToken}`,
        emailSentTo: updated.buyerEmail,
      },
    });
  } catch (err) {
    console.error('POST /api/digital-products/verify error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to verify payment.' },
      { status: 500 }
    );
  }
}
