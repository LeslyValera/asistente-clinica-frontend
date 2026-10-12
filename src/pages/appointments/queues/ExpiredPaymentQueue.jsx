import { Trash2 } from "lucide-react";
import ArrivalOrderBadge from "../../../components/appointments/ArrivalOrderBadge";
import { formatTime12h, formatWeekdayDate } from "../../../utils/dates";

export default function ExpiredPaymentQueue({ appointments, onCancel }) {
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
              <td>
                {c.medico_nombre || (
                  <span className="text-muted">—</span>
                )}
              </td>
              <td>{formatWeekdayDate(c.fecha_cita)}</td>
              <td>{formatTime12h(c.hora_inicio_cita)}</td>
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
                  onClick={() => onCancel(c)}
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
  );
}
