import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminDashboard } from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Dashboard — NaazTech Solutions',
  description: 'Internal administration portal for NaazTech Solutions.',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/login');
  }
  if (session.user.role !== 'ADMIN') {
    redirect('/profile');
  }

  const [services, blogs, categories, messages, users, orders] = await Promise.all([
    prisma.service.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.blogPost.findMany({
      include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.blogCategory.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { posts: true } } },
    }),
    prisma.message.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        plan: true,
        status: true,
        company: true,
        country: true,
        phone: true,
        joined: true,
      },
    }),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' } }),
  ]);

  return (
    <AdminDashboard
      adminEmail={session.user.email || ''}
      initialServices={services.map((s) => ({
        ...s,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      }))}
      initialBlogs={blogs.map((b) => ({
        ...b,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt.toISOString(),
      }))}
      initialCategories={categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        description: c.description,
        icon: c.icon,
        postCount: c._count.posts,
      }))}
      initialMessages={messages.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
        updatedAt: m.updatedAt.toISOString(),
      }))}
      initialUsers={users}
      initialOrders={orders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
      }))}
    />
  );
}
