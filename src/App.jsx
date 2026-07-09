import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Login from "./view/Login";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Dashboard from "./view/Dashboard";
import Reportes from "./view/Reportes";
import LogsDeveloper from "./view/LogsDeveloper";
import GestionUsuarios from "./view/GestionUsuarios";
import Perfil from "./view/Perfil";
import WhatsAppMetrics from "./view/WhatsAppMetrics";
import { API } from "./js/api";
import {
  CalendarCheck,
  ShieldCheck,
  CalendarClock,
  BadgeCheck,
  Archive,
  Activity,
  CreditCard,
  FileCheck2,
  Loader2,
  Users,
  AlertTriangle,
  User,
  MessageSquare,
  Terminal,
} from "lucide-react";

const DEFAULT_SECTIONS = {
  SECRETARIA: "particulares",
  ADMINISTRACION: "aprobacion_cartas",
  DUENO: "reportes",
  DEVELOPER: "reportes",
};

const SECCIONES_META = {
  particulares: { titulo: "Particular: Coordinar", icono: CalendarCheck },
  soat: { titulo: "Seguro: Coordinar Médico y Fecha", icono: ShieldCheck },
  aprobacion_cartas: {
    titulo: "Aprobación de Cartas de Garantía",
    icono: FileCheck2,
  },
  pendiente_pago: { titulo: "Pendiente Pago", icono: CreditCard },
  pago_expirado: { titulo: "Pagos Vencidos", icono: AlertTriangle },
  coordinadas: { titulo: "Citas Coordinadas", icono: CalendarClock },
  confirmadas: { titulo: "Citas Confirmadas", icono: BadgeCheck },
  historial: { titulo: "Historial Clínico", icono: Archive },
  reportes: { titulo: "Métricas Gerenciales", icono: Activity },
  whatsapp: { titulo: "Métricas de WhatsApp", icono: MessageSquare },
  logs: { titulo: "Logs de Auditoría", icono: Terminal },
  usuarios: { titulo: "Gestión de Usuarios", icono: Users },
  perfil: { titulo: "Mi Perfil", icono: User },
};

function AppContent() {
  const { user, loading, logout } = useAuth();

  const [section, setSection] = useState("particulares");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [lastUpdate, setLastUpdate] = useState("—");
  const [badges, setBadges] = useState({
    particulares: 0,
    soat: 0,
    aprobacion_cartas: 0,
    pendiente_pago: 0,
    pago_expirado: 0,
    coordinadas: 0,
    confirmadas: 0,
  });

  const verificarConexion = () => {
    API.verificarConexion().then((s) => setIsOnline(s));
    setLastUpdate(new Date().toLocaleTimeString("es-PE"));
  };

  useEffect(() => {
    if (!user) return;
    const defaultSec = DEFAULT_SECTIONS[user.rol] || "particulares";
    if (section === "particulares" && defaultSec !== "particulares") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSection(defaultSec);
    }
    verificarConexion();
    const t = setInterval(verificarConexion, 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loading) {
    return (
      <div className="app-loading">
        <Loader2 size={32} className="icon-spin" />
        <span>Cargando sesión...</span>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const handleUpdateBadge = (sec, count) =>
    setBadges((prev) => ({ ...prev, [sec]: count }));

  const handleRefreshAll = () => {
    verificarConexion();
    window.location.reload();
  };

  const canChangeOwnPassword = user.rol === "DEVELOPER" || user.rol === "DUENO";

  const renderContent = () => {
    switch (section) {
      case "reportes":
        return <Reportes />;
      case "whatsapp":
        return <WhatsAppMetrics />;
      case "logs":
        return <LogsDeveloper />;
      case "usuarios":
        return <GestionUsuarios />;
      case "perfil":
        return (
          <Perfil
            user={{ name: user.nombre, role: user.rol, email: user.email }}
            canChangePassword={canChangeOwnPassword}
            isDeveloper={user.rol === "DEVELOPER"}
          />
        );
      default:
        return (
          <Dashboard
            section={section}
            onUpdateBadges={handleUpdateBadge}
            userRole={user.rol}
          />
        );
    }
  };

  const meta = SECCIONES_META[section] || { titulo: section, icono: Activity };

  return (
    <div className="app-layout">
      {isSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar
        currentSection={section}
        onNavigate={(sec) => {
          setSection(sec);
          setIsSidebarOpen(false);
        }}
        badges={badges}
        onRefreshAll={handleRefreshAll}
        userRole={user.rol}
        isOpen={isSidebarOpen}
      />

      <div className="main-wrapper">
        <Topbar
          title={meta.titulo}
          icon={meta.icono}
          isOnline={isOnline}
          user={{ name: user.nombre, role: user.rol, email: user.email }}
          onToggleMenu={() => setIsSidebarOpen((p) => !p)}
          onLogout={logout}
          onPerfilClick={() => setSection("perfil")}
        />
        <main className="main-content">{renderContent()}</main>
        <footer className="app-footer">
          <span>
            © 2026 Clínica Santa Ana · Sistema de Admisión Inteligente
          </span>
          <span>Última actualización: {lastUpdate}</span>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
