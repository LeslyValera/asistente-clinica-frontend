import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, CalendarX2 } from 'lucide-react';
import { API } from '../js/api';
import { CONFIG } from '../js/config';
import CardCita from '../components/CardCita';
import ModalAsignar from '../components/ModalAsignar';
import ModalSeguro from '../components/ModalSeguro';

export default function Dashboard({ section, onUpdateBadges }) {
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModalCita, setActiveModalCita] = useState(null);
  const [activeModalSoat, setActiveModalSoat] = useState(null);

  const fetchCitas = async () => {
    setLoading(true);
    try {
      const estadoMap = {
        particulares: CONFIG.ESTADOS.PENDIENTE_COORDINACION,
        soat:         CONFIG.ESTADOS.PENDIENTE_CARTA,
        coordinadas:  CONFIG.ESTADOS.CITA_COORDINADA,
        confirmadas:  CONFIG.ESTADOS.CONFIRMADA,
        historial:    CONFIG.ESTADOS.CONFIRMADA,
      };
      const estadoTarget = estadoMap[section] ?? CONFIG.ESTADOS.PENDIENTE_COORDINACION;

      const data = await API.getCitas(estadoTarget);
      setCitas(data);
      onUpdateBadges(section, data.length);
    } catch (e) {
      console.error('[Dashboard] fetchCitas error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCitas([]);  
    fetchCitas();
  }, [section]);

  const handleConfirmAsignacion = async (id, payload) => {
    await API.patchCita(id, payload);
    fetchCitas();
  };

  const handleConfirmSOAT = async (id, payload) => {
    await API.patchCita(id, payload);
    fetchCitas();
  };

  const handleConfirmAsistencia = async (id, name) => {
    try {
      await API.patchCita(id, {});
      alert(`Asistencia confirmada para ${name}. Pasado a Caja.`);
      fetchCitas();
    } catch (e) {
      alert(e.message);
    }
  };

  const filteredCitas = citas.filter(c => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const dni    = String(c.dni_paciente || "").toLowerCase();
    const nombre = `${c.nombres || ""} ${c.apellidos || ""}`.toLowerCase();
    return dni.includes(q) || nombre.includes(q);
  });

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Gestión Multidisciplinaria de Especialidades</h2>
          <p className="section-subtitle">
            Sincronizado en tiempo real con la Base de Datos Relacional de la clínica.
          </p>
        </div>
        <div className="section-header__actions">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Buscar por DNI o Nombre…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="btn btn--primary" onClick={fetchCitas} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'icon-spin' : ''} />
            {loading ? 'Cargando…' : 'Recargar'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
          <span>Sincronizando flujos con el Servidor…</span>
        </div>
      ) : filteredCitas.length === 0 ? (
        <div className="empty-state">
          <CalendarX2 size={48} />
          <h3>Bandeja sin registros activos</h3>
          <p>No hay transacciones pendientes de validación en este módulo.</p>
        </div>
      ) : (
        <>
          {section === 'particulares' && (
            <div className="cards-grid">
              {filteredCitas.map(c => (
                <CardCita key={c.id} cita={c} onAsignarClick={setActiveModalCita} />
              ))}
            </div>
          )}

          {section === 'soat' && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DNI</th>
                    <th>Paciente</th>
                    <th>Especialidad</th>
                    <th>Tipo</th>
                    <th>Preferencia</th>
                    <th>Médico</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map(c => (
                    <tr key={c.id}>
                      <td>{c.dni_paciente}</td>
                      <td><strong>{c.nombres} {c.apellidos}</strong></td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.tipo_paciente}</td>
                      <td>
                        <span className={`pref-chip ${(c.preferencia_horaria || '').toLowerCase().includes('ma') ? 'pref-chip--manana' : 'pref-chip--tarde'}`}>
                          {c.preferencia_horaria}
                        </span>
                      </td>
                      <td>{c.medico_nombre || <span className="text-muted">Sin asignar</span>}</td>
                      <td>
                        <button className="action-btn action-btn--soat" onClick={() => setActiveModalSoat(c)}>
                          Aprobar Seguro
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'coordinadas' && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DNI</th>
                    <th>Paciente</th>
                    <th>Especialidad</th>
                    <th>Médico</th>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Tipo</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map(c => (
                    <tr key={c.id}>
                      <td>{c.dni_paciente}</td>
                      <td><strong>{c.nombres} {c.apellidos}</strong></td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.medico_nombre}</td>
                      <td>{c.fecha_cita ?? '—'}</td>
                      <td>{c.hora_inicio_cita ?? '—'}</td>
                      <td>
                        <span className={`type-chip ${c.tipo_paciente === 'Seguro SOAT' ? 'type-chip--soat' : 'type-chip--particular'}`}>
                          {c.tipo_paciente}
                        </span>
                      </td>
                      <td>
                        <button
                          className="action-btn action-btn--confirm"
                          onClick={() => handleConfirmAsistencia(c.id, c.nombres)}
                        >
                          Confirmar Cita
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'confirmadas' && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DNI</th>
                    <th>Paciente</th>
                    <th>Especialidad</th>
                    <th>Médico</th>
                    <th>Fecha</th>
                    <th>Tarifa</th>
                    <th>Tipo</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map(c => (
                    <tr key={c.id}>
                      <td>{c.dni_paciente}</td>
                      <td><strong>{c.nombres} {c.apellidos}</strong></td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.medico_nombre}</td>
                      <td>{c.fecha_cita ?? '—'}</td>
                      <td><strong>S/ {parseFloat(c.tarifa_aplicada || 0).toFixed(2)}</strong></td>
                      <td>
                        <span className={`type-chip ${c.tipo_paciente === 'Seguro SOAT' ? 'type-chip--soat' : 'type-chip--particular'}`}>
                          {c.tipo_paciente}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'historial' && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>DNI</th>
                    <th>Paciente</th>
                    <th>Especialidad</th>
                    <th>Médico</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map(c => (
                    <tr key={c.id}>
                      <td>#{c.id}</td>
                      <td>{c.dni_paciente}</td>
                      <td>{c.nombres} {c.apellidos}</td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.medico_nombre}</td>
                      <td>{c.fecha_cita ?? '—'}</td>
                      <td>
                        <span className="level-badge level-badge--success">{c.estado_cita}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {activeModalCita && (
        <ModalAsignar
          cita={activeModalCita}
          onClose={() => setActiveModalCita(null)}
          onConfirm={handleConfirmAsignacion}
        />
      )}
      {activeModalSoat && (
        <ModalSeguro
          cita={activeModalSoat}
          onClose={() => setActiveModalSoat(null)}
          onConfirm={handleConfirmSOAT}
        />
      )}
    </div>
  );
}