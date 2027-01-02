'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

export interface AdminDigitalCategory {
  id: string;
  slug: string;
  name: string;
  icon: string;
  description: string | null;
  sortOrder: number;
  productCount: number;
}

export interface AdminDigitalProduct {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  categoryId: string | null;
  priceInr: number;
  compareAtPriceInr: number | null;
  priceUsd?: number;
  compareAtPriceUsd?: number | null;
  format: string;
  fileSize: string | null;
  coverIcon: string;
  coverImage: string | null;
  highlights: string[];
  downloadUrl: string | null;
  licenseType: string;
  downloadsCount: number;
  featured: boolean;
  published: boolean;
  categoryRel: { id: string; slug: string; name: string; icon: string } | null;
}

export interface AdminDigitalOrder {
  id: string;
  productId: string;
  buyerName: string;
  buyerEmail: string;
  amountInr: number;
  status: string;
  createdAt: string;
  product: { id: string; title: string; slug: string };
}

const emptyProductForm = {
  id: '',
  slug: '',
  title: '',
  tagline: '',
  description: '',
  categoryId: '',
  priceInr: '499',
  compareAtPriceInr: '',
  priceUsd: '19',
  compareAtPriceUsd: '',
  format: 'PDF',
  fileSize: '',
  coverIcon: '📦',
  coverImage: '',
  highlightsText: '',
  downloadUrl: '',
  licenseType: 'Personal & Commercial Use',
  featured: false,
  published: true,
};

const emptyCatForm = {
  id: '',
  slug: '',
  name: '',
  icon: '📦',
  description: '',
  sortOrder: '0',
};

