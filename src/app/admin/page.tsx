import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminDashboard } from '@/components/AdminDashboard';
import { AdminLogin } from '@/components/AdminLogin';
import './admin.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Console — NaazTech Solutions',
  description: 'Internal administration portal for NaazTech Solutions.',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== 'ADMIN') {
    return (
      <AdminLogin
        currentUserEmail={session?.user?.email}
        currentUserRole={session?.user?.role}
      />
    );
  }

  const [
    services,
    blogs,
    categories,
    messages,
    users,
    orders,
    digitalProducts,
    digitalCategories,
    digitalOrders,
  ] = await Promise.all([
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
    prisma.digitalProduct.findMany({
      include: { categoryRel: { select: { id: true, slug: true, name: true, icon: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.digitalProductCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: true } } },
    }),
    prisma.digitalOrder.findMany({
      include: { product: { select: { id: true, title: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    }),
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
      initialDigitalProducts={digitalProducts.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        tagline: p.tagline,
        description: p.description,
        categoryId: p.categoryId,
        priceInr: p.priceInr,
        compareAtPriceInr: p.compareAtPriceInr,
        format: p.format,
        fileSize: p.fileSize,
        coverIcon: p.coverIcon,
        coverImage: p.coverImage,
        highlights: p.highlights,
        downloadUrl: p.downloadUrl,
        licenseType: p.licenseType,
        downloadsCount: p.downloadsCount,
        featured: p.featured,
        published: p.published,
        categoryRel: p.categoryRel,
      }))}
      initialDigitalCategories={digitalCategories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        icon: c.icon,
        description: c.description,
        sortOrder: c.sortOrder,
        productCount: c._count.products,
      }))}
      initialDigitalOrders={digitalOrders.map((o) => ({
        id: o.id,
        productId: o.productId,
        buyerName: o.buyerName,
        buyerEmail: o.buyerEmail,
        amountInr: o.amountInr,
        status: o.status,
        createdAt: o.createdAt.toISOString(),
        product: o.product,
      }))}
    />
  );
}
