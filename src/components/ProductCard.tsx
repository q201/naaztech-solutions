import Link from 'next/link';
import {
  CATEGORY_BADGE,
  CATEGORY_CARD_CLASS,
  CATEGORY_ICONS,
  ICON_BG_STYLES,
} from '@/lib/constants';

export interface ProductCardData {
  id: string;
  name: string;
  tagline: string;
  category: string;
  categoryLabel: string;
  tech: string[];
  rating: number;
  clients: number;
  featured: boolean;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const icon = CATEGORY_ICONS[product.category] || '💡';
  const badgeClass = CATEGORY_BADGE[product.category] || 'badge-accent';
  const cardClass = CATEGORY_CARD_CLASS[product.category] || '';
  const iconStyle = ICON_BG_STYLES[product.category] || undefined;

  return (
    <article className={`product-card ${cardClass} reveal`} id={`card-${product.id}`}>
      <div className="card-header">
        <div className="card-icon" style={iconStyle}>
          {icon}
        </div>
        <div className="card-rating">
          <span className="card-rating-star">★</span> {product.rating}
        </div>
      </div>
      <div className="card-badge">
        <span className={`badge ${badgeClass}`}>{product.categoryLabel}</span>
        {product.featured && (
          <span className="badge badge-accent" style={{ marginLeft: 6 }}>
            ⭐ Featured
          </span>
        )}
      </div>
      <h3 className="card-name">{product.name}</h3>
      <p className="card-tagline">{product.tagline}</p>
      <div className="card-tech">
        {(product.tech || []).slice(0, 4).map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
      </div>
      <div className="card-footer">
        <span className="card-clients">
          <span className="card-clients-icon">●</span> Custom Quote
        </span>
        <Link href={`/services/${product.id}`} className="btn btn-primary btn-sm">
          View Details →
        </Link>
      </div>
    </article>
  );
}
