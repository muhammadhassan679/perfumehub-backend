import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../services/api';

const COLORS = ['#1d4ed8', '#3b82f6', '#0ea5e9', '#1e3a8a'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);

  const loadDashboard = async () => {
    const [statsRes, ordersRes] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/orders/all'),
    ]);
    setStats(statsRes.data.data);
    setOrders(ordersRes.data.data || []);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const updateStatus = async (orderId, status) => {
    await api.patch(`/orders/${orderId}/status`, { status });
    loadDashboard();
  };

  if (!stats) return <div className="container" style={{ padding: 40 }}>Loading Admin Dashboard...</div>;

  const paymentChartData = (stats.paymentMethodBreakdown || []).map((p) => ({
    name: p._id || 'STRIPE',
    value: p.revenue,
    count: p.count,
  }));

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <h1 style={{ marginBottom: 20 }}>Admin Analytics Dashboard</h1>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="card">
          <p style={{ color: '#666', fontSize: '0.85rem' }}>Total Revenue</p>
          <h2 style={{ color: '#1e3a8a' }}>${stats.paidRevenue.toFixed(2)}</h2>
        </div>
        <div className="card">
          <p style={{ color: '#666', fontSize: '0.85rem' }}>Confirmed Orders</p>
          <h2>{stats.paidOrders}</h2>
        </div>
        <div className="card">
          <p style={{ color: '#666', fontSize: '0.85rem' }}>Total Products</p>
          <h2>{stats.totalProducts}</h2>
        </div>
        <div className="card">
          <p style={{ color: '#666', fontSize: '0.85rem' }}>Active Users</p>
          <h2>{stats.totalUsers}</h2>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 28 }}>
        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Sales Revenue Over Time</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={stats.salesByDate || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Revenue by Payment Method (Stripe vs COD)</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={paymentChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {paymentChartData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 28 }}>
        <h3 style={{ marginBottom: 14 }}>Top Selling Perfumes (Based on Customer Choice)</h3>
        {(stats.topSellingPerfumes || []).map((p, idx) => (
          <div key={p._id || idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}>
            <span>
              <strong>#{idx + 1} {p.name}</strong> ({p.brand})
            </span>
            <span>
              Units Sold: <strong>{p.unitsSold}</strong> · Revenue: <strong>${Number(p.revenue || 0).toFixed(2)}</strong>
            </span>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 14 }}>Recent Orders Management</h3>
        {orders.slice(0, 10).map((o) => (
          <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #eee', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong>#{o._id.slice(-6).toUpperCase()}</strong> — {o.userId?.name || 'Customer'} · ${o.total.toFixed(2)} ({o.paymentMethod})
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="badge">{o.status}</span>
              {o.status === 'PROCESSING' && (
                <button onClick={() => updateStatus(o._id, 'SHIPPED')} className="btn btn-outline" style={{ padding: '4px 10px' }}>Mark Shipped</button>
              )}
              {o.status === 'SHIPPED' && (
                <button onClick={() => updateStatus(o._id, 'DELIVERED')} className="btn btn-primary" style={{ padding: '4px 10px' }}>Mark Delivered</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
