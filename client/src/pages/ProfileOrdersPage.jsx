import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfileOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  const loadOrders = async () => {
    const res = await api.get('/orders/my');
    setOrders(res.data.data || []);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const cancelOrder = async (id) => {
    await api.post(`/orders/${id}/cancel`);
    loadOrders();
  };

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <div className="card" style={{ marginBottom: 24 }}>
        <h2>{user?.name}</h2>
        <p style={{ color: '#666' }}>{user?.email} · Role: {user?.role}</p>
      </div>

      <h2 style={{ marginBottom: 14 }}>Order History</h2>
      {orders.length === 0 ? (
        <div className="card">You have not placed any orders yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map((o) => (
            <div key={o._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <strong>Order #{o._id.slice(-6).toUpperCase()}</strong>
                <p style={{ fontSize: '0.85rem', color: '#666' }}>
                  {o.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                </p>
                <p style={{ fontSize: '0.85rem', color: '#666' }}>
                  Payment: <strong>{o.paymentMethod}</strong> ({o.paymentStatus})
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="badge">{o.status}</span>
                <strong>${o.total.toFixed(2)}</strong>
                {['PENDING', 'PAID', 'PROCESSING'].includes(o.status) && (
                  <button onClick={() => cancelOrder(o._id)} className="btn btn-outline">Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
