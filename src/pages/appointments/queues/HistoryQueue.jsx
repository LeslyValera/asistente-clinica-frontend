import { formatTime12h, formatWeekdayDate } from "../../../utils/dates";

const HISTORY_STATUS = {
  CONFIRMADA: { texto: "Atendida", clase: "success" },
  NO_ASISTIO: { texto: "No asistió", clase: "warning" },
  CANCELADO: { texto: "Cancelada", clase: "error" },
};

export default function HistoryQueue({ appointments }) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>DNI</th>
            <th>Paciente</th>
            <th>Especialidad</th>
            <th>Médico</th>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((c) => (
            <tr key={c.id}>
              <td>#{c.id}</td>
              <td>{c.dni_paciente}</td>
              <td>
                {c.nombres} {c.apellidos}
              </td>
              <td>{c.nombre_especialidad}</td>
              <td>{c.medico_nombre}</td>
              <td>{formatWeekdayDate(c.fecha_cita)}</td>
              <td>{formatTime12h(c.hora_inicio_cita)}</td>
              <td>
                <span
                  className={`level-badge level-badge--${HISTORY_STATUS[c.estado_cita]?.clase || "info"}`}
                >
                  {HISTORY_STATUS[c.estado_cita]?.texto || c.estado_cita}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
