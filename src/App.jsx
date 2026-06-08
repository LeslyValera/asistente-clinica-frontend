import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './view/Dashboard';
import Reportes from './view/Reportes';
import { API } from './js/api';
import { CalendarCheck, ShieldCheck, CalendarClock, BadgeCheck, Archive, Activity } from 'lucide-react';

export default function App() {
  const [section, setSection] = useState('particulares');
  const [isOnline, setIsOnline] = useState(true);
  const [badges, setBadges] = useState({ particulares: 0, soat: 0, coordinadas: 0, confirmadas: 0 });
  const [lastUpdate, setLastUpdate] = useState("—");
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [user] = useState({ name: "Lesly Flores", role: "admin" });

  const verificarConexionServidor = () => {
    API.verificarConexion().then(status => setIsOnline(status));
    setLastUpdate(new Date().toLocaleTimeString("es-PE"));
  };

  useEffect(() => {
    verificarConexionServidor();
    const interval = setInterval(verificarConexionServidor, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateBadge = (sec, count) => {
    setBadges(prev => ({ ...prev, [sec]: count }));
  };

  const handleRefreshAll = () => {
    verificarConexionServidor();
    alert("Sincronizando todas las especialidades con el servidor...");
    window.location.reload();
  };

  const seccionesMeta = {
    particulares: { titulo: "Pendiente Coordinación", icono: CalendarCheck },
    soat:         { titulo: "Trámites Seguro / SOAT", icono: ShieldCheck },
    coordinadas:  { titulo: "Citas Coordinadas",       icono: CalendarClock },
    confirmadas:  { titulo: "Confirmadas / Caja",       icono: BadgeCheck },
    historial:    { titulo: "Historial Clínico de Citas", icono: Archive },
    reportes:     { titulo: "Dashboard de Control Gerencial", icono: Activity }
  };

  return (
    <div className="app-layout">
      <Sidebar
        currentSection={section}
        onNavigate={(sec) => { 
          setSection(sec);
          setIsSidebarOpen(false);
        }}
        badges={badges}
        onRefreshAll={handleRefreshAll}
        userRole={user.role}
        isOpen={isSidebarOpen}
      />
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>
      )}

      <div className="main-wrapper">
        <Topbar
          title={seccionesMeta[section].titulo}
          icon={seccionesMeta[section].icono}
          isOnline={isOnline}
          user={user}
          onToggleMenu={() => setIsSidebarOpen(true)}
        />
        <main className="main-content">
          {section === 'reportes' ? (
            <Reportes />
          ) : (
            <Dashboard section={section} onUpdateBadges={handleUpdateBadge} />
          )}
        </main>
        <footer className="app-footer">
          <span>© 2026 Clínica Santa Ana · Sistema de Admisión Inteligente HITL</span>
          <span>Última actualización: {lastUpdate}</span>
        </footer>
      </div>
    </div>
  );
}