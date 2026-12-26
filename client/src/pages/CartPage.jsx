import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CartPage() {
  const [cart, setCart] = useState({ items: [], subtotal: 0, shippingFee: 0, total: 0 });
  const { refreshCartCount } = useAuth();
  const navigate = useNavigate();

  const loadCart = async () => {
    const res = await api.get('/cart');
    setCart(res.data.data);
    await refreshCartCount();
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQty = async (itemId, quantity) => {
    if (quantity < 1) return;
    await api.patch(`/cart/items/${itemId}`, { quantity });
    loadCart();
  };

  const removeItem = async (itemId) => {
    await api.delete(`/cart/items/${itemId}`);
    loadCart();
  };

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <h1 style={{ marginBottom: 20 }}>Your Shopping Cart</h1>
      {cart.items.length === 0 ? (
        <div className="card">
          <p style={{ marginBottom: 14 }}>Your cart is empty.</p>
          <Link to="/shop" className="btn btn-primary">Browse Perfumes</Link>
        </div>
      ) : (
        <div className="grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {cart.items.map((item) => (
              <div key={item.itemId} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                  <h3>{item.name}</h3>
                  <p style={{ fontSize: '0.85rem', color: '#666' }}>{item.brand} · {item.sizeMl}ml · ${item.unitPrice}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button className="btn btn-outline" style={{ padding: '4px 10px' }} onClick={() => updateQty(item.itemId, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button className="btn btn-outline" style={{ padding: '4px 10px' }} onClick={() => updateQty(item.itemId, item.quantity + 1)}>+</button>
                  <button className="btn btn-outline" style={{ padding: '4px 10px', color: '#c62828', borderColor: '#c62828' }} onClick={() => removeItem(item.itemId)}>Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div className="card" style={{ height: 'fit-content', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3>Order Summary</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>${cart.subtotal.toFixed(2)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Shipping</span><span>${cart.shippingFee.toFixed(2)}</span></div>
            <hr style={{ borderColor: '#eee' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
              <span>Total</span><span>${cart.total.toFixed(2)}</span>
            </div>
            <button onClick={() => navigate('/checkout')} className="btn btn-primary" style={{ marginTop: 8 }}>
              Proceed to Checkout →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
