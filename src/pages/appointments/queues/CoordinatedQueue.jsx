import {
  CalendarX2,
  CreditCard,
  Shield,
  Stethoscope,
  User,
  Calendar,
  Clock,
  Wallet,
  CheckCircle,
  UserX,
  Edit3,
  Trash2,
} from "lucide-react";
import ActionDropdown from "../../../components/common/ActionDropdown";
import PaymentBadge from "../../../components/appointments/PaymentBadge";
import PatientTypeChip from "../../../components/appointments/PatientTypeChip";
import { formatTime12h, formatWeekdayDate } from "../../../utils/dates";

export default function CoordinatedQueue({
  appointments,
  typeFilter,
  onTypeFilterChange,
  privateCount,
  insuredCount,
  onConfirmPayment,
  onAttended,
  onNoShow,
  onEdit,
  onCancel,
}) {
  return (
    <>
      <div className="coord-tabs">
        <button
          className={`coord-tab ${typeFilter === "todos" ? "coord-tab--active" : ""}`}
          onClick={() => onTypeFilterChange("todos")}
        >
          Todas
          <span className="coord-tab__count">{appointments.length}</span>
        </button>
        <button
          className={`coord-tab ${typeFilter === "particular" ? "coord-tab--active" : ""}`}
          onClick={() => onTypeFilterChange("particular")}
        >
          <CreditCard size={14} />
          Particulares
          <span className="coord-tab__count">{privateCount}</span>
        </button>
        <button
          className={`coord-tab ${typeFilter === "seguro" ? "coord-tab--active" : ""}`}
          onClick={() => onTypeFilterChange("seguro")}
        >
          <Shield size={14} />
          SOAT
          <span className="coord-tab__count">{insuredCount}</span>
        </button>
      </div>

      {appointments.length === 0 ? (
        <div className="empty-state empty-state--compact">
          <CalendarX2 size={36} />
          <h3>No hay citas coordinadas</h3>
        </div>
      ) : (
        <CoordinatedList
          appointments={appointments}
          onConfirmPayment={onConfirmPayment}
          onAttended={onAttended}
          onNoShow={onNoShow}
          onEdit={onEdit}
          onCancel={onCancel}
        />
      )}
    </>
  );
}

function CoordinatedList({
  appointments,
  onConfirmPayment,
  onAttended,
  onNoShow,
  onEdit,
  onCancel,
}) {
  return (
    <div className="coord-list">
      {appointments.map((c, i) => (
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
                <Calendar size={13} /> {formatWeekdayDate(c.fecha_cita)}
              </span>
              <span className="coord-row__detail coord-row__hora">
                <Clock size={13} /> {formatTime12h(c.hora_inicio_cita)}
                {c.hora_fin_cita && ` – ${formatTime12h(c.hora_fin_cita)}`}
              </span>
            </div>
          </div>
          <div className="coord-row__badges">
            <PatientTypeChip tipo={c.tipo_paciente} />
            <PaymentBadge cita={c} />
          </div>
          <div className="coord-row__actions">
            {c.tipo_paciente === "Particular" &&
              c.canal_pago === "presencial" &&
              !c.pago_confirmado && (
                <button
                  className="action-btn"
                  onClick={() => onConfirmPayment(c.id, c.nombres)}
                  title="Confirmar pago en Caja"
                >
                  <Wallet size={13} /> Pago
                </button>
              )}
            <button
              className="action-btn action-btn--confirm"
              onClick={() => onAttended(c.id, c.nombres)}
            >
              <CheckCircle size={13} /> Atendido
            </button>
            <ActionDropdown>
              <button
                className="action-dropdown__item action-dropdown__item--danger"
                onClick={() => onNoShow(c.id, c.nombres)}
              >
                <UserX size={13} /> No Asistió
              </button>
              {onEdit && (
                <button
                  className="action-dropdown__item"
                  onClick={() => onEdit(c)}
                >
                  <Edit3 size={13} /> Editar
                </button>
              )}
              {onCancel && (
                <button
                  className="action-dropdown__item action-dropdown__item--danger"
                  onClick={() => onCancel(c)}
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
