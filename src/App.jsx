import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import LoginPage from "./pages/LoginPage";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import AppointmentsPage from "./pages/appointments/AppointmentsPage";
import ReportsPage from "./pages/ReportsPage";
import AuditLogPage from "./pages/AuditLogPage";
import UserManagementPage from "./pages/UserManagementPage";
import ProfilePage from "./pages/ProfilePage";
import WhatsAppMetricsPage from "./pages/WhatsAppMetricsPage";
import SessionLogPage from "./pages/SessionLogPage";
import OwnerLogPage from "./pages/owner-log/OwnerLogPage";
import PrivacyNoticePage from "./pages/PrivacyNoticePage";
import PendingRequestsPage from "./pages/PendingRequestsPage";
import DoctorsPage from "./pages/doctors/DoctorsPage";
import { verificarConexion as comprobarConexion } from "./services/http-client";
import { pendingRequestsApi } from "./services/pending-requests.api";
import { reassignmentApi } from "./services/reassignment.api";
import {
  SECCIONES,
  puedeVerSeccion as rolPuedeVer,
  seccionInicial,
} from "./config/navigation";
import { Activity, Loader2 } from "lucide-react";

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
    medicos: 0,
    solicitudes: 0,
  });

  const verificarConexion = () => {
    comprobarConexion().then((s) => setIsOnline(s));
    setLastUpdate(new Date().toLocaleTimeString("es-PE"));
  };

  useEffect(() => {
    if (!user) return;
    const defaultSec = seccionInicial(user.rol);
    if (section === "particulares" && defaultSec !== "particulares") {
      setSection(defaultSec);
    }
    if (user.rol === "SECRETARIA") {
      reassignmentApi
        .getPendientesReasignacion()
        .then((p) => setBadges((prev) => ({ ...prev, medicos: p.length })))
        .catch(() => {});
      pendingRequestsApi
        .getSolicitudesPendientes()
        .then((r) =>
          setBadges((prev) => ({
            ...prev,
            solicitudes: r.solicitudes.filter((s) => s.estado === "PENDIENTE")
              .length,
          })),
        )
        .catch(() => {});
    }
    verificarConexion();
    const t = setInterval(verificarConexion, 15000);
    return () => clearInterval(t);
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
    return <LoginPage />;
  }

  const handleUpdateBadge = (sec, count) =>
    setBadges((prev) => ({ ...prev, [sec]: count }));

  const handleRefreshAll = () => {
    verificarConexion();
    window.location.reload();
  };

  const canChangeOwnPassword = user.rol === "DEVELOPER" || user.rol === "DUENO";

  const puedeVerSeccion = (sec) => rolPuedeVer(sec, user.rol);

  const navegar = (sec) => {
    setSection(puedeVerSeccion(sec) ? sec : seccionInicial(user.rol));
  };

  const seccionActiva = puedeVerSeccion(section)
    ? section
    : seccionInicial(user.rol);

  const renderContent = () => {
    switch (seccionActiva) {
      case "medicos":
        return (
          <DoctorsPage
            userRole={user.rol}
            onPendientesChange={(n) => handleUpdateBadge("medicos", n)}
          />
        );
      case "reportes":
        return <ReportsPage />;
      case "whatsapp":
        return <WhatsAppMetricsPage />;
      case "sesiones":
        return <SessionLogPage />;
      case "bitacora":
        return <OwnerLogPage onNavigate={navegar} />;
      case "privacidad":
        return <PrivacyNoticePage />;
      case "solicitudes":
        return (
          <PendingRequestsPage
            onPendientesChange={(n) => handleUpdateBadge("solicitudes", n)}
          />
        );
      case "logs":
        return <AuditLogPage />;
      case "usuarios":
        return <UserManagementPage />;
      case "perfil":
        return (
          <ProfilePage
            user={{ name: user.nombre, role: user.rol, email: user.email }}
            canChangePassword={canChangeOwnPassword}
            isDeveloper={user.rol === "DEVELOPER"}
          />
        );
      default:
        return (
          <AppointmentsPage
            section={seccionActiva}
            onUpdateBadges={handleUpdateBadge}
            userRole={user.rol}
          />
        );
    }
  };

  const meta = SECCIONES[seccionActiva] || {
    titulo: seccionActiva,
    icono: Activity,
  };

  return (
    <div className="app-layout">
      {isSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar
        currentSection={seccionActiva}
        onNavigate={(sec) => {
          navegar(sec);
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
