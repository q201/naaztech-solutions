'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { signOut } from 'next-auth/react';

type Tab = 'overview' | 'blogs' | 'categories' | 'services' | 'messages' | 'users' | 'orders';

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
  slug: '',
  name: '',
  icon: '📂',
  description: '',
};

const emptyOrderForm = {
  clientName: '',
  clientEmail: '',
  serviceName: '',
  plan: 'Growth Solution',
  amount: 'Custom Quote',
  status: 'pending',
};

export function AdminDashboard({
  adminEmail,
  initialServices,
  initialBlogs,
  initialCategories,
  initialMessages,
  initialUsers,
  initialOrders,
}: {
  adminEmail: string;
  initialServices: AdminService[];
  initialBlogs: AdminBlog[];
  initialCategories: AdminCategory[];
  initialMessages: AdminMessage[];
  initialUsers: AdminUser[];
  initialOrders: AdminOrder[];
}) {
  const [tab, setTab] = useState<Tab>('overview');
  const [services, setServices] = useState<AdminService[]>(initialServices);
  const [blogs, setBlogs] = useState<AdminBlog[]>(initialBlogs);
  const [categories, setCategories] = useState<AdminCategory[]>(initialCategories);
  const [messages, setMessages] = useState<AdminMessage[]>(initialMessages);
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const [blogForm, setBlogForm] = useState(emptyBlogForm);
  const [serviceForm, setServiceForm] = useState(emptyServiceForm);
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [orderForm, setOrderForm] = useState(emptyOrderForm);

  const unreadCount = messages.filter((m) => m.status === 'unread').length;
  const publishedBlogsCount = blogs.filter((b) => b.published).length;

  function flash(type: 'success' | 'error', text: string) {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4000);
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
    setTab('blogs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------------- CATEGORIES CRUD ----------------
  async function handleCreateCategory(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/blog-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryForm),
      });
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'Failed to create category.');
        return;
      }
      setCategories((prev) => [
        ...prev,
        {
          id: data.data.id,
          slug: data.data.slug,
          name: data.data.name,
          description: data.data.description,
          icon: data.data.icon,
          postCount: data.data._count?.posts ?? 0,
        },
      ]);
      setCategoryForm(emptyCategoryForm);
      flash('success', 'Blog category created.');
    } finally {
      setBusy(false);
    }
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
    setTab('services');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------------- MESSAGES ----------------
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
    }
  }

  async function handleDeleteMessage(id: string) {
    if (!confirm('Delete this message?')) return;
    const res = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      flash('success', 'Message deleted.');
    }
  }

  // ---------------- USERS ----------------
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

  // ---------------- ORDERS ----------------
  async function handleCreateOrder(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderForm),
      });
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'Could not create order.');
        return;
      }
      setOrders((prev) => [data.data, ...prev]);
      setOrderForm(emptyOrderForm);
      flash('success', 'Order created.');
    } finally {
      setBusy(false);
    }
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

  const navItems: { id: Tab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'blogs', label: 'Blog Posts', count: blogs.length },
    { id: 'categories', label: 'Categories', count: categories.length },
    { id: 'services', label: 'Services', count: services.length },
    { id: 'messages', label: 'Messages', count: unreadCount > 0 ? unreadCount : messages.length },
    { id: 'users', label: 'Users', count: users.length },
    { id: 'orders', label: 'Orders', count: orders.length },
  ];

  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 32px)', minHeight: '100vh' }}
    >
      <div className="container">
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <div className="section-eyebrow" style={{ marginBottom: 4 }}>
              Admin Portal
            </div>
            <h1 className="display-md">NaazTech Control Center</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              Signed in as <strong>{adminEmail}</strong>
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/profile" className="btn btn-secondary btn-sm">
              My Profile
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => signOut({ callbackUrl: '/' })}
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Toast / Notice */}
        {notice && (
          <div
            className={notice.type === 'success' ? 'form-success' : 'form-error'}
            style={{ display: 'block', marginBottom: 20 }}
          >
            {notice.text}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="filter-bar" style={{ justifyContent: 'flex-start', marginBottom: 28 }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`filter-pill${tab === item.id ? ' active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              {item.count !== undefined ? ` (${item.count})` : ''}
            </button>
          ))}
        </div>

        {/* ========== OVERVIEW ========== */}
        {tab === 'overview' && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16,
                marginBottom: 28,
              }}
            >
              <div className="contact-form-card" style={{ padding: 22 }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-accent)' }}>
                  {services.length}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  Services
                </div>
              </div>
              <div className="contact-form-card" style={{ padding: 22 }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10B981' }}>
                  {publishedBlogsCount} / {blogs.length}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  Published Blogs
                </div>
              </div>
              <div className="contact-form-card" style={{ padding: 22 }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#06B6D4' }}>
                  {categories.length}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  Blog Categories
                </div>
              </div>
              <div className="contact-form-card" style={{ padding: 22 }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#3B82F6' }}>
                  {users.length}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  Users
                </div>
              </div>
              <div className="contact-form-card" style={{ padding: 22 }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#F59E0B' }}>
                  {unreadCount}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  Unread Messages
                </div>
              </div>
              <div className="contact-form-card" style={{ padding: 22 }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#8B5CF6' }}>
                  {orders.length}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  Orders
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
              <div className="contact-form-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Messages</h2>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setTab('messages')}
                  >
                    Manage →
                  </button>
                </div>
                {messages.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    style={{
                      padding: '12px 0',
                      borderBottom: '1px solid var(--color-border)',
                      fontSize: '0.875rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong>{m.name}</strong>
                      <span className="badge badge-saas">{m.status}</span>
                    </div>
                    <div style={{ color: 'var(--color-text-muted)' }}>{m.subject}</div>
                  </div>
                ))}
              </div>

              <div className="contact-form-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Orders</h2>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setTab('orders')}
                  >
                    Manage →
                  </button>
                </div>
                {orders.slice(0, 4).map((o) => (
                  <div
                    key={o.id}
                    style={{
                      padding: '12px 0',
                      borderBottom: '1px solid var(--color-border)',
                      fontSize: '0.875rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong>{o.clientName}</strong>
                      <span className="badge badge-accent">{o.status}</span>
                    </div>
                    <div style={{ color: 'var(--color-text-muted)' }}>
                      {o.serviceName} · {o.plan}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ========== BLOG POSTS ========== */}
        {tab === 'blogs' && (
          <div style={{ display: 'grid', gap: 28 }}>
            <div className="contact-form-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
                {blogForm.id ? 'Edit Blog Post' : 'Create New Blog Post'}
              </h2>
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
                    <label className="form-label">Read Time &amp; Icon</label>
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
                    style={{ minHeight: 70 }}
                    required
                    value={blogForm.excerpt}
                    onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Content (Markdown: ## headings, - bullets) *</label>
                  <textarea
                    className="form-textarea"
                    style={{ minHeight: 160 }}
                    required
                    value={blogForm.content}
                    onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: 20, marginBottom: 16, flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={blogForm.published}
                      onChange={(e) => setBlogForm({ ...blogForm, published: e.target.checked })}
                    />
                    Published
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={blogForm.featured}
                      onChange={(e) => setBlogForm({ ...blogForm, featured: e.target.checked })}
                    />
                    Featured
                  </label>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    {blogForm.id ? 'Update Post' : 'Create Post'}
                  </button>
                  {blogForm.id && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setBlogForm(emptyBlogForm)}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="contact-form-card" style={{ overflowX: 'auto' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>
                All Blog Posts ({blogs.length})
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                    <th style={{ padding: 10 }}>Title</th>
                    <th style={{ padding: 10 }}>Category</th>
                    <th style={{ padding: 10 }}>Status</th>
                    <th style={{ padding: 10 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((post) => (
                    <tr key={post.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: 10 }}>
                        <strong>{post.title}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          /{post.slug} · {post.authorName}
                        </div>
                      </td>
                      <td style={{ padding: 10 }}>{post.category}</td>
                      <td style={{ padding: 10 }}>
                        <span className={`badge ${post.published ? 'badge-ecommerce' : 'badge-saas'}`}>
                          {post.published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td style={{ padding: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Link href={`/blogs/${post.slug}`} className="btn btn-secondary btn-sm">
                          View
                        </Link>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEditBlog(post)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDeleteBlog(post.id)}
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

        {/* ========== BLOG CATEGORIES ========== */}
        {tab === 'categories' && (
          <div style={{ display: 'grid', gap: 28 }}>
            <div className="contact-form-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
                Add Blog Category
              </h2>
              <form onSubmit={handleCreateCategory}>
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
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  Create Category
                </button>
              </form>
            </div>

            <div className="contact-form-card" style={{ overflowX: 'auto' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>
                All Categories ({categories.length})
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                    <th style={{ padding: 10 }}>Category</th>
                    <th style={{ padding: 10 }}>Slug</th>
                    <th style={{ padding: 10 }}>Posts</th>
                    <th style={{ padding: 10 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: 10 }}>
                        {cat.icon} <strong>{cat.name}</strong>
                      </td>
                      <td style={{ padding: 10 }}>{cat.slug}</td>
                      <td style={{ padding: 10 }}>{cat.postCount}</td>
                      <td style={{ padding: 10, display: 'flex', gap: 6 }}>
                        <Link
                          href={`/blogs/category/${cat.slug}`}
                          className="btn btn-secondary btn-sm"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDeleteCategory(cat.id)}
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

        {/* ========== SERVICES ========== */}
        {tab === 'services' && (
          <div style={{ display: 'grid', gap: 28 }}>
            <div className="contact-form-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
                {serviceForm.editing ? 'Edit Service' : 'Create New Service'}
              </h2>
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
                      onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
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
                    style={{ minHeight: 90 }}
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
                      style={{ minHeight: 90 }}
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
                      onChange={(e) => setServiceForm({ ...serviceForm, techText: e.target.value })}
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
                    onChange={(e) => setServiceForm({ ...serviceForm, featured: e.target.checked })}
                  />
                  Featured on Home Page
                </label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    {serviceForm.editing ? 'Update Service' : 'Create Service'}
                  </button>
                  {serviceForm.editing && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setServiceForm(emptyServiceForm)}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="contact-form-card" style={{ overflowX: 'auto' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>
                All Services ({services.length})
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                    <th style={{ padding: 10 }}>Service</th>
                    <th style={{ padding: 10 }}>Category</th>
                    <th style={{ padding: 10 }}>Rating</th>
                    <th style={{ padding: 10 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((svc) => (
                    <tr key={svc.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: 10 }}>
                        <strong>{svc.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          /{svc.id}
                        </div>
                      </td>
                      <td style={{ padding: 10 }}>{svc.categoryLabel}</td>
                      <td style={{ padding: 10 }}>★ {svc.rating}</td>
                      <td style={{ padding: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Link href={`/services/${svc.id}`} className="btn btn-secondary btn-sm">
                          View
                        </Link>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEditService(svc)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDeleteService(svc.id)}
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

        {/* ========== MESSAGES ========== */}
        {tab === 'messages' && (
          <div className="contact-form-card">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
              Contact Messages ({messages.length})
            </h2>
            <div style={{ display: 'grid', gap: 14 }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: 18,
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
                      flexWrap: 'wrap',
                      gap: 8,
                      marginBottom: 8,
                    }}
                  >
                    <div>
                      <strong>{m.name}</strong> ·{' '}
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                        {m.email}
                      </span>
                    </div>
                    <span className="badge badge-saas" style={{ textTransform: 'capitalize' }}>
                      {m.status}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 6 }}>
                    {m.subject}
                  </div>
                  <p
                    style={{
                      fontSize: '0.875rem',
                      color: 'var(--color-text-secondary)',
                      marginBottom: 12,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {m.message}
                  </p>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginRight: 'auto' }}>
                      {m.date}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleMessageStatus(m.id, 'read')}
                    >
                      Mark Read
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleMessageStatus(m.id, 'replied')}
                    >
                      Mark Replied
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleDeleteMessage(m.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========== USERS ========== */}
        {tab === 'users' && (
          <div className="contact-form-card" style={{ overflowX: 'auto' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
              Users ({users.length})
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: 10 }}>User</th>
                  <th style={{ padding: 10 }}>Role</th>
                  <th style={{ padding: 10 }}>Plan</th>
                  <th style={{ padding: 10 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: 10 }}>
                      <strong>{u.name || 'Unnamed'}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {u.email}
                      </div>
                    </td>
                    <td style={{ padding: 10 }}>
                      <select
                        className="form-select"
                        style={{ padding: '6px 10px', width: 'auto' }}
                        value={u.role}
                        onChange={(e) =>
                          handleUserUpdate(u.id, { role: e.target.value as 'CUSTOMER' | 'ADMIN' })
                        }
                      >
                        <option value="CUSTOMER">CUSTOMER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td style={{ padding: 10 }}>
                      <select
                        className="form-select"
                        style={{ padding: '6px 10px', width: 'auto' }}
                        value={u.plan}
                        onChange={(e) => handleUserUpdate(u.id, { plan: e.target.value })}
                      >
                        <option value="starter">starter</option>
                        <option value="business">business</option>
                        <option value="enterprise">enterprise</option>
                      </select>
                    </td>
                    <td style={{ padding: 10 }}>
                      <select
                        className="form-select"
                        style={{ padding: '6px 10px', width: 'auto' }}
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ========== ORDERS ========== */}
        {tab === 'orders' && (
          <div style={{ display: 'grid', gap: 28 }}>
            <div className="contact-form-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
                Create Order / Proposal
              </h2>
              <form onSubmit={handleCreateOrder}>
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
                      onChange={(e) => setOrderForm({ ...orderForm, clientEmail: e.target.value })}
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
                      onChange={(e) => setOrderForm({ ...orderForm, serviceName: e.target.value })}
                      placeholder="Custom AI & RAG Pipeline Development"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Plan &amp; Amount</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="form-input"
                        value={orderForm.plan}
                        onChange={(e) => setOrderForm({ ...orderForm, plan: e.target.value })}
                      />
                      <input
                        className="form-input"
                        value={orderForm.amount}
                        onChange={(e) => setOrderForm({ ...orderForm, amount: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  Create Order
                </button>
              </form>
            </div>

            <div className="contact-form-card" style={{ overflowX: 'auto' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>
                All Orders ({orders.length})
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                    <th style={{ padding: 10 }}>Order / Client</th>
                    <th style={{ padding: 10 }}>Service</th>
                    <th style={{ padding: 10 }}>Status</th>
                    <th style={{ padding: 10 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: 10 }}>
                        <strong>{o.clientName}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          {o.id} · {o.clientEmail}
                        </div>
                      </td>
                      <td style={{ padding: 10 }}>
                        {o.serviceName}
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          {o.plan} · {o.amount}
                        </div>
                      </td>
                      <td style={{ padding: 10 }}>
                        <select
                          className="form-select"
                          style={{ padding: '6px 10px', width: 'auto' }}
                          value={o.status}
                          onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                        >
                          <option value="pending">pending</option>
                          <option value="processing">processing</option>
                          <option value="completed">completed</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </td>
                      <td style={{ padding: 10 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDeleteOrder(o.id)}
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
    </section>
  );
}
