'use client';

import { useRouter } from 'next/navigation';
import type { BlogCategoryItem } from './BlogsList';

export function CategorySelect({
  categories,
  value = 'all',
  totalCount,
  id = 'blog-category-select',
}: {
  categories: BlogCategoryItem[];
  value?: string;
  totalCount?: number;
  id?: string;
}) {
  const router = useRouter();
  const total =
    totalCount ?? categories.reduce((sum, cat) => sum + cat.postCount, 0);

  function handleChange(nextSlug: string) {
    if (nextSlug === 'all') {
      router.push('/blogs');
    } else {
      router.push(`/blogs/category/${nextSlug}`);
    }
  }

  return (
    <select
      id={id}
      aria-label="Filter blogs by category"
      value={value}
      onChange={(e) => handleChange(e.target.value)}
      style={{
        border: '1px solid var(--color-border)',
        borderRadius: 8,
        padding: '9px 14px',
        fontSize: '0.875rem',
        fontWeight: 500,
        background: 'var(--color-bg)',
        color: 'var(--color-text-primary)',
        cursor: 'pointer',
        width: '100%',
        maxWidth: 280,
      }}
    >
      <option value="all">All Categories ({total})</option>
      {categories.map((cat) => (
        <option key={cat.id} value={cat.slug}>
          {cat.icon} {cat.name} ({cat.postCount})
        </option>
      ))}
    </select>
  );
}
