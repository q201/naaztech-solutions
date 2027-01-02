'use client';

import { useEffect, useState } from 'react';

interface AdminTrendItem {
  id: string;
  region: string;
  title: string;
  searchVolume: string;
  category: string;
  startedAt: string | null;
  growth: string | null;
  breakdown: string[];
  snapshotDate: string;
  featured: boolean;
}

export function TrendsAdminPanel({
  flash,
}: {
  flash: (type: 'success' | 'error', text: string) => void;
}) {
  const [items, setItems] = useState<AdminTrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [region, setRegion] = useState<'US' | 'IN'>('US');
  const [snapshotDate, setSnapshotDate] = useState(new Date().toISOString().slice(0, 10));
  const [replaceRegion, setReplaceRegion] = useState(true);

  async function loadTrends() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/trends');
      const data = await res.json();
      if (data.success) setItems(data.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTrends();
  }, []);

  async function handleFileUpload(file: File | null) {
    if (!file) return;
    setImporting(true);
    try {
      const csvText = await file.text();
      const res = await fetch('/api/admin/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          region,
          snapshotDate,
          replaceRegion,
          csvText,
          maxItems: 25,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        flash('error', data.message || 'CSV import failed.');
        return;
      }
      setItems(data.data);
      flash('success', data.message || 'Trends imported successfully.');
    } catch {
      flash('error', 'Failed to read or upload CSV file.');
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/trends/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.success) {
      flash('error', data.message || 'Could not delete trend.');
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
    flash('success', 'Trend deleted.');
  }

  return (
    <div className="admin-panel" style={{ display: 'grid', gap: 20 }}>
      <div className="admin-card" style={{ padding: 20 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
              1-Click Google Trends CSV Import
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', opacity: 0.75 }}>
              Upload any <code>trending_US_1d_*.csv</code> or <code>trending_IN_1d_*.csv</code>{' '}
              export directly from Google Trends.
            </p>
          </div>
          <a href="/trends" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
            View /trends →
          </a>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            className="form-select"
            style={{ width: 170 }}
            value={region}
            onChange={(e) => setRegion(e.target.value as 'US' | 'IN')}
          >
            <option value="US">🇺🇸 United States</option>
            <option value="IN">🇮🇳 India</option>
          </select>

          <input
            type="date"
            className="form-input"
            style={{ width: 170 }}
            value={snapshotDate}
            onChange={(e) => setSnapshotDate(e.target.value)}
          />

          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem' }}>
            <input
              type="checkbox"
              checked={replaceRegion}
              onChange={(e) => setReplaceRegion(e.target.checked)}
            />
            Replace existing snapshot for this region/date
          </label>

          <label className="btn btn-primary btn-sm" style={{ cursor: importing ? 'wait' : 'pointer' }}>
            {importing ? 'Importing...' : 'Upload CSV File'}
            <input
              type="file"
              accept=".csv,text/csv"
              style={{ display: 'none' }}
              disabled={importing}
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                void handleFileUpload(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      <div className="admin-card" style={{ padding: 20, overflowX: 'auto' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem', fontWeight: 700 }}>
          Saved Trends ({items.length})
        </h3>
        {loading ? (
          <p style={{ opacity: 0.7 }}>Loading trends...</p>
        ) : items.length === 0 ? (
          <p style={{ opacity: 0.7 }}>No trends yet. Upload a Google Trends CSV above.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Region</th>
                <th>Trend</th>
                <th>Volume</th>
                <th>Category</th>
                <th>Snapshot</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.region === 'US' ? '🇺🇸 US' : '🇮🇳 IN'}</td>
                  <td style={{ textTransform: 'capitalize' }}>
                    <strong>{item.title}</strong>
                  </td>
                  <td>{item.searchVolume || '—'}</td>
                  <td>{item.category}</td>
                  <td>{item.snapshotDate}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => void handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
