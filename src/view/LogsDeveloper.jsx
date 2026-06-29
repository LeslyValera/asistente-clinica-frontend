import React, { useState, useEffect } from "react";
import { API } from "../js/api";
import { Loader2, Search, RefreshCw, Filter } from "lucide-react";

const TIPOS_EVENTO = [
  "REGISTRO_CITA_MANUAL",
  "COORDINAR_CITA",
  "ELEGIR_CANAL_PAGO",
  "APROBAR_CARTA_SEGURO",
  "PAGO_PRESENCIAL_CONFIRMADO",
  "PAGO_DIGITAL_CONFIRMADO",
  "MARCAR_CONFIRMADA",
  "MARCAR_NO_ASISTIO",
  "EDITAR_CITA",
  "ELIMINAR_CITA",
  "REGENERAR_LINK_PAGO",
  "PAGO_EXPIRADO",
  "REGISTRO_CITA_FALLIDO",
  "REGISTRO_CITA_MANUAL_FALLIDO",
];

function formatFechaLog(fecha) {
  if (!fecha) return "—";
  const d = new Date(fecha);
  if (isNaN(d)) return "—";
  return d.toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function estadoHttpBadge(status) {
  if (!status) return <span className="text-muted">—</span>;
  const n = parseInt(status);
  if (n >= 200 && n < 300)
    return <span className="level-badge level-badge--success">{n}</span>;
  if (n >= 400 && n < 500)
    return <span className="level-badge level-badge--warning">{n}</span>;
  if (n >= 500)
    return <span className="level-badge level-badge--danger">{n}</span>;
  return <span className="level-badge">{n}</span>;
}

function tipoBadge(tipo) {
  if (!tipo) return "—";
  const danger = ["FALLIDO", "EXPIRADO", "NO_ASISTIO", "ELIMINAR"];
  const warn = ["PAGO_EXPIRADO", "REGENERAR", "ALERTA"];
  const success = ["CONFIRMAD", "APROBAR", "MARCAR_CONFIRMADA"];

  if (danger.some((k) => tipo.includes(k)))
    return <span className="level-badge level-badge--danger">{tipo}</span>;
  if (warn.some((k) => tipo.includes(k)))
    return <span className="level-badge level-badge--warning">{tipo}</span>;
  if (success.some((k) => tipo.includes(k)))
    return <span className="level-badge level-badge--success">{tipo}</span>;
  return <span className="level-badge">{tipo}</span>;
}

export default function LogsDeveloper() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("");

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await API.getLogs();
      setLogs(data);
    } catch (e) {
      console.error("[LogsDeveloper]", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((l) => {
    if (tipoFiltro && l.tipo_evento !== tipoFiltro) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (l.dni_implicado || "").toLowerCase().includes(q) ||
      (l.mensaje_log || "").toLowerCase().includes(q) ||
      (l.usuario_nombre || "").toLowerCase().includes(q) ||
      String(l.id_cita || "").includes(q)
    );
  });

  const tiposEnLogs = [
    ...new Set(logs.map((l) => l.tipo_evento).filter(Boolean)),
  ].sort();

  const resumen = {
    total: logs.length,
    errores: logs.filter((l) => l.estado_http >= 400).length,
    hoy: logs.filter((l) => {
      if (!l.fecha_evento) return false;
      const d = new Date(l.fecha_evento);
      const now = new Date();
      return d.toDateString() === now.toDateString();
    }).length,
  };

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Logs de Auditoría</h2>
          <p className="section-subtitle">
            Registro de eventos del sistema en tiempo real.
          </p>
        </div>
        <div className="section-header__actions">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Buscar por DNI, mensaje o usuario…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            value={tipoFiltro}
            onChange={(e) => setTipoFiltro(e.target.value)}
            style={{ maxWidth: 220, padding: "7px 12px", fontSize: "0.8rem" }}
          >
            <option value="">Todos los tipos</option>
            {tiposEnLogs.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <button
            className="btn btn--primary"
            onClick={fetchLogs}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? "icon-spin" : ""} />
            {loading ? "Cargando…" : "Recargar"}
          </button>
        </div>
      </div>

      <div
        className="kpi-grid"
        style={{
          gridTemplateColumns: "repeat(3, 1fr)",
          marginBottom: "1.5rem",
        }}
      >
        <div className="kpi-card kpi-card--blue">
          <span className="kpi-label">Total Registros</span>
          <span className="kpi-value">{resumen.total}</span>
        </div>
        <div className="kpi-card kpi-card--green">
          <span className="kpi-label">Eventos Hoy</span>
          <span className="kpi-value">{resumen.hoy}</span>
        </div>
        <div className="kpi-card" style={{ background: "#fef0f0" }}>
          <span className="kpi-label">Errores (4xx/5xx)</span>
          <span className="kpi-value" style={{ color: "#e74c3c" }}>
            {resumen.errores}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando logs…</span>
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="empty-state">
          <Filter size={48} />
          <h3>Sin registros</h3>
          <p>No hay logs que coincidan con los filtros actuales.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>DNI</th>
                <th>Cita</th>
                <th>Usuario</th>
                <th>Mensaje</th>
                <th>HTTP</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((l) => (
                <tr key={l.id}>
                  <td className="cell-small">#{l.id}</td>
                  <td className="cell-small">
                    {formatFechaLog(l.fecha_evento)}
                  </td>
                  <td>{tipoBadge(l.tipo_evento)}</td>
                  <td>
                    {l.dni_implicado || <span className="text-muted">—</span>}
                  </td>
                  <td>
                    {l.id_cita ? (
                      `#${l.id_cita}`
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td>
                    {l.usuario_nombre || (
                      <span className="text-muted">Sistema</span>
                    )}
                  </td>
                  <td>
                    <span className="cell-detail" title={l.mensaje_log}>
                      {l.mensaje_log || "—"}
                    </span>
                  </td>
                  <td>{estadoHttpBadge(l.estado_http)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p
            className="text-muted"
            style={{ marginTop: 8, fontSize: "0.75rem" }}
          >
            Mostrando {filteredLogs.length} de {logs.length} registros
          </p>
        </div>
      )}
    </div>
  );
}
