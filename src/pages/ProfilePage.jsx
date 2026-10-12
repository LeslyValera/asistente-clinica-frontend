import { useState } from "react";
import {
  User,
  KeyRound,
  CheckCircle2,
  Loader2,
  Mail,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { usersApi } from "../services/users.api";
import PasswordInput from "../components/common/PasswordInput";

export default function ProfilePage({ user, canChangePassword, isDeveloper }) {
  const [passwordActual, setPasswordActual] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [modoReemplazar, setModoReemplazar] = useState(false);

  const validar = () => {
    if (!nuevaPassword) {
      setError("Ingresa la nueva contraseña.");
      return false;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(nuevaPassword)) {
      setError("La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula y un número.");
      return false;
    }
    if (nuevaPassword !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return false;
    }
    return true;
  };

  const handleCambiarPassword = async () => {
    setError("");
    setMensaje("");
    if (!passwordActual) {
      setError("Ingresa tu contraseña actual.");
      return;
    }
    if (!validar()) return;

    setSubmitting(true);
    try {
      await usersApi.cambiarPasswordPropia(passwordActual, nuevaPassword);
      setMensaje("Contraseña cambiada exitosamente.");
      setPasswordActual("");
      setNuevaPassword("");
      setConfirmarPassword("");
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReemplazarPassword = async () => {
    setError("");
    setMensaje("");
    if (!validar()) return;

    setSubmitting(true);
    try {
      await usersApi.reemplazarPasswordDeveloper(nuevaPassword);
      setMensaje("Contraseña reemplazada exitosamente.");
      setNuevaPassword("");
      setConfirmarPassword("");
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Mi Perfil</h2>
          <p className="section-subtitle">
            Información de tu cuenta en el sistema.
          </p>
        </div>
      </div>

      <div className="perfil-layout">
        <div className="perfil-card">
          <div className="perfil-card__avatar">
            <User size={48} />
          </div>
          <h3 className="perfil-card__name">{user.name}</h3>
          <span
            className="level-badge"
            style={{ alignSelf: "center", textTransform: "capitalize" }}
          >
            {user.role}
          </span>

          <div className="perfil-card__details">
            <div className="perfil-detail">
              <Mail size={14} />
              <span>{user.email}</span>
            </div>
            <div className="perfil-detail">
              <ShieldCheck size={14} />
              <span>Rol: {user.role}</span>
            </div>
          </div>
        </div>

        {canChangePassword && (
          <div className="perfil-card">
            {isDeveloper && (
              <div className="filter-tabs" style={{ marginBottom: "1rem" }}>
                <button
                  className={`filter-tab ${!modoReemplazar ? "filter-tab--active" : ""}`}
                  onClick={() => {
                    setModoReemplazar(false);
                    setError("");
                    setMensaje("");
                  }}
                >
                  Cambiar Contraseña
                </button>
                <button
                  className={`filter-tab ${modoReemplazar ? "filter-tab--active" : ""}`}
                  onClick={() => {
                    setModoReemplazar(true);
                    setError("");
                    setMensaje("");
                  }}
                >
                  Reemplazar (olvidé mi clave)
                </button>
              </div>
            )}

            {!isDeveloper && (
              <h3 className="perfil-card__section-title">
                <KeyRound size={16} /> Cambiar Contraseña
              </h3>
            )}

            {!modoReemplazar && (
              <div className="form-group">
                <label className="form-label">Contraseña Actual</label>
                <PasswordInput
                  value={passwordActual}
                  onChange={(e) => setPasswordActual(e.target.value)}
                  placeholder="Tu contraseña actual"
                />
              </div>
            )}

            {modoReemplazar && (
              <div
                className="info-banner info-banner--warning"
                style={{ marginBottom: "0.75rem" }}
              >
                <RefreshCw size={14} />
                <span>
                  Modo reemplazo: se establecerá una nueva contraseña sin
                  necesidad de la anterior.
                </span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Nueva Contraseña</label>
              <PasswordInput
                value={nuevaPassword}
                onChange={(e) => setNuevaPassword(e.target.value)}
                placeholder="Mín. 8 caracteres, mayúscula, minúscula y número"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirmar Nueva Contraseña</label>
              <PasswordInput
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                placeholder="Repite la nueva contraseña"
              />
            </div>

            {error && (
              <div
                className="info-banner info-banner--warning"
                style={{ marginTop: 8 }}
              >
                {error}
              </div>
            )}
            {mensaje && (
              <div
                className="info-banner info-banner--success"
                style={{ marginTop: 8 }}
              >
                <CheckCircle2 size={14} /> {mensaje}
              </div>
            )}

            <button
              className="btn btn--primary"
              style={{ marginTop: "1rem", width: "100%" }}
              onClick={
                modoReemplazar
                  ? handleReemplazarPassword
                  : handleCambiarPassword
              }
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="icon-spin" /> Procesando…
                </>
              ) : modoReemplazar ? (
                <>
                  <RefreshCw size={14} /> Reemplazar Contraseña
                </>
              ) : (
                <>
                  <KeyRound size={14} /> Cambiar Contraseña
                </>
              )}
            </button>
          </div>
        )}

        {!canChangePassword && (
          <div className="perfil-card">
            <h3 className="perfil-card__section-title">
              <KeyRound size={16} /> Contraseña
            </h3>
            <p
              className="text-muted"
              style={{ textAlign: "center", padding: "1rem 0" }}
            >
              Para cambiar tu contraseña, solicítalo al Dueño del sistema.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
