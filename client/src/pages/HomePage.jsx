import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [personalized, setPersonalized] = useState([]);

  useEffect(() => {
    api.get('/products?featured=true&limit=4').then((res) => setFeatured(res.data.data || []));
    api.get('/ai/recommendations').then((res) => setPersonalized(res.data.data || []));
  }, [user]);

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <section className="hero">
        <div style={{ maxWidth: 560 }}>
          <span className="badge" style={{ marginBottom: 12 }}>Luxury Fragrances</span>
          <h1 style={{ fontSize: '2.4rem', lineHeight: 1.15, marginBottom: 12 }}>
            Discover Your Signature Scent
          </h1>
          <p style={{ color: '#555', marginBottom: 20 }}>
            Explore curated perfumes, personalized AI recommendations, and seamless checkout with Stripe or Cash on Delivery.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/shop" className="btn btn-primary">Shop Perfumes</Link>
            <Link to="/ai-assistant" className="btn btn-outline">Ask AI Scent Assistant</Link>
          </div>
        </div>
        <img
          src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80"
          alt="PerfumeHub Signature"
          style={{ borderRadius: 14, width: 360, height: 260, objectFit: 'cover', maxWidth: '100%', boxShadow: '0 8px 24px rgba(30, 58, 138, 0.14)' }}
        />
      </section>

      <div className="section-title">
        <span>Featured Perfumes</span>
        <Link to="/shop" style={{ fontSize: '0.95rem', color: '#1d4ed8' }}>View All →</Link>
      </div>
      <div className="grid-4">
        {featured.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>

      <div className="section-title">
        <span>{user ? 'Personalized Recommendations for You' : 'Top Rated Recommendations'}</span>
      </div>
      <div className="grid-4">
        {personalized.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
