import React, { useState } from 'react';
import { Activity, Mail, Lock, LogIn, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card__brand">
          <div className="login-card__brand-icon"><Activity size={28} /></div>
          <h1>Santa Ana</h1>
          <p>Panel Administrativo · Sistema de Admisión Inteligente</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="login-form__error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label"><Mail size={14} /> Correo electrónico</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@clinicasantaana.pe"
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label"><Lock size={14} /> Contraseña</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="btn btn--primary login-form__submit" disabled={loading}>
            {loading ? <Loader2 size={16} className="icon-spin" /> : <LogIn size={16} />}
            {loading ? 'Verificando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <p className="login-card__footer">
          Fase de pruebas — usa una de las 4 credenciales de rol generadas con seedUsuariosPrueba.js
        </p>
      </div>
    </div>
  );
}