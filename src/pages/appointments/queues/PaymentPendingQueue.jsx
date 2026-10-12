import { Edit3, Trash2 } from "lucide-react";
import ArrivalOrderBadge from "../../../components/appointments/ArrivalOrderBadge";
import { formatTime12h, formatWeekdayDate } from "../../../utils/dates";

export default function PaymentPendingQueue({ appointments, onEdit, onCancel }) {
  return (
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
          {appointments.map((c, i) => (
            <tr key={c.id}>
              <td>
                <ArrivalOrderBadge index={i} />
              </td>
              <td>{c.dni_paciente}</td>
              <td>
                <strong>
                  {c.nombres} {c.apellidos}
                </strong>
              </td>
              <td>{c.nombre_especialidad}</td>
              <td>{c.medico_nombre}</td>
              <td>{formatWeekdayDate(c.fecha_cita)}</td>
              <td>{formatTime12h(c.hora_inicio_cita)}</td>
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
