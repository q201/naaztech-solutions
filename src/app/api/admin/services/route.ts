import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

const serviceSchema = z.object({
  id: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),
  name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(240),
  category: z.string().trim().min(2).max(60),
  categoryLabel: z.string().trim().min(2).max(60),
  description: z.string().trim().min(5),
  features: z.array(z.string().trim().min(1)).default([]),
  tech: z.array(z.string().trim().min(1)).default([]),
  rating: z.number().min(0).max(5).default(4.8),
  clients: z.number().int().min(0).default(1),
  featured: z.boolean().default(false),
  pricing: z
    .array(
      z.object({
        tier: z.string(),
        price: z.string(),
        features: z.array(z.string()),
      })
    )
    .optional(),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const services = await prisma.service.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ success: true, data: services });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid service data.' },
        { status: 400 }
      );
    }

    const exists = await prisma.service.findUnique({ where: { id: parsed.data.id } });
    if (exists) {
      return NextResponse.json(
        { success: false, message: 'A service with this slug ID already exists.' },
        { status: 409 }
      );
    }

    const defaultPricing = [
      { tier: 'Starter', price: 'Custom Quote', features: ['Discovery call', 'MVP scope'] },
      { tier: 'Growth', price: 'Based on Scope', features: ['Full delivery', 'Post-launch support'] },
      { tier: 'Enterprise', price: 'Contact Us', features: ['Dedicated team', 'SLA support'] },
    ];

    const created = await prisma.service.create({
      data: {
        ...parsed.data,
        pricing: parsed.data.pricing && parsed.data.pricing.length ? parsed.data.pricing : defaultPricing,
      },
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/services error:', err);
    return NextResponse.json({ success: false, message: 'Failed to create service.' }, { status: 500 });
  }
}
