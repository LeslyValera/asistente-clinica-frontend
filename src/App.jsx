import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './view/Login';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './view/Dashboard';
import Reportes from './view/Reportes';
import { API } from './js/api';
import {
  CalendarCheck, ShieldCheck, CalendarClock,
  BadgeCheck, Archive, Activity, CreditCard, FileCheck2, Loader2,
} from 'lucide-react';

function AppContent() {
  const { user, loading, logout } = useAuth();

  const [section, setSection]           = useState('particulares');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isOnline, setIsOnline]         = useState(true);
  const [lastUpdate, setLastUpdate]     = useState('—');
  const [badges, setBadges] = useState({
    particulares: 0, soat: 0, aprobacion_cartas: 0,
    pendiente_pago: 0, coordinadas: 0, confirmadas: 0,
  });

  const verificarConexion = () => {
    API.verificarConexion().then(s => setIsOnline(s));
    setLastUpdate(new Date().toLocaleTimeString('es-PE'));
  };

  useEffect(() => {
    if (!user) return;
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
    return <Login />;
  }

  const handleUpdateBadge = (sec, count) =>
    setBadges(prev => ({ ...prev, [sec]: count }));

  const handleRefreshAll = () => {
    verificarConexion();
    window.location.reload();
  };

  const seccionesMeta = {
    particulares:       { titulo: 'Pendiente Coordinación',                  icono: CalendarCheck },
    soat:                { titulo: 'Seguro: Coordinar Médico y Fecha',       icono: ShieldCheck   },
    aprobacion_cartas:   { titulo: 'Aprobación de Cartas de Garantía',       icono: FileCheck2    },
    pendiente_pago:      { titulo: 'Pendiente Pago',                         icono: CreditCard    },
    coordinadas:         { titulo: 'Citas Coordinadas',                      icono: CalendarClock },
    confirmadas:         { titulo: 'Confirmadas / Caja',                     icono: BadgeCheck    },
    historial:           { titulo: 'Historial Clínico',                     icono: Archive       },
    reportes:            { titulo: 'Dashboard de Control Gerencial',        icono: Activity      },
  };

  return (
    <div className="app-layout">
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      <Sidebar
        currentSection={section}
        onNavigate={sec => { setSection(sec); setIsSidebarOpen(false); }}
        badges={badges}
        onRefreshAll={handleRefreshAll}
        userRole={user.rol}
        isOpen={isSidebarOpen}
      />

      <div className="main-wrapper">
        <Topbar
          title={seccionesMeta[section].titulo}
          icon={seccionesMeta[section].icono}
          isOnline={isOnline}
          user={{ name: user.nombre, role: user.rol }}
          onToggleMenu={() => setIsSidebarOpen(p => !p)}
          onLogout={logout}
        />
        <main className="main-content">
          {section === 'reportes'
            ? <Reportes />
            : <Dashboard section={section} onUpdateBadges={handleUpdateBadge} />
          }
        </main>
        <footer className="app-footer">
          <span>© 2026 Clínica Santa Ana · Sistema de Admisión Inteligente HITL</span>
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