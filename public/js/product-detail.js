/* ===================================================
   NaazTech Solutions — Product Detail Page Logic
   =================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  // Extract product ID from URL path: /products/:id
  const pathParts = window.location.pathname.split('/');
  const productId = pathParts[pathParts.length - 1];

  if (!productId) { showError(); return; }

  try {
    const res = await fetch(`/api/products/${productId}`);
    if (!res.ok) { showError(); return; }
    const data = await res.json();
    if (!data.success) { showError(); return; }
    renderProduct(data.data);
    if (data.related && data.related.length) renderRelated(data.related);
  } catch (e) {
    showError();
  }
});

function renderProduct(p) {
  // Meta
  document.getElementById('page-title').textContent = `${p.name} — NaazTech Solutions`;
  document.getElementById('page-desc').textContent = p.tagline;
  document.getElementById('breadcrumb-name').textContent = p.name;

  // Icon
  const iconEl = document.getElementById('detail-icon');
  iconEl.textContent = window.CATEGORY_ICONS[p.category] || '💡';
  iconEl.style.cssText = window.ICON_BG[p.category] || '';
  iconEl.style.width = '72px';
  iconEl.style.height = '72px';
  iconEl.style.borderRadius = '20px';
  iconEl.style.display = 'flex';
  iconEl.style.alignItems = 'center';
  iconEl.style.justifyContent = 'center';
  iconEl.style.fontSize = '2rem';
  iconEl.style.marginBottom = '20px';

  // Badge
  const badgeClass = window.CATEGORY_BADGE[p.category] || 'badge-accent';
  document.getElementById('detail-badge').innerHTML = `
    <span class="badge ${badgeClass}" style="margin-bottom:12px">${p.categoryLabel}</span>
    ${p.featured ? '<span class="badge badge-accent" style="margin-left:6px">⭐ Featured</span>' : ''}
  `;

  // Basics
  document.getElementById('detail-name').textContent = p.name;
  document.getElementById('detail-tagline').textContent = p.tagline;
  document.getElementById('detail-rating').textContent = `${p.rating} / 5.0`;
  document.getElementById('detail-clients').textContent = `${p.clients.toLocaleString()}+ active clients`;
  document.getElementById('detail-description').textContent = p.description;

  // Tech
  const techEl = document.getElementById('detail-tech');
  techEl.innerHTML = (p.tech || []).map(t => `<span class="tech-badge">${t}</span>`).join('');

  // CTA price
  const startingPrice = p.pricing && p.pricing[0] ? p.pricing[0].price : 'Custom';
  document.getElementById('cta-price').textContent = startingPrice;

  // Features
  const featuresEl = document.getElementById('detail-features');
  featuresEl.innerHTML = (p.features || []).map(f => `
    <div class="feature-item">
      <span class="feature-icon">✓</span>
      <span style="font-size:0.9375rem;color:var(--color-text-secondary)">${f}</span>
    </div>
  `).join('');

  // Pricing
  const pricingEl = document.getElementById('detail-pricing');
  pricingEl.innerHTML = (p.pricing || []).map((plan, i) => `
    <div class="pricing-card ${i === 1 ? 'featured-plan' : ''}">
      <div class="pricing-tier">${plan.tier}</div>
      <div class="pricing-price">${plan.price}</div>
      <div class="pricing-features">
        ${(plan.features || []).map(f => `
          <div class="pricing-feature"><span style="color:var(--color-success)">✓</span> ${f}</div>
        `).join('')}
      </div>
    </div>
  `).join('');

  // Show content
  document.getElementById('loading-state').style.display = 'none';
  document.getElementById('page-content').style.display = 'block';
}

function renderRelated(products) {
  const grid = document.getElementById('related-grid');
  grid.innerHTML = products.map(buildProductCard).join('');
  setTimeout(() => {
    document.querySelectorAll('.reveal:not(.revealed)').forEach(el => el.classList.add('revealed'));
  }, 100);
}

function showError() {
  document.getElementById('loading-state').style.display = 'none';
  const err = document.getElementById('error-state');
  err.style.display = 'flex';
}