export function DigitalProductsAdminPanel({
  mode,
  products,
  setProducts,
  categories,
  setCategories,
  orders,
  setOrders,
  flash,
}: {
  mode: 'digital-products' | 'digital-categories' | 'digital-orders';
  products: AdminDigitalProduct[];
  setProducts: React.Dispatch<React.SetStateAction<AdminDigitalProduct[]>>;
  categories: AdminDigitalCategory[];
  setCategories: React.Dispatch<React.SetStateAction<AdminDigitalCategory[]>>;
  orders: AdminDigitalOrder[];
  setOrders: React.Dispatch<React.SetStateAction<AdminDigitalOrder[]>>;
  flash: (type: 'success' | 'error', text: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [catForm, setCatForm] = useState(emptyCatForm);
  const [search, setSearch] = useState('');

  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const isEdit = Boolean(productForm.id);
      const payload = {
        slug: productForm.slug.trim(),
        title: productForm.title.trim(),
        tagline: productForm.tagline.trim(),
        description: productForm.description.trim(),
        categoryId: productForm.categoryId || null,
        priceInr: Math.max(0, parseInt(productForm.priceInr, 10) || 0),
        compareAtPriceInr: productForm.compareAtPriceInr.trim()
          ? Math.max(0, parseInt(productForm.compareAtPriceInr, 10) || 0)
          : null,
        priceUsd: Math.max(0, parseInt(productForm.priceUsd, 10) || 0),
        compareAtPriceUsd: productForm.compareAtPriceUsd.trim()
          ? Math.max(0, parseInt(productForm.compareAtPriceUsd, 10) || 0)
          : null,
        format: productForm.format.trim() || 'PDF',
        fileSize: productForm.fileSize.trim() || null,
        coverIcon: productForm.coverIcon.trim() || '📦',
        coverImage: productForm.coverImage.trim() || null,
        highlights: productForm.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        downloadUrl: productForm.downloadUrl.trim() || null,
        licenseType: productForm.licenseType.trim() || 'Personal & Commercial Use',
        featured: productForm.featured,
        published: productForm.published,
      };

      const res = await fetch(
        isEdit ? `/api/admin/digital-products/${productForm.id}` : '/api/admin/digital-products',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'Failed to save product.');
        return;
      }

      if (isEdit) {
        setProducts((prev) => prev.map((p) => (p.id === productForm.id ? data.data : p)));
        flash('success', 'Digital product updated.');
      } else {
        setProducts((prev) => [data.data, ...prev]);
        flash('success', 'Digital product created.');
      }
      setProductForm(emptyProductForm);
    } finally {
      setBusy(false);
    }
  }

  function startEditProduct(p: AdminDigitalProduct) {
    setProductForm({
      id: p.id,
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      description: p.description,
      categoryId: p.categoryId || '',
      priceInr: String(p.priceInr),
      compareAtPriceInr: p.compareAtPriceInr !== null ? String(p.compareAtPriceInr) : '',
      priceUsd: String(p.priceUsd ?? 0),
      compareAtPriceUsd:
        p.compareAtPriceUsd !== null && p.compareAtPriceUsd !== undefined
          ? String(p.compareAtPriceUsd)
          : '',
      format: p.format,
      fileSize: p.fileSize || '',
      coverIcon: p.coverIcon,
      coverImage: p.coverImage || '',
      highlightsText: (p.highlights || []).join('\n'),
      downloadUrl: p.downloadUrl || '',
      licenseType: p.licenseType,
      featured: p.featured,
      published: p.published,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm('Delete this digital product permanently?')) return;
    const res = await fetch(`/api/admin/digital-products/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      flash('success', 'Digital product deleted.');
    } else {
      flash('error', data.message || 'Could not delete product.');
    }
  }

  async function handleSaveCategory(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const isEdit = Boolean(catForm.id);
      const res = await fetch(
        isEdit
          ? `/api/admin/digital-product-categories/${catForm.id}`
          : '/api/admin/digital-product-categories',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: catForm.name.trim(),
            slug: catForm.slug.trim(),
            icon: catForm.icon.trim() || '📦',
            description: catForm.description.trim() || null,
            sortOrder: parseInt(catForm.sortOrder, 10) || 0,
          }),
        }
      );
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'Failed to save category.');
        return;
      }

      const mapped: AdminDigitalCategory = {
        id: data.data.id,
        slug: data.data.slug,
        name: data.data.name,
        icon: data.data.icon,
        description: data.data.description,
        sortOrder: data.data.sortOrder,
        productCount: data.data._count?.products ?? 0,
      };
      if (isEdit) {
        setCategories((prev) => prev.map((c) => (c.id === catForm.id ? mapped : c)));
        flash('success', 'Product category updated.');
      } else {
        setCategories((prev) => [...prev, mapped]);
        flash('success', 'Product category created.');
      }
      setCatForm(emptyCatForm);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm('Delete this product category?')) return;
    const res = await fetch(`/api/admin/digital-product-categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      flash('success', 'Product category deleted.');
    } else {
      flash('error', data.message || 'Could not delete category.');
    }
  }

  async function handleOrderStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/digital-orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (data.success) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      flash('success', 'Order status updated.');
    } else {
      flash('error', data.message || 'Could not update order.');
    }
  }

  async function handleDeleteOrder(id: string) {
    if (!confirm('Delete this digital order?')) return;
    const res = await fetch(`/api/admin/digital-orders/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setOrders((prev) => prev.filter((o) => o.id !== id));
      flash('success', 'Digital order deleted.');
    }
  }

  if (mode === 'digital-categories') {
    return (
      <div className="admin-stack">
        <div className="admin-panel">
          <div className="admin-panel-header">
            <h2 className="admin-panel-title">
              {catForm.id ? 'Edit Product Category' : 'Add Product Category'}
            </h2>
            {catForm.id && (
              <button
                type="button"
                className="admin-btn admin-btn-secondary admin-btn-sm"
                onClick={() => setCatForm(emptyCatForm)}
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
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="eBooks & Guides"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Slug *</label>
                <input
                  className="form-input"
                  required
                  value={catForm.slug}
                  onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                  placeholder="ebooks-guides"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Icon &amp; Sort Order</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="form-input"
                    style={{ width: 64 }}
                    value={catForm.icon}
                    onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                  />
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    value={catForm.sortOrder}
                    onChange={(e) => setCatForm({ ...catForm, sortOrder: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  className="form-input"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
              {catForm.id ? 'Update Category' : 'Create Category'}
            </button>
          </form>
        </div>

        <div className="admin-panel">
          <div className="admin-panel-header">
            <h3 className="admin-panel-title">Product Categories ({categories.length})</h3>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Slug</th>
                  <th>Products</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>
                      {c.icon} <strong>{c.name}</strong>
                      {c.description && <div className="admin-muted">{c.description}</div>}
                    </td>
                    <td>{c.slug}</td>
                    <td>{c.productCount}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link
                          href={`/digital-products/category/${c.slug}`}
                          target="_blank"
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() =>
                            setCatForm({
                              id: c.id,
                              slug: c.slug,
                              name: c.name,
                              icon: c.icon,
                              description: c.description || '',
                              sortOrder: String(c.sortOrder),
                            })
                          }
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => handleDeleteCategory(c.id)}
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
    );
  }

  if (mode === 'digital-orders') {
    return (
      <div className="admin-panel">
        <div className="admin-panel-header">
          <h2 className="admin-panel-title">Digital Product Orders ({orders.length})</h2>
        </div>
        {orders.length === 0 ? (
          <p className="admin-muted">No digital product orders yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Buyer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.buyerName}</strong>
                      <div className="admin-muted">{o.buyerEmail}</div>
                    </td>
                    <td>
                      <Link
                        href={`/digital-products/${o.product.slug}`}
                        target="_blank"
                        style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}
                      >
                        {o.product.title}
                      </Link>
                      <div className="admin-muted">{new Date(o.createdAt).toLocaleDateString()}</div>
                    </td>
                    <td>{o.amountInr === 0 ? 'Free' : `₹${o.amountInr}`}</td>
                    <td>
                      <select
                        className="admin-select-sm"
                        value={o.status}
                        onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                      >
                        <option value="pending">pending</option>
                        <option value="paid">paid</option>
                        <option value="fulfilled">fulfilled</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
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
        )}
      </div>
    );
  }

  const filtered = products.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase()) ||
      (p.categoryRel?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-stack">
      <div className="admin-panel">
        <div className="admin-panel-header">
          <h2 className="admin-panel-title">
            {productForm.id ? 'Edit Digital Product' : 'Create Digital Product'}
          </h2>
          {productForm.id && (
            <button
              type="button"
              className="admin-btn admin-btn-secondary admin-btn-sm"
              onClick={() => setProductForm(emptyProductForm)}
            >
              Cancel Edit
            </button>
          )}
        </div>
        <form onSubmit={handleSaveProduct}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                className="form-input"
                required
                value={productForm.title}
                onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                placeholder="500+ Viral Tech Reels Bundle"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Slug (URL) *</label>
              <input
                className="form-input"
                required
                value={productForm.slug}
                onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                placeholder="viral-tech-reels-bundle"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tagline *</label>
            <input
              className="form-input"
              required
              value={productForm.tagline}
              onChange={(e) => setProductForm({ ...productForm, tagline: e.target.value })}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={productForm.categoryId}
                onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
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
              <label className="form-label">Price (₹) &amp; Compare At (₹)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  required
                  value={productForm.priceInr}
                  onChange={(e) => setProductForm({ ...productForm, priceInr: e.target.value })}
                  placeholder="499"
                />
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  value={productForm.compareAtPriceInr}
                  onChange={(e) =>
                    setProductForm({ ...productForm, compareAtPriceInr: e.target.value })
                  }
                  placeholder="Compare INR (1299)"
                />
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  required
                  value={productForm.priceUsd}
                  onChange={(e) => setProductForm({ ...productForm, priceUsd: e.target.value })}
                  placeholder="USD (19)"
                />
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  value={productForm.compareAtPriceUsd}
                  onChange={(e) =>
                    setProductForm({ ...productForm, compareAtPriceUsd: e.target.value })
                  }
                  placeholder="Compare USD (39)"
                />
              </div>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Format &amp; File Size</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  className="form-input"
                  required
                  value={productForm.format}
                  onChange={(e) => setProductForm({ ...productForm, format: e.target.value })}
                  placeholder="PDF + EPUB"
                />
                <input
                  className="form-input"
                  value={productForm.fileSize}
                  onChange={(e) => setProductForm({ ...productForm, fileSize: e.target.value })}
                  placeholder="18 MB"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Icon &amp; Download URL</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="form-input"
                  style={{ width: 64 }}
                  value={productForm.coverIcon}
                  onChange={(e) => setProductForm({ ...productForm, coverIcon: e.target.value })}
                />
                <input
                  className="form-input"
                  value={productForm.downloadUrl}
                  onChange={(e) => setProductForm({ ...productForm, downloadUrl: e.target.value })}
                  placeholder="https://drive.google.com/..."
                />
              </div>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: 90 }}
              required
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">What&apos;s Included (one per line)</label>
              <textarea
                className="form-textarea"
                style={{ minHeight: 84 }}
                value={productForm.highlightsText}
                onChange={(e) => setProductForm({ ...productForm, highlightsText: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">License Type</label>
              <input
                className="form-input"
                value={productForm.licenseType}
                onChange={(e) => setProductForm({ ...productForm, licenseType: e.target.value })}
              />
              <label className="form-label" style={{ marginTop: 12 }}>
                Cover Image URL (optional)
              </label>
              <input
                className="form-input"
                value={productForm.coverImage}
                onChange={(e) => setProductForm({ ...productForm, coverImage: e.target.value })}
                placeholder="/images/products/ebook.png"
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={productForm.published}
                onChange={(e) => setProductForm({ ...productForm, published: e.target.checked })}
              />
              Published
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={productForm.featured}
                onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
              />
              Featured / Popular
            </label>
          </div>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
            {productForm.id ? 'Update Digital Product' : 'Create Digital Product'}
          </button>
        </form>
      </div>

      <div className="admin-panel">
        <div className="admin-panel-header">
          <h3 className="admin-panel-title">All Digital Products ({filtered.length})</h3>
          <input
            className="admin-search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>
                      {p.coverIcon} {p.title}
                    </strong>
                    <div className="admin-muted">
                      /{p.slug} · {p.format}
                    </div>
                  </td>
                  <td>{p.categoryRel ? `${p.categoryRel.icon} ${p.categoryRel.name}` : '—'}</td>
                  <td>
                    <strong>{p.priceInr === 0 ? 'Free' : `₹${p.priceInr}`}</strong>
                    {(p.priceUsd ?? 0) > 0 && (
                      <div style={{ fontSize: '0.75rem', opacity: 0.75 }}>
                        ${p.priceUsd} USD
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`admin-pill ${p.published ? 'admin-pill-green' : 'admin-pill-amber'}`}>
                      {p.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Link
                        href={`/digital-products/${p.slug}`}
                        target="_blank"
                        className="admin-btn admin-btn-secondary admin-btn-sm"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        className="admin-btn admin-btn-secondary admin-btn-sm"
                        onClick={() => startEditProduct(p)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() => handleDeleteProduct(p.id)}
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
  );
}
