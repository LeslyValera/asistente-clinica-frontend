import React, { useState, useEffect } from 'react';
import {
  X, UserCheck, CreditCard, User, Stethoscope, Tag,
  UserCog, Clock4, MessageSquare, CheckCircle2, Building2, Hash,
} from 'lucide-react';
import { API } from '../js/api';

export default function ModalAsignar({ cita, onClose, onConfirm }) {
  const [medicos, setMedicos]             = useState([]);
  const [loadingMedicos, setLoadingMedicos] = useState(true);
  const [selectedMedico, setSelectedMedico] = useState('');
  const [fechaHora, setFechaHora]         = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [submitting, setSubmitting]       = useState(false);

  const esSeguro = cita.tipo_paciente === 'Seguro' || cita.tipo_paciente === 'Seguro SOAT';

  useEffect(() => {
    API.getMedicos()
      .then(data => { setMedicos(data); setLoadingMedicos(false); })
      .catch(() => setLoadingMedicos(false));
  }, [cita]);

  const handleSubmit = async () => {
    if (!selectedMedico) {
      alert('Por favor, seleccione un médico.');
      return;
    }
    if (!fechaHora) {
      alert('Por favor, seleccione la fecha y hora de la cita.');
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(cita.id, {
        medico_id: selectedMedico,
        fecha_hora: fechaHora,
        observaciones: observaciones || null,
      });
      onClose();
    } catch (e) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const nombreCompleto = `${cita.nombres || ''} ${cita.apellidos || ''}`.trim();

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal__header">
          <div className="modal__header-icon"><UserCheck size={20} /></div>
          <div>
            <h2 className="modal__title">Coordinar Médico y Fecha</h2>
            <p className="modal__subtitle">Paciente: {nombreCompleto} · DNI: {cita.dni_paciente}</p>
          </div>
          <button className="modal__close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal__body">
          <div className="info-grid">
            <div className="info-item"><span className="info-label"><CreditCard size={14} /> DNI</span><span className="info-value">{cita.dni_paciente}</span></div>
            <div className="info-item"><span className="info-label"><User size={14} /> Paciente</span><span className="info-value">{nombreCompleto}</span></div>
            <div className="info-item"><span className="info-label"><Stethoscope size={14} /> Especialidad</span><span className="info-value">{cita.nombre_especialidad}</span></div>
            <div className="info-item"><span className="info-label"><Tag size={14} /> Tipo</span><span className="info-value">{cita.tipo_paciente}</span></div>

            {esSeguro && (
              <>
                <div className="info-item">
                  <span className="info-label"><Building2 size={14} /> Aseguradora</span>
                  <span className="info-value">{cita.compania_seguro || <span className="text-muted">No especificada</span>}</span>
                </div>
                <div className="info-item">
                  <span className="info-label"><Hash size={14} /> N° de Póliza / Placa</span>
                  <span className="info-value">{cita.numero_poliza || <span className="text-muted">No especificado</span>}</span>
                </div>
              </>
            )}
          </div>

          {esSeguro && (
            <div className="info-banner info-banner--warning">
              ⚠️ Solo coordinas médico y fecha aquí. La aprobación de la Carta de
              Garantía la hará <strong>Administración</strong> en un paso posterior,
              usando el N° de póliza mostrado arriba.
            </div>
          )}

          <hr className="modal__divider" />

          <div className="form-group">
            <label className="form-label"><UserCog size={14} /> Seleccionar Médico</label>
            <select className="form-select" value={selectedMedico} onChange={e => setSelectedMedico(e.target.value)} disabled={loadingMedicos}>
              {loadingMedicos ? <option>— Cargando médicos… —</option> : (
                <>
                  <option value="">— Seleccione un médico —</option>
                  {medicos.map(m => (
                    <option key={m.id} value={m.id}>{m.nombre_completo} – {m.especialidad}</option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label"><Clock4 size={14} /> Fecha y Hora de la Cita</label>
            <input type="datetime-local" className="form-input" value={fechaHora} onChange={e => setFechaHora(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label"><MessageSquare size={14} /> Observaciones</label>
            <textarea className="form-input" rows="3" value={observaciones} onChange={e => setObservaciones(e.target.value)} placeholder="Ej: Traer la orden impresa..."></textarea>
          </div>
        </div>

        <div className="modal__footer">
          <button className="btn btn--ghost" onClick={onClose} disabled={submitting}>Cancelar</button>
          <button className="btn btn--primary btn--confirm" onClick={handleSubmit} disabled={submitting}>
            <CheckCircle2 size={16} /> {submitting ? 'Coordinando...' : 'Confirmar Coordinación'}
          </button>
        </div>
      </div>
    </div>
  );
}