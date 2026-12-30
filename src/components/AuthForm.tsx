'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useState, type FormEvent } from 'react';

export function AuthForm({
  mode,
  googleEnabled,
}: {
  mode: 'login' | 'register';
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, company }),
        });
        const data = await res.json();
        if (!data.success) {
          setError(data.message || 'Could not create account.');
          setLoading(false);
          return;
        }
        setSuccess('Account created! Signing you in...');
      }

      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error === 'CredentialsSignin' ? 'Invalid email or password.' : result.error);
        setLoading(false);
        return;
      }

      router.push('/profile');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError('');
    setGoogleLoading(true);
    await signIn('google', { callbackUrl: '/profile' });
  }

  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 64px)', minHeight: '85vh' }}
    >
      <div className="container" style={{ maxWidth: 480 }}>
        <div className="contact-form-card">
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <img
              src="/brand/logo-mark-light.svg"
              alt="NaazTech Solutions"
              width={48}
              height={48}
              style={{ width: 48, height: 48, margin: '0 auto 14px', display: 'block' }}
            />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 6 }}>
              {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              {mode === 'login'
                ? 'Sign in to manage your NaazTech Solutions profile and inquiries.'
                : 'Register as a customer to track inquiries and manage your profile.'}
            </p>
          </div>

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

          <button
            type="button"
            className="btn btn-secondary"
            style={{
              width: '100%',
              justifyContent: 'center',
              marginBottom: 20,
              padding: '12px 16px',
            }}
            onClick={handleGoogle}
            disabled={googleLoading || !googleEnabled}
            title={
              googleEnabled
                ? 'Continue with Google'
                : 'Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env to enable Google Sign-In'
            }
          >
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>G</span>
            {googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}
          </button>

          {!googleEnabled && (
            <p
              style={{
                fontSize: '0.75rem',
                color: 'var(--color-text-muted)',
                textAlign: 'center',
                marginTop: -12,
                marginBottom: 18,
              }}
            >
              Google OAuth is wired and ready — set <code>GOOGLE_CLIENT_ID</code> &amp;{' '}
              <code>GOOGLE_CLIENT_SECRET</code> in <code>.env</code> to activate it.
            </p>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 20,
              color: 'var(--color-text-muted)',
              fontSize: '0.8rem',
            }}
          >
            <span style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
            <span>or continue with email</span>
            <span style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-name">
                    Full Name *
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    className="form-input"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-company">
                    Company (optional)
                  </label>
                  <input
                    id="auth-company"
                    type="text"
                    className="form-input"
                    placeholder="Your company name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-email">
                Email Address *
              </label>
              <input
                id="auth-email"
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="auth-password">
                Password *
              </label>
              <input
                id="auth-password"
                type="password"
                className="form-input"
                placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === 'register' ? 6 : undefined}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
              disabled={loading}
            >
              {loading
                ? mode === 'login'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : mode === 'login'
                ? 'Sign In →'
                : 'Create Account →'}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: 22,
              fontSize: '0.875rem',
              color: 'var(--color-text-secondary)',
            }}
          >
            {mode === 'login' ? (
              <>
                New to NaazTech?{' '}
                <Link
                  href="/register"
                  style={{ color: 'var(--color-accent)', fontWeight: 600 }}
                >
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link
                  href="/login"
                  style={{ color: 'var(--color-accent)', fontWeight: 600 }}
                >
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
