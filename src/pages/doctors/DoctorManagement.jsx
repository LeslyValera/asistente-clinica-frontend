import { useState, useEffect, useCallback } from "react";
import { doctorsApi } from "../../services/doctors.api";
import { specialtiesApi } from "../../services/specialties.api";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { REGIMENES, regimenLabel } from "./doctors.helpers";
import {
  Loader2,
  UserPlus,
  Edit3,
  X,
  CheckCircle2,
  Search,
  Stethoscope,
  UserX,
  UserCheck,
  AlertTriangle,
} from "lucide-react";
import { formatShortDate } from "../../utils/dates";

const NOMBRE_REGEX = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/;
const TELEFONO_REGEX = /^[0-9+()\s-]+$/;

const ESTADOS_FILTRO = [
  { value: "activos", label: "Activos" },
  { value: "inactivos", label: "Inactivos" },
  { value: "todos", label: "Todos" },
];

export default function DoctorManagement() {
  const [medicos, setMedicos] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [estado, setEstado] = useState("activos");
  const [idEspecialidad, setIdEspecialidad] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [modal, setModal] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);

  const fetchMedicos = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setMedicos(
        await doctorsApi.getMedicosGestion({ estado, idEspecialidad, q: busqueda }),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [estado, idEspecialidad, busqueda]);

  useEffect(() => {
    specialtiesApi.getEspecialidades({ incluirInactivas: true })
      .then(setEspecialidades)
      .catch((e) => console.error("[DoctorManagement]", e.message));
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchMedicos, 300);
    return () => clearTimeout(t);
  }, [fetchMedicos]);

  const pedirCambioEstado = async (m) => {
    const nombre = `${m.nombres} ${m.apellidos}`;
    if (!m.activo) {
      setConfirmacion({ medico: m, activar: true, nombre, citas: 0 });
      return;
    }
    try {
      const citas = await doctorsApi.contarCitasFuturasMedico(m.id);
      setConfirmacion({ medico: m, activar: false, nombre, citas });
    } catch (e) {
      alert(e.message);
    }
  };

  const confirmarCambioEstado = async () => {
    const { medico, activar } = confirmacion;
    try {
      if (activar) await doctorsApi.rehabilitarMedico(medico.id);
      else await doctorsApi.inhabilitarMedico(medico.id);
      setConfirmacion(null);
      fetchMedicos();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Gestión de médicos</h2>
          <p className="section-subtitle">
            Registra, edita e inhabilita a los médicos de la clínica.
          </p>
        </div>
        <div className="section-header__actions">
          <button
            className="btn btn--primary"
            onClick={() => setModal({ tipo: "crear" })}
          >
            <UserPlus size={14} /> Nuevo médico
          </button>
        </div>
      </div>

      <div className="medicos-toolbar">
        <div className="filter-tabs">
          {ESTADOS_FILTRO.map((f) => (
            <button
              key={f.value}
              className={`filter-tab ${estado === f.value ? "filter-tab--active" : ""}`}
              onClick={() => setEstado(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <select
          className="form-select"
          value={idEspecialidad}
          onChange={(e) => setIdEspecialidad(e.target.value)}
        >
          <option value="">Todas las especialidades</option>
          {especialidades.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre_especialidad}
              {e.activo ? "" : " (inactiva)"}
            </option>
          ))}
        </select>
        <div className="search-box">
          <Search />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o apellido"
          />
        </div>
      </div>

      {error && <div className="aviso-box">{error}</div>}

      {loading ? (
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando médicos…</span>
        </div>
      ) : medicos.length === 0 ? (
        <div className="empty-state">
          <Stethoscope size={48} />
          <h3>Sin médicos para mostrar</h3>
          <p>Ajusta los filtros o registra un médico con "Nuevo médico".</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nombres</th>
                <th>Apellidos</th>
                <th>Especialidad</th>
                <th>Régimen</th>
                <th>CMP</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {medicos.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.nombres}</strong>
                  </td>
                  <td>{m.apellidos}</td>
                  <td>{m.nombre_especialidad}</td>
                  <td>{regimenLabel(m.regimen_medico)}</td>
                  <td>{m.cmp || "—"}</td>
                  <td>
                    {m.activo ? (
                      <span className="level-badge level-badge--success">
                        Activo
                      </span>
                    ) : (
                      <>
                        <span className="level-badge level-badge--danger">
                          Inactivo
                        </span>
                        {m.fecha_baja && (
                          <div className="texto-secundario">
                            desde {formatShortDate(m.fecha_baja)}
                          </div>
                        )}
                      </>
                    )}
                  </td>
                  <td className="action-cell">
                    <button
                      className="action-btn action-btn--edit"
                      onClick={() => setModal({ tipo: "editar", medico: m })}
                      title="Editar"
                    >
                      <Edit3 size={13} />
                    </button>
                    {m.activo ? (
                      <button
                        className="action-btn action-btn--danger"
                        onClick={() => pedirCambioEstado(m)}
                        title="Inhabilitar"
                      >
                        <UserX size={13} />
                      </button>
                    ) : (
                      <button
                        className="action-btn action-btn--confirm"
                        onClick={() => pedirCambioEstado(m)}
                        title="Rehabilitar"
                      >
                        <UserCheck size={13} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <ModalMedico
          medico={modal.medico}
          especialidades={especialidades}
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null);
            fetchMedicos();
          }}
        />
      )}

      {confirmacion && (
        <ConfirmDialog
          titulo={`¿Deseas ${confirmacion.activar ? "rehabilitar" : "inhabilitar"} al Dr(a). ${confirmacion.nombre}?`}
          descripcion={
            confirmacion.activar
              ? "Volverá a estar disponible para coordinar citas."
              : "Dejará de aparecer para coordinar nuevas citas."
          }
          requiereMotivo={false}
          textoConfirmar="Sí"
          textoCancelar="No"
          onConfirm={confirmarCambioEstado}
          onCancel={() => setConfirmacion(null)}
        >
          {!confirmacion.activar && confirmacion.citas > 0 && (
            <div className="aviso-box">
              <AlertTriangle size={15} />
              <span>
                Este médico tiene {confirmacion.citas}{" "}
                {confirmacion.citas === 1 ? "cita programada" : "citas programadas"}.
                Quedarán marcadas para que secretaría las reasigne o cancele.
              </span>
            </div>
          )}
        </ConfirmDialog>
      )}
    </>
  );
}

function validar(form) {
  const errores = {};
  for (const [campo, etiqueta] of [
    ["nombres", "Los nombres"],
    ["apellidos", "Los apellidos"],
  ]) {
    const v = form[campo].trim().replace(/\s+/g, " ");
    if (!v) errores[campo] = `${etiqueta} son obligatorios.`;
    else if (v.length < 2 || v.length > 100)
      errores[campo] = `${etiqueta} deben tener entre 2 y 100 caracteres.`;
    else if (!NOMBRE_REGEX.test(v))
      errores[campo] = `${etiqueta} solo pueden contener letras y espacios.`;
  }
  if (!form.id_especialidad) errores.id_especialidad = "Selecciona una especialidad.";
  if (!form.regimen_medico) errores.regimen_medico = "Selecciona el régimen.";
  const cmp = form.cmp.trim();
  if (cmp && !/^\d{1,10}$/.test(cmp))
    errores.cmp = "El CMP debe contener solo números (máximo 10 dígitos).";
  const tel = form.telefono_contacto.trim();
  if (tel) {
    const digitos = tel.replace(/\D/g, "");
    if (!TELEFONO_REGEX.test(tel) || tel.length > 20 || digitos.length < 6 || digitos.length > 15)
      errores.telefono_contacto = "Teléfono no válido (6 a 15 dígitos).";
  }
  return errores;
}

function ModalMedico({ medico, especialidades, onClose, onSuccess }) {
  const esEditar = !!medico;
  const especialidadesElegibles = especialidades.filter(
    (e) => e.activo || e.id === medico?.id_especialidad,
  );
  const [form, setForm] = useState({
    nombres: medico?.nombres || "",
    apellidos: medico?.apellidos || "",
    id_especialidad: medico?.id_especialidad ? String(medico.id_especialidad) : "",
    regimen_medico: medico?.regimen_medico || "",
    cmp: medico?.cmp || "",
    telefono_contacto: medico?.telefono_contacto || "",
  });
  const [tocado, setTocado] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const errores = validar(form);
  const hayErrores = Object.keys(errores).length > 0;
  const mostrarError = (campo) => (tocado || form[campo]) && errores[campo];

  const set = (campo) => (e) => {
    let v = e.target.value;
    if (campo === "cmp") v = v.replace(/\D/g, "").slice(0, 10);
    setForm((f) => ({ ...f, [campo]: v }));
    setErrorServidor("");
  };

  const handleSubmit = async () => {
    setTocado(true);
    if (hayErrores) return;
    setSubmitting(true);
    const payload = {
      nombres: form.nombres.trim().replace(/\s+/g, " "),
      apellidos: form.apellidos.trim().replace(/\s+/g, " "),
      id_especialidad: Number(form.id_especialidad),
      regimen_medico: form.regimen_medico,
      cmp: form.cmp.trim() || null,
      telefono_contacto: form.telefono_contacto.trim() || null,
    };
    try {
      if (esEditar) await doctorsApi.editarMedico(medico.id, payload);
      else await doctorsApi.crearMedico(payload);
      onSuccess();
    } catch (e) {
      setErrorServidor(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const campoTexto = (campo, label, placeholder, opcional = false) => (
    <div className="form-group">
      <label className="form-label">
        {label}
        {opcional && <span className="texto-secundario"> (opcional)</span>}
      </label>
      <input
        className={`form-input${mostrarError(campo) ? " form-input--error" : ""}`}
        value={form[campo]}
        onChange={set(campo)}
        placeholder={placeholder}
      />
      {mostrarError(campo) && <span className="form-error">{errores[campo]}</span>}
    </div>
  );

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal">
        <div className="modal__header">
          <div className="modal__header-icon">
            {esEditar ? <Edit3 size={20} /> : <UserPlus size={20} />}
          </div>
          <div>
            <h2 className="modal__title">
              {esEditar ? "Editar médico" : "Nuevo médico"}
            </h2>
            <p className="modal__subtitle">
              {esEditar
                ? `Dr(a). ${medico.nombres} ${medico.apellidos}`
                : "Registra un médico de la clínica"}
            </p>
          </div>
          <button className="modal__close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal__body">
          {errorServidor && (
            <div className="aviso-box">
              <AlertTriangle size={15} />
              <span>{errorServidor}</span>
            </div>
          )}
          {campoTexto("nombres", "Nombres", "Ej: María Elena")}
          {campoTexto("apellidos", "Apellidos", "Ej: López Torres")}
          <div className="form-group">
            <label className="form-label">Especialidad</label>
            <select
              className={`form-select${mostrarError("id_especialidad") ? " form-input--error" : ""}`}
              value={form.id_especialidad}
              onChange={set("id_especialidad")}
            >
              <option value="">Selecciona una especialidad</option>
              {especialidadesElegibles.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre_especialidad}
                  {e.activo ? "" : " (inactiva)"}
                </option>
              ))}
            </select>
            {mostrarError("id_especialidad") && (
              <span className="form-error">{errores.id_especialidad}</span>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Régimen</label>
            <select
              className={`form-select${mostrarError("regimen_medico") ? " form-input--error" : ""}`}
              value={form.regimen_medico}
              onChange={set("regimen_medico")}
            >
              <option value="">Selecciona el régimen</option>
              {REGIMENES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            {mostrarError("regimen_medico") && (
              <span className="form-error">{errores.regimen_medico}</span>
            )}
          </div>
          {campoTexto("cmp", "CMP", "Número del Colegio Médico", true)}
          {campoTexto("telefono_contacto", "Teléfono de contacto", "Ej: 944 123 456", true)}
        </div>

        <div className="modal__footer">
          <button className="btn btn--ghost" onClick={onClose} disabled={submitting}>
            Cancelar
          </button>
          <button
            className="btn btn--primary btn--confirm"
            onClick={handleSubmit}
            disabled={submitting || (tocado && hayErrores)}
          >
            <CheckCircle2 size={16} />
            {submitting ? "Guardando…" : esEditar ? "Guardar cambios" : "Crear médico"}
          </button>
        </div>
      </div>
    </div>
  );
}
