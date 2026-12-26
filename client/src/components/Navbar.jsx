import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, User, Shield, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, cartCount } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1e3a8a" strokeWidth="2">
            <rect x="6" y="8" width="12" height="13" rx="3" fill="#dbeafe" />
            <path d="M9 8V5h6v3" />
            <path d="M10 3h4" />
            <circle cx="12" cy="14" r="2" fill="#2563eb" stroke="none" />
          </svg>
          PerfumeHub
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/ai-assistant" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Sparkles size={16} color="#1d4ed8" /> AI Assistant
          </Link>
          {user && (
            <>
              <Link to="/wishlist" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Heart size={16} /> Wishlist
              </Link>
              <Link to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <ShoppingBag size={16} /> Cart ({cartCount})
              </Link>
              <Link to="/profile" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <User size={16} /> {user.name.split(' ')[0]}
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Shield size={14} /> Admin
                </Link>
              )}
              <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '6px 12px' }}>
                <LogOut size={15} /> Logout
              </button>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="btn btn-outline" style={{ padding: '6px 14px' }}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '6px 14px' }}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
