import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function WishlistPage() {
  const [items, setItems] = useState([]);

  const loadWishlist = async () => {
    const res = await api.get('/wishlist');
    setItems(res.data.data || []);
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const removeItem = async (id) => {
    await api.delete(`/wishlist/${id}`);
    loadWishlist();
  };

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <h1 style={{ marginBottom: 20 }}>Your Wishlist</h1>
      {items.length === 0 ? (
        <div className="card">
          <p style={{ marginBottom: 14 }}>No saved perfumes yet.</p>
          <Link to="/shop" className="btn btn-primary">Explore Catalog</Link>
        </div>
      ) : (
        <div className="grid-4">
          {items.map((w) => (
            <div key={w._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3>{w.productId?.name}</h3>
              <p style={{ color: '#666', fontSize: '0.85rem' }}>{w.productId?.brand} · ${w.productId?.price}</p>
              {w.note && <p style={{ fontSize: '0.85rem', fontStyle: 'italic' }}>"{w.note}"</p>}
              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <Link to={`/products/${w.productId?._id}`} className="btn btn-primary" style={{ flex: 1 }}>View</Link>
                <button onClick={() => removeItem(w._id)} className="btn btn-outline">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
