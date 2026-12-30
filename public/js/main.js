/* ===================================================
   NaazTech Solutions — Shared Utilities & Navigation
   =================================================== */

// --- Navbar scroll behavior ---
(function () {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// --- Mobile nav toggle ---
(function () {
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileNav = document.querySelector('.nav-mobile');
  if (!hamburger || !mobileNav) return;
  let open = false;
  hamburger.addEventListener('click', () => {
    open = !open;
    mobileNav.style.display = open ? 'flex' : 'none';
    hamburger.querySelectorAll('span')[0].style.transform = open ? 'rotate(45deg) translate(5px, 5px)' : '';
    hamburger.querySelectorAll('span')[1].style.opacity = open ? '0' : '1';
    hamburger.querySelectorAll('span')[2].style.transform = open ? 'rotate(-45deg) translate(5px, -5px)' : '';
  });
  document.querySelectorAll('.nav-mobile .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      open = false;
      mobileNav.style.display = 'none';
    });
  });
})();

// --- Active nav link ---
(function () {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-link, .nav-mobile .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path.startsWith('/products') && href === '/products') || (path === '/' && href === '/')) {
      link.classList.add('active');
    }
  });
})();

// --- Scroll reveal ---
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => observer.observe(el));
})();

// --- Toast notification ---
function showToast(message, type = 'success') {
  let toast = document.getElementById('sw-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'sw-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.className = `toast toast-${type} show`;
  toast.innerHTML = `<span>${type === 'success' ? '✓' : '✕'}</span> ${message}`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 4000);
}
window.showToast = showToast;

// --- Number counter animation ---
function animateCounter(el, target, duration = 1800) {
  const start = performance.now();
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);
    el.textContent = prefix + current.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

// --- Animate stats on scroll ---
(function () {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        animateCounter(el, parseInt(el.dataset.counter), 1600);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => observer.observe(el));
})();

// --- Category icon map ---
const CATEGORY_ICONS = {
  'ai-ml': '🤖',
  'mobile-web': '📱',
  'saas': '☁️',
  'cloud-devops': '⚙️',
  'ecommerce': '🛍️'
};

// --- Category badge class map ---
const CATEGORY_BADGE = {
  'ai-ml': 'badge-ai',
  'mobile-web': 'badge-mobile',
  'saas': 'badge-saas',
  'cloud-devops': 'badge-cloud',
  'ecommerce': 'badge-ecommerce'
};

const CATEGORY_CARD_CLASS = {
  'ai-ml': 'card-ai',
  'mobile-web': 'card-mobile-web',
  'saas': 'card-saas',
  'cloud-devops': 'card-cloud-devops',
  'ecommerce': 'card-ecommerce'
};

const ICON_BG = {
  'ai-ml': 'background: #F5F3FF; color: #8B5CF6',
  'mobile-web': 'background: #ECFEFF; color: #06B6D4',
  'saas': 'background: #EEF2FF; color: #6366F1',
  'cloud-devops': 'background: #EFF6FF; color: #3B82F6',
  'ecommerce': 'background: #ECFDF5; color: #10B981'
};

// --- Build product card HTML ---
function buildProductCard(product) {
  const icon = CATEGORY_ICONS[product.category] || '💡';
  const badgeClass = CATEGORY_BADGE[product.category] || 'badge-accent';
  const cardClass = CATEGORY_CARD_CLASS[product.category] || '';
  const iconStyle = ICON_BG[product.category] || '';
  const techTags = (product.tech || []).slice(0, 4).map(t => `<span class="tag">${t}</span>`).join('');
  const stars = '★'.repeat(Math.floor(product.rating)) + (product.rating % 1 >= 0.5 ? '½' : '');

  return `
    <article class="product-card ${cardClass} reveal" id="card-${product.id}">
      <div class="card-header">
        <div class="card-icon" style="${iconStyle}">${icon}</div>
        <div class="card-rating">
          <span class="card-rating-star">★</span> ${product.rating}
        </div>
      </div>
      <div class="card-badge">
        <span class="badge ${badgeClass}">${product.categoryLabel}</span>
        ${product.featured ? '<span class="badge badge-accent" style="margin-left:6px">⭐ Featured</span>' : ''}
      </div>
      <h3 class="card-name">${product.name}</h3>
      <p class="card-tagline">${product.tagline}</p>
      <div class="card-tech">${techTags}</div>
      <div class="card-footer">
        <span class="card-clients"><span class="card-clients-icon">●</span> ${product.clients.toLocaleString()}+ clients</span>
        <a href="/products/${product.id}" class="btn btn-primary btn-sm">View Details →</a>
      </div>
    </article>
  `;
}

window.CATEGORY_ICONS = CATEGORY_ICONS;
window.CATEGORY_BADGE = CATEGORY_BADGE;
window.CATEGORY_CARD_CLASS = CATEGORY_CARD_CLASS;
window.ICON_BG = ICON_BG;
window.buildProductCard = buildProductCard;
