import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('perfumehub_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = async () => {
    if (!localStorage.getItem('perfumehub_token')) {
      setCartCount(0);
      return;
    }
    try {
      const res = await api.get('/cart');
      const count = res.data.data.items.reduce((sum, i) => sum + i.quantity, 0);
      setCartCount(count);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    refreshCartCount();
  }, [user]);

  const login = (token, userData) => {
    localStorage.setItem('perfumehub_token', token);
    localStorage.setItem('perfumehub_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore if token already expired
    }
    localStorage.removeItem('perfumehub_token');
    localStorage.removeItem('perfumehub_user');
    setUser(null);
    setCartCount(0);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, cartCount, refreshCartCount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
