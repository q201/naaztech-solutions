'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`} role="navigation" aria-label="Main navigation">
      <div className="container nav-inner">
        <Link href="/" className="nav-logo" id="nav-logo" aria-label="NaazTech Solutions">
          <img
            src="/brand/logo-header-light.svg"
            alt="NaazTech Solutions"
            width={172}
            height={40}
            style={{ height: 38, width: 'auto', display: 'block' }}
          />
        </Link>

        <div className="nav-links">
          <Link href="/" className={`nav-link${isActive('/') ? ' active' : ''}`} id="nav-home">
            Home
          </Link>
          <Link
            href="/services"
            className={`nav-link${isActive('/services') ? ' active' : ''}`}
            id="nav-products"
          >
            Services
          </Link>
          <Link
            href="/digital-products"
            className={`nav-link${isActive('/digital-products') ? ' active' : ''}`}
            id="nav-digital-products"
          >
            Digital Products
          </Link>
          <Link
            href="/blogs"
            className={`nav-link${isActive('/blogs') ? ' active' : ''}`}
            id="nav-blogs"
          >
            Blogs
          </Link>
          <Link
            href="/trends"
            className={`nav-link${isActive('/trends') ? ' active' : ''}`}
            id="nav-trends"
          >
            Trends
          </Link>
          <Link href="/about" className={`nav-link${isActive('/about') ? ' active' : ''}`} id="nav-about">
            About
          </Link>
          <Link
            href="/contact"
            className={`nav-link${isActive('/contact') ? ' active' : ''}`}
            id="nav-contact"
          >
            Contact
          </Link>
        </div>

        <div className="nav-actions">
          {status === 'authenticated' && session?.user ? (
            <>
              <Link href="/profile" className="btn btn-secondary btn-sm" id="nav-profile">
                {session.user.name ? session.user.name.split(' ')[0] : 'Profile'}
              </Link>
              <Link href="/services" className="btn btn-primary btn-sm" id="nav-cta-primary">
                Explore Services
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-secondary btn-sm" id="nav-login">
                Sign In
              </Link>
              <Link href="/services" className="btn btn-primary btn-sm" id="nav-cta-primary">
                Explore Services
              </Link>
            </>
          )}
          <button
            type="button"
            className="nav-hamburger"
            aria-label="Toggle menu"
            id="nav-hamburger"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span
              style={{ transform: mobileOpen ? 'rotate(45deg) translate(5px, 5px)' : undefined }}
            />
            <span style={{ opacity: mobileOpen ? 0 : 1 }} />
            <span
              style={{ transform: mobileOpen ? 'rotate(-45deg) translate(5px, -5px)' : undefined }}
            />
          </button>
        </div>
      </div>

      <div className="nav-mobile" id="nav-mobile" style={{ display: mobileOpen ? 'flex' : 'none' }}>
        <Link href="/" className={`nav-link${isActive('/') ? ' active' : ''}`}>
          Home
        </Link>
        <Link href="/services" className={`nav-link${isActive('/services') ? ' active' : ''}`}>
          Services
        </Link>
        <Link
          href="/digital-products"
          className={`nav-link${isActive('/digital-products') ? ' active' : ''}`}
        >
          Digital Products
        </Link>
        <Link href="/blogs" className={`nav-link${isActive('/blogs') ? ' active' : ''}`}>
          Blogs
        </Link>
        <Link href="/trends" className={`nav-link${isActive('/trends') ? ' active' : ''}`}>
          Trends
        </Link>
        <Link href="/about" className={`nav-link${isActive('/about') ? ' active' : ''}`}>
          About
        </Link>
        <Link href="/contact" className={`nav-link${isActive('/contact') ? ' active' : ''}`}>
          Contact
        </Link>
        {status === 'authenticated' ? (
          <Link href="/profile" className="nav-link">
            My Profile
          </Link>
        ) : (
          <Link href="/login" className="nav-link">
            Sign In / Register
          </Link>
        )}
        <Link href="/services" className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
          Explore Services
        </Link>
      </div>
    </nav>
  );
}
