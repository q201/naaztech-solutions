import Link from 'next/link';

export function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="nav-logo" aria-label="NaazTech Solutions">
              <img
                src="/brand/logo-header-dark.svg"
                alt="NaazTech Solutions"
                width={172}
                height={40}
                style={{ height: 38, width: 'auto', display: 'block' }}
              />
            </Link>
            <p className="footer-brand-desc">
              Building software that scales — AI, SaaS, mobile, cloud, and e-commerce solutions for
              forward-thinking businesses.
            </p>
            <div className="footer-socials">
              <a href="#" className="footer-social" aria-label="Twitter">
                𝕏
              </a>
              <a href="#" className="footer-social" aria-label="LinkedIn">
                in
              </a>
              <a href="#" className="footer-social" aria-label="GitHub">
                ⌥
              </a>
              <a href="#" className="footer-social" aria-label="YouTube">
                ▶
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Services</h4>
            <div className="footer-links">
              <Link href="/services?category=ai-ml" className="footer-link">
                AI &amp; ML Tools
              </Link>
              <Link href="/services?category=saas" className="footer-link">
                SaaS Platforms
              </Link>
              <Link href="/services?category=mobile-web" className="footer-link">
                Mobile &amp; Web
              </Link>
              <Link href="/services?category=cloud-devops" className="footer-link">
                Cloud &amp; DevOps
              </Link>
              <Link href="/services?category=ecommerce" className="footer-link">
                E-Commerce
              </Link>
              <Link href="/digital-products" className="footer-link">
                Digital Products
              </Link>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Company</h4>
            <div className="footer-links">
              <Link href="/about" className="footer-link">
                About Us
              </Link>
              <Link href="/about#team" className="footer-link">
                Our Team
              </Link>
              <Link href="/blogs" className="footer-link">
                Blogs
              </Link>
              <Link href="/trends" className="footer-link">
                Trends Hub
              </Link>
              <Link href="/contact" className="footer-link">
                Contact
              </Link>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Account</h4>
            <div className="footer-links">
              <Link href="/login" className="footer-link">
                Sign In
              </Link>
              <Link href="/register" className="footer-link">
                Create Account
              </Link>
              <Link href="/profile" className="footer-link">
                My Profile
              </Link>
              <Link href="/privacy-policy" className="footer-link">
                Privacy Policy
              </Link>
              <Link href="/terms-of-service" className="footer-link">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© 2027 NaazTech Solutions. All rights reserved.</p>
          <div className="footer-bottom-links">
            <Link href="/privacy-policy" className="footer-link">
              Privacy
            </Link>
            <Link href="/terms-of-service" className="footer-link">
              Terms
            </Link>
            <Link href="/sitemap.xml" className="footer-link">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
