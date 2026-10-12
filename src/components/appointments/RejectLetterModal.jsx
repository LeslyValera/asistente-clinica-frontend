import { useState } from "react";
import { CalendarX2 } from "lucide-react";

export default function RejectLetterModal({ cita, onClose, onConfirm }) {
  const [motivo, setMotivo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!motivo.trim()) {
      alert("Ingresa el motivo del rechazo.");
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
      <div className="modal">
        <div className="modal__header">
          <div
            className="modal__header-icon"
            style={{ background: "rgba(220,38,38,0.1)", color: "#dc2626" }}
          >
            <CalendarX2 size={20} />
          </div>
          <div>
            <h2 className="modal__title">Rechazar Carta de Garantía</h2>
            <p className="modal__subtitle">
              Cita #{cita.id} · {cita.nombres} {cita.apellidos}
            </p>
          </div>
        </div>

        <div className="modal__body">
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Paciente</span>
              <span className="info-value">
                {cita.nombres} {cita.apellidos}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Aseguradora</span>
              <span className="info-value">{cita.compania_seguro || "—"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Placa Vehículo</span>
              <span className="info-value">{cita.placa_vehiculo || cita.numero_poliza || "—"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Especialidad</span>
              <span className="info-value">{cita.nombre_especialidad}</span>
            </div>
          </div>

          <div
            className="info-banner info-banner--warning"
            style={{ marginTop: "1rem" }}
          >
            Al rechazar, la cita será cancelada y el paciente será notificado
            por WhatsApp con el motivo.
          </div>

          <div className="form-group" style={{ marginTop: "1rem" }}>
            <label className="form-label">Motivo del Rechazo *</label>
            <textarea
              className="form-input"
              rows={3}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej: Póliza vencida, cobertura no aplica, datos incompletos..."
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
            className="btn btn--danger"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Rechazando..." : "Confirmar Rechazo"}
          </button>
        </div>
      </div>
    </div>
  );
}
