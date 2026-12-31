'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { signOut, useSession } from 'next-auth/react';

export interface ProfileOrder {
  id: string;
  serviceName: string;
  plan: string;
  amount: string;
  date: string;
  status: string;
}

export interface ProfileMessage {
  id: string;
  subject: string;
  message: string;
  date: string;
  status: string;
}

export interface ProfileData {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
  phone: string | null;
  company: string | null;
  country: string | null;
  bio: string | null;
  plan: string;
  status: string;
  joined: string | null;
  hasPassword: boolean;
  providers: string[];
  orders: ProfileOrder[];
  messages: ProfileMessage[];
}

export function ProfileClient({ initialProfile }: { initialProfile: ProfileData }) {
  const { update } = useSession();
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [name, setName] = useState(initialProfile.name || '');
  const [phone, setPhone] = useState(initialProfile.phone || '');
  const [company, setCompany] = useState(initialProfile.company || '');
  const [country, setCountry] = useState(initialProfile.country || '');
  const [bio, setBio] = useState(initialProfile.bio || '');
  const [image, setImage] = useState(initialProfile.image || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSuccess('');
    setError('');
    setSaving(true);

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          company,
          country,
          bio,
          image,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.message || 'Could not update profile.');
      } else {
        setProfile((prev) => ({
          ...prev,
          ...data.data,
          hasPassword: prev.hasPassword || Boolean(newPassword),
        }));
        setCurrentPassword('');
        setNewPassword('');
        setSuccess('✓ Your profile has been updated successfully.');
        await update({ name: data.data.name, image: data.data.image });
      }
    } catch {
      setError('Network error while saving profile. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const initials = (profile.name || profile.email)
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 48 }}>
        <div className="container">
          <div className="page-hero-eyebrow">Customer Account</div>
          <h1 className="display-lg page-hero-title">
            Welcome, <span className="gradient-text">{profile.name || 'Customer'}</span>
          </h1>
          <p className="page-hero-sub" style={{ marginBottom: 0 }}>
            Manage your personal information, password, connected sign-in methods, and recent
            inquiries.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            {/* Left summary card */}
            <div>
              <div className="contact-form-card" style={{ textAlign: 'center', marginBottom: 24 }}>
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt={profile.name || 'Profile avatar'}
                    style={{
                      width: 88,
                      height: 88,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      margin: '0 auto 16px',
                      border: '2px solid var(--color-border)',
                    }}
                  />
                ) : (
                  <div
                    className="team-avatar"
                    style={{
                      width: 88,
                      height: 88,
                      fontSize: '1.75rem',
                      background: 'linear-gradient(135deg,#6366F1,#818CF8)',
                    }}
                  >
                    {initials}
                  </div>
                )}

                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 4 }}>
                  {profile.name || 'Unnamed User'}
                </h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>
                  {profile.email}
                </p>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                    marginBottom: 20,
                  }}
                >
                  <span className="badge badge-saas">{profile.role}</span>
                  <span className="badge badge-accent" style={{ textTransform: 'capitalize' }}>
                    {profile.plan} Plan
                  </span>
                  {profile.providers.includes('google') && (
                    <span className="badge badge-ecommerce">Google Linked</span>
                  )}
                </div>

                {profile.bio && (
                  <p
                    style={{
                      fontSize: '0.875rem',
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.6,
                      marginBottom: 20,
                    }}
                  >
                    {profile.bio}
                  </p>
                )}

                <div
                  style={{
                    borderTop: '1px solid var(--color-border)',
                    paddingTop: 16,
                    fontSize: '0.8125rem',
                    color: 'var(--color-text-muted)',
                    display: 'grid',
                    gap: 8,
                    textAlign: 'left',
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <strong>Status:</strong> {profile.status}
                  </div>
                  <div>
                    <strong>Company:</strong> {profile.company || 'Not set'}
                  </div>
                  <div>
                    <strong>Phone:</strong> {profile.phone || 'Not set'}
                  </div>
                  <div>
                    <strong>Country:</strong> {profile.country || 'Not set'}
                  </div>
                  {profile.joined && (
                    <div>
                      <strong>Member since:</strong> {profile.joined}
                    </div>
                  )}
                </div>

                {profile.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center', marginBottom: 10 }}
                  >
                    Open Admin Dashboard →
                  </Link>
                )}

                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => signOut({ callbackUrl: '/' })}
                >
                  Sign Out
                </button>
              </div>
            </div>

            {/* Right edit form + activity */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <div className="contact-form-card">
                <h2 style={{ fontSize: '1.375rem', fontWeight: 700, marginBottom: 8 }}>
                  Update Profile
                </h2>
                <p
                  style={{
                    color: 'var(--color-text-muted)',
                    fontSize: '0.875rem',
                    marginBottom: 24,
                  }}
                >
                  Changes are saved directly to your PostgreSQL account record.
                </p>

                {success && (
                  <div className="form-success" style={{ display: 'block' }}>
                    {success}
                  </div>
                )}
                {error && (
                  <div className="form-error" style={{ display: 'block' }}>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSave}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="prof-name">
                        Full Name *
                      </label>
                      <input
                        id="prof-name"
                        type="text"
                        className="form-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="prof-email">
                        Email Address
                      </label>
                      <input
                        id="prof-email"
                        type="email"
                        className="form-input"
                        value={profile.email}
                        disabled
                        style={{ opacity: 0.7, cursor: 'not-allowed' }}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="prof-phone">
                        Phone Number
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        className="form-input"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="prof-company">
                        Company / Organization
                      </label>
                      <input
                        id="prof-company"
                        type="text"
                        className="form-input"
                        placeholder="Acme Pvt. Ltd."
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="prof-country">
                        Country
                      </label>
                      <input
                        id="prof-country"
                        type="text"
                        className="form-input"
                        placeholder="India"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="prof-image">
                        Avatar Image URL
                      </label>
                      <input
                        id="prof-image"
                        type="url"
                        className="form-input"
                        placeholder="https://example.com/avatar.jpg"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-bio">
                      Bio / Project Notes
                    </label>
                    <textarea
                      id="prof-bio"
                      className="form-textarea"
                      style={{ minHeight: 100 }}
                      placeholder="Tell us about your team or the projects you're building..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                    />
                  </div>

                  <div
                    style={{
                      borderTop: '1px solid var(--color-border)',
                      margin: '24px 0 20px',
                      paddingTop: 20,
                    }}
                  >
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 4 }}>
                      {profile.hasPassword ? 'Change Password' : 'Set a Password'}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.8125rem',
                        color: 'var(--color-text-muted)',
                        marginBottom: 16,
                      }}
                    >
                      {profile.hasPassword
                        ? 'Leave blank if you want to keep your current password.'
                        : 'You signed in with Google. Optionally set a password for email sign-in too.'}
                    </p>
                    <div className="form-row">
                      {profile.hasPassword && (
                        <div className="form-group">
                          <label className="form-label" htmlFor="prof-cur-pw">
                            Current Password
                          </label>
                          <input
                            id="prof-cur-pw"
                            type="password"
                            className="form-input"
                            placeholder="Enter current password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                          />
                        </div>
                      )}
                      <div className="form-group">
                        <label className="form-label" htmlFor="prof-new-pw">
                          New Password
                        </label>
                        <input
                          id="prof-new-pw"
                          type="password"
                          className="form-input"
                          placeholder="Minimum 6 characters"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          minLength={newPassword ? 6 : undefined}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-submit-row">
                    <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                      {saving ? 'Saving...' : 'Save Changes →'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Recent Inquiries */}
              <div className="contact-form-card">
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 16 }}>
                  My Recent Inquiries ({profile.messages.length})
                </h3>
                {profile.messages.length > 0 ? (
                  <div style={{ display: 'grid', gap: 12 }}>
                    {profile.messages.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          padding: 16,
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--color-bg-alt)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                            marginBottom: 6,
                          }}
                        >
                          <strong style={{ fontSize: '0.925rem' }}>{m.subject}</strong>
                          <span className="badge badge-saas" style={{ textTransform: 'capitalize' }}>
                            {m.status}
                          </span>
                        </div>
                        <p
                          style={{
                            fontSize: '0.875rem',
                            color: 'var(--color-text-secondary)',
                            marginBottom: 6,
                          }}
                        >
                          {m.message}
                        </p>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          {m.date}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                    No inquiries yet. Messages sent from the Contact page while signed in appear
                    here automatically.
                  </p>
                )}
              </div>

              {/* Orders */}
              <div className="contact-form-card">
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 16 }}>
                  My Orders &amp; Proposals ({profile.orders.length})
                </h3>
                {profile.orders.length > 0 ? (
                  <div style={{ display: 'grid', gap: 12 }}>
                    {profile.orders.map((o) => (
                      <div
                        key={o.id}
                        style={{
                          padding: 16,
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--color-bg-alt)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.925rem' }}>
                            {o.serviceName}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            {o.id} · {o.plan} · {o.date}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{o.amount}</div>
                          <span className="badge badge-accent" style={{ textTransform: 'capitalize' }}>
                            {o.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                    No orders or proposals linked to your account yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
