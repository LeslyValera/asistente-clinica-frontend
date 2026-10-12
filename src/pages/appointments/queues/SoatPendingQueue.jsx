import { Shield, Phone, Stethoscope, Calendar, Clock, Edit3, Trash2 } from "lucide-react";
import { formatArrivalOrder, formatWeekdayDate } from "../../../utils/dates";

export default function SoatPendingQueue({ appointments, onAssign, onEdit, onCancel }) {
  return (
    <div className="coord-list">
      {appointments.length === 0 ? (
        <div className="empty-state--compact">
          <Shield size={28} />
          <p>No hay citas SOAT pendientes para coordinación.</p>
        </div>
      ) : (
        appointments.map((c, i) => (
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
                    <Calendar size={12} /> Orden: {formatWeekdayDate(c.fecha_orden_medica)}
                  </span>
                )}
                <span className="coord-row__detail">
                  <Clock size={12} /> Llegada: {formatArrivalOrder(c.fecha_registro)}
                </span>
              </div>
            </div>
            <div className="coord-row__actions">
              <button
                className="action-btn"
                onClick={() => onAssign(c)}
              >
                Coordinar Médico
              </button>
              <button
                className="action-btn action-btn--edit"
                onClick={() => onEdit(c)}
                title="Editar cita"
              >
                <Edit3 size={13} />
              </button>
              <button
                className="action-btn action-btn--danger"
                onClick={() => onCancel(c)}
                title="Cancelar cita"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
