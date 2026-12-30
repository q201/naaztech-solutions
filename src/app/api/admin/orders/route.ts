import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const createOrderSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  clientEmail: z.string().trim().email(),
  serviceId: z.string().trim().optional().or(z.literal('')),
  serviceName: z.string().trim().min(2).max(160),
  plan: z.string().trim().min(2).max(80),
  amount: z.string().trim().min(1).max(60),
  status: z.enum(['pending', 'processing', 'completed', 'cancelled']).default('pending'),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ success: true, data: orders });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid order data.' },
        { status: 400 }
      );
    }

    const id = `ORD-${Date.now().toString().slice(-6)}`;
    const date = new Date().toISOString().split('T')[0];

    const created = await prisma.order.create({
      data: {
        id,
        clientName: parsed.data.clientName,
        clientEmail: parsed.data.clientEmail.toLowerCase(),
        serviceId: parsed.data.serviceId || null,
        serviceName: parsed.data.serviceName,
        plan: parsed.data.plan,
        amount: parsed.data.amount,
        date,
        status: parsed.data.status,
      },
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/orders error:', err);
    return NextResponse.json({ success: false, message: 'Failed to create order.' }, { status: 500 });
  }
}
