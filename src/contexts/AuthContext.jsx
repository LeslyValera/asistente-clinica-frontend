import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CONFIG } from '../js/config';
import { API } from '../js/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]               = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    API.setAuthToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    const tokenGuardado = localStorage.getItem('accessToken');
    if (tokenGuardado) {
      restaurarSesion(tokenGuardado).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const restaurarSesion = async (token) => {
    try {
      API.setAuthToken(token);
      const res = await fetch(`${CONFIG.BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Token inválido o expirado');

      const data = await res.json();
      setUser(data.user);
      setAccessToken(token);
    } catch (err) {
      localStorage.removeItem('accessToken');
      setUser(null);
      setAccessToken(null);
    }
  };

  const login = async (email, password) => {
    const res = await fetch(`${CONFIG.BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Error al iniciar sesión.');
    }

    setUser(data.user);
    setAccessToken(data.accessToken);
    localStorage.setItem('accessToken', data.accessToken);

    return data.user;
  };

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    setUser(null);
    setAccessToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}