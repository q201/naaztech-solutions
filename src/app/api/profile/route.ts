import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  company: z.string().trim().max(100).optional().or(z.literal('')),
  country: z.string().trim().max(80).optional().or(z.literal('')),
  bio: z.string().trim().max(500).optional().or(z.literal('')),
  image: z.string().trim().url('Image must be a valid URL.').optional().or(z.literal('')),
  currentPassword: z.string().optional().or(z.literal('')),
  newPassword: z.string().min(6, 'New password must be at least 6 characters.').max(128).optional().or(z.literal('')),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        phone: true,
        company: true,
        country: true,
        bio: true,
        plan: true,
        status: true,
        joined: true,
        passwordHash: true,
        createdAt: true,
        accounts: {
          select: { provider: true },
        },
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found.' }, { status: 404 });
    }

    const { passwordHash, accounts, ...profile } = user;
    return NextResponse.json({
      success: true,
      data: {
        ...profile,
        hasPassword: Boolean(passwordHash),
        providers: accounts.map((a) => a.provider),
      },
    });
  } catch (err) {
    console.error('GET /api/profile error:', err);
    return NextResponse.json({ success: false, message: 'Failed to load profile.' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid profile data.' },
        { status: 400 }
      );
    }

    const { name, phone, company, country, bio, image, currentPassword, newPassword } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!existing) {
      return NextResponse.json({ success: false, message: 'User not found.' }, { status: 404 });
    }

    const updateData: Record<string, string | null> = {
      name,
      phone: phone || null,
      company: company || null,
      country: country || null,
      bio: bio || null,
      image: image || existing.image,
    };

    if (newPassword) {
      if (existing.passwordHash) {
        if (!currentPassword) {
          return NextResponse.json(
            { success: false, message: 'Please enter your current password to set a new one.' },
            { status: 400 }
          );
        }
        const ok = await bcrypt.compare(currentPassword, existing.passwordHash);
        if (!ok) {
          return NextResponse.json(
            { success: false, message: 'Current password is incorrect.' },
            { status: 400 }
          );
        }
      }
      updateData.passwordHash = await bcrypt.hash(newPassword, 12);
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        phone: true,
        company: true,
        country: true,
        bio: true,
        plan: true,
        status: true,
        joined: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully.',
      data: updated,
    });
  } catch (err) {
    console.error('PUT /api/profile error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update profile.' }, { status: 500 });
  }
}
