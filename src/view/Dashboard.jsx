import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, CalendarX2, UserX, CheckCircle, Wallet } from 'lucide-react';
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
  const [activeModalCarta, setActiveModalCarta] = useState(null);

  const fetchCitas = async () => {
    setLoading(true);
    try {
      const estadoMap = {
        particulares:       CONFIG.ESTADOS.PENDIENTE_COORDINACION,
        soat:                CONFIG.ESTADOS.PENDIENTE_CARTA,
        aprobacion_cartas:   CONFIG.ESTADOS.PENDIENTE_APROBACION_CARTA,
        pendiente_pago:      CONFIG.ESTADOS.PENDIENTE_PAGO,
        coordinadas:         CONFIG.ESTADOS.CITA_COORDINADA,
        confirmadas:         CONFIG.ESTADOS.CONFIRMADA,
        historial:           CONFIG.ESTADOS.CONFIRMADA,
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

  const handleCoordinar = async (id, payload) => {
    await API.coordinarCita(id, payload);
    fetchCitas();
  };

  const handleAprobarCarta = async (id, numeroAutorizacion) => {
    await API.aprobarCartaSeguro(id, numeroAutorizacion);
    fetchCitas();
  };

  const handleMarcarAtendido = async (id, name) => {
    try {
      await API.marcarAtendido(id);
      alert(`${name} marcado como atendido.`);
      fetchCitas();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleMarcarNoAsistio = async (id, name) => {
    if (!window.confirm(`¿Confirmas que ${name} no asistió a su cita?`)) return;
    try {
      await API.marcarNoAsistio(id);
      alert(`Se notificó a ${name} sobre la inasistencia y reagendamiento.`);
      fetchCitas();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleConfirmarPagoPresencial = async (id, name) => {
    if (!window.confirm(`¿Confirmas que ${name} pagó en Caja?`)) return;
    try {
      await API.confirmarPagoPresencial(id);
      alert(`Pago presencial confirmado para ${name}.`);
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

  const titulosPorSeccion = {
    particulares:      'Solicitudes Particulares — Pendientes de Coordinación',
    soat:               'Pacientes con Seguro — Pendientes de Coordinación (Secretaria)',
    aprobacion_cartas:  'Cartas de Garantía — Pendientes de Aprobación (Administración)',
    pendiente_pago:     'Citas Esperando Pago Digital del Paciente',
    coordinadas:        'Citas Coordinadas y Listas para Atención',
    confirmadas:        'Pacientes Atendidos',
    historial:          'Historial Clínico de Citas',
  };

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">{titulosPorSeccion[section] || 'Gestión de Citas'}</h2>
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
                    <th>DNI</th><th>Paciente</th><th>Especialidad</th>
                    <th>Tipo</th><th>Aseguradora</th><th>N° Póliza</th><th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map(c => (
                    <tr key={c.id}>
                      <td>{c.dni_paciente}</td>
                      <td><strong>{c.nombres} {c.apellidos}</strong></td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.tipo_paciente}</td>
                      <td>{c.compania_seguro || <span className="text-muted">—</span>}</td>
                      <td>{c.numero_poliza || <span className="text-muted">—</span>}</td>
                      <td>
                        <button className="action-btn" onClick={() => setActiveModalCita(c)}>
                          Coordinar Médico
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'aprobacion_cartas' && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DNI</th><th>Paciente</th><th>Especialidad</th>
                    <th>Médico</th><th>Fecha</th><th>Aseguradora</th><th>N° Póliza</th><th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map(c => (
                    <tr key={c.id}>
                      <td>{c.dni_paciente}</td>
                      <td><strong>{c.nombres} {c.apellidos}</strong></td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.medico_nombre}</td>
                      <td>{c.fecha_cita ?? '—'} {c.hora_inicio_cita ?? ''}</td>
                      <td>{c.compania_seguro || '—'}</td>
                      <td>{c.numero_poliza || '—'}</td>
                      <td>
                        <button className="action-btn action-btn--soat" onClick={() => setActiveModalCarta(c)}>
                          Aprobar Carta
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'pendiente_pago' && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DNI</th><th>Paciente</th><th>Especialidad</th>
                    <th>Médico</th><th>Fecha</th><th>Hora</th><th>Tarifa</th><th>Estado</th>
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
                      <td><strong>S/ {parseFloat(c.tarifa_aplicada || 0).toFixed(2)}</strong></td>
                      <td><span className="level-badge level-badge--warning">Esperando pago digital</span></td>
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
                    <th>DNI</th><th>Paciente</th><th>Especialidad</th>
                    <th>Médico</th><th>Fecha</th><th>Hora</th><th>Tipo</th>
                    <th>Pago</th><th>Acción</th>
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

                        {c.tipo_paciente === 'Particular' && c.canal_pago === 'presencial' ? (
                          c.pago_confirmado ? (
                            <span className="pago-badge pago-badge--si">✓ Pagado</span>
                          ) : (
                            <span className="pago-badge pago-badge--no">Pendiente</span>
                          )
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="action-cell">

                        {c.tipo_paciente === 'Particular' && c.canal_pago === 'presencial' && !c.pago_confirmado && (
                          <button
                            className="action-btn"
                            onClick={() => handleConfirmarPagoPresencial(c.id, c.nombres)}
                            title="Confirmar que el paciente pagó en Caja"
                          >
                            <Wallet size={13} /> Confirmar Pago
                          </button>
                        )}
                        <button className="action-btn action-btn--confirm" onClick={() => handleMarcarAtendido(c.id, c.nombres)}>
                          <CheckCircle size={13} /> Atendido
                        </button>
                        <button className="action-btn action-btn--danger" onClick={() => handleMarcarNoAsistio(c.id, c.nombres)}>
                          <UserX size={13} /> No Asistió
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
                    <th>DNI</th><th>Paciente</th><th>Especialidad</th>
                    <th>Médico</th><th>Fecha</th><th>Tarifa</th><th>Tipo</th>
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
                    <th>ID</th><th>DNI</th><th>Paciente</th>
                    <th>Especialidad</th><th>Médico</th><th>Fecha</th><th>Estado</th>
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
                      <td><span className="level-badge level-badge--success">{c.estado_cita}</span></td>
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
          onConfirm={handleCoordinar}
        />
      )}
      {activeModalCarta && (
        <ModalSeguro
          cita={activeModalCarta}
          onClose={() => setActiveModalCarta(null)}
          onConfirm={handleAprobarCarta}
        />
      )}
    </div>
  );
}