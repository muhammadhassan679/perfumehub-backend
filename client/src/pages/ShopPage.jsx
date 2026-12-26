import React, { useEffect, useState } from 'react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [fragranceType, setFragranceType] = useState('');
  const [gender, setGender] = useState('');
  const [inStock, setInStock] = useState(false);

  const loadProducts = async () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (fragranceType) params.set('fragranceType', fragranceType);
    if (gender) params.set('gender', gender);
    if (inStock) params.set('inStock', 'true');
    const res = await api.get(`/products?${params.toString()}`);
    setProducts(res.data.data || []);
  };

  useEffect(() => {
    loadProducts();
  }, [fragranceType, gender, inStock]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts();
  };

  return (
    <div className="container" style={{ padding: '24px 20px 48px' }}>
      <h1 style={{ marginBottom: 16 }}>Explore Perfumes</h1>

      <form onSubmit={handleSearch} className="card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <input
          className="input"
          style={{ flex: '1 1 220px' }}
          placeholder="Search by name, brand, or notes..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="select" style={{ width: 160 }} value={fragranceType} onChange={(e) => setFragranceType(e.target.value)}>
          <option value="">All Types</option>
          <option value="Floral">Floral</option>
          <option value="Woody">Woody</option>
          <option value="Oriental">Oriental</option>
          <option value="Fresh">Fresh</option>
          <option value="Citrus">Citrus</option>
        </select>
        <select className="select" style={{ width: 140 }} value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="">All Genders</option>
          <option value="Women">Women</option>
          <option value="Men">Men</option>
          <option value="Unisex">Unisex</option>
        </select>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
          In Stock Only
        </label>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      <div className="grid-4">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
