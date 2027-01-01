import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { notifyDigitalOrder } from '@/lib/email';

const checkoutSchema = z.object({
  productId: z.string().trim().min(1),
  buyerName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  buyerEmail: z.string().trim().email('Please enter a valid email address.'),
  paymentMethod: z.enum(['razorpay', 'stripe', 'payoneer']).optional(),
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

    // ---- STRIPE (supports both sk_test_... and sk_live_... identically) ----
    if (method === 'stripe') {
      const stripeKey = process.env.STRIPE_SECRET_KEY;
      if (!stripeKey) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Stripe is not configured yet. Add STRIPE_SECRET_KEY (test or live key) to your environment variables.',
          },
          { status: 503 }
        );
      }

      const order = await prisma.digitalOrder.create({
        data: {
          productId: product.id,
          buyerName: parsed.data.buyerName,
          buyerEmail: parsed.data.buyerEmail.toLowerCase(),
          amountInr: product.priceInr,
          paymentProvider: 'stripe',
          status: 'pending',
        },
      });

      const successUrl = `${origin}/digital-products/thank-you?order=${encodeURIComponent(
        order.id
      )}&token=${encodeURIComponent(order.downloadToken)}&provider=stripe&session_id={CHECKOUT_SESSION_ID}`;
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
          { success: false, message: 'Stripe checkout failed. Please verify your Stripe key.' },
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

    // ---- RAZORPAY (supports both rzp_test_... and rzp_live_... identically) ----
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (test or live keys) to your environment variables.',
        },
        { status: 503 }
      );
    }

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
        },
      }),
    });

    if (!rzpRes.ok) {
      console.error('Razorpay order creation failed:', await rzpRes.text());
      return NextResponse.json(
        { success: false, message: 'Razorpay order creation failed. Please verify your keys.' },
        { status: 502 }
      );
    }

    const rzpOrder = (await rzpRes.json()) as { id: string };
    const order = await prisma.digitalOrder.create({
      data: {
        productId: product.id,
        buyerName: parsed.data.buyerName,
        buyerEmail: parsed.data.buyerEmail.toLowerCase(),
        amountInr: product.priceInr,
        paymentProvider: 'razorpay',
        paymentId: rzpOrder.id,
        status: 'pending',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        mode: 'razorpay',
        orderId: order.id,
        amountInr: product.priceInr,
        amountPaise: product.priceInr * 100,
        productTitle: product.title,
        keyId,
        razorpayOrderId: rzpOrder.id,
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
