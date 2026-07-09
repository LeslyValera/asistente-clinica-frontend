import { useState, useEffect, useRef } from "react";
import {
  Search,
  RefreshCw,
  CalendarX2,
  UserX,
  CheckCircle,
  Wallet,
  Clock,
  CreditCard,
  Shield,
  CalendarPlus,
  Edit3,
  Trash2,
  MoreVertical,
  Calendar,
  ArrowUpDown,
  X,
  Stethoscope,
  User,
  Phone,
} from "lucide-react";
import { API } from "../js/api";
import { CONFIG } from "../js/config";
import CardCita from "../components/CardCita";
import ModalAsignar from "../components/ModalAsignar";
import ModalSeguro from "../components/ModalSeguro";
import ModalNuevaCita from "../components/ModalNuevaCita";
import ModalEditarCita from "../components/ModalEditarCita";
import ModalCancelarCita from "../components/ModalCancelarCita";

const TZ = "America/Lima";

function formatFecha(fechaRaw) {
  if (!fechaRaw) return "—";
  const d = new Date(fechaRaw);
  if (isNaN(d)) return "—";
  return d.toLocaleDateString("es-PE", {
    timeZone: TZ,
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatHora(horaRaw) {
  if (!horaRaw) return "—";
  const [h, m] = horaRaw.split(":").map(Number);
  if (isNaN(h)) return horaRaw;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

function formatOrden(fechaRegistro) {
  if (!fechaRegistro) return "";
  const d = new Date(fechaRegistro);
  if (isNaN(d)) return "";
  return d.toLocaleString("es-PE", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function PagoBadge({ cita }) {
  if (cita.tipo_paciente === "Seguro SOAT") {
    return (
      <span className="pago-badge pago-badge--seguro">
        <Shield size={11} /> Seguro
      </span>
    );
  }
  if (cita.canal_pago === "digital") {
    return cita.pago_confirmado ? (
      <span className="pago-badge pago-badge--si">✓ Digital</span>
    ) : (
      <span className="pago-badge pago-badge--no">Pendiente digital</span>
    );
  }
  if (cita.canal_pago === "presencial") {
    return cita.pago_confirmado ? (
      <span className="pago-badge pago-badge--si">✓ Presencial</span>
    ) : (
      <span className="pago-badge pago-badge--no">Pendiente caja</span>
    );
  }
  return <span className="text-muted">—</span>;
}

function OrdenLlegada({ index }) {
  return <span className="orden-badge">#{index + 1}</span>;
}

export default function Dashboard({ section, onUpdateBadges, userRole }) {
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModalCita, setActiveModalCita] = useState(null);
  const [activeModalCarta, setActiveModalCarta] = useState(null);
  const [showNuevaCita, setShowNuevaCita] = useState(false);
  const [activeModalEditar, setActiveModalEditar] = useState(null);
  const [activeModalCancelar, setActiveModalCancelar] = useState(null);
  const [activeModalRechazo, setActiveModalRechazo] = useState(null);
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroFechaInput, setFiltroFechaInput] = useState("");
  const [ordenHora, setOrdenHora] = useState("asc");

  const fetchCitas = async () => {
    setLoading(true);
    try {
      const estadoMap = {
        particulares: CONFIG.ESTADOS.PENDIENTE_COORDINACION,
        soat: CONFIG.ESTADOS.PENDIENTE_CARTA,
        aprobacion_cartas: CONFIG.ESTADOS.PENDIENTE_APROBACION_CARTA,
        pendiente_pago: CONFIG.ESTADOS.PENDIENTE_PAGO,
        pago_expirado: CONFIG.ESTADOS.PAGO_EXPIRADO,
        coordinadas: CONFIG.ESTADOS.CITA_COORDINADA,
        confirmadas: CONFIG.ESTADOS.CONFIRMADA,
        historial: CONFIG.ESTADOS.CONFIRMADA,
      };
      const estadoTarget =
        estadoMap[section] ?? CONFIG.ESTADOS.PENDIENTE_COORDINACION;

      const data = await API.getCitas(estadoTarget);
      setCitas(data);
      onUpdateBadges(section, data.length);
    } catch (e) {
      console.error("[Dashboard] fetchCitas error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCitas([]);
    setFiltroTipo("todos");
    setFiltroFechaInput("");
    setOrdenHora("asc");
    fetchCitas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  const handleCoordinar = async (id, payload) => {
    await API.coordinarCita(id, payload);
    fetchCitas();
  };

  const handleAprobarCarta = async (id, numeroAutorizacion) => {
    await API.aprobarCartaSeguro(id, numeroAutorizacion);
    fetchCitas();
  };

  const handleRechazarCarta = async (id, motivo) => {
    await API.rechazarCarta(id, motivo);
    alert("Carta rechazada. El paciente ha sido notificado.");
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

  const handleEditarCita = async (id, payload) => {
    await API.editarCita(id, payload);
    alert("Cita actualizada correctamente.");
    fetchCitas();
  };

  const handleCancelarCita = async (id, motivo) => {
    await API.eliminarCita(id, motivo);
    alert("Cita cancelada correctamente.");
    fetchCitas();
  };

  const getFechaCita = (c) =>
    c.fecha_cita ? new Date(c.fecha_cita).toISOString().slice(0, 10) : null;

  const getHoraSort = (c) => c.hora_inicio_cita || "99:99";

  const filteredCitas = citas
    .filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        String(c.dni_paciente || "")
          .toLowerCase()
          .includes(q) ||
        `${c.nombres || ""} ${c.apellidos || ""}`.toLowerCase().includes(q);

      if (!matchSearch) return false;

      if (filtroFechaInput) {
        const fc = getFechaCita(c);
        if (!fc || fc !== filtroFechaInput) return false;
      }

      if (filtroTipo === "particular") return c.tipo_paciente === "Particular";
      if (filtroTipo === "seguro") return c.tipo_paciente === "Seguro SOAT";
      return true;
    })
    .sort((a, b) => {
      if (section === "coordinadas" || section === "confirmadas") {
        const ha = getHoraSort(a);
        const hb = getHoraSort(b);
        return ordenHora === "asc" ? ha.localeCompare(hb) : hb.localeCompare(ha);
      }
      return 0;
    });

  const showFechaFilter =
    section === "coordinadas" || section === "pendiente_pago" || section === "confirmadas";
  const showTipoFilter = section === "confirmadas";

  const particulares = filteredCitas.filter(
    (c) => c.tipo_paciente === "Particular",
  );
  const asegurados = filteredCitas.filter(
    (c) => c.tipo_paciente === "Seguro SOAT",
  );

  const titulosPorSeccion = {
    particulares: "Solicitudes Particulares — Pendientes de Coordinación",
    soat: "Pacientes con Seguro — Pendientes de Coordinación (Secretaria)",
    aprobacion_cartas:
      "Cartas de Garantía — Pendientes de Aprobación (Administración)",
    pendiente_pago: "Citas Esperando Pago Digital del Paciente",
    pago_expirado: "Citas con Pago Vencido — Requieren Acción",
    coordinadas: "Citas Coordinadas y Listas para Atención",
    confirmadas: "Pacientes Atendidos",
    historial: "Historial Clínico de Citas",
  };

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            {titulosPorSeccion[section] || "Gestión de Citas"}
          </h2>
          <p className="section-subtitle">
            Sincronizado en tiempo real con la Base de Datos Relacional de la
            clínica.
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
          {showFechaFilter && (
            <div className="filter-group">
              <div className="filter-date-picker">
                <Calendar size={14} />
                <input
                  type="date"
                  className="filter-date-input"
                  value={filtroFechaInput}
                  onChange={(e) => setFiltroFechaInput(e.target.value)}
                />
                {filtroFechaInput && (
                  <button
                    className="filter-date-clear"
                    onClick={() => setFiltroFechaInput("")}
                    title="Limpiar fecha"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
              <button
                className={`filter-tab ${ordenHora === "asc" ? "" : "filter-tab--active"}`}
                onClick={() => setOrdenHora((p) => (p === "asc" ? "desc" : "asc"))}
                title="Ordenar por hora"
              >
                <ArrowUpDown size={12} />
                Hora {ordenHora === "asc" ? "↑" : "↓"}
              </button>
            </div>
          )}
          {(userRole === "SECRETARIA" || userRole === "DEVELOPER") &&
            (section === "particulares" || section === "soat") && (
            <button
              className="btn btn--primary"
              onClick={() => setShowNuevaCita(true)}
            >
              <CalendarPlus size={14} />
              Nueva Cita
            </button>
          )}
          {showTipoFilter && (
            <div className="filter-tabs">
              <button
                className={`filter-tab ${filtroTipo === "todos" ? "filter-tab--active" : ""}`}
                onClick={() => setFiltroTipo("todos")}
              >
                Todos ({filteredCitas.length})
              </button>
              <button
                className={`filter-tab ${filtroTipo === "particular" ? "filter-tab--active" : ""}`}
                onClick={() => setFiltroTipo("particular")}
              >
                <CreditCard size={12} /> Particular ({particulares.length})
              </button>
              <button
                className={`filter-tab ${filtroTipo === "seguro" ? "filter-tab--active" : ""}`}
                onClick={() => setFiltroTipo("seguro")}
              >
                <Shield size={12} /> Seguro ({asegurados.length})
              </button>
            </div>
          )}
          <button
            className="btn btn--primary"
            onClick={fetchCitas}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? "icon-spin" : ""} />
            {loading ? "Cargando…" : "Recargar"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
          <span>Sincronizando flujos con el Servidor…</span>
        </div>
      ) : filteredCitas.length === 0 && section !== "coordinadas" ? (
        <div className="empty-state">
          <CalendarX2 size={48} />
          <h3>Bandeja sin registros activos</h3>
          <p>No hay transacciones pendientes de validación en este módulo.</p>
        </div>
      ) : (
        <>
          {section === "particulares" && (
            <div className="cards-grid">
              {filteredCitas.map((c, i) => (
                <CardCita
                  key={c.id}
                  cita={c}
                  orden={i + 1}
                  onAsignarClick={setActiveModalCita}
                  onEditarClick={setActiveModalEditar}
                  onCancelarClick={setActiveModalCancelar}
                />
              ))}
            </div>
          )}

          {section === "soat" && (
            <div className="coord-list">
              {filteredCitas.length === 0 ? (
                <div className="empty-state--compact">
                  <Shield size={28} />
                  <p>No hay citas SOAT pendientes de coordinación.</p>
                </div>
              ) : (
                filteredCitas.map((c, i) => (
                  <div key={c.id} className="coord-row">
                    <div className="coord-row__order">
                      <span className="orden-badge">{i + 1}</span>
                    </div>
                    <div className="coord-row__info">
                      <div className="coord-row__main">
                        <span className="coord-row__name">
                          {c.nombres} {c.apellidos}
                        </span>
                        <span className="coord-row__dni">DNI {c.dni_paciente}</span>
                        {c.telefono_paciente && (
                          <span className="coord-row__dni">
                            <Phone size={12} /> {c.telefono_paciente}
                          </span>
                        )}
                      </div>
                      <div className="coord-row__details">
                        <span className="coord-row__detail">
                          <Stethoscope size={12} /> {c.nombre_especialidad}
                        </span>
                        {c.compania_seguro && (
                          <span className="coord-row__detail">
                            <Shield size={12} /> {c.compania_seguro}
                          </span>
                        )}
                        {(c.placa_vehiculo || c.numero_poliza) && (
                          <span className="coord-row__detail">
                            🚗 {c.placa_vehiculo || c.numero_poliza}
                          </span>
                        )}
                        {c.fecha_orden_medica && (
                          <span className="coord-row__detail">
                            <Calendar size={12} /> Orden: {formatFecha(c.fecha_orden_medica)}
                          </span>
                        )}
                        <span className="coord-row__detail">
                          <Clock size={12} /> Llegada: {formatOrden(c.fecha_registro)}
                        </span>
                      </div>
                    </div>
                    <div className="coord-row__actions">
                      <button
                        className="action-btn"
                        onClick={() => setActiveModalCita(c)}
                      >
                        Coordinar Médico
                      </button>
                      <button
                        className="action-btn action-btn--edit"
                        onClick={() => setActiveModalEditar(c)}
                        title="Editar cita"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        className="action-btn action-btn--danger"
                        onClick={() => setActiveModalCancelar(c)}
                        title="Cancelar cita"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {section === "aprobacion_cartas" && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>DNI</th>
                    <th>Paciente</th>
                    <th>Especialidad</th>
                    <th>Médico</th>
                    <th>Fecha</th>
                    <th>Aseguradora</th>
                    <th>N° Póliza</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map((c, i) => (
                    <tr key={c.id}>
                      <td>
                        <OrdenLlegada index={i} />
                      </td>
                      <td>{c.dni_paciente}</td>
                      <td>
                        <strong>
                          {c.nombres} {c.apellidos}
                        </strong>
                      </td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.medico_nombre}</td>
                      <td>{formatFecha(c.fecha_cita)}</td>
                      <td>{c.compania_seguro || "—"}</td>
                      <td>{c.placa_vehiculo || c.numero_poliza || "—"}</td>
                      <td className="action-cell">
                        <button
                          className="action-btn action-btn--soat"
                          onClick={() => setActiveModalCarta(c)}
                        >
                          Aprobar
                        </button>
                        <button
                          className="action-btn action-btn--danger"
                          onClick={() => setActiveModalRechazo(c)}
                        >
                          Rechazar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === "pendiente_pago" && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>DNI</th>
                    <th>Paciente</th>
                    <th>Especialidad</th>
                    <th>Médico</th>
                    <th>Fecha Cita</th>
                    <th>Hora</th>
                    <th>Tarifa</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map((c, i) => (
                    <tr key={c.id}>
                      <td>
                        <OrdenLlegada index={i} />
                      </td>
                      <td>{c.dni_paciente}</td>
                      <td>
                        <strong>
                          {c.nombres} {c.apellidos}
                        </strong>
                      </td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.medico_nombre}</td>
                      <td>{formatFecha(c.fecha_cita)}</td>
                      <td>{formatHora(c.hora_inicio_cita)}</td>
                      <td>
                        <strong>
                          S/ {parseFloat(c.tarifa_aplicada || 0).toFixed(2)}
                        </strong>
                      </td>
                      <td>
                        <span className="level-badge level-badge--warning">
                          Esperando pago digital
                        </span>
                      </td>
                      <td className="action-cell">
                        <button
                          className="action-btn action-btn--edit"
                          onClick={() => setActiveModalEditar(c)}
                          title="Editar cita"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          className="action-btn action-btn--danger"
                          onClick={() => setActiveModalCancelar(c)}
                          title="Cancelar cita"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === "pago_expirado" && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>DNI</th>
                    <th>Paciente</th>
                    <th>Especialidad</th>
                    <th>Médico</th>
                    <th>Fecha Cita</th>
                    <th>Hora</th>
                    <th>Tarifa</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map((c, i) => (
                    <tr key={c.id}>
                      <td>
                        <OrdenLlegada index={i} />
                      </td>
                      <td>{c.dni_paciente}</td>
                      <td>
                        <strong>
                          {c.nombres} {c.apellidos}
                        </strong>
                      </td>
                      <td>{c.nombre_especialidad}</td>
                      <td>
                        {c.medico_nombre || (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td>{formatFecha(c.fecha_cita)}</td>
                      <td>{formatHora(c.hora_inicio_cita)}</td>
                      <td>
                        <strong>
                          S/ {parseFloat(c.tarifa_aplicada || 0).toFixed(2)}
                        </strong>
                      </td>
                      <td className="action-cell">
                        <span className="level-badge level-badge--danger">
                          Pago vencido
                        </span>
                        <button
                          className="action-btn action-btn--danger"
                          onClick={() => setActiveModalCancelar(c)}
                          title="Cancelar cita"
                        >
                          <Trash2 size={13} /> Cancelar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === "coordinadas" && (
            <>
              <div className="coord-tabs">
                <button
                  className={`coord-tab ${filtroTipo === "todos" ? "coord-tab--active" : ""}`}
                  onClick={() => setFiltroTipo("todos")}
                >
                  Todas
                  <span className="coord-tab__count">{filteredCitas.length}</span>
                </button>
                <button
                  className={`coord-tab ${filtroTipo === "particular" ? "coord-tab--active" : ""}`}
                  onClick={() => setFiltroTipo("particular")}
                >
                  <CreditCard size={14} />
                  Particulares
                  <span className="coord-tab__count">{particulares.length}</span>
                </button>
                <button
                  className={`coord-tab ${filtroTipo === "seguro" ? "coord-tab--active" : ""}`}
                  onClick={() => setFiltroTipo("seguro")}
                >
                  <Shield size={14} />
                  SOAT
                  <span className="coord-tab__count">{asegurados.length}</span>
                </button>
              </div>

              {filteredCitas.length === 0 ? (
                <div className="empty-state empty-state--compact">
                  <CalendarX2 size={36} />
                  <h3>No hay citas coordinadas</h3>
                </div>
              ) : (
                <CoordinadasTable
                  citas={filteredCitas}
                  onConfirmarPago={handleConfirmarPagoPresencial}
                  onAtendido={handleMarcarAtendido}
                  onNoAsistio={handleMarcarNoAsistio}
                  onEditar={setActiveModalEditar}
                  onCancelar={setActiveModalCancelar}
                />
              )}
            </>
          )}

          {section === "confirmadas" && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>DNI</th>
                    <th>Paciente</th>
                    <th>Especialidad</th>
                    <th>Médico</th>
                    <th>Fecha Cita</th>
                    <th>Hora</th>
                    <th>Tarifa</th>
                    <th>Tipo</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map((c, i) => (
                    <tr key={c.id}>
                      <td>
                        <OrdenLlegada index={i} />
                      </td>
                      <td>{c.dni_paciente}</td>
                      <td>
                        <strong>
                          {c.nombres} {c.apellidos}
                        </strong>
                      </td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.medico_nombre}</td>
                      <td>{formatFecha(c.fecha_cita)}</td>
                      <td>{formatHora(c.hora_inicio_cita)}</td>
                      <td>
                        <strong>
                          S/ {parseFloat(c.tarifa_aplicada || 0).toFixed(2)}
                        </strong>
                      </td>
                      <td>
                        <span
                          className={`type-chip ${c.tipo_paciente === "Seguro SOAT" ? "type-chip--soat" : "type-chip--particular"}`}
                        >
                          {c.tipo_paciente}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === "historial" && (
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
                    <th>Hora</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitas.map((c) => (
                    <tr key={c.id}>
                      <td>#{c.id}</td>
                      <td>{c.dni_paciente}</td>
                      <td>
                        {c.nombres} {c.apellidos}
                      </td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{c.medico_nombre}</td>
                      <td>{formatFecha(c.fecha_cita)}</td>
                      <td>{formatHora(c.hora_inicio_cita)}</td>
                      <td>
                        <span className="level-badge level-badge--success">
                          {c.estado_cita}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {showNuevaCita && (
        <ModalNuevaCita
          onClose={() => setShowNuevaCita(false)}
          onSuccess={() => {
            setShowNuevaCita(false);
            fetchCitas();
          }}
        />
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
      {activeModalEditar && (
        <ModalEditarCita
          cita={activeModalEditar}
          onClose={() => setActiveModalEditar(null)}
          onConfirm={handleEditarCita}
        />
      )}
      {activeModalCancelar && (
        <ModalCancelarCita
          cita={activeModalCancelar}
          onClose={() => setActiveModalCancelar(null)}
          onConfirm={handleCancelarCita}
        />
      )}
      {activeModalRechazo && (
        <ModalRechazarCarta
          cita={activeModalRechazo}
          onClose={() => setActiveModalRechazo(null)}
          onConfirm={handleRechazarCarta}
        />
      )}
    </div>
  );
}

function ActionDropdown({ children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="action-dropdown" ref={ref}>
      <button
        className="action-btn"
        onClick={() => setOpen((p) => !p)}
        title="Más acciones"
      >
        <MoreVertical size={15} />
      </button>
      {open && (
        <div className="action-dropdown__menu" onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
}

function ModalRechazarCarta({ cita, onClose, onConfirm }) {
  const [motivo, setMotivo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!motivo.trim()) {
      alert("Ingresa el motivo del rechazo.");
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(cita.id, motivo.trim());
      onClose();
    } catch (e) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal">
        <div className="modal__header">
          <div
            className="modal__header-icon"
            style={{ background: "rgba(220,38,38,0.1)", color: "#dc2626" }}
          >
            <CalendarX2 size={20} />
          </div>
          <div>
            <h2 className="modal__title">Rechazar Carta de Garantía</h2>
            <p className="modal__subtitle">
              Cita #{cita.id} · {cita.nombres} {cita.apellidos}
            </p>
          </div>
        </div>

        <div className="modal__body">
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Paciente</span>
              <span className="info-value">
                {cita.nombres} {cita.apellidos}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Aseguradora</span>
              <span className="info-value">{cita.compania_seguro || "—"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Placa Vehículo</span>
              <span className="info-value">{cita.placa_vehiculo || cita.numero_poliza || "—"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Especialidad</span>
              <span className="info-value">{cita.nombre_especialidad}</span>
            </div>
          </div>

          <div
            className="info-banner info-banner--warning"
            style={{ marginTop: "1rem" }}
          >
            Al rechazar, la cita será cancelada y el paciente será notificado
            por WhatsApp con el motivo.
          </div>

          <div className="form-group" style={{ marginTop: "1rem" }}>
            <label className="form-label">Motivo del Rechazo *</label>
            <textarea
              className="form-input"
              rows={3}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej: Póliza vencida, cobertura no aplica, datos incompletos..."
            />
          </div>
        </div>

        <div className="modal__footer">
          <button
            className="btn btn--ghost"
            onClick={onClose}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button
            className="btn btn--danger"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Rechazando..." : "Confirmar Rechazo"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CoordinadasTable({
  citas,
  onConfirmarPago,
  onAtendido,
  onNoAsistio,
  onEditar,
  onCancelar,
}) {
  return (
    <div className="coord-list">
      {citas.map((c, i) => (
        <div key={c.id} className="coord-row">
          <div className="coord-row__order">
            <span className="orden-badge">#{i + 1}</span>
          </div>
          <div className="coord-row__info">
            <div className="coord-row__main">
              <span className="coord-row__name">
                {c.nombres} {c.apellidos}
              </span>
              <span className="coord-row__dni">{c.dni_paciente}</span>
            </div>
            <div className="coord-row__details">
              <span className="coord-row__detail">
                <Stethoscope size={13} /> {c.nombre_especialidad}
              </span>
              <span className="coord-row__detail">
                <User size={13} /> {c.medico_nombre || "Sin asignar"}
              </span>
              <span className="coord-row__detail">
                <Calendar size={13} /> {formatFecha(c.fecha_cita)}
              </span>
              <span className="coord-row__detail coord-row__hora">
                <Clock size={13} /> {formatHora(c.hora_inicio_cita)}
                {c.hora_fin_cita && ` – ${formatHora(c.hora_fin_cita)}`}
              </span>
            </div>
          </div>
          <div className="coord-row__badges">
            <span
              className={`type-chip ${c.tipo_paciente === "Seguro SOAT" ? "type-chip--soat" : "type-chip--particular"}`}
            >
              {c.tipo_paciente}
            </span>
            <PagoBadge cita={c} />
          </div>
          <div className="coord-row__actions">
            {c.tipo_paciente === "Particular" &&
              c.canal_pago === "presencial" &&
              !c.pago_confirmado && (
                <button
                  className="action-btn"
                  onClick={() => onConfirmarPago(c.id, c.nombres)}
                  title="Confirmar pago en Caja"
                >
                  <Wallet size={13} /> Pago
                </button>
              )}
            <button
              className="action-btn action-btn--confirm"
              onClick={() => onAtendido(c.id, c.nombres)}
            >
              <CheckCircle size={13} /> Atendido
            </button>
            <ActionDropdown>
              <button
                className="action-dropdown__item action-dropdown__item--danger"
                onClick={() => onNoAsistio(c.id, c.nombres)}
              >
                <UserX size={13} /> No Asistió
              </button>
              {onEditar && (
                <button
                  className="action-dropdown__item"
                  onClick={() => onEditar(c)}
                >
                  <Edit3 size={13} /> Editar
                </button>
              )}
              {onCancelar && (
                <button
                  className="action-dropdown__item action-dropdown__item--danger"
                  onClick={() => onCancelar(c)}
                >
                  <Trash2 size={13} /> Cancelar
                </button>
              )}
            </ActionDropdown>
          </div>
        </div>
      ))}
    </div>
  );
}
