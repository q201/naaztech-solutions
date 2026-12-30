import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ProfileClient } from '@/components/ProfileClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Profile — NaazTech Solutions',
  description: 'View and update your NaazTech Solutions customer profile.',
};

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/login');
  }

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
      accounts: { select: { provider: true } },
      orders: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          serviceName: true,
          plan: true,
          amount: true,
          date: true,
          status: true,
        },
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          subject: true,
          message: true,
          date: true,
          status: true,
        },
      },
    },
  });

  if (!user) {
    redirect('/login');
  }

  const { passwordHash, accounts, ...rest } = user;

  return (
    <ProfileClient
      initialProfile={{
        ...rest,
        role: rest.role,
        hasPassword: Boolean(passwordHash),
        providers: accounts.map((a) => a.provider),
      }}
    />
  );
}
