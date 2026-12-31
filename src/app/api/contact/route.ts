import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notifyInquiry } from '@/lib/email';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please provide your name.').max(100),
  email: z.string().trim().email('Please provide a valid email address.'),
  subject: z.string().trim().max(150).optional().or(z.literal('')),
  message: z.string().trim().min(5, 'Please write a short message.').max(3000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid form input.' },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    const id = `MSG-${Date.now().toString().slice(-6)}`;
    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

    const saved = await prisma.message.create({
      data: {
        id,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        subject: parsed.data.subject || 'General Inquiry',
        message: parsed.data.message,
        date: dateStr,
        status: 'unread',
        userId: session?.user?.id || null,
      },
    });

    await notifyInquiry({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject || 'General Inquiry',
      message: parsed.data.message,
    });

    return NextResponse.json(
      { success: true, message: "Message received! We'll get back to you within 24 hours.", data: saved },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to submit message. Please try again.' },
      { status: 500 }
    );
  }
}
