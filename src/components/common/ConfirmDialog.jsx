import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmDialog({
  titulo,
  descripcion,
  onConfirm,
  onCancel,
  requiereMotivo = true,
  textoConfirmar = "Sí, confirmar",
  textoCancelar = "Cancelar",
  children,
}) {
  const [motivo, setMotivo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const motivoValido = !requiereMotivo || motivo.trim().length >= 5;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm(motivo.trim());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="modal modal--small">
        <div className="modal__header">
          <div className="modal__header-icon modal__header-icon--danger">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 className="modal__title">{titulo}</h2>
            {descripcion && <p className="modal__subtitle">{descripcion}</p>}
          </div>
          <button className="modal__close" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <div className="modal__body">
          {children}
          {requiereMotivo && (
            <div className="form-group">
              <label className="form-label">
                Motivo (obligatorio, mínimo 5 caracteres)
              </label>
              <textarea
                className="form-input"
                rows="2"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Ej: El paciente solicitó cancelar por error en el registro"
                autoFocus
              />
            </div>
          )}
          <p className="confirm-dialog__warning">
            Esta acción quedará registrada en el historial de auditoría del
            sistema.
          </p>
        </div>

        <div className="modal__footer">
          <button
            className="btn btn--ghost"
            onClick={onCancel}
            disabled={submitting}
          >
            {textoCancelar}
          </button>
          <button
            className="btn btn--danger"
            onClick={handleConfirm}
            disabled={!motivoValido || submitting}
          >
            {submitting ? "Procesando..." : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
