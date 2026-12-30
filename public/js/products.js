/* ===================================================
   NaazTech Solutions — Products Listing Page Logic
   =================================================== */

let allProducts = [];
let activeCategory = 'all';
let searchQuery = '';
let sortBy = 'default';

// Init on load
document.addEventListener('DOMContentLoaded', async () => {
  // Read URL param
  const params = new URLSearchParams(window.location.search);
  if (params.get('category')) activeCategory = params.get('category');

  await Promise.all([loadCategories(), loadProducts()]);
  bindEvents();
});

async function loadCategories() {
  const bar = document.getElementById('filter-bar');
  try {
    const res = await fetch('/api/categories');
    const data = await res.json();
    bar.innerHTML = data.data.map(cat => `
      <button
        class="filter-btn ${cat.id === activeCategory ? 'active' : ''}"
        data-category="${cat.id}"
        id="filter-${cat.id}"
      >
        ${cat.label} <span class="filter-count">${cat.count}</span>
      </button>
    `).join('');
  } catch (e) {
    bar.innerHTML = '<p>Failed to load filters.</p>';
  }
}

async function loadProducts() {
  const grid = document.getElementById('product-grid');
  try {
    const res = await fetch('/api/products');
    const data = await res.json();
    allProducts = data.data;
    renderProducts();
  } catch (e) {
    grid.innerHTML = '<p style="color:var(--color-text-muted)">Failed to load products.</p>';
  }
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  const countEl = document.getElementById('results-count');

  let filtered = [...allProducts];

  // Category filter
  if (activeCategory !== 'all') {
    filtered = filtered.filter(p => p.category === activeCategory);
  }

  // Search
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      (p.tech || []).some(t => t.toLowerCase().includes(q))
    );
  }

  // Sort
  if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating);
  else if (sortBy === 'clients') filtered.sort((a, b) => b.clients - a.clients);
  else if (sortBy === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-state-icon">🔍</div>
        <h3 class="empty-state-title">No products found</h3>
        <p class="empty-state-desc">Try adjusting your search or filter to find what you're looking for.</p>
        <button class="btn btn-primary" style="margin-top:20px" onclick="clearFilters()">Clear Filters</button>
      </div>
    `;
    countEl.textContent = '0 products found';
  } else {
    grid.innerHTML = filtered.map(buildProductCard).join('');
    countEl.textContent = `Showing ${filtered.length} product${filtered.length !== 1 ? 's' : ''}`;
    // Trigger scroll reveal
    setTimeout(() => {
      document.querySelectorAll('.reveal:not(.revealed)').forEach(el => {
        el.classList.add('revealed');
      });
    }, 50);
  }
}

function bindEvents() {
  // Filter buttons
  document.getElementById('filter-bar').addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeCategory = btn.dataset.category;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProducts();
  });

  // Search
  const searchInput = document.getElementById('product-search');
  let searchTimeout;
  searchInput.addEventListener('input', e => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      searchQuery = e.target.value;
      renderProducts();
    }, 280);
  });

  // Sort
  document.getElementById('sort-select').addEventListener('change', e => {
    sortBy = e.target.value;
    renderProducts();
  });
}

function clearFilters() {
  activeCategory = 'all';
  searchQuery = '';
  document.getElementById('product-search').value = '';
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-category="all"]').classList.add('active');
  renderProducts();
}
window.clearFilters = clearFilters;
