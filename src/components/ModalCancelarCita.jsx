import React, { useState } from "react";
import {
  X,
  Trash2,
  CreditCard,
  User,
  Stethoscope,
  Tag,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";

export default function ModalCancelarCita({ cita, onClose, onConfirm }) {
  const [motivo, setMotivo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nombreCompleto = `${cita.nombres || ""} ${cita.apellidos || ""}`.trim();

  const handleSubmit = async () => {
    if (!motivo.trim() || motivo.trim().length < 5) {
      alert("Debes indicar un motivo de al menos 5 caracteres.");
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(cita.id, motivo.trim());
      onClose();
    } catch (e) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal modal--small">
        <div className="modal__header">
          <div className="modal__header-icon modal__header-icon--danger">
            <Trash2 size={20} />
          </div>
          <div>
            <h2 className="modal__title">Cancelar Cita</h2>
            <p className="modal__subtitle">Esta acción no se puede deshacer</p>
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
                <Tag size={14} /> Estado
              </span>
              <span className="info-value">{cita.estado_cita}</span>
            </div>
          </div>

          <div className="info-banner info-banner--warning">
            <AlertTriangle size={14} />
            <span>
              La cita será cancelada permanentemente y el paciente será
              notificado si tiene un número registrado.
            </span>
          </div>

          <hr className="modal__divider" />

          <div className="form-group">
            <label className="form-label">
              <MessageSquare size={14} /> Motivo de Cancelación
            </label>
            <textarea
              className="form-input"
              rows="3"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej: Paciente solicitó cancelación, error en el registro, duplicado…"
            />
            <p className="text-muted" style={{ marginTop: 4 }}>
              Mínimo 5 caracteres. Quedará registrado en el historial de
              auditoría.
            </p>
          </div>
        </div>

        <div className="modal__footer">
          <button
            className="btn btn--ghost"
            onClick={onClose}
            disabled={submitting}
          >
            Volver
          </button>
          <button
            className="btn btn--danger btn--confirm"
            onClick={handleSubmit}
            disabled={submitting || motivo.trim().length < 5}
          >
            <Trash2 size={16} />
            {submitting ? "Cancelando…" : "Confirmar Cancelación"}
          </button>
        </div>
      </div>
    </div>
  );
}
