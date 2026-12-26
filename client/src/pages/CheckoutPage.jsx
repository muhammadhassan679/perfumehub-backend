import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { refreshCartCount } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [summary, setSummary] = useState(null);
  const [msg, setMsg] = useState('');

  const [newAddr, setNewAddr] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: 'Islamabad',
    latitude: 33.7138,
    longitude: 73.0247,
  });

  const loadAddresses = async () => {
    const res = await api.get('/addresses');
    const list = res.data.data || [];
    setAddresses(list);
    if (list.length > 0 && !selectedAddress) {
      setSelectedAddress(list[0]._id);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const previewSummary = async () => {
    try {
      const res = await api.post('/orders/checkout-summary', {
        addressId: selectedAddress || undefined,
        couponCode: couponCode || undefined,
      });
      setSummary(res.data.data);
      setMsg('');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Unable to compute summary');
    }
  };

  useEffect(() => {
    if (selectedAddress) previewSummary();
  }, [selectedAddress]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const res = await api.post('/addresses', { ...newAddr, isDefault: true });
    setSelectedAddress(res.data.data._id);
    await loadAddresses();
    setNewAddr({ fullName: '', phone: '', street: '', city: 'Islamabad', latitude: 33.7138, longitude: 73.0247 });
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) return setMsg('Please select or add a delivery address');
    try {
      const orderRes = await api.post('/orders', {
        addressId: selectedAddress,
        couponCode: couponCode || undefined,
        paymentMethod,
      });
      const order = orderRes.data.data;

      if (paymentMethod === 'STRIPE') {
        const intentRes = await api.post('/payments/create-intent', { orderId: order._id });
        await api.post('/payments/confirm-dev', { paymentIntentId: intentRes.data.data.paymentIntentId });
      }

      await refreshCartCount();
      navigate('/profile');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to place order');
    }
  };

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <h1 style={{ marginBottom: 20 }}>Checkout & Delivery</h1>
      {msg && <div className="card" style={{ marginBottom: 16, background: '#fdecea', color: '#b71c1c' }}>{msg}</div>}

      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>1. Select Delivery Address</h3>
            {addresses.map((a) => (
              <label key={a._id} style={{ display: 'block', padding: 10, border: '1px solid #eee', borderRadius: 8, marginBottom: 8 }}>
                <input
                  type="radio"
                  name="address"
                  checked={selectedAddress === a._id}
                  onChange={() => setSelectedAddress(a._id)}
                  style={{ marginRight: 8 }}
                />
                <strong>{a.fullName}</strong> — {a.street}, {a.city} ({a.phone})
                {a.latitude && <span style={{ fontSize: '0.8rem', color: '#666', display: 'block' }}>Map Pin: {a.latitude}, {a.longitude}</span>}
              </label>
            ))}

            <form onSubmit={handleAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
              <strong>Add New Delivery Address (with Map Coordinates)</strong>
              <input className="input" placeholder="Full Name" required value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} />
              <input className="input" placeholder="Phone Number" required value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
              <input className="input" placeholder="Street Address" required value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} />
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input" placeholder="City" required value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                <input className="input" type="number" step="any" placeholder="Lat" value={newAddr.latitude} onChange={(e) => setNewAddr({ ...newAddr, latitude: Number(e.target.value) })} />
                <input className="input" type="number" step="any" placeholder="Lng" value={newAddr.longitude} onChange={(e) => setNewAddr({ ...newAddr, longitude: Number(e.target.value) })} />
              </div>
              <button type="submit" className="btn btn-outline">Save Address</button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 12 }}>2. Payment Method</h3>
            <label style={{ display: 'block', marginBottom: 8 }}>
              <input type="radio" name="pm" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} style={{ marginRight: 8 }} />
              <strong>Cash on Delivery (COD)</strong> — Pay when your perfume arrives
            </label>
            <label style={{ display: 'block' }}>
              <input type="radio" name="pm" checked={paymentMethod === 'STRIPE'} onChange={() => setPaymentMethod('STRIPE')} style={{ marginRight: 8 }} />
              <strong>Online Card Payment (Stripe)</strong> — Instant verified payment
            </label>
          </div>
        </div>

        <div className="card" style={{ height: 'fit-content', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>3. Order Summary & Coupon</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input" placeholder="Coupon code (e.g. WELCOME10)" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
            <button type="button" onClick={previewSummary} className="btn btn-outline">Apply</button>
          </div>
          {summary && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>${summary.subtotal.toFixed(2)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2e7d32' }}><span>Discount</span><span>-${summary.discount.toFixed(2)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Shipping</span><span>${summary.shippingFee.toFixed(2)}</span></div>
              <hr style={{ borderColor: '#eee' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.15rem' }}>
                <span>Total</span><span>${summary.total.toFixed(2)}</span>
              </div>
            </>
          )}
          <button onClick={handlePlaceOrder} className="btn btn-primary" style={{ marginTop: 10 }}>
            {paymentMethod === 'COD' ? 'Place Order (Cash on Delivery)' : 'Pay & Place Order (Stripe)'}
          </button>
        </div>
      </div>
    </div>
  );
}
