import { Search, RefreshCw, CalendarPlus, CreditCard, Shield, ArrowUpDown } from "lucide-react";
import DateRangeFilter from "../../components/common/DateRangeFilter";

const SECTION_TITLES = {
  particulares: "Solicitudes Particulares — Pendientes de Coordinación",
  soat: "Pacientes con Seguro — Pendientes de Coordinación",
  aprobacion_cartas: "Cartas de Garantía — Pendientes de Aprobación",
  pendiente_pago: "Citas Esperando Pago Digital del Paciente",
  pago_expirado: "Citas con Pago Vencido — Requieren Acción",
  coordinadas: "Citas Coordinadas y Listas para Atención",
  confirmadas: "Pacientes Atendidos",
  historial: "Historial Clínico de Citas",
};

const DATE_FILTER_SECTIONS = ["coordinadas", "pendiente_pago", "confirmadas", "historial"];

export default function QueueToolbar({ section, userRole, queue, onNewAppointment }) {
  const showDateFilter = DATE_FILTER_SECTIONS.includes(section);
  const showTypeFilter = section === "confirmadas";
  const canCreate =
    (userRole === "SECRETARIA" || userRole === "DEVELOPER") &&
    (section === "particulares" || section === "soat");

  return (
    <div className="section-header">
      <div>
        <h2 className="section-title">
          {SECTION_TITLES[section] || "Gestión de Citas"}
        </h2>
        <p className="section-subtitle">
          Sincronizado en tiempo real
        </p>
      </div>
      <div className="section-header__actions">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Buscar por DNI o Nombre…"
            value={queue.search}
            onChange={(e) => queue.setSearch(e.target.value)}
          />
        </div>
        {showDateFilter && (
          <div className="filter-group">
            <DateRangeFilter
              desde={queue.dateRange.desde}
              hasta={queue.dateRange.hasta}
              onChange={(clave, valor) => queue.setDateRange((prev) => ({ ...prev, [clave]: valor }))}
            />
            <button
              className={`filter-tab ${queue.timeOrder === "asc" ? "" : "filter-tab--active"}`}
              onClick={() => queue.setTimeOrder((p) => (p === "asc" ? "desc" : "asc"))}
              title="Ordenar por hora"
            >
              <ArrowUpDown size={12} />
              Hora {queue.timeOrder === "asc" ? "↑" : "↓"}
            </button>
          </div>
        )}
        {canCreate && (
          <button
            className="btn btn--primary"
            onClick={onNewAppointment}
          >
            <CalendarPlus size={14} />
            Nueva Cita
          </button>
        )}
        {showTypeFilter && (
          <div className="filter-tabs">
            <button
              className={`filter-tab ${queue.typeFilter === "todos" ? "filter-tab--active" : ""}`}
              onClick={() => queue.setTypeFilter("todos")}
            >
              Todos ({queue.filtered.length})
            </button>
            <button
              className={`filter-tab ${queue.typeFilter === "particular" ? "filter-tab--active" : ""}`}
              onClick={() => queue.setTypeFilter("particular")}
            >
              <CreditCard size={12} /> Particular ({queue.privateCount})
            </button>
            <button
              className={`filter-tab ${queue.typeFilter === "seguro" ? "filter-tab--active" : ""}`}
              onClick={() => queue.setTypeFilter("seguro")}
            >
              <Shield size={12} /> Seguro ({queue.insuredCount})
            </button>
          </div>
        )}
        <button
          className="btn btn--primary"
          onClick={queue.reload}
          disabled={queue.loading}
        >
          <RefreshCw size={14} className={queue.loading ? "icon-spin" : ""} />
          {queue.loading ? "Cargando…" : "Recargar"}
        </button>
      </div>
    </div>
  );
}
