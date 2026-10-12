import { useState, useEffect, useRef } from "react";
import { doctorsApi } from "../../services/doctors.api";
import { reassignmentApi } from "../../services/reassignment.api";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import {
  estadoLabel,
  nombreMedico,
} from "./doctors.helpers";
import {
  Loader2,
  X,
  CheckCircle2,
  AlertTriangle,
  CalendarClock,
  Repeat,
  Ban,
  UserX,
  Stethoscope,
  Clock4,
  Info,
} from "lucide-react";
import { daysSince, formatAppointmentDate, formatTime12h, localDateTimeInputValue } from "../../utils/dates";

function nombrePaciente(c) {
  return `${c.nombres} ${c.apellidos}`;
}

function avisoNotificacion(res, accion) {
  if (res && res.notificado === false) {
    alert(
      `${accion}. No se pudo enviar el WhatsApp al paciente; el fallo quedó registrado en auditoría.`,
    );
  }
}

export default function Reassignment({ onPendientesChange }) {
  const [medicos, setMedicos] = useState([]);
  const [idMedico, setIdMedico] = useState("");
  const [afectadas, setAfectadas] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [loadingAfectadas, setLoadingAfectadas] = useState(true);
  const [loadingPendientes, setLoadingPendientes] = useState(true);
  const [error, setError] = useState("");
  const [confirmacion, setConfirmacion] = useState(null);
  const [citaAsignar, setCitaAsignar] = useState(null);

  const onPendientesRef = useRef(onPendientesChange);
  useEffect(() => {
    onPendientesRef.current = onPendientesChange;
  }, [onPendientesChange]);

  const medicoSel = medicos.find((m) => String(m.id) === String(idMedico));

  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    reassignmentApi.getMedicosReasignacion()
      .then((data) => vigente && setMedicos(data))
      .catch((e) => vigente && setError(e.message));
    reassignmentApi.getPendientesReasignacion()
      .then((data) => {
        if (!vigente) return;
        setPendientes(data);
        onPendientesRef.current?.(data.length);
      })
      .catch((e) => vigente && setError(e.message))
      .finally(() => vigente && setLoadingPendientes(false));
    return () => {
      vigente = false;
    };
  }, [recarga]);

  useEffect(() => {
    let vigente = true;
    reassignmentApi.getCitasAfectadas(idMedico || null)
      .then((data) => vigente && setAfectadas(data))
      .catch((e) => vigente && setError(e.message))
      .finally(() => vigente && setLoadingAfectadas(false));
    return () => {
      vigente = false;
    };
  }, [idMedico, recarga]);

  const recargarTodo = () => {
    setLoadingAfectadas(true);
    setLoadingPendientes(true);
    setRecarga((r) => r + 1);
  };

  const cambiarMedico = (valor) => {
    setLoadingAfectadas(true);
    setIdMedico(valor);
  };

  const ejecutarConfirmacion = async () => {
    const { tipo, cita } = confirmacion;
    try {
      if (tipo === "enviar") {
        const res = await reassignmentApi.enviarAReasignacion(cita.id);
        avisoNotificacion(res, "La cita pasó a pendientes de reasignación");
      } else if (tipo === "enviar_todas") {
        const res = await reassignmentApi.enviarTodasAReasignacion(confirmacion.medico.id);
        alert(`${res.total} cita(s) enviadas a reasignación. Los pacientes serán notificados por WhatsApp.`);
      } else if (tipo === "cancelar") {
        const res = await reassignmentApi.cancelarPorClinica(cita.id);
        avisoNotificacion(res, "La cita fue cancelada");
      }
      setConfirmacion(null);
      recargarTodo();
    } catch (e) {
      alert(e.message);
    }
  };

  const tituloConfirmacion = () => {
    const { tipo, cita, medico } = confirmacion;
    if (tipo === "enviar")
      return `¿Enviar a reasignación la cita de ${nombrePaciente(cita)}?`;
    if (tipo === "enviar_todas")
      return `¿Enviar a reasignación todas las citas del ${nombreMedico(medico.nombres, medico.apellidos)}?`;
    return `¿Cancelar la cita de ${nombrePaciente(cita)}?`;
  };

  const descripcionConfirmacion = () => {
    const { tipo } = confirmacion;
    if (tipo === "enviar")
      return "El paciente recibirá un WhatsApp informando que se le asignará una nueva fecha.";
    if (tipo === "enviar_todas")
      return `Se enviarán ${afectadas.length} cita(s) y cada paciente recibirá un WhatsApp.`;
    return "Se cancelará por la clínica (médico no disponible) y se notificará al paciente por WhatsApp.";
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Reasignación de citas</h2>
          <p className="section-subtitle">
            Reasigna o cancela las citas de médicos que no podrán atender.
          </p>
        </div>
      </div>

      {error && (
        <div className="aviso-box">
          <AlertTriangle size={15} />
          <span>{error}</span>
        </div>
      )}

      <section className="medicos-section">
        <div className="medicos-section__header">
          <h3 className="medicos-section__title">
            <CalendarClock size={18} /> Citas afectadas
          </h3>
          <div className="filter-group">
            <select
              className="form-select"
              value={idMedico}
              onChange={(e) => cambiarMedico(e.target.value)}
            >
              <option value="">Médicos inhabilitados (todos)</option>
              {medicos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.apellidos}, {m.nombres} · {m.nombre_especialidad}
                  {m.activo ? "" : " (inactivo)"}
                  {m.citas_afectadas > 0 ? ` · ${m.citas_afectadas} cita(s)` : ""}
                </option>
              ))}
            </select>
            {medicoSel && afectadas.length > 0 && (
              <button
                className="btn btn--primary btn--sm"
                onClick={() =>
                  setConfirmacion({ tipo: "enviar_todas", medico: medicoSel })
                }
              >
                <Repeat size={14} /> Reasignar todas
              </button>
            )}
          </div>
        </div>

        {!idMedico && (
          <div className="aviso-box aviso-box--info">
            <Info size={15} />
            <span>
              Se muestran las citas programadas con médicos inhabilitados. Elige
              un médico para ver sus citas aunque esté activo.
            </span>
          </div>
        )}

        {loadingAfectadas ? (
          <div className="loader-container">
            <Loader2 size={28} className="icon-spin" />
            <span>Cargando citas…</span>
          </div>
        ) : afectadas.length === 0 ? (
          <div className="empty-state empty-state--compact">
            <CalendarClock size={40} />
            <h3>Sin citas afectadas</h3>
            <p>
              {idMedico
                ? "Este médico no tiene citas futuras con fecha asignada."
                : "No hay citas programadas con médicos inhabilitados."}
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Especialidad</th>
                  <th>Médico</th>
                  <th>Fecha y hora</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {afectadas.map((c) => (
                  <tr key={c.id} className={c.medico_activo ? "" : "row--critica"}>
                    <td>
                      <strong>{nombrePaciente(c)}</strong>
                      <div className="texto-secundario">
                        DNI {c.dni_paciente} · {c.tipo_paciente}
                      </div>
                    </td>
                    <td>{c.nombre_especialidad}</td>
                    <td>
                      {nombreMedico(c.medico_nombres, c.medico_apellidos)}
                      {!c.medico_activo && (
                        <div>
                          <span className="level-badge level-badge--danger">
                            <UserX size={11} /> Inhabilitado
                          </span>
                        </div>
                      )}
                    </td>
                    <td>
                      {formatAppointmentDate(c.fecha_cita)}
                      <div className="texto-secundario">
                        {formatTime12h(c.hora_inicio_cita)}
                      </div>
                    </td>
                    <td>
                      <span className="level-badge">{estadoLabel(c.estado_cita)}</span>
                      {c.pago_confirmado && (
                        <div className="texto-secundario">Pagada</div>
                      )}
                    </td>
                    <td className="action-cell">
                      <button
                        className="btn btn--primary btn--sm"
                        onClick={() => setConfirmacion({ tipo: "enviar", cita: c })}
                      >
                        <Repeat size={13} /> Reasignar
                      </button>
                      <button
                        className="btn btn--danger btn--sm"
                        onClick={() => setConfirmacion({ tipo: "cancelar", cita: c })}
                      >
                        <Ban size={13} /> Cancelar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="medicos-section">
        <div className="medicos-section__header">
          <h3 className="medicos-section__title">
            <Clock4 size={18} /> Pendientes de reasignación
            {pendientes.length > 0 && (
              <span className="level-badge level-badge--warning">
                {pendientes.length}
              </span>
            )}
          </h3>
        </div>

        {loadingPendientes ? (
          <div className="loader-container">
            <Loader2 size={28} className="icon-spin" />
            <span>Cargando pendientes…</span>
          </div>
        ) : pendientes.length === 0 ? (
          <div className="empty-state empty-state--compact">
            <CheckCircle2 size={40} />
            <h3>Nada pendiente</h3>
            <p>No hay citas esperando un nuevo médico.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Especialidad</th>
                  <th>Médico anterior</th>
                  <th>Fecha anterior</th>
                  <th>En espera</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pendientes.map((c) => {
                  const dias = daysSince(c.fecha_envio_reasignacion);
                  return (
                    <tr key={c.id} className={c.mas_de_2_dias ? "row--alerta" : ""}>
                      <td>
                        <strong>{nombrePaciente(c)}</strong>
                        <div className="texto-secundario">
                          DNI {c.dni_paciente} · {c.tipo_paciente}
                        </div>
                      </td>
                      <td>{c.nombre_especialidad}</td>
                      <td>{nombreMedico(c.medico_nombres, c.medico_apellidos)}</td>
                      <td>
                        {formatAppointmentDate(c.fecha_cita)}
                        <div className="texto-secundario">
                          {formatTime12h(c.hora_inicio_cita)}
                        </div>
                      </td>
                      <td>
                        {dias === null ? "—" : dias === 0 ? "Hoy" : `${dias} día(s)`}
                        {c.mas_de_2_dias && (
                          <div>
                            <span className="level-badge level-badge--warning">
                              <AlertTriangle size={11} /> Más de 2 días
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="action-cell">
                        <button
                          className="btn btn--primary btn--sm"
                          onClick={() => setCitaAsignar(c)}
                        >
                          <Stethoscope size={13} /> Asignar
                        </button>
                        <button
                          className="btn btn--danger btn--sm"
                          onClick={() => setConfirmacion({ tipo: "cancelar", cita: c })}
                        >
                          <Ban size={13} /> Cancelar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {confirmacion && (
        <ConfirmDialog
          titulo={tituloConfirmacion()}
          descripcion={descripcionConfirmacion()}
          requiereMotivo={false}
          textoConfirmar="Sí"
          textoCancelar="No"
          onConfirm={ejecutarConfirmacion}
          onCancel={() => setConfirmacion(null)}
        >
          {confirmacion.tipo === "cancelar" &&
            confirmacion.cita.pago_confirmado &&
            confirmacion.cita.canal_pago === "digital" && (
              <div className="aviso-box">
                <AlertTriangle size={15} />
                <span>
                  Esta cita fue pagada por Mercado Pago. El sistema no procesa
                  devoluciones: la clínica debe gestionarla manualmente.
                </span>
              </div>
            )}
        </ConfirmDialog>
      )}

      {citaAsignar && (
        <ModalAsignarReasignacion
          cita={citaAsignar}
          onClose={() => setCitaAsignar(null)}
          onSuccess={(res) => {
            setCitaAsignar(null);
            avisoNotificacion(res, "La cita fue reprogramada");
            recargarTodo();
          }}
        />
      )}
    </>
  );
}

function ModalAsignarReasignacion({ cita, onClose, onSuccess }) {
  const sinEspecialidad = !cita.id_especialidad;
  const [medicos, setMedicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [idMedico, setIdMedico] = useState("");
  const [fechaHora, setFechaHora] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ahoraISO] = useState(localDateTimeInputValue);

  useEffect(() => {
    doctorsApi.getMedicos(sinEspecialidad ? null : cita.nombre_especialidad)
      .then(setMedicos)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [cita.nombre_especialidad, sinEspecialidad]);

  const handleSubmit = async () => {
    if (!idMedico || !fechaHora) {
      setError("Selecciona el médico y la nueva fecha y hora.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await reassignmentApi.asignarReasignacion(cita.id, {
        id_medico: Number(idMedico),
        fecha_hora: fechaHora,
      });
      onSuccess(res);
    } catch (e) {
      setError(e.message);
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
          <div className="modal__header-icon">
            <Stethoscope size={20} />
          </div>
          <div>
            <h2 className="modal__title">Asignar nuevo médico</h2>
            <p className="modal__subtitle">
              {nombrePaciente(cita)} · {cita.nombre_especialidad}
            </p>
          </div>
          <button className="modal__close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal__body">
          <div className="aviso-box aviso-box--info">
            <Info size={15} />
            <span>
              La cita volverá a su estado anterior ({estadoLabel(cita.estado_previo_reasignacion)}).
              Se conservan el pago y la carta de garantía, si existen.
            </span>
          </div>

          {sinEspecialidad && (
            <div className="aviso-box">
              <AlertTriangle size={15} />
              <span>
                Esta cita SOAT no tiene una especialidad del catálogo. Se muestran
                todos los médicos activos: verifica que el elegido corresponda al
                servicio "{cita.nombre_especialidad}".
              </span>
            </div>
          )}

          {error && (
            <div className="aviso-box">
              <AlertTriangle size={15} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              <Stethoscope size={14} /> Médico
            </label>
            <select
              className="form-select"
              value={idMedico}
              onChange={(e) => setIdMedico(e.target.value)}
              disabled={loading}
            >
              <option value="">
                {loading
                  ? "Cargando médicos…"
                  : medicos.length === 0
                    ? "No hay médicos activos para esta especialidad"
                    : "Selecciona un médico"}
              </option>
              {medicos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre_completo}
                  {sinEspecialidad ? ` · ${m.especialidad}` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              <Clock4 size={14} /> Nueva fecha y hora
            </label>
            <input
              type="datetime-local"
              className="form-input"
              value={fechaHora}
              min={ahoraISO}
              onChange={(e) => setFechaHora(e.target.value)}
            />
          </div>
        </div>

        <div className="modal__footer">
          <button className="btn btn--ghost" onClick={onClose} disabled={submitting}>
            Cancelar
          </button>
          <button
            className="btn btn--primary btn--confirm"
            onClick={handleSubmit}
            disabled={submitting || loading}
          >
            <CheckCircle2 size={16} />
            {submitting ? "Guardando…" : "Reprogramar cita"}
          </button>
        </div>
      </div>
    </div>
  );
}
