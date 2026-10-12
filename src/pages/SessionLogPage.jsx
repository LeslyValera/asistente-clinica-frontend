import { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { monitoringApi } from "../services/monitoring.api";
import {
  Loader2,
  RefreshCw,
  Download,
  Calendar,
  X,
  Filter,
  AlertTriangle,
  Timer,
  CheckCircle2,
  MailOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { formatDateTime24h, todayLocalISO } from "../utils/dates";

const LIMIT = 100;
const LIMIT_EXPORT = 1000;
const ESTADOS = ["SENDING", "DELIVERED", "READ"];
const BADGE_ESTADO = {
  DELIVERED: "level-badge--success",
  READ: "level-badge--warning",
  SENDING: "level-badge--danger",
};
const COLUMNAS = [
  "ID Log",
  "Teléfono",
  "Session Start (T0)",
  "T1 Primera respuesta",
  "Session End (T2)",
  "Estado",
  "T1 − T0 (min)",
];

function num(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function porcentaje(parte, total) {
  const p = num(parte);
  const t = num(total);
  if (p === null || !t) return null;
  return (p / t) * 100;
}

function formatMin(min, decimales = 6) {
  const n = num(min);
  return n === null ? "—" : n.toFixed(decimales);
}

function formatSegundos(min) {
  const n = num(min);
  if (n === null) return "—";
  const s = n * 60;
  return s < 1 ? `${Math.round(s * 1000)} ms` : `${s.toFixed(2)} s`;
}

function formatPct(p, decimales = 1) {
  return p === null ? "—" : `${p.toFixed(decimales)} %`;
}

function construirLibro(sesiones) {
  const filas = sesiones.map((s) => {
    const min = num(s.response_time_min);
    return [
      s.id_log,
      { t: "s", v: String(s.telefono ?? "") },
      s.session_start ? formatDateTime24h(s.session_start) : null,
      s.primera_respuesta ? formatDateTime24h(s.primera_respuesta) : null,
      s.session_end ? formatDateTime24h(s.session_end) : null,
      s.estado,
      min === null ? null : { t: "n", v: min, z: "0.000000" },
    ];
  });
  const hoja = XLSX.utils.aoa_to_sheet([COLUMNAS, ...filas]);
  hoja["!cols"] = [10, 15, 20, 22, 20, 12, 14].map((wch) => ({ wch }));
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, "Sesiones");
  return libro;
}

export default function SessionLogPage() {
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [estado, setEstado] = useState("");
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exportando, setExportando] = useState(false);
  const [errorExport, setErrorExport] = useState("");
  const [recarga, setRecarga] = useState(0);

  const rangoInvalido = Boolean(desde && hasta && desde > hasta);

  useEffect(() => {
    if (rangoInvalido) return;
    let cancelado = false;
    setLoading(true);
    monitoringApi.getLogsSesiones({ desde, hasta, estado, limit: LIMIT, offset })
      .then((res) => {
        if (cancelado) return;
        setData(res);
        setError("");
      })
      .catch((e) => {
        if (!cancelado) setError(e.message);
      })
      .finally(() => {
        if (!cancelado) setLoading(false);
      });
    return () => {
      cancelado = true;
    };
  }, [desde, hasta, estado, offset, rangoInvalido, recarga]);

  const cambiarFiltro = (setter) => (valor) => {
    setter(valor);
    setOffset(0);
  };

  const limpiarFiltros = () => {
    setDesde("");
    setHasta("");
    setEstado("");
    setOffset(0);
  };

  const descargarExcel = async () => {
    setExportando(true);
    setErrorExport("");
    try {
      const todas = [];
      for (let off = 0; ; off += LIMIT_EXPORT) {
        const res = await monitoringApi.getLogsSesiones({
          desde,
          hasta,
          estado,
          limit: LIMIT_EXPORT,
          offset: off,
        });
        const lote = res?.sesiones || [];
        todas.push(...lote);
        if (lote.length < LIMIT_EXPORT) break;
      }
      XLSX.writeFile(construirLibro(todas), `bitacora-sesiones-${todayLocalISO()}.xlsx`);
    } catch (e) {
      setErrorExport(`No se pudo generar el Excel: ${e.message}`);
    } finally {
      setExportando(false);
    }
  };

  const r = data?.resumen || {};
  const sesiones = data?.sesiones || [];
  const pasosAbandono = data?.pasosAbandono || [];
  const devueltos = data?.paginacion?.devueltos ?? sesiones.length;
  const hayFiltros = Boolean(desde || hasta || estado);

  const errorRate = num(r.error_rate);
  const pctCiclo = porcentaje(r.n_delivered, r.total_sesiones);
  const pctAbandono = porcentaje(r.n_read, r.total_sesiones);
  const maxAbandono = Math.max(1, ...pasosAbandono.map((p) => num(p.total) || 0));

  const selectorFecha = (etiqueta, valor, onChange) => (
    <div className="filter-date-picker">
      <Calendar size={14} />
      <span>{etiqueta}</span>
      <input
        type="date"
        className="filter-date-input"
        aria-label={etiqueta}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
      />
      {valor && (
        <button className="filter-date-clear" onClick={() => onChange("")} title="Limpiar fecha">
          <X size={12} />
        </button>
      )}
    </div>
  );

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Bitácora de Sesiones</h2>
          <p className="section-subtitle">
            Tiempo de respuesta y desenlace de cada conversación del asistente.
          </p>
        </div>
        <div className="section-header__actions">
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => setRecarga((n) => n + 1)}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? "icon-spin" : ""} /> Actualizar
          </button>
          <button
            className="btn btn--primary"
            onClick={descargarExcel}
            disabled={exportando || rangoInvalido || loading || sesiones.length === 0}
          >
            {exportando ? <Loader2 size={14} className="icon-spin" /> : <Download size={14} />}
            {exportando ? "Generando…" : "Descargar Excel"}
          </button>
        </div>
      </div>

      {(error || errorExport) && (
        <div className="info-banner info-banner--warning" style={{ marginBottom: "1rem" }}>
          {errorExport || error}
        </div>
      )}

      <div className="kpi-grid kpi-grid--4">
        <div className="kpi-card kpi-card--red">
          <AlertTriangle size={20} />
          <div>
            <div className="kpi-value">{formatPct(errorRate, 2)}</div>
            <div className="kpi-label">Error Rate</div>
            <div className="kpi-sub">
              {r.n_sending ?? 0} sending de {r.total_sesiones ?? 0} total
            </div>
          </div>
        </div>
        <div className="kpi-card kpi-card--blue">
          <Timer size={20} />
          <div>
            <div className="kpi-value">{formatMin(r.response_time_min_prom, 4)}</div>
            <div className="kpi-label">T1 − T0 promedio (min)</div>
            <div className="kpi-sub">≈ {formatSegundos(r.response_time_min_prom)} al primer mensaje</div>
          </div>
        </div>
        <div className="kpi-card kpi-card--green kpi-card--ok">
          <CheckCircle2 size={20} />
          <div>
            <div className="kpi-value">{formatPct(pctCiclo)}</div>
            <div className="kpi-label">Ciclo completo</div>
            <div className="kpi-sub">
              {r.n_delivered ?? 0} delivered de {r.total_sesiones ?? 0}
            </div>
          </div>
        </div>
        <div className="kpi-card kpi-card--yellow">
          <MailOpen size={20} />
          <div>
            <div className="kpi-value">{formatPct(pctAbandono)}</div>
            <div className="kpi-label">Abandono tras leer</div>
            <div className="kpi-sub">
              {r.n_read ?? 0} read de {r.total_sesiones ?? 0}
            </div>
          </div>
        </div>
      </div>

      <div className="sesiones-filtros">
        <div className="filter-group">
          {selectorFecha("Desde", desde, cambiarFiltro(setDesde))}
          {selectorFecha("Hasta", hasta, cambiarFiltro(setHasta))}
        </div>
        <select
          className="form-select"
          aria-label="Estado"
          value={estado}
          onChange={(e) => cambiarFiltro(setEstado)(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        {hayFiltros && (
          <button className="btn btn--ghost btn--sm" onClick={limpiarFiltros}>
            <X size={14} /> Limpiar filtros
          </button>
        )}
        {rangoInvalido && (
          <span className="form-error">La fecha «Desde» no puede ser posterior a «Hasta».</span>
        )}
      </div>

      {loading && !data ? (
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando sesiones…</span>
        </div>
      ) : sesiones.length === 0 ? (
        <div className="empty-state">
          <Filter size={48} />
          <h3>Sin sesiones</h3>
          <p>No hay sesiones que coincidan con los filtros actuales.</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper" style={{ opacity: loading ? 0.6 : 1 }}>
            <table className="data-table" style={{ minWidth: 820 }}>
              <thead>
                <tr>
                  {COLUMNAS.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sesiones.map((s) => {
                  const min = num(s.response_time_min);
                  return (
                    <tr key={s.id_log} className={s.estado === "SENDING" ? "row--critica" : ""}>
                      <td className="num-mono">{s.id_log}</td>
                      <td className="num-mono">{s.telefono}</td>
                      <td className="num-mono">{formatDateTime24h(s.session_start)}</td>
                      <td className="num-mono">{formatDateTime24h(s.primera_respuesta)}</td>
                      <td className="num-mono">{formatDateTime24h(s.session_end)}</td>
                      <td>
                        <span className={`level-badge ${BADGE_ESTADO[s.estado] || ""}`}>
                          {s.estado}
                        </span>
                      </td>
                      <td className="num-mono">
                        {min === null ? (
                          "—"
                        ) : (
                          <>
                            {formatMin(min)}
                            <small>{formatSegundos(min)}</small>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginTop: 8,
            }}
          >
            <p className="text-muted" style={{ margin: 0 }}>
              Mostrando {offset + 1}–{offset + devueltos}
              {num(r.total_sesiones) !== null && ` de ${r.total_sesiones}`} sesiones
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => setOffset((o) => Math.max(0, o - LIMIT))}
                disabled={offset === 0 || loading}
              >
                <ChevronLeft size={14} /> Anterior
              </button>
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => setOffset((o) => o + LIMIT)}
                disabled={devueltos < LIMIT || loading}
              >
                Siguiente <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}

      <div className="chart-card" style={{ marginTop: "1.5rem" }}>
        <h3 className="chart-title">Dónde se abandona el flujo</h3>
        <p className="text-muted" style={{ marginTop: 0 }}>
          Último paso alcanzado por las conversaciones que no terminaron en cita.
        </p>
        {pasosAbandono.length === 0 ? (
          <p className="text-muted" style={{ textAlign: "center", padding: "1rem" }}>
            Sin abandonos en este periodo.
          </p>
        ) : (
          <ul className="abandono-list">
            {pasosAbandono.map((p) => {
              const total = num(p.total) || 0;
              return (
                <li key={p.paso_final ?? "sin-paso"} className="abandono-item">
                  <span className="num-mono">{p.paso_final || "—"}</span>
                  <div className="abandono-item__bar">
                    <span style={{ width: `${(total / maxAbandono) * 100}%` }} />
                  </div>
                  <strong className="num-mono">{total}</strong>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
