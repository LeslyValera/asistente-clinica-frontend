import { useState, useEffect } from "react";
import {
  X,
  Edit3,
  CreditCard,
  User,
  Stethoscope,
  Tag,
  UserCog,
  Clock4,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { doctorsApi } from "../../services/doctors.api";
import { localDateTimeInputValue } from "../../utils/dates";

export default function EditAppointmentModal({ cita, onClose, onConfirm }) {
  const [medicos, setMedicos] = useState([]);
  const [loadingMedicos, setLoadingMedicos] = useState(true);
  const [selectedMedico, setSelectedMedico] = useState(
    cita.id_medico ? String(cita.id_medico) : "",
  );
  const [fechaHora, setFechaHora] = useState(() => {
    if (cita.fecha_cita && cita.hora_inicio_cita) {
      const fecha = cita.fecha_cita.split("T")[0];
      const hora = cita.hora_inicio_cita.substring(0, 5);
      return `${fecha}T${hora}`;
    }
    return "";
  });
  const [observaciones, setObservaciones] = useState(cita.observaciones || "");
  const [submitting, setSubmitting] = useState(false);

  const [ahoraISO] = useState(localDateTimeInputValue);

  useEffect(() => {
    doctorsApi.getMedicos(cita.nombre_especialidad)
      .then((data) => {
        setMedicos(data);
        setLoadingMedicos(false);
      })
      .catch(() => setLoadingMedicos(false));
  }, [cita]);

  const handleSubmit = async () => {
    if (fechaHora && new Date(fechaHora) < new Date()) {
      alert("No puedes asignar una fecha u hora que ya pasó.");
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(cita.id, {
        medico_id: selectedMedico || null,
        fecha_hora: fechaHora || null,
        observaciones: observaciones || null,
      });
      onClose();
    } catch (e) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const nombreCompleto = `${cita.nombres || ""} ${cita.apellidos || ""}`.trim();

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal">
        <div className="modal__header">
          <div className="modal__header-icon">
            <Edit3 size={20} />
          </div>
          <div>
            <h2 className="modal__title">Editar Cita</h2>
            <p className="modal__subtitle">
              Paciente: {nombreCompleto} · DNI: {cita.dni_paciente}
            </p>
          </div>
          <button className="modal__close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal__body">
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">
                <CreditCard size={14} /> DNI
              </span>
              <span className="info-value">{cita.dni_paciente}</span>
            </div>
            <div className="info-item">
              <span className="info-label">
                <User size={14} /> Paciente
              </span>
              <span className="info-value">{nombreCompleto}</span>
            </div>
            <div className="info-item">
              <span className="info-label">
                <Stethoscope size={14} /> Especialidad
              </span>
              <span className="info-value">{cita.nombre_especialidad}</span>
            </div>
            <div className="info-item">
              <span className="info-label">
                <Tag size={14} /> Tipo
              </span>
              <span className="info-value">{cita.tipo_paciente}</span>
            </div>
          </div>

          <hr className="modal__divider" />

          <div className="form-group">
            <label className="form-label">
              <UserCog size={14} /> Médico de {cita.nombre_especialidad}
            </label>
            <select
              className="form-select"
              value={selectedMedico}
              onChange={(e) => setSelectedMedico(e.target.value)}
              disabled={loadingMedicos}
            >
              {loadingMedicos ? (
                <option>— Cargando médicos… —</option>
              ) : (
                <>
                  <option value="">— Sin cambio / Sin asignar —</option>
                  {medicos.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre_completo}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              <Clock4 size={14} /> Fecha y Hora
            </label>
            <input
              type="datetime-local"
              className="form-input"
              value={fechaHora}
              min={ahoraISO}
              onChange={(e) => setFechaHora(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <MessageSquare size={14} /> Observaciones
            </label>
            <textarea
              className="form-input"
              rows="3"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Observaciones internas…"
            />
          </div>
        </div>

        <div className="modal__footer">
          <button
            className="btn btn--ghost"
            onClick={onClose}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button
            className="btn btn--primary btn--confirm"
            onClick={handleSubmit}
            disabled={submitting}
          >
            <CheckCircle2 size={16} />
            {submitting ? "Guardando…" : "Guardar Cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}
