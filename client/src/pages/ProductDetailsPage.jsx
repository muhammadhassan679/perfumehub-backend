import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshCartCount } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [sizeMl, setSizeMl] = useState(100);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    const [detRes, relRes] = await Promise.all([
      api.get(`/products/${id}`),
      api.get(`/ai/related/${id}`),
    ]);
    const prod = detRes.data.data.product;
    setProduct(prod);
    setReviews(detRes.data.data.reviews || []);
    setRelated(relRes.data.data || []);
    if (prod.sizes?.length) setSizeMl(prod.sizes[0].sizeMl);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (!product) return <div className="container" style={{ padding: 40 }}>Loading...</div>;

  const handleAddToCart = async () => {
    if (!user) return navigate('/login');
    try {
      await api.post('/cart/items', { productId: product._id, sizeMl: Number(sizeMl), quantity: Number(quantity) });
      await refreshCartCount();
      setMsg('Added to shopping cart!');
    } catch (err) {
      if (err.response?.status === 401) return navigate('/login');
      setMsg(err.response?.data?.message || 'Could not add to cart');
    }
  };

  const handleAddToWishlist = async () => {
    if (!user) return navigate('/login');
    try {
      await api.post('/wishlist', { productId: product._id, note: 'Saved from product page' });
      setMsg('Saved to wishlist!');
    } catch (err) {
      if (err.response?.status === 401) return navigate('/login');
      setMsg(err.response?.data?.message || 'Already in wishlist');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      await api.post(`/products/${product._id}/reviews`, { rating: Number(rating), comment });
      setComment('');
      setMsg('Review submitted!');
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not submit review');
    }
  };

  const imageUrl =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    `https://placehold.co/500x500?text=${encodeURIComponent(product.name)}`;

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      {msg && <div className="card" style={{ marginBottom: 16, background: '#e0ecff', color: '#1e3a8a' }}>{msg}</div>}

      <div className="grid-2 card" style={{ marginBottom: 32 }}>
        <img src={imageUrl} alt={product.name} style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 12 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="badge" style={{ width: 'fit-content' }}>{product.fragranceType} · {product.gender}</span>
          <h1>{product.name}</h1>
          <p style={{ color: '#666' }}>{product.brand} · Rating: {product.avgRating} / 5 ({product.reviewCount} reviews)</p>
          <h2 style={{ color: '#1e3a8a' }}>${product.price.toFixed(2)}</h2>
          <p>{product.description}</p>

          <div style={{ background: '#f4f7fc', padding: 12, borderRadius: 8, border: '1px solid #dbe4f3' }}>
            <strong>Fragrance Notes:</strong>
            <p style={{ fontSize: '0.9rem' }}>Top: {product.notes?.top?.join(', ') || 'N/A'}</p>
            <p style={{ fontSize: '0.9rem' }}>Heart: {product.notes?.heart?.join(', ') || 'N/A'}</p>
            <p style={{ fontSize: '0.9rem' }}>Base: {product.notes?.base?.join(', ') || 'N/A'}</p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <select className="select" style={{ width: 130 }} value={sizeMl} onChange={(e) => setSizeMl(e.target.value)}>
              {(product.sizes || [{ sizeMl: 100, price: product.price }]).map((s) => (
                <option key={s.sizeMl} value={s.sizeMl}>{s.sizeMl} ml</option>
              ))}
            </select>
            <input type="number" min="1" className="input" style={{ width: 80 }} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            <button onClick={handleAddToCart} className="btn btn-primary">Add to Cart</button>
            <button onClick={handleAddToWishlist} className="btn btn-outline">Wishlist</button>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 36 }}>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Customer Reviews</h3>
          {reviews.length === 0 && <p style={{ color: '#666' }}>No reviews yet. Be the first to review!</p>}
          {reviews.map((r) => (
            <div key={r._id} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
              <strong>{r.userId?.name || 'Customer'}</strong> · <span style={{ color: '#2563eb', fontWeight: 600 }}>{r.rating}/5 ★</span>
              <p style={{ fontSize: '0.92rem', marginTop: 4 }}>{r.comment}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleReviewSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Write a Review</h3>
          <select className="select" value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="5">5 Stars — Excellent</option>
            <option value="4">4 Stars — Very Good</option>
            <option value="3">3 Stars — Good</option>
            <option value="2">2 Stars — Fair</option>
            <option value="1">1 Star — Poor</option>
          </select>
          <textarea className="textarea" rows="3" placeholder="Share your experience with this scent..." value={comment} onChange={(e) => setComment(e.target.value)} />
          <button type="submit" className="btn btn-primary">Submit Review</button>
        </form>
      </div>

      <div className="section-title">
        <span>Relevant Scents You May Like</span>
      </div>
      <div className="grid-4">
        {related.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
