import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notifyInquiry } from '@/lib/email';

const quoteSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  clientEmail: z.string().trim().email(),
  serviceName: z.string().trim().min(2).max(160),
  plan: z.string().trim().min(2).max(80),
  estimatedBudget: z.string().trim().min(2).max(80),
  timeline: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid quote details.' },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    const id = `QT-${Date.now()}`;
    const date = new Date().toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const order = await prisma.order.create({
      data: {
        id,
        clientName: parsed.data.clientName,
        clientEmail: parsed.data.clientEmail.toLowerCase(),
        serviceName: parsed.data.serviceName,
        plan: parsed.data.plan,
        amount: parsed.data.estimatedBudget,
        date,
        status: 'pending',
        userId: session?.user?.id ?? null,
      },
    });

    await prisma.message.create({
      data: {
        id: `MSG-${Date.now()}`,
        name: parsed.data.clientName,
        email: parsed.data.clientEmail.toLowerCase(),
        subject: `Quote Request: ${parsed.data.serviceName} (${parsed.data.plan})`,
        message: [
          `Estimated Range: ${parsed.data.estimatedBudget}`,
          parsed.data.timeline ? `Preferred Timeline: ${parsed.data.timeline}` : null,
          parsed.data.notes ? `Requirements:\n${parsed.data.notes}` : null,
        ]
          .filter(Boolean)
          .join('\n\n'),
        date,
        status: 'unread',
        userId: session?.user?.id ?? null,
      },
    });

    await notifyInquiry({
      name: parsed.data.clientName,
      email: parsed.data.clientEmail,
      subject: `Quote Request: ${parsed.data.serviceName}`,
      message: `Plan: ${parsed.data.plan}\nEstimate: ${parsed.data.estimatedBudget}\nTimeline: ${parsed.data.timeline || 'Flexible'}\n\n${parsed.data.notes || ''}`,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Quote request submitted! We will send a detailed proposal within 24 hours.',
        data: { orderId: order.id, amount: order.amount },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/quote error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to submit quote request.' },
      { status: 500 }
    );
  }
}
