import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import Link from 'next/link';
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

  const digitalOrders = await prisma.digitalOrder.findMany({
    where: { buyerEmail: user.email.toLowerCase() },
    include: {
      product: {
        select: {
          title: true,
          slug: true,
          format: true,
          coverIcon: true,
          downloadUrl: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 25,
  });

  return (
    <>
      <ProfileClient
        initialProfile={{
          ...rest,
          role: rest.role,
          hasPassword: Boolean(passwordHash),
          providers: accounts.map((a) => a.provider),
        }}
      />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="contact-form-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 4 }}>
                  My Digital Downloads ({digitalOrders.length})
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>
                  Your ordered eBooks, PPT decks, Reels bundles, templates &amp; code kits.
                </p>
              </div>
              <Link href="/digital-products" className="btn btn-secondary btn-sm">
                Browse Digital Store →
              </Link>
            </div>

            {digitalOrders.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', margin: 0 }}>
                You haven&apos;t ordered any digital products yet.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {digitalOrders.map((o) => {
                  const canDownload =
                    (o.status === 'paid' || o.status === 'fulfilled' || o.amountInr === 0) &&
                    Boolean(o.product.downloadUrl);

                  return (
                    <div
                      key={o.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 12,
                        padding: 14,
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--color-bg-alt)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700 }}>
                          {o.product.coverIcon}{' '}
                          <Link
                            href={`/digital-products/${o.product.slug}`}
                            style={{ color: 'inherit', textDecoration: 'none' }}
                          >
                            {o.product.title}
                          </Link>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                          {o.product.format} · {o.amountInr === 0 ? 'Free' : `₹${o.amountInr}`} ·{' '}
                          {new Date(o.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="badge badge-saas" style={{ textTransform: 'capitalize' }}>
                          {o.status}
                        </span>
                        {canDownload && o.product.downloadUrl && (
                          <a
                            href={o.product.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary btn-sm"
                          >
                            Download ↓
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
