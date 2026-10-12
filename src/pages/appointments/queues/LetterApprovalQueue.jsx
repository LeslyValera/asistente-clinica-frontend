import ArrivalOrderBadge from "../../../components/appointments/ArrivalOrderBadge";
import { formatWeekdayDate } from "../../../utils/dates";

export default function LetterApprovalQueue({ appointments, onApprove, onReject }) {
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
            <th>Fecha</th>
            <th>Aseguradora</th>
            <th>Placa / Póliza</th>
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
              <td>{c.compania_seguro || "—"}</td>
              <td>{c.placa_vehiculo || c.numero_poliza || "—"}</td>
              <td className="action-cell">
                <button
                  className="action-btn action-btn--soat"
                  onClick={() => onApprove(c)}
                >
                  Aprobar
                </button>
                <button
                  className="action-btn action-btn--danger"
                  onClick={() => onReject(c)}
                >
                  Rechazar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
