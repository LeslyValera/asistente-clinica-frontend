import { useState, useEffect } from "react";
import {
  X,
  UserCheck,
  CreditCard,
  User,
  Stethoscope,
  Tag,
  UserCog,
  Clock4,
  MessageSquare,
  CheckCircle2,
  Building2,
  Hash,
} from "lucide-react";
import { doctorsApi } from "../../services/doctors.api";
import { localDateTimeInputValue } from "../../utils/dates";

export default function AssignDoctorModal({ cita, onClose, onConfirm }) {
  const [medicos, setMedicos] = useState([]);
  const [loadingMedicos, setLoadingMedicos] = useState(true);
  const preferido = cita.id_medico_preferido ? String(cita.id_medico_preferido) : "";
  const [selectedMedico, setSelectedMedico] = useState(preferido);
  const [medicoManual, setMedicoManual] = useState("");
  const [fechaHora, setFechaHora] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [companiaSeguro, setCompaniaSeguro] = useState(
    cita.compania_seguro || "",
  );
  const [numeroPoliza, setNumeroPoliza] = useState(cita.placa_vehiculo || cita.numero_poliza || "");
  const [submitting, setSubmitting] = useState(false);

  const esSeguro =
    cita.tipo_paciente === "Seguro SOAT";

  const [ahoraISO] = useState(localDateTimeInputValue);

  useEffect(() => {
    doctorsApi.getMedicos(cita.nombre_especialidad)
      .then((data) => {
        setMedicos(data);
        setSelectedMedico((actual) => (data.some((m) => String(m.id) === actual) ? actual : ""));
        setLoadingMedicos(false);
      })
      .catch(() => setLoadingMedicos(false));
  }, [cita]);

  const sinMedicos = !loadingMedicos && medicos.length === 0;

  const handleSubmit = async () => {
    if (!sinMedicos && !selectedMedico) {
      alert("Por favor, seleccione un médico.");
      return;
    }
    if (sinMedicos && !medicoManual.trim()) {
      alert("Por favor, ingrese el nombre del médico.");
      return;
    }
    if (!fechaHora) {
      alert("Por favor, seleccione la fecha y hora de la cita.");
      return;
    }
    if (new Date(fechaHora) < new Date()) {
      alert("No puedes coordinar una cita en una fecha u hora que ya pasó.");
      return;
    }
    if (esSeguro && !companiaSeguro.trim()) {
      alert("Por favor, ingresa la compañía de seguro.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = sinMedicos
        ? { medico_nombre_manual: medicoManual.trim(), fecha_hora: fechaHora, observaciones: observaciones || null }
        : { medico_id: selectedMedico, fecha_hora: fechaHora, observaciones: observaciones || null };
      if (esSeguro) {
        payload.compania_seguro = companiaSeguro.trim() || null;
        payload.placa_vehiculo = numeroPoliza.trim() || null;
      }
      await onConfirm(cita.id, payload);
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
            <UserCheck size={20} />
          </div>
          <div>
            <h2 className="modal__title">Coordinar Médico y Fecha</h2>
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

          {esSeguro && (
            <>
              <hr className="modal__divider" />
              <div className="form-group">
                <label className="form-label">
                  <Building2 size={14} /> Compañía de Seguro
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Rímac, Pacífico, La Positiva…"
                  value={companiaSeguro}
                  onChange={(e) => setCompaniaSeguro(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <Hash size={14} /> N° de Póliza / Placa
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Placa del vehículo (ej: ABC-123)"
                  value={numeroPoliza}
                  onChange={(e) => setNumeroPoliza(e.target.value)}
                />
              </div>
              <div className="info-banner info-banner--warning">
                ⚠️ Coordinas médico, fecha y datos de seguro aquí. La aprobación
                de la Carta de Garantía la hará <strong>Administración</strong>{" "}
                en un paso posterior.
              </div>
            </>
          )}

          <hr className="modal__divider" />

          <div className="form-group">
            <label className="form-label">
              <UserCog size={14} /> Médico de {cita.nombre_especialidad}
            </label>
            {loadingMedicos ? (
              <select className="form-select" disabled>
                <option>— Cargando médicos… —</option>
              </select>
            ) : sinMedicos ? (
              <>
                <div className="info-banner info-banner--warning" style={{ marginBottom: 8 }}>
                  ⚠️ No hay médicos registrados en el catálogo para "{cita.nombre_especialidad}". Escribe el nombre manualmente.
                </div>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Dr. Juan Pérez"
                  value={medicoManual}
                  onChange={(e) => setMedicoManual(e.target.value)}
                />
              </>
            ) : (
              <select
                className="form-select"
                value={selectedMedico}
                onChange={(e) => setSelectedMedico(e.target.value)}
              >
                <option value="">— Seleccione un médico —</option>
                {medicos.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nombre_completo}
                    {String(m.id) === preferido ? " (lo eligió el paciente)" : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              <Clock4 size={14} /> Fecha y Hora de la Cita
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
              placeholder="Ej: Traer la orden impresa, paciente con movilidad reducida..."
            />
            <p className="text-muted" style={{ marginTop: 4 }}>
              Visible para el personal en el detalle de la cita coordinada.
            </p>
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
            <CheckCircle2 size={16} />{" "}
            {submitting ? "Coordinando..." : "Confirmar Coordinación"}
          </button>
        </div>
      </div>
    </div>
  );
}
