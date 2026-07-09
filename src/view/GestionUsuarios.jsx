import { useState, useEffect } from "react";
import { API } from "../js/api";
import PasswordInput from "../components/PasswordInput";
import {
  Loader2,
  UserPlus,
  Edit3,
  Trash2,
  KeyRound,
  X,
  CheckCircle2,
  ShieldAlert,
  Users,
  UserCheck,
  UserX as UserXIcon,
} from "lucide-react";

const ROLES = [
  { value: "SECRETARIA", label: "Secretaria" },
  { value: "ADMINISTRACION", label: "Administración" },
  { value: "DUENO", label: "Dueño" },
];

const NOMBRE_REGEX = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,}$/;

function formatFecha(f) {
  if (!f) return "—";
  return new Date(f).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      setUsuarios(await API.getUsuarios());
    } catch (e) {
      console.error("[GestionUsuarios]", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsuarios();
  }, []);

  const handleEliminar = async (u) => {
    if (
      !window.confirm(
        `¿Eliminar al usuario "${u.nombre_completo}"? Esta acción no se puede deshacer.`,
      )
    )
      return;
    try {
      await API.eliminarUsuario(u.id);
      fetchUsuarios();
    } catch (e) {
      alert(e.message);
    }
  };

  const resumen = {
    total: usuarios.length,
    activos: usuarios.filter((u) => u.activo).length,
    inactivos: usuarios.filter((u) => !u.activo).length,
  };

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Gestión de Usuarios</h2>
          <p className="section-subtitle">
            Administra las cuentas del personal de la clínica.
          </p>
        </div>
        <div className="section-header__actions">
          <button
            className="btn btn--primary"
            onClick={() => setModal({ tipo: "crear" })}
          >
            <UserPlus size={14} /> Nuevo Usuario
          </button>
        </div>
      </div>

      <div
        className="kpi-grid"
        style={{
          gridTemplateColumns: "repeat(3, 1fr)",
          marginBottom: "1.5rem",
        }}
      >
        <div className="kpi-card kpi-card--blue">
          <span className="kpi-label">
            <Users size={13} /> Total Usuarios
          </span>
          <span className="kpi-value">{resumen.total}</span>
        </div>
        <div className="kpi-card kpi-card--green">
          <span className="kpi-label">
            <UserCheck size={13} /> Activos
          </span>
          <span className="kpi-value">{resumen.activos}</span>
        </div>
        <div className="kpi-card" style={{ background: "#fef0f0" }}>
          <span className="kpi-label">
            <UserXIcon size={13} /> Inactivos
          </span>
          <span className="kpi-value" style={{ color: "#e74c3c" }}>
            {resumen.inactivos}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando usuarios…</span>
        </div>
      ) : usuarios.length === 0 ? (
        <div className="empty-state">
          <Users size={48} />
          <h3>Sin usuarios registrados</h3>
          <p>Crea el primer usuario con el botón "Nuevo Usuario".</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Fecha Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td>
                    <strong>{u.nombre_completo}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span
                      className={`level-badge ${
                        u.rol === "DUENO"
                          ? "level-badge--warning"
                          : u.rol === "ADMINISTRACION"
                            ? "level-badge--success"
                            : ""
                      }`}
                    >
                      {u.rol}
                    </span>
                  </td>
                  <td>
                    {u.activo ? (
                      <span className="level-badge level-badge--success">
                        Activo
                      </span>
                    ) : (
                      <span className="level-badge level-badge--danger">
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td>{formatFecha(u.fecha_creacion)}</td>
                  <td className="action-cell">
                    <button
                      className="action-btn action-btn--edit"
                      onClick={() => setModal({ tipo: "editar", usuario: u })}
                      title="Editar"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      className="action-btn"
                      onClick={() => setModal({ tipo: "reset", usuario: u })}
                      title="Resetear contraseña"
                    >
                      <KeyRound size={13} />
                    </button>
                    <button
                      className="action-btn action-btn--danger"
                      onClick={() => handleEliminar(u)}
                      title="Eliminar"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.tipo === "crear" && (
        <ModalUsuario
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null);
            fetchUsuarios();
          }}
        />
      )}

      {modal?.tipo === "editar" && (
        <ModalUsuario
          usuario={modal.usuario}
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null);
            fetchUsuarios();
          }}
        />
      )}

      {modal?.tipo === "reset" && (
        <ModalResetPassword
          usuario={modal.usuario}
          onClose={() => setModal(null)}
          onSuccess={() => setModal(null)}
        />
      )}
    </div>
  );
}

