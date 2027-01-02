'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { signOut } from 'next-auth/react';
import {
  DigitalProductsAdminPanel,
  type AdminDigitalCategory,
  type AdminDigitalOrder,
  type AdminDigitalProduct,
} from './DigitalProductsAdmin';
import { TrendsAdminPanel } from './TrendsAdmin';

type Tab =
  | 'overview'
  | 'blogs'
  | 'categories'
  | 'services'
  | 'digital-products'
  | 'digital-categories'
  | 'digital-orders'
  | 'trends'
  | 'messages'
  | 'orders'
  | 'users';

interface AdminService {
  id: string;
  name: string;
  tagline: string;
  category: string;
  categoryLabel: string;
  description: string;
  features: string[];
  tech: string[];
  rating: number;
  clients: number;
  featured: boolean;
}

interface AdminCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string;
  postCount: number;
}

interface AdminBlog {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverIcon: string;
  coverImage: string | null;
  category: string;
  categoryId: string | null;
  tags: string[];
  authorName: string;
  authorRole: string;
  readTime: string;
  published: boolean;
  featured: boolean;
  createdAt: string;
}

interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  status: string;
}

interface AdminUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  plan: string;
  status: string;
  company: string | null;
  country: string | null;
  phone: string | null;
  joined: string | null;
}

interface AdminOrder {
  id: string;
  clientName: string;
  clientEmail: string;
  serviceId: string | null;
  serviceName: string;
  plan: string;
  amount: string;
  date: string;
  status: string;
}

const emptyBlogForm = {
  id: '',
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  coverIcon: '📝',
  coverImage: '',
  categoryId: '',
  tagsText: '',
  authorName: 'Quasim Ali',
  authorRole: 'Founder & CEO',
  readTime: '5 min read',
  published: true,
  featured: false,
};

const emptyServiceForm = {
  editing: false,
  id: '',
  name: '',
  tagline: '',
  category: 'ai-ml',
  categoryLabel: 'AI & RAG',
  description: '',
  featuresText: '',
  techText: '',
  rating: '4.9',
  featured: true,
};

const emptyCategoryForm = {
  id: '',
  slug: '',
  name: '',
  icon: '📂',
  description: '',
};

const emptyOrderForm = {
  id: '',
  clientName: '',
  clientEmail: '',
  serviceName: '',
  plan: 'Growth Solution',
  amount: 'Custom Quote',
  status: 'pending',
};

const TAB_META: Record<Tab, { title: string; subtitle: string }> = {
  overview: { title: 'Dashboard', subtitle: 'Summary of content, inquiries, orders, and users' },
  blogs: { title: 'Blog Posts', subtitle: 'Create, edit, publish, and manage articles' },
  categories: { title: 'Categories', subtitle: 'Organize blog topics and slugs' },
  services: { title: 'Services', subtitle: 'Manage agency offerings displayed on the site' },
  'digital-products': {
    title: 'Digital Products',
    subtitle: 'Manage eBooks, PPT decks, Reels bundles, templates & kits',
  },
  'digital-categories': {
    title: 'Product Categories',
    subtitle: 'Organize storefront categories and sort order',
  },
  'digital-orders': {
    title: 'Digital Orders',
    subtitle: 'Review and fulfill digital product orders',
  },
  trends: {
    title: 'Trends Hub',
    subtitle: 'Import Google Trends US/India CSV exports for /trends',
  },
  messages: { title: 'Messages', subtitle: 'Review and track customer contact inquiries' },
  orders: { title: 'Orders & Quotes', subtitle: 'Create, update, and track client engagements' },
  users: { title: 'Users & Roles', subtitle: 'Manage customer and administrator accounts' },
};

