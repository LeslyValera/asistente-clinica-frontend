import React from 'react';
import { Menu, UserCircle2, LogOut } from 'lucide-react';

export default function Topbar({ title, icon: Icon, isOnline, user, onToggleMenu, onLogout, onPerfilClick }) {
  const handleLogout = () => {
    if (window.confirm('¿Seguro que deseas cerrar sesión?')) {
      onLogout();
    }
  };

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button className="btn-hamburger" onClick={onToggleMenu}>
          <Menu size={20} />
        </button>
        <div className="topbar__title">
          {Icon && <Icon size={22} style={{ marginRight: '10px', color: 'var(--primary-action)' }} />}
          <h1>{title}</h1>
        </div>
      </div>
      <div className="topbar__right">
        <div className="topbar__status">
          <span className={`status-dot ${isOnline ? 'online' : 'offline'}`}></span>
          <span className="status-text">{isOnline ? 'En línea' : 'Sin conexión'}</span>
        </div>
        <div className="topbar__user" onClick={onPerfilClick} style={{ cursor: 'pointer' }} title="Ver mi perfil">
          <div className="user-avatar"><UserCircle2 size={32} /></div>
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <span className="user-role" style={{ textTransform: 'capitalize' }}>{user.role}</span>
          </div>
        </div>
        <button className="btn-logout" onClick={handleLogout} title="Cerrar sesión">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