function ModalUsuario({ usuario, onClose, onSuccess }) {
  const esEditar = !!usuario;
  const [nombre, setNombre] = useState(usuario?.nombre_completo || "");
  const [email, setEmail] = useState(usuario?.email || "");
  const [rol, setRol] = useState(usuario?.rol || "SECRETARIA");
  const [activo, setActivo] = useState(usuario?.activo ?? true);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nombreError =
    nombre.length > 0 && !NOMBRE_REGEX.test(nombre.trim())
      ? "Ingresa un nombre válido (solo letras)."
      : "";
  const emailError =
    email.length > 0 && !EMAIL_REGEX.test(email.trim())
      ? "Ingresa un email con un formato válido (ej: nombre@dominio.com)."
      : "";
  const passwordError =
    !esEditar && password.length > 0 && !PASSWORD_REGEX.test(password)
      ? "Debe tener al menos 8 caracteres, con una mayúscula, una minúscula y un número."
      : "";

  const handleNombreChange = (e) => {
    setNombre(e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]/g, ""));
  };

  const handleSubmit = async () => {
    if (!nombre.trim() || !email.trim()) {
      alert("Nombre y email son obligatorios.");
      return;
    }
    if (!esEditar && !password) {
      alert("La contraseña es obligatoria.");
      return;
    }
    if (nombreError || emailError || passwordError) {
      return;
    }

    setSubmitting(true);
    try {
      if (esEditar) {
        await API.editarUsuario(usuario.id, {
          nombre_completo: nombre.trim(),
          email: email.trim(),
          rol,
          activo,
        });
      } else {
        await API.crearUsuario({
          nombre_completo: nombre.trim(),
          email: email.trim(),
          password,
          rol,
        });
      }
      onSuccess();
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
          <div className="modal__header-icon">
            {esEditar ? <Edit3 size={20} /> : <UserPlus size={20} />}
          </div>
          <div>
            <h2 className="modal__title">
              {esEditar ? "Editar Usuario" : "Nuevo Usuario"}
            </h2>
            <p className="modal__subtitle">
              {esEditar
                ? "Modifica los datos del usuario"
                : "Crea una cuenta para el personal"}
            </p>
          </div>
          <button className="modal__close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal__body">
          <div className="form-group">
            <label className="form-label">Nombre Completo</label>
            <input
              className={`form-input${nombreError ? " form-input--error" : ""}`}
              value={nombre}
              onChange={handleNombreChange}
              placeholder="Ej: María López Torres"
            />
            {nombreError && <span className="form-error">{nombreError}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className={`form-input${emailError ? " form-input--error" : ""}`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ej: maria@clinicasantaana.pe"
            />
            {emailError && <span className="form-error">{emailError}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Rol</label>
            <select
              className="form-select"
              value={rol}
              onChange={(e) => setRol(e.target.value)}
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          {!esEditar && (
            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <PasswordInput
                className={passwordError ? "form-input--error" : ""}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mín. 8 caracteres, mayúscula, minúscula y número"
              />
              {passwordError && (
                <span className="form-error">{passwordError}</span>
              )}
            </div>
          )}
          {esEditar && (
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select
                className="form-select"
                value={activo ? "true" : "false"}
                onChange={(e) => setActivo(e.target.value === "true")}
              >
                <option value="true">Activo</option>
                <option value="false">Inactivo</option>
              </select>
            </div>
          )}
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
            disabled={submitting || !!nombreError || !!emailError || !!passwordError}
          >
            <CheckCircle2 size={16} />
            {submitting
              ? "Guardando…"
              : esEditar
                ? "Guardar Cambios"
                : "Crear Usuario"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalResetPassword({ usuario, onClose, onSuccess }) {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!PASSWORD_REGEX.test(password)) {
      alert(
        "La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula y un número.",
      );
      return;
    }
    setSubmitting(true);
    try {
      await API.resetPasswordUsuario(usuario.id, password);
      alert(`Contraseña de ${usuario.nombre_completo} actualizada.`);
      onSuccess();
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
          <div className="modal__header-icon modal__header-icon--warning">
            <ShieldAlert size={20} />
          </div>
          <div>
            <h2 className="modal__title">Cambiar Contraseña</h2>
            <p className="modal__subtitle">
              {usuario.nombre_completo} ({usuario.email})
            </p>
          </div>
          <button className="modal__close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal__body">
          <div className="form-group">
            <label className="form-label">Nueva Contraseña</label>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mín. 8 caracteres, mayúscula, minúscula y número"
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
            <KeyRound size={16} />
            {submitting ? "Guardando…" : "Resetear"}
          </button>
        </div>
      </div>
    </div>
  );
}