export function AdminDashboard({
  adminEmail,
  initialServices,
  initialBlogs,
  initialCategories,
  initialMessages,
  initialUsers,
  initialOrders,
  initialDigitalProducts,
  initialDigitalCategories,
  initialDigitalOrders,
}: {
  adminEmail: string;
  initialServices: AdminService[];
  initialBlogs: AdminBlog[];
  initialCategories: AdminCategory[];
  initialMessages: AdminMessage[];
  initialUsers: AdminUser[];
  initialOrders: AdminOrder[];
  initialDigitalProducts: AdminDigitalProduct[];
  initialDigitalCategories: AdminDigitalCategory[];
  initialDigitalOrders: AdminDigitalOrder[];
}) {
  const [tab, setTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [services, setServices] = useState<AdminService[]>(initialServices);
  const [blogs, setBlogs] = useState<AdminBlog[]>(initialBlogs);
  const [categories, setCategories] = useState<AdminCategory[]>(initialCategories);
  const [messages, setMessages] = useState<AdminMessage[]>(initialMessages);
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [digitalProducts, setDigitalProducts] =
    useState<AdminDigitalProduct[]>(initialDigitalProducts);
  const [digitalCategories, setDigitalCategories] =
    useState<AdminDigitalCategory[]>(initialDigitalCategories);
  const [digitalOrders, setDigitalOrders] = useState<AdminDigitalOrder[]>(initialDigitalOrders);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const [blogForm, setBlogForm] = useState(emptyBlogForm);
  const [serviceForm, setServiceForm] = useState(emptyServiceForm);
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [orderForm, setOrderForm] = useState(emptyOrderForm);

  const [blogSearch, setBlogSearch] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'read' | 'replied'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  const unreadCount = messages.filter((m) => m.status === 'unread').length;
  const publishedBlogsCount = blogs.filter((b) => b.published).length;

  function flash(type: 'success' | 'error', text: string) {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4000);
  }

  function switchTab(next: Tab) {
    setTab(next);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------------- BLOG CRUD ----------------
  async function handleSaveBlog(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        slug: blogForm.slug.trim(),
        title: blogForm.title.trim(),
        excerpt: blogForm.excerpt.trim(),
        content: blogForm.content.trim(),
        coverIcon: blogForm.coverIcon.trim() || '📝',
        coverImage: blogForm.coverImage.trim(),
        categoryId: blogForm.categoryId || undefined,
        tags: blogForm.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        authorName: blogForm.authorName.trim(),
        authorRole: blogForm.authorRole.trim(),
        readTime: blogForm.readTime.trim(),
        published: blogForm.published,
        featured: blogForm.featured,
      };

      const isEdit = Boolean(blogForm.id);
      const res = await fetch(isEdit ? `/api/admin/blogs/${blogForm.id}` : '/api/admin/blogs', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'Failed to save blog post.');
        return;
      }

      if (isEdit) {
        setBlogs((prev) => prev.map((b) => (b.id === blogForm.id ? data.data : b)));
        flash('success', 'Blog post updated.');
      } else {
        setBlogs((prev) => [data.data, ...prev]);
        flash('success', 'Blog post created.');
      }
      setBlogForm(emptyBlogForm);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteBlog(id: string) {
    if (!confirm('Delete this blog post permanently?')) return;
    const res = await fetch(`/api/admin/blogs/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      flash('success', 'Blog post deleted.');
    } else {
      flash('error', data.message || 'Could not delete post.');
    }
  }

  async function handleToggleBlogPublish(post: AdminBlog) {
    const res = await fetch(`/api/admin/blogs/${post.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverIcon: post.coverIcon,
        coverImage: post.coverImage || '',
        categoryId: post.categoryId || undefined,
        tags: post.tags || [],
        authorName: post.authorName,
        authorRole: post.authorRole,
        readTime: post.readTime,
        published: !post.published,
        featured: post.featured,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setBlogs((prev) => prev.map((b) => (b.id === post.id ? data.data : b)));
      flash('success', !post.published ? 'Post published.' : 'Post moved to drafts.');
    } else {
      flash('error', data.message || 'Failed to update status.');
    }
  }

  function startEditBlog(post: AdminBlog) {
    setBlogForm({
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      coverIcon: post.coverIcon,
      coverImage: post.coverImage || '',
      categoryId: post.categoryId || '',
      tagsText: (post.tags || []).join(', '),
      authorName: post.authorName,
      authorRole: post.authorRole,
      readTime: post.readTime,
      published: post.published,
      featured: post.featured,
    });
    switchTab('blogs');
  }

  // ---------------- CATEGORIES CRUD ----------------
  async function handleSaveCategory(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const isEdit = Boolean(categoryForm.id);
      const res = await fetch(
        isEdit ? `/api/admin/blog-categories/${categoryForm.id}` : '/api/admin/blog-categories',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: categoryForm.name.trim(),
            slug: categoryForm.slug.trim(),
            icon: categoryForm.icon.trim() || '📂',
            description: categoryForm.description.trim(),
          }),
        }
      );
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'Failed to save category.');
        return;
      }

      const mapped: AdminCategory = {
        id: data.data.id,
        slug: data.data.slug,
        name: data.data.name,
        description: data.data.description,
        icon: data.data.icon,
        postCount: data.data._count?.posts ?? 0,
      };

      if (isEdit) {
        setCategories((prev) => prev.map((c) => (c.id === categoryForm.id ? mapped : c)));
        flash('success', 'Category updated.');
      } else {
        setCategories((prev) => [...prev, mapped]);
        flash('success', 'Category created.');
      }
      setCategoryForm(emptyCategoryForm);
    } finally {
      setBusy(false);
    }
  }

  function startEditCategory(cat: AdminCategory) {
    setCategoryForm({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      icon: cat.icon,
      description: cat.description || '',
    });
    switchTab('categories');
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm('Delete this category? Posts in it will remain uncategorized.')) return;
    const res = await fetch(`/api/admin/blog-categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      flash('success', 'Category deleted.');
    } else {
      flash('error', data.message || 'Could not delete category.');
    }
  }

  // ---------------- SERVICES CRUD ----------------
  async function handleSaveService(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        id: serviceForm.id.trim(),
        name: serviceForm.name.trim(),
        tagline: serviceForm.tagline.trim(),
        category: serviceForm.category.trim(),
        categoryLabel: serviceForm.categoryLabel.trim(),
        description: serviceForm.description.trim(),
        features: serviceForm.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        tech: serviceForm.techText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        rating: parseFloat(serviceForm.rating) || 4.8,
        featured: serviceForm.featured,
      };

      const res = await fetch(
        serviceForm.editing ? `/api/admin/services/${serviceForm.id}` : '/api/admin/services',
        {
          method: serviceForm.editing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'Failed to save service.');
        return;
      }

      if (serviceForm.editing) {
        setServices((prev) => prev.map((s) => (s.id === serviceForm.id ? data.data : s)));
        flash('success', 'Service updated.');
      } else {
        setServices((prev) => [data.data, ...prev]);
        flash('success', 'Service created.');
      }
      setServiceForm(emptyServiceForm);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteService(id: string) {
    if (!confirm('Delete this service permanently?')) return;
    const res = await fetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setServices((prev) => prev.filter((s) => s.id !== id));
      flash('success', 'Service deleted.');
    } else {
      flash('error', data.message || 'Could not delete service.');
    }
  }

  function startEditService(svc: AdminService) {
    setServiceForm({
      editing: true,
      id: svc.id,
      name: svc.name,
      tagline: svc.tagline,
      category: svc.category,
      categoryLabel: svc.categoryLabel,
      description: svc.description,
      featuresText: (svc.features || []).join('\n'),
      techText: (svc.tech || []).join(', '),
      rating: String(svc.rating),
      featured: svc.featured,
    });
    switchTab('services');
  }

  // ---------------- MESSAGES CRUD ----------------
  async function handleMessageStatus(id: string, status: 'unread' | 'read' | 'replied') {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (data.success) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      flash('success', `Message marked as ${status}.`);
    } else {
      flash('error', data.message || 'Could not update message.');
    }
  }

  async function handleDeleteMessage(id: string) {
    if (!confirm('Delete this message?')) return;
    const res = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      flash('success', 'Message deleted.');
    } else {
      flash('error', data.message || 'Could not delete message.');
    }
  }

  // ---------------- USERS CRUD ----------------
  async function handleUserUpdate(
    id: string,
    patch: { role?: 'CUSTOMER' | 'ADMIN'; status?: 'Active' | 'Pending' | 'Suspended'; plan?: string }
  ) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (data.success) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...data.data } : u)));
      flash('success', 'User updated.');
    } else {
      flash('error', data.message || 'Could not update user.');
    }
  }

  async function handleDeleteUser(u: AdminUser) {
    if (!confirm(`Delete user "${u.email}" permanently?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      flash('success', 'User deleted.');
    } else {
      flash('error', data.message || 'Could not delete user.');
    }
  }

  // ---------------- ORDERS CRUD ----------------
  async function handleSaveOrder(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const isEdit = Boolean(orderForm.id);
      const payload = {
        clientName: orderForm.clientName.trim(),
        clientEmail: orderForm.clientEmail.trim(),
        serviceName: orderForm.serviceName.trim(),
        plan: orderForm.plan.trim(),
        amount: orderForm.amount.trim(),
        status: orderForm.status as 'pending' | 'processing' | 'completed' | 'cancelled',
      };

      const res = await fetch(isEdit ? `/api/admin/orders/${orderForm.id}` : '/api/admin/orders', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'Could not save order.');
        return;
      }

      if (isEdit) {
        setOrders((prev) => prev.map((o) => (o.id === orderForm.id ? data.data : o)));
        flash('success', 'Order updated.');
      } else {
        setOrders((prev) => [data.data, ...prev]);
        flash('success', 'Order created.');
      }
      setOrderForm(emptyOrderForm);
    } finally {
      setBusy(false);
    }
  }

  function startEditOrder(o: AdminOrder) {
    setOrderForm({
      id: o.id,
      clientName: o.clientName,
      clientEmail: o.clientEmail,
      serviceName: o.serviceName,
      plan: o.plan,
      amount: o.amount,
      status: o.status,
    });
    switchTab('orders');
  }

  async function handleOrderStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (data.success) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      flash('success', 'Order status updated.');
    }
  }

  async function handleDeleteOrder(id: string) {
    if (!confirm('Delete this order?')) return;
    const res = await fetch(`/api/admin/orders/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setOrders((prev) => prev.filter((o) => o.id !== id));
      flash('success', 'Order deleted.');
    }
  }

  const navGroups: {
    label: string;
    items: { id: Tab; icon: string; label: string; count?: number; alert?: boolean }[];
  }[] = [
    {
      label: 'Main',
      items: [{ id: 'overview', icon: '📊', label: 'Dashboard' }],
    },
    {
      label: 'Content',
      items: [
        { id: 'blogs', icon: '📝', label: 'Blog Posts', count: blogs.length },
        { id: 'categories', icon: '🏷️', label: 'Categories', count: categories.length },
        { id: 'services', icon: '⚙️', label: 'Services', count: services.length },
      ],
    },
    {
      label: 'Digital Store',
      items: [
        {
          id: 'digital-products',
          icon: '🛍️',
          label: 'Digital Products',
          count: digitalProducts.length,
        },
        {
          id: 'digital-categories',
          icon: '📚',
          label: 'Product Categories',
          count: digitalCategories.length,
        },
        {
          id: 'digital-orders',
          icon: '💳',
          label: 'Digital Orders',
          count: digitalOrders.length,
        },
        {
          id: 'trends',
          icon: '📈',
          label: 'Trends Hub',
        },
      ],
    },
    {
      label: 'Business',
      items: [
        {
          id: 'messages',
          icon: '✉️',
          label: 'Messages',
          count: unreadCount > 0 ? unreadCount : messages.length,
          alert: unreadCount > 0,
        },
        { id: 'orders', icon: '📦', label: 'Orders', count: orders.length },
      ],
    },
    {
      label: 'System',
      items: [{ id: 'users', icon: '👥', label: 'Users', count: users.length }],
    },
  ];

  const filteredBlogs = blogs.filter(
    (b) =>
      b.title.toLowerCase().includes(blogSearch.toLowerCase()) ||
      b.slug.toLowerCase().includes(blogSearch.toLowerCase()) ||
      b.category.toLowerCase().includes(blogSearch.toLowerCase())
  );

  const filteredServices = services.filter(
    (s) =>
      s.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
      s.id.toLowerCase().includes(serviceSearch.toLowerCase()) ||
      s.categoryLabel.toLowerCase().includes(serviceSearch.toLowerCase())
  );

  const filteredMessages = messages.filter((m) =>
    messageFilter === 'all' ? true : m.status === messageFilter
  );

  const filteredOrders = orders.filter(
    (o) =>
      o.clientName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.clientEmail.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.serviceName.toLowerCase().includes(orderSearch.toLowerCase())
  );

  const filteredUsers = users.filter(
    (u) =>
      (u.name || '').toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  const activeMeta = TAB_META[tab];

  return (
    <div className="admin-shell">
      {/* Mobile Backdrop */}
      <div
        className={`admin-backdrop${sidebarOpen ? ' open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Left Vertical Sidebar */}
      <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Admin navigation">
        <div className="admin-sidebar-brand">
          <img
            src="/brand/logo-header-dark.svg"
            alt="NaazTech Solutions"
            width={152}
            height={34}
            style={{ height: 30, width: 'auto', display: 'block' }}
          />
          <span className="admin-sidebar-tag">Admin</span>
        </div>

        <nav className="admin-sidebar-nav">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="admin-nav-section-label">{group.label}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-btn${tab === item.id ? ' active' : ''}`}
                  onClick={() => switchTab(item.id)}
                >
                  <span className="admin-nav-btn-left">
                    <span className="admin-nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span className={`admin-nav-count${item.alert ? ' alert' : ''}`}>
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-user">
            <div className="admin-sidebar-user-name">Administrator</div>
            <div className="admin-sidebar-user-email">{adminEmail}</div>
          </div>
          <div className="admin-sidebar-actions">
            <Link href="/" target="_blank" className="admin-sidebar-link">
              View Site ↗
            </Link>
            <button
              type="button"
              className="admin-sidebar-signout"
              onClick={() => signOut({ callbackUrl: '/admin' })}
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              aria-label="Open menu"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              ☰
            </button>
            <div>
              <h1 className="admin-topbar-title">{activeMeta.title}</h1>
              <p className="admin-topbar-sub">{activeMeta.subtitle}</p>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              type="button"
              className="admin-btn admin-btn-secondary admin-btn-sm"
              onClick={() => switchTab('blogs')}
            >
              + New Blog
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-primary admin-btn-sm"
              onClick={() => switchTab('services')}
            >
              + New Service
            </button>
          </div>
        </header>

        <div className="admin-content">
          {notice && <div className={`admin-toast ${notice.type}`}>{notice.text}</div>}

          {/* ========== DASHBOARD OVERVIEW ========== */}
          {tab === 'overview' && (
            <>
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card" onClick={() => switchTab('services')}>
                  <div className="admin-kpi-label">Services</div>
                  <div className="admin-kpi-value" style={{ color: '#2563eb' }}>
                    {services.length}
                  </div>
                </div>
                <div className="admin-kpi-card" onClick={() => switchTab('blogs')}>
                  <div className="admin-kpi-label">Published Blogs</div>
                  <div className="admin-kpi-value" style={{ color: '#059669' }}>
                    {publishedBlogsCount} / {blogs.length}
                  </div>
                </div>
                <div className="admin-kpi-card" onClick={() => switchTab('categories')}>
                  <div className="admin-kpi-label">Categories</div>
                  <div className="admin-kpi-value" style={{ color: '#0891b2' }}>
                    {categories.length}
                  </div>
                </div>
                <div className="admin-kpi-card" onClick={() => switchTab('messages')}>
                  <div className="admin-kpi-label">Unread Messages</div>
                  <div className="admin-kpi-value" style={{ color: '#d97706' }}>
                    {unreadCount}
                  </div>
                </div>
                <div className="admin-kpi-card" onClick={() => switchTab('orders')}>
                  <div className="admin-kpi-label">Orders</div>
                  <div className="admin-kpi-value" style={{ color: '#7c3aed' }}>
                    {orders.length}
                  </div>
                </div>
                <div className="admin-kpi-card" onClick={() => switchTab('users')}>
                  <div className="admin-kpi-label">Users</div>
                  <div className="admin-kpi-value" style={{ color: '#0f172a' }}>
                    {users.length}
                  </div>
                </div>
              </div>

              <div className="admin-two-col">
                <div className="admin-panel">
                  <div className="admin-panel-header">
                    <h2 className="admin-panel-title">Recent Messages</h2>
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      onClick={() => switchTab('messages')}
                    >
                      Manage →
                    </button>
                  </div>
                  {messages.length === 0 ? (
                    <p className="admin-muted">No messages yet.</p>
                  ) : (
                    messages.slice(0, 5).map((m) => (
                      <div
                        key={m.id}
                        style={{
                          padding: '10px 0',
                          borderBottom: '1px solid #f1f5f9',
                          fontSize: '0.86rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <strong>{m.name}</strong>
                          <span
                            className={`admin-pill ${
                              m.status === 'unread'
                                ? 'admin-pill-amber'
                                : m.status === 'replied'
                                ? 'admin-pill-green'
                                : 'admin-pill-slate'
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <div className="admin-muted">{m.subject}</div>
                      </div>
                    ))
                  )}
                </div>

                <div className="admin-panel">
                  <div className="admin-panel-header">
                    <h2 className="admin-panel-title">Recent Orders</h2>
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      onClick={() => switchTab('orders')}
                    >
                      Manage →
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="admin-muted">No orders yet.</p>
                  ) : (
                    orders.slice(0, 5).map((o) => (
                      <div
                        key={o.id}
                        style={{
                          padding: '10px 0',
                          borderBottom: '1px solid #f1f5f9',
                          fontSize: '0.86rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <strong>{o.clientName}</strong>
                          <span
                            className={`admin-pill ${
                              o.status === 'completed'
                                ? 'admin-pill-green'
                                : o.status === 'processing'
                                ? 'admin-pill-blue'
                                : o.status === 'cancelled'
                                ? 'admin-pill-red'
                                : 'admin-pill-amber'
                            }`}
                          >
                            {o.status}
                          </span>
                        </div>
                        <div className="admin-muted">
                          {o.serviceName} · {o.plan} · {o.amount}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {/* ========== BLOG POSTS CRUD ========== */}
          {tab === 'blogs' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h2 className="admin-panel-title">
                    {blogForm.id ? 'Edit Blog Post' : 'Create New Blog Post'}
                  </h2>
                  {blogForm.id && (
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      onClick={() => setBlogForm(emptyBlogForm)}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <form onSubmit={handleSaveBlog}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Title *</label>
                      <input
                        className="form-input"
                        required
                        value={blogForm.title}
                        onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                        placeholder="How to Build Scalable AI Systems"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Slug (URL) *</label>
                      <input
                        className="form-input"
                        required
                        value={blogForm.slug}
                        onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                        placeholder="how-to-build-scalable-ai-systems"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select
                        className="form-select"
                        value={blogForm.categoryId}
                        onChange={(e) => setBlogForm({ ...blogForm, categoryId: e.target.value })}
                      >
                        <option value="">Select category...</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.icon} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Feature Image URL</label>
                      <input
                        className="form-input"
                        value={blogForm.coverImage}
                        onChange={(e) => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                        placeholder="/images/blogs/rag-pipelines.svg"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Author Name</label>
                      <input
                        className="form-input"
                        value={blogForm.authorName}
                        onChange={(e) => setBlogForm({ ...blogForm, authorName: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Author Role</label>
                      <input
                        className="form-input"
                        value={blogForm.authorRole}
                        onChange={(e) => setBlogForm({ ...blogForm, authorRole: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Tags (comma separated)</label>
                      <input
                        className="form-input"
                        value={blogForm.tagsText}
                        onChange={(e) => setBlogForm({ ...blogForm, tagsText: e.target.value })}
                        placeholder="AI, RAG, Next.js, PostgreSQL"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Icon &amp; Read Time</label>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          className="form-input"
                          style={{ width: 64 }}
                          value={blogForm.coverIcon}
                          onChange={(e) => setBlogForm({ ...blogForm, coverIcon: e.target.value })}
                        />
                        <input
                          className="form-input"
                          value={blogForm.readTime}
                          onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                          placeholder="5 min read"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Excerpt *</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: 68 }}
                      required
                      value={blogForm.excerpt}
                      onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Content (Markdown) *</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: 150 }}
                      required
                      value={blogForm.content}
                      onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 20, marginBottom: 16, flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
                      <input
                        type="checkbox"
                        checked={blogForm.published}
                        onChange={(e) => setBlogForm({ ...blogForm, published: e.target.checked })}
                      />
                      Published
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
                      <input
                        type="checkbox"
                        checked={blogForm.featured}
                        onChange={(e) => setBlogForm({ ...blogForm, featured: e.target.checked })}
                      />
                      Featured
                    </label>
                  </div>
                  <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
                    {blogForm.id ? 'Update Blog Post' : 'Create Blog Post'}
                  </button>
                </form>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h3 className="admin-panel-title">All Blog Posts ({filteredBlogs.length})</h3>
                  <input
                    className="admin-search"
                    placeholder="Search posts..."
                    value={blogSearch}
                    onChange={(e) => setBlogSearch(e.target.value)}
                  />
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBlogs.map((post) => (
                        <tr key={post.id}>
                          <td>
                            <strong>{post.title}</strong>
                            <div className="admin-muted">
                              /{post.slug} · {post.authorName}
                            </div>
                          </td>
                          <td>{post.category}</td>
                          <td>
                            <button
                              type="button"
                              className={`admin-pill ${post.published ? 'admin-pill-green' : 'admin-pill-amber'}`}
                              style={{ border: 'none', cursor: 'pointer' }}
                              onClick={() => handleToggleBlogPublish(post)}
                              title="Click to toggle Published/Draft"
                            >
                              {post.published ? 'Published' : 'Draft'}
                            </button>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <Link
                                href={`/blogs/${post.slug}`}
                                target="_blank"
                                className="admin-btn admin-btn-secondary admin-btn-sm"
                              >
                                View
                              </Link>
                              <button
                                type="button"
                                className="admin-btn admin-btn-secondary admin-btn-sm"
                                onClick={() => startEditBlog(post)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="admin-btn admin-btn-danger admin-btn-sm"
                                onClick={() => handleDeleteBlog(post.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========== CATEGORIES CRUD ========== */}
          {tab === 'categories' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h2 className="admin-panel-title">
                    {categoryForm.id ? 'Edit Category' : 'Add Blog Category'}
                  </h2>
                  {categoryForm.id && (
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      onClick={() => setCategoryForm(emptyCategoryForm)}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <form onSubmit={handleSaveCategory}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Name *</label>
                      <input
                        className="form-input"
                        required
                        value={categoryForm.name}
                        onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                        placeholder="Machine Learning"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Slug *</label>
                      <input
                        className="form-input"
                        required
                        value={categoryForm.slug}
                        onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                        placeholder="machine-learning"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Icon</label>
                      <input
                        className="form-input"
                        value={categoryForm.icon}
                        onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <input
                        className="form-input"
                        value={categoryForm.description}
                        onChange={(e) =>
                          setCategoryForm({ ...categoryForm, description: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
                    {categoryForm.id ? 'Update Category' : 'Create Category'}
                  </button>
                </form>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h3 className="admin-panel-title">All Categories ({categories.length})</h3>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Slug</th>
                        <th>Posts</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat) => (
                        <tr key={cat.id}>
                          <td>
                            {cat.icon} <strong>{cat.name}</strong>
                            {cat.description && <div className="admin-muted">{cat.description}</div>}
                          </td>
                          <td>{cat.slug}</td>
                          <td>{cat.postCount}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <Link
                                href={`/blogs/category/${cat.slug}`}
                                target="_blank"
                                className="admin-btn admin-btn-secondary admin-btn-sm"
                              >
                                View
                              </Link>
                              <button
                                type="button"
                                className="admin-btn admin-btn-secondary admin-btn-sm"
                                onClick={() => startEditCategory(cat)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="admin-btn admin-btn-danger admin-btn-sm"
                                onClick={() => handleDeleteCategory(cat.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========== SERVICES CRUD ========== */}
          {tab === 'services' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h2 className="admin-panel-title">
                    {serviceForm.editing ? 'Edit Service' : 'Create New Service'}
                  </h2>
                  {serviceForm.editing && (
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      onClick={() => setServiceForm(emptyServiceForm)}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <form onSubmit={handleSaveService}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Slug ID *</label>
                      <input
                        className="form-input"
                        required
                        disabled={serviceForm.editing}
                        value={serviceForm.id}
                        onChange={(e) => setServiceForm({ ...serviceForm, id: e.target.value })}
                        placeholder="ai-voice-agents"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Name *</label>
                      <input
                        className="form-input"
                        required
                        value={serviceForm.name}
                        onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tagline *</label>
                    <input
                      className="form-input"
                      required
                      value={serviceForm.tagline}
                      onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Category Key</label>
                      <select
                        className="form-select"
                        value={serviceForm.category}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, category: e.target.value })
                        }
                      >
                        <option value="ai-ml">ai-ml</option>
                        <option value="mobile-web">mobile-web</option>
                        <option value="saas">saas</option>
                        <option value="cloud-devops">cloud-devops</option>
                        <option value="ecommerce">ecommerce</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category Label</label>
                      <input
                        className="form-input"
                        value={serviceForm.categoryLabel}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, categoryLabel: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description *</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: 88 }}
                      required
                      value={serviceForm.description}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, description: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Features (one per line)</label>
                      <textarea
                        className="form-textarea"
                        style={{ minHeight: 88 }}
                        value={serviceForm.featuresText}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, featuresText: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Tech Stack (comma separated)</label>
                      <input
                        className="form-input"
                        value={serviceForm.techText}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, techText: e.target.value })
                        }
                        placeholder="Next.js, PostgreSQL, Python"
                      />
                      <label className="form-label" style={{ marginTop: 12 }}>
                        Rating (0–5)
                      </label>
                      <input
                        className="form-input"
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        value={serviceForm.rating}
                        onChange={(e) => setServiceForm({ ...serviceForm, rating: e.target.value })}
                      />
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <input
                      type="checkbox"
                      checked={serviceForm.featured}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, featured: e.target.checked })
                      }
                    />
                    Featured on Home Page
                  </label>
                  <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
                    {serviceForm.editing ? 'Update Service' : 'Create Service'}
                  </button>
                </form>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h3 className="admin-panel-title">All Services ({filteredServices.length})</h3>
                  <input
                    className="admin-search"
                    placeholder="Search services..."
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                  />
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Category</th>
                        <th>Rating</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredServices.map((svc) => (
                        <tr key={svc.id}>
                          <td>
                            <strong>{svc.name}</strong>
                            <div className="admin-muted">/{svc.id}</div>
                          </td>
                          <td>{svc.categoryLabel}</td>
                          <td>★ {svc.rating}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <Link
                                href={`/services/${svc.id}`}
                                target="_blank"
                                className="admin-btn admin-btn-secondary admin-btn-sm"
                              >
                                View
                              </Link>
                              <button
                                type="button"
                                className="admin-btn admin-btn-secondary admin-btn-sm"
                                onClick={() => startEditService(svc)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="admin-btn admin-btn-danger admin-btn-sm"
                                onClick={() => handleDeleteService(svc.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========== DIGITAL PRODUCTS / CATEGORIES / ORDERS ========== */}
          {(tab === 'digital-products' ||
            tab === 'digital-categories' ||
            tab === 'digital-orders') && (
            <DigitalProductsAdminPanel
              mode={tab}
              products={digitalProducts}
              setProducts={setDigitalProducts}
              categories={digitalCategories}
              setCategories={setDigitalCategories}
              orders={digitalOrders}
              setOrders={setDigitalOrders}
              flash={flash}
            />
          )}

          {/* ========== TRENDS HUB CSV IMPORT ========== */}
          {tab === 'trends' && <TrendsAdminPanel flash={flash} />}

          {/* ========== MESSAGES CRUD ========== */}
          {tab === 'messages' && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <h2 className="admin-panel-title">
                  Contact Messages ({filteredMessages.length})
                </h2>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {(['all', 'unread', 'read', 'replied'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`admin-btn admin-btn-sm ${
                        messageFilter === status ? 'admin-btn-primary' : 'admin-btn-secondary'
                      }`}
                      onClick={() => setMessageFilter(status)}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              {filteredMessages.length === 0 ? (
                <p className="admin-muted">No messages match this filter.</p>
              ) : (
                <div style={{ display: 'grid', gap: 14 }}>
                  {filteredMessages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        padding: 16,
                        border: '1px solid #e2e8f0',
                        borderRadius: 10,
                        background: m.status === 'unread' ? '#f8fafc' : '#ffffff',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 8,
                          marginBottom: 6,
                        }}
                      >
                        <div>
                          <strong>{m.name}</strong> ·{' '}
                          <span className="admin-muted">{m.email}</span>
                        </div>
                        <span
                          className={`admin-pill ${
                            m.status === 'unread'
                              ? 'admin-pill-amber'
                              : m.status === 'replied'
                              ? 'admin-pill-green'
                              : 'admin-pill-slate'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 6 }}>
                        {m.subject}
                      </div>
                      <p
                        style={{
                          fontSize: '0.86rem',
                          color: '#334155',
                          marginBottom: 12,
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        {m.message}
                      </p>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className="admin-muted" style={{ marginRight: 'auto' }}>
                          {m.date}
                        </span>
                        {m.status !== 'unread' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn-secondary admin-btn-sm"
                            onClick={() => handleMessageStatus(m.id, 'unread')}
                          >
                            Mark Unread
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() => handleMessageStatus(m.id, 'read')}
                        >
                          Mark Read
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() => handleMessageStatus(m.id, 'replied')}
                        >
                          Mark Replied
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => handleDeleteMessage(m.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========== ORDERS CRUD ========== */}
          {tab === 'orders' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h2 className="admin-panel-title">
                    {orderForm.id ? 'Edit Order / Proposal' : 'Create Order / Proposal'}
                  </h2>
                  {orderForm.id && (
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      onClick={() => setOrderForm(emptyOrderForm)}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <form onSubmit={handleSaveOrder}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Client Name *</label>
                      <input
                        className="form-input"
                        required
                        value={orderForm.clientName}
                        onChange={(e) => setOrderForm({ ...orderForm, clientName: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Client Email *</label>
                      <input
                        className="form-input"
                        type="email"
                        required
                        value={orderForm.clientEmail}
                        onChange={(e) =>
                          setOrderForm({ ...orderForm, clientEmail: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Service Name *</label>
                      <input
                        className="form-input"
                        required
                        value={orderForm.serviceName}
                        onChange={(e) =>
                          setOrderForm({ ...orderForm, serviceName: e.target.value })
                        }
                        placeholder="Custom AI & RAG Pipeline Development"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Plan, Amount &amp; Status</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                        <input
                          className="form-input"
                          value={orderForm.plan}
                          onChange={(e) => setOrderForm({ ...orderForm, plan: e.target.value })}
                          placeholder="Plan"
                        />
                        <input
                          className="form-input"
                          value={orderForm.amount}
                          onChange={(e) => setOrderForm({ ...orderForm, amount: e.target.value })}
                          placeholder="Amount"
                        />
                        <select
                          className="form-select"
                          value={orderForm.status}
                          onChange={(e) => setOrderForm({ ...orderForm, status: e.target.value })}
                        >
                          <option value="pending">pending</option>
                          <option value="processing">processing</option>
                          <option value="completed">completed</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
                    {orderForm.id ? 'Update Order' : 'Create Order'}
                  </button>
                </form>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h3 className="admin-panel-title">All Orders ({filteredOrders.length})</h3>
                  <input
                    className="admin-search"
                    placeholder="Search orders..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Client</th>
                        <th>Service</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <strong>{o.clientName}</strong>
                            <div className="admin-muted">{o.clientEmail}</div>
                          </td>
                          <td>
                            {o.serviceName}
                            <div className="admin-muted">
                              {o.plan} · {o.amount}
                            </div>
                          </td>
                          <td>
                            <select
                              className="admin-select-sm"
                              value={o.status}
                              onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                            >
                              <option value="pending">pending</option>
                              <option value="processing">processing</option>
                              <option value="completed">completed</option>
                              <option value="cancelled">cancelled</option>
                            </select>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="admin-btn admin-btn-secondary admin-btn-sm"
                                onClick={() => startEditOrder(o)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="admin-btn admin-btn-danger admin-btn-sm"
                                onClick={() => handleDeleteOrder(o.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========== USERS CRUD ========== */}
          {tab === 'users' && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <h2 className="admin-panel-title">Users ({filteredUsers.length})</h2>
                <input
                  className="admin-search"
                  placeholder="Search users..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Plan</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name || 'Unnamed'}</strong>
                          <div className="admin-muted">{u.email}</div>
                        </td>
                        <td>
                          <select
                            className="admin-select-sm"
                            value={u.role}
                            onChange={(e) =>
                              handleUserUpdate(u.id, {
                                role: e.target.value as 'CUSTOMER' | 'ADMIN',
                              })
                            }
                          >
                            <option value="CUSTOMER">CUSTOMER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td>
                          <select
                            className="admin-select-sm"
                            value={u.plan}
                            onChange={(e) => handleUserUpdate(u.id, { plan: e.target.value })}
                          >
                            <option value="starter">starter</option>
                            <option value="business">business</option>
                            <option value="enterprise">enterprise</option>
                          </select>
                        </td>
                        <td>
                          <select
                            className="admin-select-sm"
                            value={u.status}
                            onChange={(e) =>
                              handleUserUpdate(u.id, {
                                status: e.target.value as 'Active' | 'Pending' | 'Suspended',
                              })
                            }
                          >
                            <option value="Active">Active</option>
                            <option value="Pending">Pending</option>
                            <option value="Suspended">Suspended</option>
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger admin-btn-sm"
                            disabled={u.email === adminEmail}
                            title={
                              u.email === adminEmail
                                ? 'Cannot delete active admin account'
                                : 'Delete user'
                            }
                            onClick={() => handleDeleteUser(u)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
