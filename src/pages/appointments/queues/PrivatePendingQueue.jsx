import AppointmentCard from "../../../components/appointments/AppointmentCard";

export default function PrivatePendingQueue({ appointments, onAssign, onEdit, onCancel }) {
  return (
    <div className="cards-grid">
      {appointments.map((c, i) => (
        <AppointmentCard
          key={c.id}
          cita={c}
          orden={i + 1}
          onAsignarClick={onAssign}
          onEditarClick={onEdit}
          onCancelarClick={onCancel}
        />
      ))}
    </div>
  );
}
