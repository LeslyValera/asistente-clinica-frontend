import { Headphones } from "lucide-react";
import logoClinica from "../../assets/images/LOGO_CLINICA_FATIMA.png";
import { MENU_POR_ROL, MENU_SISTEMA, SECCIONES } from "../../config/navigation";

export default function Sidebar({
  currentSection,
  onNavigate,
  badges,
  onRefreshAll,
  userRole,
  isOpen,
}) {
  const menuDelRol = MENU_POR_ROL[(userRole || "").toUpperCase()];

  const items = (menu) =>
    menu.items.map(({ seccion, conContador }) => (
      <NavItem
        key={seccion}
        section={seccion}
        label={SECCIONES[seccion].menu}
        icon={SECCIONES[seccion].icono}
        current={currentSection}
        onClick={onNavigate}
        badge={conContador ? badges[seccion] : undefined}
      />
    ));

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`} id="sidebar">
      <div className="sidebar__brand-wrap">
        <button
          type="button"
          className="sidebar__brand"
          onClick={onRefreshAll}
          title="Actualizar todo"
        >
          <img
            src={logoClinica}
            alt="Logo Clínica"
            className="sidebar__logo"
          />
          <span className="brand-sub">Sistema de Admisión</span>
        </button>
      </div>

      <nav className="sidebar__nav">
        {menuDelRol && (
          <>
            <span className="nav-label">{menuDelRol.grupo}</span>
            {items(menuDelRol)}
          </>
        )}

        <span className="nav-label" style={{ marginTop: "1.5rem" }}>
          {MENU_SISTEMA.grupo}
        </span>

        {items(MENU_SISTEMA)}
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
