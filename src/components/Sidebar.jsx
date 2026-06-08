import React from 'react';
import { Activity, CalendarCheck, ShieldCheck, CalendarClock, BadgeCheck, Archive, RefreshCw, Headphones } from 'lucide-react';

export default function Sidebar({ currentSection, onNavigate, badges, onRefreshAll, userRole, isOpen }) {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`} id="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__brand-icon"><Activity size={24} /></div>
        <div className="sidebar__brand-text">
          <span className="brand-name">Santa Ana</span>
          <span className="brand-sub">Panel Administrativo</span>
        </div>
      </div>

      <nav className="sidebar__nav">
        <span className="nav-label">Módulos</span>

        {(userRole === 'secretaria' || userRole === 'admin' || userRole === 'desarrollador') && (
          <button className={`nav-item ${currentSection === 'particulares' ? 'active' : ''}`} onClick={() => onNavigate('particulares')}>
            <span className="nav-item__icon"><CalendarCheck size={18} /></span>
            <span className="nav-item__text">Pendiente Coord.</span>
            {badges.particulares > 0 && <span className="nav-item__badge">{badges.particulares}</span>}
          </button>
        )}

        {(userRole === 'secretaria' || userRole === 'admin' || userRole === 'desarrollador') && (
          <button className={`nav-item ${currentSection === 'soat' ? 'active' : ''}`} onClick={() => onNavigate('soat')}>
            <span className="nav-item__icon"><ShieldCheck size={18} /></span>
            <span className="nav-item__text">Trámites Seguro</span>
            {badges.soat > 0 && <span className="nav-item__badge">{badges.soat}</span>}
          </button>
        )}

        {(userRole === 'secretaria' || userRole === 'admin' || userRole === 'desarrollador') && (
          <button className={`nav-item ${currentSection === 'coordinadas' ? 'active' : ''}`} onClick={() => onNavigate('coordinadas')}>
            <span className="nav-item__icon"><CalendarClock size={18} /></span>
            <span className="nav-item__text">Citas Coordinadas</span>
            {badges.coordinadas > 0 && <span className="nav-item__badge">{badges.coordinadas}</span>}
          </button>
        )}

        {(userRole === 'secretaria' || userRole === 'admin' || userRole === 'desarrollador') && (
          <button className={`nav-item ${currentSection === 'confirmadas' ? 'active' : ''}`} onClick={() => onNavigate('confirmadas')}>
            <span className="nav-item__icon"><BadgeCheck size={18} /></span>
            <span className="nav-item__text">Confirmadas / Caja</span>
            {badges.confirmadas > 0 && <span className="nav-item__badge">{badges.confirmadas}</span>}
          </button>
        )}

        <button className={`nav-item ${currentSection === 'historial' ? 'active' : ''}`} onClick={() => onNavigate('historial')}>
          <span className="nav-item__icon"><Archive size={18} /></span>
          <span className="nav-item__text">Historial</span>
        </button>

        {(userRole === 'dueno' || userRole === 'admin' || userRole === 'desarrollador') && (
          <button className={`nav-item ${currentSection === 'reportes' ? 'active' : ''}`} onClick={() => onNavigate('reportes')}>
            <span className="nav-item__icon"><Activity size={18} /></span>
            <span className="nav-item__text">Métricas Gerenciales</span>
          </button>
        )}

        <span className="nav-label" style={{ marginTop: "1.5rem" }}>Sistema</span>

        <button className="nav-item" onClick={onRefreshAll}>
          <span className="nav-item__icon"><RefreshCw size={18} /></span>
          <span className="nav-item__text">Actualizar Todo</span>
        </button>
      </nav>

      <div className="sidebar__footer">
        <button className="btn-support" onClick={() => alert("Soporte Técnico: Contacte a soporte@clinicasantaana.pe · interno 201.")}>
          <Headphones size={16} /><span>Soporte Técnico</span>
        </button>
        <p className="sidebar__version">v3.0.0 · AI Voice Agent</p>
      </div>
    </aside>
  );
}