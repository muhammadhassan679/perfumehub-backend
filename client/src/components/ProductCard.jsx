import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';

export default function ProductCard({ product }) {
  const imageUrl =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    `https://placehold.co/400x400?text=${encodeURIComponent(product.name)}`;

  return (
    <Link to={`/products/${product._id}`} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <img
        src={imageUrl}
        alt={product.name}
        style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 8 }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="badge">{product.fragranceType}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.85rem', color: '#2563eb', fontWeight: 700 }}>
          <Star size={14} fill="#2563eb" /> {product.avgRating || 0}
        </span>
      </div>
      <div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{product.name}</h3>
        <p style={{ fontSize: '0.85rem', color: '#666' }}>{product.brand} · {product.gender}</p>
      </div>
      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontSize: '1.1rem', color: '#1e3a8a' }}>${product.price.toFixed(2)}</strong>
        <span style={{ fontSize: '0.8rem', color: product.stockQty > 0 ? '#2e7d32' : '#c62828' }}>
          {product.stockQty > 0 ? 'In Stock' : 'Out of Stock'}
        </span>
      </div>
    </Link>
  );
}
