import React from "react";
import {
  Activity,
  CalendarCheck,
  ShieldCheck,
  CalendarClock,
  BadgeCheck,
  Archive,
  RefreshCw,
  Headphones,
  CreditCard,
  FileCheck2,
  Terminal,
  Users,
  AlertTriangle,
  User,
  MessageSquare,
} from "lucide-react";
import logoClinica from "../assets/images/clinica fatima logo.png";

export default function Sidebar({
  currentSection,
  onNavigate,
  badges,
  onRefreshAll,
  userRole,
  isOpen,
}) {
  const rol = (userRole || "").toUpperCase();

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`} id="sidebar">
      <div className="sidebar__brand">
        <img src={logoClinica} alt="Logo Clínica" className="sidebar__logo" />
        <div className="sidebar__brand-text">
          <span className="brand-name">Clínica Santa Ana</span>
          <span className="brand-sub">Sistema de Admisión</span>
        </div>
      </div>

      <nav className="sidebar__nav">
        {rol === "SECRETARIA" && (
          <>
            <span className="nav-label">Citas</span>

            <NavItem
              section="particulares"
              label="Particular: Coordinar"
              icon={CalendarCheck}
              current={currentSection}
              onClick={onNavigate}
              badge={badges.particulares}
            />

            <NavItem
              section="soat"
              label="Seguro: Coordinar"
              icon={ShieldCheck}
              current={currentSection}
              onClick={onNavigate}
              badge={badges.soat}
            />

            <NavItem
              section="pendiente_pago"
              label="Pendiente Pago"
              icon={CreditCard}
              current={currentSection}
              onClick={onNavigate}
              badge={badges.pendiente_pago}
            />

            <NavItem
              section="pago_expirado"
              label="Pagos Vencidos"
              icon={AlertTriangle}
              current={currentSection}
              onClick={onNavigate}
              badge={badges.pago_expirado}
            />

            <NavItem
              section="coordinadas"
              label="Citas Coordinadas"
              icon={CalendarClock}
              current={currentSection}
              onClick={onNavigate}
              badge={badges.coordinadas}
            />

            <NavItem
              section="confirmadas"
              label="Citas Confirmadas"
              icon={BadgeCheck}
              current={currentSection}
              onClick={onNavigate}
              badge={badges.confirmadas}
            />

            <NavItem
              section="historial"
              label="Historial"
              icon={Archive}
              current={currentSection}
              onClick={onNavigate}
            />
          </>
        )}

        {rol === "ADMINISTRACION" && (
          <>
            <span className="nav-label">Gestión</span>

            <NavItem
              section="aprobacion_cartas"
              label="Aprobar Cartas"
              icon={FileCheck2}
              current={currentSection}
              onClick={onNavigate}
              badge={badges.aprobacion_cartas}
            />
          </>
        )}

        {rol === "DUENO" && (
          <>
            <span className="nav-label">Administración</span>

            <NavItem
              section="historial"
              label="Historial"
              icon={Archive}
              current={currentSection}
              onClick={onNavigate}
            />

            <NavItem
              section="reportes"
              label="Métricas Gerenciales"
              icon={Activity}
              current={currentSection}
              onClick={onNavigate}
            />

            <NavItem
              section="usuarios"
              label="Gestión Usuarios"
              icon={Users}
              current={currentSection}
              onClick={onNavigate}
            />
          </>
        )}

        {rol === "DEVELOPER" && (
          <>
            <span className="nav-label">Métricas y Logs</span>

            <NavItem
              section="reportes"
              label="Métricas Gerenciales"
              icon={Activity}
              current={currentSection}
              onClick={onNavigate}
            />

            <NavItem
              section="whatsapp"
              label="Métricas WhatsApp"
              icon={MessageSquare}
              current={currentSection}
              onClick={onNavigate}
            />

            <NavItem
              section="logs"
              label="Logs de Auditoría"
              icon={Terminal}
              current={currentSection}
              onClick={onNavigate}
            />
          </>
        )}

        <span className="nav-label" style={{ marginTop: "1.5rem" }}>
          Sistema
        </span>

        <NavItem
          section="perfil"
          label="Mi Perfil"
          icon={User}
          current={currentSection}
          onClick={onNavigate}
        />

        <button className="nav-item" onClick={onRefreshAll}>
          <span className="nav-item__icon">
            <RefreshCw size={18} />
          </span>
          <span className="nav-item__text">Actualizar Todo</span>
        </button>
      </nav>

      <div className="sidebar__footer">
        <button
          className="btn-support"
          onClick={() =>
            alert(
              "Soporte Técnico: Contacte a soporte@clinicasantaana.pe · interno 201.",
            )
          }
        >
          <Headphones size={16} />
          <span>Soporte Técnico</span>
        </button>
        <p className="sidebar__version">v3.4.0 · AI Voice Agent</p>
      </div>
    </aside>
  );
}

function NavItem({ section, label, icon: Icon, current, onClick, badge }) {
  return (
    <button
      className={`nav-item ${current === section ? "active" : ""}`}
      onClick={() => onClick(section)}
    >
      <span className="nav-item__icon">
        <Icon size={18} />
      </span>
      <span className="nav-item__text">{label}</span>
      {badge > 0 && <span className="nav-item__badge">{badge}</span>}
    </button>
  );
}
