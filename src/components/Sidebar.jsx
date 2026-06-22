import React from 'react';
import {
  Activity, CalendarCheck, ShieldCheck, CalendarClock,
  BadgeCheck, Archive, RefreshCw, Headphones, CreditCard, FileCheck2,
} from 'lucide-react';

export default function Sidebar({ currentSection, onNavigate, badges, onRefreshAll, userRole, isOpen }) {
  const rol = (userRole || '').toUpperCase();

  const esSecretaria     = rol === 'SECRETARIA' || rol === 'DEVELOPER';
  const esAdministracion = rol === 'ADMINISTRACION' || rol === 'DEVELOPER';
  const esDueno          = rol === 'DUENO' || rol === 'DEVELOPER';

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

        {esSecretaria && (
          <button className={`nav-item ${currentSection === 'particulares' ? 'active' : ''}`} onClick={() => onNavigate('particulares')}>
            <span className="nav-item__icon"><CalendarCheck size={18} /></span>
            <span className="nav-item__text">Pendiente Coord.</span>
            {badges.particulares > 0 && <span className="nav-item__badge">{badges.particulares}</span>}
          </button>
        )}

        {esSecretaria && (
          <button className={`nav-item ${currentSection === 'soat' ? 'active' : ''}`} onClick={() => onNavigate('soat')}>
            <span className="nav-item__icon"><ShieldCheck size={18} /></span>
            <span className="nav-item__text">Seguro: Coordinar</span>
            {badges.soat > 0 && <span className="nav-item__badge">{badges.soat}</span>}
          </button>
        )}

        {esSecretaria && (
          <button className={`nav-item ${currentSection === 'pendiente_pago' ? 'active' : ''}`} onClick={() => onNavigate('pendiente_pago')}>
            <span className="nav-item__icon"><CreditCard size={18} /></span>
            <span className="nav-item__text">Pendiente Pago</span>
            {badges.pendiente_pago > 0 && <span className="nav-item__badge">{badges.pendiente_pago}</span>}
          </button>
        )}

        {esSecretaria && (
          <button className={`nav-item ${currentSection === 'coordinadas' ? 'active' : ''}`} onClick={() => onNavigate('coordinadas')}>
            <span className="nav-item__icon"><CalendarClock size={18} /></span>
            <span className="nav-item__text">Citas Coordinadas</span>
            {badges.coordinadas > 0 && <span className="nav-item__badge">{badges.coordinadas}</span>}
          </button>
        )}

        {esSecretaria && (
          <button className={`nav-item ${currentSection === 'confirmadas' ? 'active' : ''}`} onClick={() => onNavigate('confirmadas')}>
            <span className="nav-item__icon"><BadgeCheck size={18} /></span>
            <span className="nav-item__text">Confirmadas / Caja</span>
            {badges.confirmadas > 0 && <span className="nav-item__badge">{badges.confirmadas}</span>}
          </button>
        )}

        {esAdministracion && (
          <button className={`nav-item ${currentSection === 'aprobacion_cartas' ? 'active' : ''}`} onClick={() => onNavigate('aprobacion_cartas')}>
            <span className="nav-item__icon"><FileCheck2 size={18} /></span>
            <span className="nav-item__text">Aprobar Cartas</span>
            {badges.aprobacion_cartas > 0 && <span className="nav-item__badge">{badges.aprobacion_cartas}</span>}
          </button>
        )}

        <button className={`nav-item ${currentSection === 'historial' ? 'active' : ''}`} onClick={() => onNavigate('historial')}>
          <span className="nav-item__icon"><Archive size={18} /></span>
          <span className="nav-item__text">Historial</span>
        </button>

        {esDueno && (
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
        <p className="sidebar__version">v3.3.0 · AI Voice Agent</p>
      </div>
    </aside>
  );
}