import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { notifyDigitalOrder } from '@/lib/email';

const checkoutSchema = z.object({
  productId: z.string().trim().min(1),
  buyerName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  buyerEmail: z.string().trim().email('Please enter a valid email address.'),
  paymentMethod: z.enum(['razorpay', 'card', 'stripe', 'payoneer']).optional(),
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

    const method = parsed.data.paymentMethod || 'razorpay';
    const isFree = product.priceInr === 0;
    const origin =
      process.env.NEXTAUTH_URL || new URL(req.url).origin || 'https://naaztechsolutions.in';

    if (isFree) {
      const order = await prisma.digitalOrder.create({
        data: {
          productId: product.id,
          buyerName: parsed.data.buyerName,
          buyerEmail: parsed.data.buyerEmail.toLowerCase(),
          amountInr: 0,
          paymentProvider: 'free',
          status: 'paid',
        },
      });
      return NextResponse.json({
        success: true,
        data: {
          mode: 'free',
          orderId: order.id,
          downloadToken: order.downloadToken,
          amountInr: 0,
          amountPaise: 0,
          productTitle: product.title,
        },
      });
    }

    // ---- PAYONEER ----
    if (method === 'payoneer') {
      const payoneerEmail = process.env.PAYONEER_EMAIL || 'support@naaztechsolutions.in';
      const order = await prisma.digitalOrder.create({
        data: {
          productId: product.id,
          buyerName: parsed.data.buyerName,
          buyerEmail: parsed.data.buyerEmail.toLowerCase(),
          amountInr: product.priceInr,
          paymentProvider: 'payoneer',
          status: 'pending',
        },
      });
      await notifyDigitalOrder({
        buyerName: order.buyerName,
        buyerEmail: order.buyerEmail,
        productTitle: `${product.title} (Payoneer)`,
        amountInr: order.amountInr,
        orderId: order.id,
      });
      return NextResponse.json({
        success: true,
        data: {
          mode: 'payoneer',
          orderId: order.id,
          downloadToken: order.downloadToken,
          amountInr: product.priceInr,
          amountPaise: product.priceInr * 100,
          productTitle: product.title,
          payoneerEmail,
        },
      });
    }

    // ---- STRIPE ----
    if (method === 'stripe') {
      const stripeKey = process.env.STRIPE_SECRET_KEY;
      const order = await prisma.digitalOrder.create({
        data: {
          productId: product.id,
          buyerName: parsed.data.buyerName,
          buyerEmail: parsed.data.buyerEmail.toLowerCase(),
          amountInr: product.priceInr,
          paymentProvider: stripeKey ? 'stripe' : 'demo',
          status: 'pending',
        },
      });

      if (!stripeKey) {
        return NextResponse.json({
          success: true,
          data: {
            mode: 'demo',
            paymentMethod: 'stripe',
            orderId: order.id,
            amountInr: product.priceInr,
            amountPaise: product.priceInr * 100,
            productTitle: product.title,
          },
        });
      }

      const successUrl = `${origin}/digital-products/thank-you?order=${encodeURIComponent(
        order.id
      )}&token=${encodeURIComponent(order.downloadToken)}&provider=stripe`;
      const cancelUrl = `${origin}/digital-products/${encodeURIComponent(product.slug)}`;

      const form = new URLSearchParams({
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        customer_email: order.buyerEmail,
        'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': 'inr',
        'line_items[0][price_data][unit_amount]': String(product.priceInr * 100),
        'line_items[0][price_data][product_data][name]': product.title,
        'metadata[orderId]': order.id,
      });

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });

      if (!stripeRes.ok) {
        console.error('Stripe checkout error:', await stripeRes.text());
        return NextResponse.json(
          { success: false, message: 'Stripe checkout failed. Please try another method.' },
          { status: 502 }
        );
      }

      const session = (await stripeRes.json()) as { id: string; url: string };
      await prisma.digitalOrder.update({
        where: { id: order.id },
        data: { paymentId: session.id },
      });

      return NextResponse.json({
        success: true,
        data: {
          mode: 'stripe',
          orderId: order.id,
          stripeUrl: session.url,
          amountInr: product.priceInr,
          productTitle: product.title,
        },
      });
    }

    // ---- RAZORPAY / CARDS ----
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const useRazorpay = Boolean(keyId && keySecret);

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
          amount: product.priceInr * 100,
          currency: 'INR',
          receipt: `dp_${Date.now()}`,
          notes: {
            productId: product.id,
            productSlug: product.slug,
            buyerEmail: parsed.data.buyerEmail.toLowerCase(),
            preferredMethod: method,
          },
        }),
      });

      if (!rzpRes.ok) {
        console.error('Razorpay order creation failed:', await rzpRes.text());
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
        paymentProvider: useRazorpay ? 'razorpay' : 'demo',
        paymentId: razorpayOrderId,
        status: 'pending',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        mode: useRazorpay ? 'razorpay' : 'demo',
        paymentMethod: method,
        orderId: order.id,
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
