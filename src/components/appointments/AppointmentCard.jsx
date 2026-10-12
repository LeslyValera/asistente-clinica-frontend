import {
  User,
  Shield,
  CreditCard,
  Phone,
  Stethoscope,
  Sun,
  Moon,
  Clock,
  UserRound,
  UserPlus,
  Edit3,
  Trash2,
} from "lucide-react";

export default function AppointmentCard({
  cita,
  orden,
  onAsignarClick,
  onEditarClick,
  onCancelarClick,
}) {
  const nombreCompleto =
    `${cita.nombres || ""} ${cita.apellidos || ""}`.trim() || "Sin nombre";
  const pref = (cita.preferencia_horaria || "").toLowerCase();
  const esManana = pref.includes("ma");
  const esIndistinto = pref.startsWith("indist");
  const IconoTurno = esIndistinto ? Clock : esManana ? Sun : Moon;
  const claseTurno = esIndistinto ? "" : esManana ? "pref-chip--manana" : "pref-chip--tarde";
  const textoTurno = esIndistinto ? "Me da igual" : cita.preferencia_horaria || "—";
  const esSoat = cita.tipo_paciente === "Seguro SOAT";

  return (
    <article className="cita-card">
      <div
        className="cita-card__header"
        style={esSoat ? { background: "var(--success-float)" } : {}}
      >
        <span className="cita-card__type-badge">
          {esSoat ? <Shield size={14} /> : <User size={14} />}
          {cita.tipo_paciente || "Particular"}
        </span>
        <span className="orden-badge orden-badge--card">#{orden}</span>
      </div>
      <div className="cita-card__body">
        <div className="cita-card__patient">
          <p className="cita-card__patient-name">{nombreCompleto}</p>
          <p className="cita-card__patient-dni">
            <CreditCard size={14} /> DNI: {cita.dni_paciente || "—"}
          </p>
          {cita.telefono_paciente && (
            <p className="cita-card__patient-dni">
              <Phone size={14} /> {cita.telefono_paciente}
            </p>
          )}
        </div>
        <div className="cita-card__details">
          <div className="detail-item">
            <span className="detail-label">
              <Stethoscope size={14} /> Especialidad
            </span>
            <span className="detail-value">
              {cita.nombre_especialidad || "—"}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">
              <IconoTurno size={14} /> Preferencia
            </span>
            <span className="detail-value">
              <span className={`pref-chip ${claseTurno}`}>{textoTurno}</span>
            </span>
          </div>
          {cita.medico_preferido_nombre && (
            <div className="detail-item">
              <span className="detail-label">
                <UserRound size={14} /> Médico que prefiere
              </span>
              <span className="detail-value">{cita.medico_preferido_nombre}</span>
            </div>
          )}
        </div>
      </div>
      <div className="cita-card__footer">
        <span className="cita-card__date">
          {cita.fecha_registro
            ? new Date(cita.fecha_registro).toLocaleString("es-PE", {
                timeZone: "America/Lima",
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
            : "Pendiente asignación"}
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            className="btn btn--primary btn--sm btn-asignar"
            onClick={() => onAsignarClick(cita)}
          >
            <UserPlus size={14} /> Asignar
          </button>
          <button
            className="btn btn--ghost btn--sm btn--icon-only"
            onClick={() => onEditarClick(cita)}
            title="Editar cita"
          >
            <Edit3 size={14} />
          </button>
          <button
            className="btn btn--danger btn--sm btn--icon-only"
            onClick={() => onCancelarClick(cita)}
            title="Cancelar cita"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
