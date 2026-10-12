import { useState, useEffect, useCallback } from "react";
import { specialtiesApi } from "../../services/specialties.api";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import {
  Loader2,
  Plus,
  Edit3,
  X,
  CheckCircle2,
  Search,
  BookOpen,
  Ban,
  RotateCcw,
  AlertTriangle,
  Info,
} from "lucide-react";
import { formatShortDate, formatSlashDate, todayInLima } from "../../utils/dates";

const NOMBRE_REGEX = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ()' .,/-]+$/;
const TARIFA_REGEX = /^\d+(\.\d{1,2})?$/;

const ESTADOS_FILTRO = [
  { value: "activas", label: "Activas" },
  { value: "inactivas", label: "Inactivas" },
  { value: "todas", label: "Todas" },
];

const formatSoles = (n) => `S/ ${Number(n || 0).toFixed(2)}`;

const normalizarNombre = (t) =>
  String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export default function SpecialtyManagement() {
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [estado, setEstado] = useState("activas");
  const [busqueda, setBusqueda] = useState("");
  const [modal, setModal] = useState(null);
  const [inhabilitar, setInhabilitar] = useState(null);
  const [rehabilitar, setRehabilitar] = useState(null);

  const fetchEspecialidades = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setEspecialidades(await specialtiesApi.getEspecialidadesGestion({ estado, q: busqueda }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [estado, busqueda]);

  useEffect(() => {
    const t = setTimeout(fetchEspecialidades, 300);
    return () => clearTimeout(t);
  }, [fetchEspecialidades]);

  const pedirInhabilitar = async (e) => {
    try {
      const impacto = await specialtiesApi.getImpactoEspecialidad(e.id);
      setInhabilitar({ especialidad: e, impacto, fechaFin: impacto.ultima_cita || "" });
    } catch (err) {
      alert(err.message);
    }
  };

  const confirmarInhabilitar = async () => {
    try {
      await specialtiesApi.inhabilitarEspecialidad(inhabilitar.especialidad.id, inhabilitar.fechaFin);
      setInhabilitar(null);
      fetchEspecialidades();
    } catch (err) {
      alert(err.message);
    }
  };

  const confirmarRehabilitar = async () => {
    try {
      await specialtiesApi.rehabilitarEspecialidad(rehabilitar.id);
      setRehabilitar(null);
      fetchEspecialidades();
    } catch (err) {
      alert(err.message);
    }
  };

  const minFechaFin = inhabilitar
    ? [todayInLima(), inhabilitar.impacto.ultima_cita || ""].sort().pop()
    : "";

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Especialidades</h2>
          <p className="section-subtitle">
            Define las especialidades y tarifas que se ofrecen en el bot, las llamadas y el panel.
          </p>
        </div>
        <div className="section-header__actions">
          <button className="btn btn--primary" onClick={() => setModal({})}>
            <Plus size={14} /> Nueva especialidad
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
        <div className="search-box">
          <Search />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar especialidad"
          />
        </div>
      </div>

      {error && (
        <div className="aviso-box">
          <AlertTriangle size={15} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando especialidades…</span>
        </div>
      ) : especialidades.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={48} />
          <h3>Sin especialidades para mostrar</h3>
          <p>Ajusta los filtros o crea una con "Nueva especialidad".</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Especialidad</th>
                <th>Tarifa base</th>
                <th>Médicos activos</th>
                <th>Citas programadas</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {especialidades.map((e) => (
                <tr key={e.id}>
                  <td>
                    <strong>{e.nombre_especialidad}</strong>
                  </td>
                  <td>{formatSoles(e.tarifa_base)}</td>
                  <td>{e.medicos_activos}</td>
                  <td>
                    {e.citas_programadas}
                    {e.solicitudes_sin_fecha > 0 && (
                      <div className="texto-secundario">
                        + {e.solicitudes_sin_fecha} sin fecha
                      </div>
                    )}
                  </td>
                  <td>
                    {e.activo ? (
                      <span className="level-badge level-badge--success">Activa</span>
                    ) : (
                      <>
                        <span className="level-badge level-badge--danger">Inactiva</span>
                        <div className="texto-secundario">
                          {e.fecha_fin_atencion
                            ? `Atiende hasta ${formatSlashDate(e.fecha_fin_atencion)}`
                            : `Sin nuevas citas desde ${formatShortDate(e.fecha_baja)}`}
                        </div>
                      </>
                    )}
                  </td>
                  <td className="action-cell">
                    <button
                      className="action-btn action-btn--edit"
                      onClick={() => setModal({ especialidad: e })}
                      title="Editar"
                    >
                      <Edit3 size={13} />
                    </button>
                    {e.activo ? (
                      <button
                        className="action-btn action-btn--danger"
                        onClick={() => pedirInhabilitar(e)}
                        title="Inhabilitar"
                      >
                        <Ban size={13} />
                      </button>
                    ) : (
                      <button
                        className="action-btn action-btn--confirm"
                        onClick={() => setRehabilitar(e)}
                        title="Rehabilitar"
                      >
                        <RotateCcw size={13} />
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
        <ModalEspecialidad
          especialidad={modal.especialidad}
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null);
            fetchEspecialidades();
          }}
        />
      )}

      {inhabilitar && (
        <ConfirmDialog
          titulo={`¿Deseas inhabilitar la especialidad ${inhabilitar.especialidad.nombre_especialidad}?`}
          descripcion="Desde ahora no se podrán solicitar nuevas citas por WhatsApp, llamada ni panel."
          requiereMotivo={false}
          textoConfirmar="Sí"
          textoCancelar="No"
          onConfirm={confirmarInhabilitar}
          onCancel={() => setInhabilitar(null)}
        >
          <ImpactoInhabilitar impacto={inhabilitar.impacto} />
          <div className="form-group">
            <label className="form-label">
              Último día de atención <span className="texto-secundario">(opcional)</span>
            </label>
            <input
              type="date"
              className="form-input"
              value={inhabilitar.fechaFin}
              min={minFechaFin}
              onChange={(ev) =>
                setInhabilitar((s) => ({ ...s, fechaFin: ev.target.value }))
              }
            />
            <span className="texto-secundario">
              {inhabilitar.fechaFin
                ? `Secretaría no podrá coordinar ni reprogramar citas de esta especialidad después del ${formatSlashDate(inhabilitar.fechaFin)}.`
                : "Sin fecha límite: secretaría podrá seguir coordinando las solicitudes pendientes."}
            </span>
          </div>
        </ConfirmDialog>
      )}

      {rehabilitar && (
        <ConfirmDialog
          titulo={`¿Deseas rehabilitar la especialidad ${rehabilitar.nombre_especialidad}?`}
          descripcion="Volverá a ofrecerse en el bot de WhatsApp, las llamadas y el registro de citas."
          requiereMotivo={false}
          textoConfirmar="Sí"
          textoCancelar="No"
          onConfirm={confirmarRehabilitar}
          onCancel={() => setRehabilitar(null)}
        />
      )}
    </>
  );
}

function ImpactoInhabilitar({ impacto }) {
  const { medicos_activos, citas_programadas, ultima_cita, solicitudes_sin_fecha } = impacto;
  const sinImpacto = !medicos_activos && !citas_programadas && !solicitudes_sin_fecha;

  if (sinImpacto) {
    return (
      <div className="aviso-box aviso-box--info">
        <Info size={15} />
        <span>No tiene médicos activos ni citas en curso.</span>
      </div>
    );
  }

  return (
    <div className="aviso-box">
      <AlertTriangle size={15} />
      <span>
        {citas_programadas > 0 && (
          <>
            Tiene <strong>{citas_programadas}</strong> cita(s) programada(s)
            {ultima_cita ? ` hasta el ${formatSlashDate(ultima_cita)}` : ""}: se mantienen y se
            atenderán normalmente.
            <br />
          </>
        )}
        {solicitudes_sin_fecha > 0 && (
          <>
            Tiene <strong>{solicitudes_sin_fecha}</strong> solicitud(es) aún sin fecha: secretaría
            podrá coordinarlas o cancelarlas.
            <br />
          </>
        )}
        {medicos_activos > 0 && (
          <>
            Tiene <strong>{medicos_activos}</strong> médico(s) activo(s): seguirán activos para
            atender las citas existentes.
          </>
        )}
      </span>
    </div>
  );
}

function validar(form) {
  const errores = {};
  const nombre = form.nombre.trim().replace(/\s+/g, " ");
  if (!nombre) errores.nombre = "El nombre es obligatorio.";
  else if (nombre.length < 3 || nombre.length > 100)
    errores.nombre = "Debe tener entre 3 y 100 caracteres.";
  else if (!NOMBRE_REGEX.test(nombre))
    errores.nombre = "Solo letras, espacios y paréntesis.";

  const tarifa = form.tarifa.trim().replace(",", ".");
  if (!tarifa) errores.tarifa = "La tarifa es obligatoria.";
  else if (!TARIFA_REGEX.test(tarifa)) errores.tarifa = "Número con hasta 2 decimales (ej: 150.00).";
  else if (Number(tarifa) <= 0 || Number(tarifa) > 99999.99)
    errores.tarifa = "Debe ser mayor a 0 y menor a S/ 99999.99.";
  return errores;
}

function ModalEspecialidad({ especialidad, onClose, onSuccess }) {
  const esEditar = !!especialidad;
  const [form, setForm] = useState({
    nombre: especialidad?.nombre_especialidad || "",
    tarifa: especialidad ? Number(especialidad.tarifa_base).toFixed(2) : "",
  });
  const [tocado, setTocado] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [existentes, setExistentes] = useState([]);

  useEffect(() => {
    specialtiesApi.getEspecialidades({ incluirInactivas: true })
      .then(setExistentes)
      .catch(() => {});
  }, []);

  const duplicada = existentes.find(
    (e) =>
      e.id !== especialidad?.id &&
      normalizarNombre(e.nombre_especialidad) === normalizarNombre(form.nombre),
  );

  const errores = validar(form);
  if (!errores.nombre && duplicada) {
    errores.nombre = `Ya existe la especialidad "${duplicada.nombre_especialidad}"${duplicada.activo ? "" : " (inactiva: puedes rehabilitarla)"}.`;
  }
  const hayErrores = Object.keys(errores).length > 0;
  const mostrarError = (campo) => (tocado || form[campo]) && errores[campo];

  const payload = {
    nombre_especialidad: form.nombre.trim().replace(/\s+/g, " "),
    tarifa_base: Number(form.tarifa.trim().replace(",", ".")).toFixed(2),
  };

  const cambios = esEditar
    ? [
        payload.nombre_especialidad !== especialidad.nombre_especialidad && {
          campo: "Nombre",
          antes: especialidad.nombre_especialidad,
          despues: payload.nombre_especialidad,
        },
        Number(payload.tarifa_base) !== Number(especialidad.tarifa_base) && {
          campo: "Tarifa base",
          antes: formatSoles(especialidad.tarifa_base),
          despues: formatSoles(payload.tarifa_base),
        },
      ].filter(Boolean)
    : [];

  const set = (campo) => (e) => {
    let v = e.target.value;
    if (campo === "tarifa") v = v.replace(/[^\d.,]/g, "");
    setForm((f) => ({ ...f, [campo]: v }));
    setErrorServidor("");
  };

  const pedirConfirmacion = () => {
    setTocado(true);
    if (hayErrores) return;
    if (esEditar && cambios.length === 0) {
      setErrorServidor("No hay cambios para guardar.");
      return;
    }
    setConfirmando(true);
  };

  const guardar = async () => {
    try {
      if (esEditar) await specialtiesApi.editarEspecialidad(especialidad.id, payload);
      else await specialtiesApi.crearEspecialidad(payload);
      onSuccess();
    } catch (e) {
      setConfirmando(false);
      setErrorServidor(e.message);
    }
  };

  return (
    <>
      <div
        className="modal-backdrop"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="modal modal--small">
          <div className="modal__header">
            <div className="modal__header-icon">
              {esEditar ? <Edit3 size={20} /> : <Plus size={20} />}
            </div>
            <div>
              <h2 className="modal__title">
                {esEditar ? "Editar especialidad" : "Nueva especialidad"}
              </h2>
              <p className="modal__subtitle">
                {esEditar ? especialidad.nombre_especialidad : "Agrega una especialidad al catálogo"}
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
            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input
                className={`form-input${mostrarError("nombre") ? " form-input--error" : ""}`}
                value={form.nombre}
                onChange={set("nombre")}
                placeholder="Ej: Cardiología"
              />
              {mostrarError("nombre") && <span className="form-error">{errores.nombre}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Tarifa base (S/)</label>
              <input
                className={`form-input${mostrarError("tarifa") ? " form-input--error" : ""}`}
                value={form.tarifa}
                onChange={set("tarifa")}
                onBlur={() => {
                  if (!errores.tarifa) {
                    setForm((f) => ({
                      ...f,
                      tarifa: Number(f.tarifa.replace(",", ".")).toFixed(2),
                    }));
                  }
                }}
                inputMode="decimal"
                placeholder="Ej: 150.00"
              />
              {mostrarError("tarifa") && <span className="form-error">{errores.tarifa}</span>}
            </div>
          </div>

          <div className="modal__footer">
            <button className="btn btn--ghost" onClick={onClose}>
              Cancelar
            </button>
            <button
              className="btn btn--primary btn--confirm"
              onClick={pedirConfirmacion}
              disabled={tocado && hayErrores}
            >
              <CheckCircle2 size={16} />
              {esEditar ? "Guardar cambios" : "Crear especialidad"}
            </button>
          </div>
        </div>
      </div>

      {confirmando && (
        <ConfirmDialog
          titulo={
            esEditar
              ? `¿Deseas aplicar los cambios a ${especialidad.nombre_especialidad}?`
              : `¿Deseas crear la especialidad ${payload.nombre_especialidad}?`
          }
          descripcion={
            esEditar
              ? undefined
              : `Tarifa base: ${formatSoles(payload.tarifa_base)}. Se ofrecerá de inmediato en el bot y el panel.`
          }
          requiereMotivo={false}
          textoConfirmar="Sí"
          textoCancelar="No"
          onConfirm={guardar}
          onCancel={() => setConfirmando(false)}
        >
          {esEditar && (
            <>
              <table className="data-table" style={{ marginBottom: "0.75rem" }}>
                <thead>
                  <tr>
                    <th>Campo</th>
                    <th>Antes</th>
                    <th>Después</th>
                  </tr>
                </thead>
                <tbody>
                  {cambios.map((c) => (
                    <tr key={c.campo}>
                      <td>{c.campo}</td>
                      <td>{c.antes}</td>
                      <td>
                        <strong>{c.despues}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {cambios.some((c) => c.campo === "Tarifa base") && (
                <div className="aviso-box aviso-box--info">
                  <Info size={15} />
                  <span>
                    La nueva tarifa solo aplicará a citas nuevas; las ya registradas conservan su tarifa.
                  </span>
                </div>
              )}
              {cambios.some((c) => c.campo === "Nombre") && (
                <div className="aviso-box aviso-box--info">
                  <Info size={15} />
                  <span>
                    El nuevo nombre se mostrará también en el historial, los reportes y el bot.
                  </span>
                </div>
              )}
            </>
          )}
        </ConfirmDialog>
      )}
    </>
  );
}
