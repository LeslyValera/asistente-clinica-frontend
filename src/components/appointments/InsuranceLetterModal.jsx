import { useState } from "react";
import {
  X,
  ShieldCheck,
  CreditCard,
  User,
  Stethoscope,
  Building2,
  Hash,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { todayInLima } from "../../utils/dates";

export default function InsuranceLetterModal({ cita, onClose, onConfirm }) {
  const [authNum, setAuthNum] = useState("");
  const [fecha, setFecha] = useState(todayInLima);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!authNum.trim()) {
      alert("Ingrese el número de autorización de la carta de garantía.");
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(cita.id, authNum.trim());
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
          <div className="modal__header-icon modal__header-icon--soat">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="modal__title">Aprobar Carta de Garantía</h2>
            <p className="modal__subtitle">
              Cita #{cita.id} · Validación de cobertura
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
                <Building2 size={14} /> Seguro
              </span>
              <span className="info-value">
                {cita.compania_seguro || cita.tipo_paciente}
              </span>
            </div>
          </div>

          <div className="info-banner info-banner--success">
            <CheckCircle2 size={16} />
            <span>
              Médico y fecha ya coordinados por Secretaria:{" "}
              <strong>{cita.medico_nombre || "Sin asignar"}</strong>
              {cita.fecha_cita &&
                ` — ${cita.fecha_cita} ${cita.hora_inicio_cita || ""}`}
            </span>
          </div>

          <hr className="modal__divider" />

          <div className="form-group">
            <label className="form-label">
              <Hash size={14} /> Número de Autorización de la Carta
            </label>
            <input
              type="text"
              className="form-input"
              value={authNum}
              onChange={(e) => setAuthNum(e.target.value)}
              placeholder="Ej: AUTH-2026-0098"
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              <Calendar size={14} /> Fecha de Aprobación
            </label>
            <input
              type="date"
              className="form-input"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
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
            <ShieldCheck size={16} />{" "}
            {submitting ? "Aprobando..." : "Aprobar Carta"}
          </button>
        </div>
      </div>
    </div>
  );
}
