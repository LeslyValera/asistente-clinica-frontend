import ArrivalOrderBadge from "../../../components/appointments/ArrivalOrderBadge";
import PatientTypeChip from "../../../components/appointments/PatientTypeChip";
import { formatTime12h, formatWeekdayDate } from "../../../utils/dates";

export default function ConfirmedQueue({ appointments }) {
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
            <th>Tipo</th>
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
                <PatientTypeChip tipo={c.tipo_paciente} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
