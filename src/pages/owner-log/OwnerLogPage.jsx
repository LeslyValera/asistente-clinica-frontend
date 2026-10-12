import { useState, useEffect } from "react";
import { Loader2, RefreshCw, AlertTriangle } from "lucide-react";
import { reportsApi } from "../../services/reports.api";
import { specialtiesApi } from "../../services/specialties.api";
import DateRangeFilter from "../../components/common/DateRangeFilter";
import { todayInLima } from "../../utils/dates";
import { construirPendientes, veredicto } from "./owner-log.helpers";
import VerdictBanner from "./VerdictBanner";
import KpiSummary from "./KpiSummary";
import AttentionList from "./AttentionList";
import ConversationFunnel from "./ConversationFunnel";
import ActivityFeed from "./ActivityFeed";

const rangoDeHoy = () => {
  const hoy = todayInLima();
  return { desde: hoy, hasta: hoy };
};

export default function OwnerLogPage({ onNavigate }) {
  const [rango, setRango] = useState(rangoDeHoy);
  const [idEspecialidad, setIdEspecialidad] = useState("");
  const [especialidades, setEspecialidades] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    specialtiesApi.getEspecialidades({ incluirInactivas: true })
      .then((lista) => vigente && setEspecialidades(lista))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, []);

  const rangoInvalido = rango.desde > rango.hasta;
  const hoy = todayInLima();

  useEffect(() => {
    if (rangoInvalido) return undefined;
    let vigente = true;
    reportsApi.getBitacoraDueno({ desde: rango.desde, hasta: rango.hasta, idEspecialidad })
      .then((res) => {
        if (!vigente) return;
        setData(res);
        setError("");
      })
      .catch((e) => vigente && setError(e.message))
      .finally(() => vigente && setLoading(false));
    return () => {
      vigente = false;
    };
  }, [rango, rangoInvalido, idEspecialidad, recarga]);

  const cambiarFecha = (clave, valor) => {
    if (!valor || valor === rango[clave]) return;
    const nuevo = { ...rango, [clave]: valor };
    if (nuevo.desde <= nuevo.hasta) setLoading(true);
    setRango(nuevo);
  };

  const cambiarEspecialidad = (valor) => {
    setLoading(true);
    setIdEspecialidad(valor);
  };

  const esRangoDeHoy = rango.desde === hoy && rango.hasta === hoy;
  const hayFiltros = !esRangoDeHoy || idEspecialidad !== "";

  const limpiarFiltros = () => {
    setLoading(true);
    setRango(rangoDeHoy());
    setIdEspecialidad("");
  };

  const pendientes = data ? construirPendientes(data, idEspecialidad) : [];
  const resumen = data ? veredicto(data, pendientes) : null;

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Bitácora del Asistente</h2>
          <p className="section-subtitle">
            Cómo les fue a los pacientes con el asistente de WhatsApp y con sus citas.
          </p>
        </div>
        <div className="section-header__actions">
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => {
              setLoading(true);
              setRecarga((n) => n + 1);
            }}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? "icon-spin" : ""} /> Actualizar
          </button>
        </div>
      </div>

      <div className="owner-log-filters">
        <DateRangeFilter
          desde={rango.desde}
          hasta={rango.hasta}
          max={hoy}
          permitirVacio={false}
          onChange={cambiarFecha}
        />
        <select
          className="form-select owner-log-filters__select"
          aria-label="Especialidad"
          value={idEspecialidad}
          onChange={(e) => cambiarEspecialidad(e.target.value)}
        >
          <option value="">Todas las especialidades</option>
          {especialidades.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre_especialidad}
              {e.activo ? "" : " (inactiva)"}
            </option>
          ))}
        </select>
        {hayFiltros && (
          <button type="button" className="owner-log-filters__clear" onClick={limpiarFiltros}>
            Volver a hoy
          </button>
        )}
      </div>

      {error && (
        <div className="info-banner info-banner--warning">
          <AlertTriangle size={15} />
          <span>{error}</span>
        </div>
      )}

      {loading && !data ? (
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando bitácora…</span>
        </div>
      ) : data ? (
        <div className="owner-log" style={{ opacity: loading ? 0.6 : 1 }}>
          <VerdictBanner {...resumen} />
          <KpiSummary data={data} idEspecialidad={idEspecialidad} />
          <div className="owner-log-columns">
            <AttentionList pendientes={pendientes} onNavigate={onNavigate} />
            <ConversationFunnel embudo={data.embudo} idEspecialidad={idEspecialidad} />
          </div>
          <ActivityFeed eventos={data.eventos || []} truncados={data.eventos_truncados} hoy={hoy} />
          <p className="texto-secundario owner-log-footnote">
            Una conversación se cuenta como perdida cuando lleva más de {data.minutos_inactividad} minutos sin
            actividad y no terminó en cita. Las conversaciones y las fallas del sistema no se pueden filtrar por
            especialidad, porque no quedan ligadas a una.
          </p>
        </div>
      ) : null}
    </div>
  );
}
