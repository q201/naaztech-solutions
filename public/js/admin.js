/**
 * NaazTech Solutions — Admin Panel Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // Navigation & Page State
  let currentPage = 'dashboard';
  let editingProductId = null;
  let selectedOrderId = null;

  // DOM Elements
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const hamburger = document.getElementById('topbar-hamburger');
  const sidebarClose = document.getElementById('sidebar-close');
  const breadcrumbPage = document.getElementById('breadcrumb-page');
  const navItems = document.querySelectorAll('.nav-item');
  const pages = document.querySelectorAll('.page');
  const toastContainer = document.getElementById('toast-container');

  // Modals
  const productModalBackdrop = document.getElementById('product-modal-backdrop');
  const productModalTitle = document.getElementById('product-modal-title');
  const productModalClose = document.getElementById('product-modal-close');
  const productModalCancel = document.getElementById('product-modal-cancel');
  const productModalSave = document.getElementById('product-modal-save');
  const btnAddProduct = document.getElementById('btn-add-product');

  const orderModalBackdrop = document.getElementById('order-modal-backdrop');
  const orderModalClose = document.getElementById('order-modal-close');
  const orderModalCloseBtn = document.getElementById('order-modal-close-btn');
  const orderModalBody = document.getElementById('order-modal-body');
  const orderStatusSelect = document.getElementById('order-status-select');
  const orderStatusSave = document.getElementById('order-status-save');

  // Auth Elements
  const loginScreen = document.getElementById('admin-login-screen');
  const loginForm = document.getElementById('admin-login-form');
  const loginErrorMsg = document.getElementById('login-error-msg');
  const btnLogout = document.getElementById('btn-logout');

  // Check Admin Auth on Page Load
  checkAdminAuth();

  function checkAdminAuth() {
    const token = localStorage.getItem('naaztech_admin_token');
    if (!token) {
      showLoginScreen();
      return;
    }

    fetch(`/api/admin/verify?token=${encodeURIComponent(token)}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.authenticated) {
          hideLoginScreen();
          initAdminApp();
        } else {
          localStorage.removeItem('naaztech_admin_token');
          showLoginScreen();
        }
      })
      .catch(() => {
        hideLoginScreen();
        initAdminApp();
      });
  }

  function showLoginScreen() {
    if (loginScreen) loginScreen.classList.remove('hidden');
    const emailInput = document.getElementById('login-email');
    const passInput = document.getElementById('login-password');
    if (emailInput) emailInput.value = '';
    if (passInput) passInput.value = '';
  }

  function hideLoginScreen() {
    if (loginScreen) loginScreen.classList.add('hidden');
  }

  let isAppInitialized = false;
  function initAdminApp() {
    if (isAppInitialized) return;
    isAppInitialized = true;
    initNavigation();
    initDashboardCharts();
    loadDashboardData();
    initProductListeners();
    initOrderListeners();
    initUserListeners();
    initMessageListeners();
    initSettingsListeners();
  }

  // Login Form Submission Handler
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const submitBtn = document.getElementById('btn-login-submit');

      submitBtn.disabled = true;
      submitBtn.innerHTML = '🔒 Verifying...';
      if (loginErrorMsg) loginErrorMsg.style.display = 'none';

      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (data.success && data.token) {
          localStorage.setItem('naaztech_admin_token', data.token);
          hideLoginScreen();
          initAdminApp();
          showToast('Authenticated! Welcome back, Admin.', 'success');
        } else {
          if (loginErrorMsg) {
            loginErrorMsg.textContent = data.message || 'Invalid admin credentials.';
            loginErrorMsg.style.display = 'block';
          }
        }
      } catch (err) {
        if (loginErrorMsg) {
          loginErrorMsg.textContent = 'Server connection error. Please try again.';
          loginErrorMsg.style.display = 'block';
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '🔒 Sign In to Admin Panel';
      }
    });
  }

  // Logout Handler
  if (btnLogout) {
    btnLogout.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('naaztech_admin_token');
      isAppInitialized = false;
      showLoginScreen();
      showToast('Logged out of Admin Panel', 'info');
    });
  }

  // -------------------------------------------------------------
  // NAVIGATION & LAYOUT
  // -------------------------------------------------------------
  function initNavigation() {
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPage = item.getAttribute('data-page');
        if (targetPage) {
          switchPage(targetPage);
          if (window.innerWidth <= 992) {
            closeSidebar();
          }
        }
      });
    });

    if (hamburger) hamburger.addEventListener('click', openSidebar);
    if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
    if (overlay) overlay.addEventListener('click', closeSidebar);

    // Link triggers from view-all buttons
    document.querySelectorAll('[data-page]').forEach(el => {
      if (!el.classList.contains('nav-item')) {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          const target = el.getAttribute('data-page');
          if (target) switchPage(target);
        });
      }
    });
  }

  function switchPage(pageId) {
    currentPage = pageId;
    navItems.forEach(nav => {
      if (nav.getAttribute('data-page') === pageId) {
        nav.classList.add('active');
      } else {
        nav.classList.remove('active');
      }
    });

    pages.forEach(page => {
      if (page.id === `page-${pageId}`) {
        page.classList.add('active');
      } else {
        page.classList.remove('active');
      }
    });

    if (breadcrumbPage) {
      breadcrumbPage.textContent = pageId.charAt(0).toUpperCase() + pageId.slice(1);
    }

    // Load data for specific page
    if (pageId === 'dashboard') loadDashboardData();
    else if (pageId === 'products') loadProductsData();
    else if (pageId === 'orders') loadOrdersData();
    else if (pageId === 'users') loadUsersData();
    else if (pageId === 'messages') loadMessagesData();
    else if (pageId === 'analytics') renderAnalyticsTraffic();
  }

  function openSidebar() {
    if (sidebar) sidebar.classList.add('open');
    if (overlay) overlay.classList.add('active');
  }

  function closeSidebar() {
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
  }

  // -------------------------------------------------------------
  // TOAST NOTIFICATIONS
  // -------------------------------------------------------------
  function showToast(message, type = 'success') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${escapeHtml(message)}</span>
      <button class="toast-close">&times;</button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.remove();
    });

    toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
      }
    }, 4000);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // -------------------------------------------------------------
  // DASHBOARD & CHARTS
  // -------------------------------------------------------------
  async function loadDashboardData() {
    try {
      const statsRes = await fetch('/api/stats');
      const statsData = await statsRes.json();
      if (statsData.success) {
        const valProducts = document.getElementById('kpi-val-products');
        const valClients = document.getElementById('kpi-val-clients');
        const badgeProducts = document.getElementById('badge-products');
        const badgeUsers = document.getElementById('badge-users');

        if (valProducts) valProducts.textContent = statsData.data.products || 12;
        if (badgeProducts) badgeProducts.textContent = statsData.data.products || 12;
        if (valClients) valClients.textContent = (statsData.data.clients || 5200).toLocaleString();
        if (badgeUsers) badgeUsers.textContent = `${((statsData.data.clients || 5200) / 1000).toFixed(1)}k`;
      }

      // Load recent orders table
      const ordersRes = await fetch('/api/orders');
      const ordersData = await ordersRes.json();
      if (ordersData.success) {
        renderRecentOrders(ordersData.data.slice(0, 5));
        const badgeOrders = document.getElementById('badge-orders');
        if (badgeOrders) badgeOrders.textContent = ordersData.data.length;
      }

      // Load top products list
      const productsRes = await fetch('/api/products');
      const productsData = await productsRes.json();
      if (productsData.success) {
        renderTopProducts(productsData.data.slice(0, 4));
      }

      // Load unread messages count badge
      const msgRes = await fetch('/api/messages');
      const msgData = await msgRes.json();
      if (msgData.success) {
        const unreadCount = msgData.data.filter(m => m.status === 'unread').length;
        const badgeMessages = document.getElementById('badge-messages');
        if (badgeMessages) {
          badgeMessages.textContent = unreadCount;
          if (unreadCount === 0) badgeMessages.style.display = 'none';
          else badgeMessages.style.display = 'inline-block';
        }
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  }

  function renderRecentOrders(orders) {
    const tbody = document.getElementById('recent-orders-body');
    if (!tbody) return;

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="table-loading">No recent orders found.</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(o => `
      <tr>
        <td><strong>${escapeHtml(o.id)}</strong></td>
        <td>${escapeHtml(o.clientName)}</td>
        <td>${escapeHtml(o.productName)}</td>
        <td>${escapeHtml(o.amount)}</td>
        <td><span class="status-badge status-${o.status}">${o.status}</span></td>
      </tr>
    `).join('');
  }

  function renderTopProducts(products) {
    const container = document.getElementById('top-products-list');
    if (!container) return;

    container.innerHTML = products.map(p => `
      <div class="top-product-item">
        <div class="top-product-info">
          <div class="top-product-name">${escapeHtml(p.name)}</div>
          <div class="top-product-meta">${escapeHtml(p.categoryLabel || p.category)} • ★ ${p.rating}</div>
        </div>
        <div class="top-product-stat">${p.clients || 10} clients</div>
      </div>
    `).join('');
  }

  function initDashboardCharts() {
    drawRevenueChart();
    drawCategoryDonut();
  }

  function drawRevenueChart() {
    const canvas = document.getElementById('chart-revenue');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    canvas.width = canvas.parentElement.clientWidth * dpr;
    canvas.height = 200 * dpr;
    ctx.scale(dpr, dpr);

    const width = canvas.width / dpr;
    const height = 200;
    const padding = { top: 20, right: 20, bottom: 30, left: 40 };

    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = [140, 165, 190, 210, 245, 230, 260, 285, 310, 340, 365, 410]; // in $k

    const maxVal = 500;
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px Inter, sans-serif';

    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      const val = Math.round(maxVal - (maxVal / 4) * i);
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
      ctx.fillText(`₹${val}k`, 5, y + 4);
    }

    // X Labels & Points
    const stepX = chartW / (labels.length - 1);
    const points = data.map((val, idx) => {
      const x = padding.left + stepX * idx;
      const y = padding.top + chartH - (val / maxVal) * chartH;
      ctx.fillText(labels[idx], x - 10, height - 8);
      return { x, y };
    });

    // Gradient fill under line
    const grad = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    grad.addColorStop(0, 'rgba(99, 102, 241, 0.35)');
    grad.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
    ctx.lineTo(points[0].x, height - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Smooth Line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = '#6366F1';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Data dots
    points.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#6366F1';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0F172A';
      ctx.stroke();
    });
  }

  function drawCategoryDonut() {
    const canvas = document.getElementById('chart-donut');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    canvas.width = 200 * dpr;
    canvas.height = 200 * dpr;
    ctx.scale(dpr, dpr);

    const categories = [
      { label: 'AI / ML', percent: 40, color: '#6366F1' },
      { label: 'Cloud & DevOps', percent: 25, color: '#06B6D4' },
      { label: 'SaaS', percent: 20, color: '#10B981' },
      { label: 'Mobile & Web', percent: 15, color: '#F59E0B' }
    ];

    const centerX = 100;
    const centerY = 100;
    const radius = 70;
    const innerRadius = 45;

    let startAngle = -Math.PI / 2;

    ctx.clearRect(0, 0, 200, 200);

    categories.forEach(cat => {
      const sliceAngle = (cat.percent / 100) * (Math.PI * 2);
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
      ctx.closePath();

      ctx.fillStyle = cat.color;
      ctx.fill();

      startAngle = endAngle;
    });

    // Legend
    const legend = document.getElementById('donut-legend');
    if (legend) {
      legend.innerHTML = categories.map(cat => `
        <div class="legend-item">
          <span class="legend-dot" style="background:${cat.color}"></span>
          <span class="legend-label">${cat.label}</span>
          <span class="legend-val">${cat.percent}%</span>
        </div>
      `).join('');
    }
  }

  // -------------------------------------------------------------
  // PRODUCTS MANAGEMENT
  // -------------------------------------------------------------
  async function loadProductsData() {
    const catFilter = document.getElementById('product-cat-filter')?.value || 'all';
    const searchVal = document.getElementById('product-admin-search')?.value || '';
    const countEl = document.getElementById('product-admin-count');
    const tbody = document.getElementById('products-admin-body');

    if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="table-loading">Loading products...</td></tr>';

    try {
      const url = `/api/products?category=${encodeURIComponent(catFilter)}&search=${encodeURIComponent(searchVal)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        if (countEl) countEl.textContent = `${data.count} products`;
        renderProductsTable(data.data);
      }
    } catch (err) {
      console.error('Error loading products:', err);
      if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="table-loading">Failed to load products.</td></tr>';
    }
  }

  function renderProductsTable(products) {
    const tbody = document.getElementById('products-admin-body');
    if (!tbody) return;

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="table-loading">No products found matching criteria.</td></tr>';
      return;
    }

    tbody.innerHTML = products.map(p => `
      <tr>
        <td>
          <div class="product-cell-info">
            <div class="product-cell-name">${escapeHtml(p.name)}</div>
            <div class="product-cell-sub">${escapeHtml(p.tagline)}</div>
          </div>
        </td>
        <td><span class="badge-cat">${escapeHtml(p.categoryLabel || p.category)}</span></td>
        <td>★ ${p.rating || '4.8'}</td>
        <td>${p.clients || 0}</td>
        <td>${escapeHtml(p.pricing?.[0]?.price || 'Custom Quote')}</td>
        <td>${p.featured ? '<span class="status-badge status-completed">Featured</span>' : '<span class="status-badge status-cancelled">Standard</span>'}</td>
        <td>
          <div class="action-btns">
            <button class="btn-action btn-edit-product" data-id="${p.id}" title="Edit Product">✏️</button>
            <button class="btn-action btn-delete-product" data-id="${p.id}" title="Delete Product">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');

    // Add action listeners
    tbody.querySelectorAll('.btn-edit-product').forEach(btn => {
      btn.addEventListener('click', () => openEditProductModal(btn.getAttribute('data-id')));
    });

    tbody.querySelectorAll('.btn-delete-product').forEach(btn => {
      btn.addEventListener('click', () => deleteProduct(btn.getAttribute('data-id')));
    });
  }

  function initProductListeners() {
    const searchInput = document.getElementById('product-admin-search');
    const catFilter = document.getElementById('product-cat-filter');

    if (searchInput) searchInput.addEventListener('input', debounce(loadProductsData, 300));
    if (catFilter) catFilter.addEventListener('change', loadProductsData);

    if (btnAddProduct) btnAddProduct.addEventListener('click', openAddProductModal);
    if (productModalClose) productModalClose.addEventListener('click', closeProductModal);
    if (productModalCancel) productModalCancel.addEventListener('click', closeProductModal);
    if (productModalSave) productModalSave.addEventListener('click', saveProduct);
  }

  function openAddProductModal() {
    editingProductId = null;
    if (productModalTitle) productModalTitle.textContent = 'Add Product';
    document.getElementById('pm-name').value = '';
    document.getElementById('pm-category').value = '';
    document.getElementById('pm-tagline').value = '';
    document.getElementById('pm-description').value = '';
    document.getElementById('pm-rating').value = '4.8';
    document.getElementById('pm-clients').value = '25';
    document.getElementById('pm-price').value = 'Custom Quote';
    document.getElementById('pm-tech').value = 'Node.js, Express, React';
    document.getElementById('pm-featured').checked = false;

    if (productModalBackdrop) productModalBackdrop.classList.add('active');
  }

  async function openEditProductModal(id) {
    editingProductId = id;
    if (productModalTitle) productModalTitle.textContent = 'Edit Product';

    try {
      const res = await fetch(`/api/products/${id}`);
      const data = await res.json();
      if (data.success) {
        const p = data.data;
        document.getElementById('pm-name').value = p.name || '';
        document.getElementById('pm-category').value = p.category || '';
        document.getElementById('pm-tagline').value = p.tagline || '';
        document.getElementById('pm-description').value = p.description || '';
        document.getElementById('pm-rating').value = p.rating || 4.8;
        document.getElementById('pm-clients').value = p.clients || 0;
        document.getElementById('pm-price').value = p.pricing?.[0]?.price || 'Custom Quote';
        document.getElementById('pm-tech').value = Array.isArray(p.tech) ? p.tech.join(', ') : '';
        document.getElementById('pm-featured').checked = Boolean(p.featured);

        if (productModalBackdrop) productModalBackdrop.classList.add('active');
      }
    } catch (err) {
      console.error('Error fetching product for edit:', err);
      showToast('Failed to fetch product details', 'error');
    }
  }

  function closeProductModal() {
    if (productModalBackdrop) productModalBackdrop.classList.remove('active');
  }

  async function saveProduct() {
    const name = document.getElementById('pm-name').value.trim();
    const category = document.getElementById('pm-category').value;
    const tagline = document.getElementById('pm-tagline').value.trim();
    const description = document.getElementById('pm-description').value.trim();
    const rating = document.getElementById('pm-rating').value;
    const clients = document.getElementById('pm-clients').value;
    const price = document.getElementById('pm-price').value.trim();
    const tech = document.getElementById('pm-tech').value.trim();
    const featured = document.getElementById('pm-featured').checked;

    if (!name || !category || !tagline) {
      showToast('Please fill in required fields (Name, Category, Tagline)', 'error');
      return;
    }

    const payload = { name, category, tagline, description, rating, clients, price, tech, featured };
    const method = editingProductId ? 'PUT' : 'POST';
    const url = editingProductId ? `/api/products/${editingProductId}` : '/api/products';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        showToast(editingProductId ? 'Product updated successfully!' : 'Product added successfully!', 'success');
        closeProductModal();
        loadProductsData();
        loadDashboardData();
      } else {
        showToast(data.message || 'Failed to save product', 'error');
      }
    } catch (err) {
      console.error('Error saving product:', err);
      showToast('Network error saving product', 'error');
    }
  }

  async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Product deleted successfully', 'success');
        loadProductsData();
        loadDashboardData();
      } else {
        showToast(data.message || 'Failed to delete product', 'error');
      }
    } catch (err) {
      console.error('Error deleting product:', err);
      showToast('Error deleting product', 'error');
    }
  }

  // -------------------------------------------------------------
  // ORDERS MANAGEMENT
  // -------------------------------------------------------------
  async function loadOrdersData() {
    const statusFilter = document.getElementById('orders-status-filter')?.value || 'all';
    const searchVal = document.getElementById('orders-search')?.value || '';
    const countEl = document.getElementById('orders-count');
    const tbody = document.getElementById('orders-body');

    if (tbody) tbody.innerHTML = '<tr><td colspan="8" class="table-loading">Loading orders...</td></tr>';

    try {
      const url = `/api/orders?status=${encodeURIComponent(statusFilter)}&search=${encodeURIComponent(searchVal)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        if (countEl) countEl.textContent = `${data.count} orders`;
        renderOrdersTable(data.data);
      }
    } catch (err) {
      console.error('Error loading orders:', err);
      if (tbody) tbody.innerHTML = '<tr><td colspan="8" class="table-loading">Failed to load orders.</td></tr>';
    }
  }

  function renderOrdersTable(orders) {
    const tbody = document.getElementById('orders-body');
    if (!tbody) return;

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="table-loading">No orders found.</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(o => `
      <tr>
        <td><strong>${escapeHtml(o.id)}</strong></td>
        <td>
          <div class="user-cell">
            <div class="user-cell-name">${escapeHtml(o.clientName)}</div>
            <div class="user-cell-email">${escapeHtml(o.clientEmail)}</div>
          </div>
        </td>
        <td>${escapeHtml(o.productName)}</td>
        <td>${escapeHtml(o.plan)}</td>
        <td>${escapeHtml(o.amount)}</td>
        <td>${escapeHtml(o.date)}</td>
        <td><span class="status-badge status-${o.status}">${o.status}</span></td>
        <td>
          <button class="btn-admin btn-admin-ghost btn-sm btn-view-order" data-id="${o.id}">Manage</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.btn-view-order').forEach(btn => {
      btn.addEventListener('click', () => openOrderModal(btn.getAttribute('data-id')));
    });
  }

  function initOrderListeners() {
    const searchInput = document.getElementById('orders-search');
    const statusFilter = document.getElementById('orders-status-filter');

    if (searchInput) searchInput.addEventListener('input', debounce(loadOrdersData, 300));
    if (statusFilter) statusFilter.addEventListener('change', loadOrdersData);

    if (orderModalClose) orderModalClose.addEventListener('click', closeOrderModal);
    if (orderModalCloseBtn) orderModalCloseBtn.addEventListener('click', closeOrderModal);
    if (orderStatusSave) orderStatusSave.addEventListener('click', saveOrderStatus);
  }

  async function openOrderModal(id) {
    selectedOrderId = id;
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.success) {
        const order = data.data.find(o => o.id === id);
        if (order) {
          orderModalBody.innerHTML = `
            <div class="order-detail-summary" style="margin-bottom:16px">
              <p><strong>Order ID:</strong> ${escapeHtml(order.id)}</p>
              <p><strong>Client Name:</strong> ${escapeHtml(order.clientName)}</p>
              <p><strong>Client Email:</strong> ${escapeHtml(order.clientEmail)}</p>
              <p><strong>Product:</strong> ${escapeHtml(order.productName)} (${escapeHtml(order.plan)} Plan)</p>
              <p><strong>Amount:</strong> ${escapeHtml(order.amount)}</p>
              <p><strong>Order Date:</strong> ${escapeHtml(order.date)}</p>
              <p><strong>Current Status:</strong> <span class="status-badge status-${order.status}">${order.status}</span></p>
            </div>
          `;
          if (orderStatusSelect) orderStatusSelect.value = order.status;
          if (orderModalBackdrop) orderModalBackdrop.classList.add('active');
        }
      }
    } catch (err) {
      console.error('Error opening order modal:', err);
    }
  }

  function closeOrderModal() {
    if (orderModalBackdrop) orderModalBackdrop.classList.remove('active');
  }

  async function saveOrderStatus() {
    if (!selectedOrderId) return;
    const status = orderStatusSelect.value;

    try {
      const res = await fetch(`/api/orders/${selectedOrderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await res.json();

      if (data.success) {
        showToast(`Order status updated to ${status}`, 'success');
        closeOrderModal();
        loadOrdersData();
        loadDashboardData();
      } else {
        showToast(data.message || 'Failed to update order status', 'error');
      }
    } catch (err) {
      console.error('Error updating order status:', err);
      showToast('Error updating order status', 'error');
    }
  }

  // -------------------------------------------------------------
  // USERS MANAGEMENT
  // -------------------------------------------------------------
  async function loadUsersData() {
    const roleFilter = document.getElementById('users-role-filter')?.value || 'all';
    const searchVal = document.getElementById('users-search')?.value || '';
    const countEl = document.getElementById('users-count');
    const tbody = document.getElementById('users-body');

    if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="table-loading">Loading users...</td></tr>';

    try {
      const url = `/api/users?role=${encodeURIComponent(roleFilter)}&search=${encodeURIComponent(searchVal)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        if (countEl) countEl.textContent = `${data.count} users`;
        renderUsersTable(data.data);
      }
    } catch (err) {
      console.error('Error loading users:', err);
      if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="table-loading">Failed to load users.</td></tr>';
    }
  }

  function renderUsersTable(users) {
    const tbody = document.getElementById('users-body');
    if (!tbody) return;

    if (users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="table-loading">No users found.</td></tr>';
      return;
    }

    tbody.innerHTML = users.map(u => `
      <tr>
        <td>
          <div class="user-cell">
            <div class="user-cell-name">${escapeHtml(u.name)}</div>
          </div>
        </td>
        <td>${escapeHtml(u.email)}</td>
        <td><span class="badge-cat" style="text-transform:capitalize">${escapeHtml(u.plan)}</span></td>
        <td>${escapeHtml(u.country)}</td>
        <td>${escapeHtml(u.joined)}</td>
        <td><span class="status-badge status-${u.status === 'Active' ? 'completed' : 'pending'}">${u.status}</span></td>
        <td>
          <button class="btn-admin btn-admin-ghost btn-sm" onclick="alert('User settings updated')">Edit</button>
        </td>
      </tr>
    `).join('');
  }

  function initUserListeners() {
    const searchInput = document.getElementById('users-search');
    const roleFilter = document.getElementById('users-role-filter');
    const btnInvite = document.getElementById('btn-invite-user');

    if (searchInput) searchInput.addEventListener('input', debounce(loadUsersData, 300));
    if (roleFilter) roleFilter.addEventListener('change', loadUsersData);
    if (btnInvite) {
      btnInvite.addEventListener('click', async () => {
        const name = prompt('Enter user full name:');
        if (!name) return;
        const email = prompt('Enter user email:');
        if (!email) return;

        try {
          const res = await fetch('/api/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, plan: 'starter', country: 'United States' })
          });
          const data = await res.json();
          if (data.success) {
            showToast('Invitation sent successfully!', 'success');
            loadUsersData();
          }
        } catch (err) {
          showToast('Failed to invite user', 'error');
        }
      });
    }
  }

  // -------------------------------------------------------------
  // MESSAGES MANAGEMENT
  // -------------------------------------------------------------
  async function loadMessagesData() {
    const statusFilter = document.getElementById('msg-status-filter')?.value || 'all';
    const searchVal = document.getElementById('msg-search')?.value || '';
    const countEl = document.getElementById('msg-count');
    const container = document.getElementById('messages-list');

    if (container) container.innerHTML = '<div class="table-loading">Loading messages...</div>';

    try {
      const url = `/api/messages?status=${encodeURIComponent(statusFilter)}&search=${encodeURIComponent(searchVal)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        if (countEl) countEl.textContent = `${data.count} messages`;
        renderMessagesList(data.data);
      }
    } catch (err) {
      console.error('Error loading messages:', err);
      if (container) container.innerHTML = '<div class="table-loading">Failed to load messages.</div>';
    }
  }

  function renderMessagesList(messages) {
    const container = document.getElementById('messages-list');
    if (!container) return;

    if (messages.length === 0) {
      container.innerHTML = '<div class="table-loading">No messages found matching criteria.</div>';
      return;
    }

    container.innerHTML = messages.map(m => `
      <div class="message-card ${m.status === 'unread' ? 'unread' : ''}">
        <div class="message-card-header">
          <div>
            <div class="message-sender">${escapeHtml(m.name)} &lt;${escapeHtml(m.email)}&gt;</div>
            <div class="message-subject">${escapeHtml(m.subject)}</div>
          </div>
          <div class="message-meta">
            <span class="message-date">${escapeHtml(m.date)}</span>
            <span class="status-badge status-${m.status === 'unread' ? 'pending' : 'completed'}">${m.status}</span>
          </div>
        </div>
        <div class="message-body">${escapeHtml(m.message)}</div>
        <div class="message-actions" style="margin-top:12px; display:flex; gap:10px;">
          <button class="btn-admin btn-admin-ghost btn-sm btn-toggle-read" data-id="${m.id}">
            ${m.status === 'unread' ? 'Mark as Read' : 'Mark Unread'}
          </button>
          <button class="btn-admin btn-admin-danger btn-sm btn-delete-msg" data-id="${m.id}">Delete</button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.btn-toggle-read').forEach(btn => {
      btn.addEventListener('click', () => toggleMessageRead(btn.getAttribute('data-id')));
    });

    container.querySelectorAll('.btn-delete-msg').forEach(btn => {
      btn.addEventListener('click', () => deleteMessage(btn.getAttribute('data-id')));
    });
  }

  function initMessageListeners() {
    const searchInput = document.getElementById('msg-search');
    const statusFilter = document.getElementById('msg-status-filter');
    const btnMarkAll = document.getElementById('btn-mark-all-read');

    if (searchInput) searchInput.addEventListener('input', debounce(loadMessagesData, 300));
    if (statusFilter) statusFilter.addEventListener('change', loadMessagesData);

    if (btnMarkAll) {
      btnMarkAll.addEventListener('click', async () => {
        try {
          const res = await fetch('/api/messages/mark-all-read', { method: 'POST' });
          const data = await res.json();
          if (data.success) {
            showToast('All messages marked as read', 'success');
            loadMessagesData();
            loadDashboardData();
          }
        } catch (err) {
          showToast('Error marking messages as read', 'error');
        }
      });
    }
  }

  async function toggleMessageRead(id) {
    try {
      const res = await fetch(`/api/messages/${id}/read`, { method: 'PUT' });
      const data = await res.json();
      if (data.success) {
        loadMessagesData();
        loadDashboardData();
      }
    } catch (err) {
      showToast('Error updating message', 'error');
    }
  }

  async function deleteMessage(id) {
    if (!confirm('Are you sure you want to delete this message?')) return;
    try {
      const res = await fetch(`/api/messages/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Message deleted', 'success');
        loadMessagesData();
        loadDashboardData();
      }
    } catch (err) {
      showToast('Error deleting message', 'error');
    }
  }

  // -------------------------------------------------------------
  // ANALYTICS DEMO
  // -------------------------------------------------------------
  function renderAnalyticsTraffic() {
    const container = document.getElementById('traffic-bars');
    if (!container) return;

    const sources = [
      { name: 'Organic Search (Google)', percent: 45, color: '#6366F1' },
      { name: 'Direct Traffic', percent: 25, color: '#06B6D4' },
      { name: 'Social Media & Blogs', percent: 18, color: '#10B981' },
      { name: 'Referrals & Affiliates', percent: 12, color: '#F59E0B' }
    ];

    container.innerHTML = sources.map(s => `
      <div class="traffic-item" style="margin-bottom:14px">
        <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:13px; color:#E2E8F0">
          <span>${s.name}</span>
          <strong>${s.percent}%</strong>
        </div>
        <div style="background:rgba(255,255,255,0.06); height:8px; border-radius:4px; overflow:hidden">
          <div style="background:${s.color}; width:${s.percent}%; height:100%"></div>
        </div>
      </div>
    `).join('');
  }

  // -------------------------------------------------------------
  // SETTINGS LISTENERS
  // -------------------------------------------------------------
  function initSettingsListeners() {
    const btnSaveGen = document.getElementById('btn-save-general');
    const btnSaveNotif = document.getElementById('btn-save-notif');
    const btnChangePass = document.getElementById('btn-change-password');
    const btnRevealProd = document.getElementById('btn-reveal-prod');
    const btnRevealTest = document.getElementById('btn-reveal-test');

    if (btnSaveGen) btnSaveGen.addEventListener('click', () => showToast('General settings saved!', 'success'));
    if (btnSaveNotif) btnSaveNotif.addEventListener('click', () => showToast('Notification preferences updated!', 'success'));
    if (btnChangePass) {
      btnChangePass.addEventListener('click', () => {
        document.getElementById('setting-current-pass').value = '';
        document.getElementById('setting-new-pass').value = '';
        document.getElementById('setting-confirm-pass').value = '';
        showToast('Password updated successfully!', 'success');
      });
    }

    if (btnRevealProd) {
      btnRevealProd.addEventListener('click', () => {
        const keyEl = document.getElementById('api-key-prod');
        if (keyEl.textContent.includes('••••')) {
          keyEl.textContent = 'sw_live_98a7f23c10b24e12';
          btnRevealProd.textContent = 'Hide';
        } else {
          keyEl.textContent = 'sw_live_••••••••••••••••';
          btnRevealProd.textContent = 'Reveal';
        }
      });
    }

    if (btnRevealTest) {
      btnRevealTest.addEventListener('click', () => {
        const keyEl = document.getElementById('api-key-test');
        if (keyEl.textContent.includes('••••')) {
          keyEl.textContent = 'sw_test_4718ab91c83d29ef';
          btnRevealTest.textContent = 'Hide';
        } else {
          keyEl.textContent = 'sw_test_••••••••••••••••';
          btnRevealTest.textContent = 'Reveal';
        }
      });
    }
  }

  // Helper Utilities
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
});
