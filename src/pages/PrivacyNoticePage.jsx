import { useState, useEffect } from "react";
import { privacyApi } from "../services/privacy.api";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { Loader2, AlertTriangle, CheckCircle2, FileText, X, ExternalLink } from "lucide-react";
import { formatDateTimeLabel } from "../utils/dates";

export default function PrivacyNoticePage() {
  const [datos, setDatos] = useState(null);
  const [resumen, setResumen] = useState("");
  const [contenido, setContenido] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [versionAbierta, setVersionAbierta] = useState(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    privacyApi.getPrivacidadGestion()
      .then((res) => {
        if (!vigente) return;
        setDatos(res);
        setResumen(res.borrador?.resumen_chat || "");
        setContenido(res.borrador?.contenido || "");
        setError("");
      })
      .catch((e) => vigente && setError(e.message))
      .finally(() => vigente && setLoading(false));
    return () => {
      vigente = false;
    };
  }, [recarga]);

  const recargar = () => {
    setLoading(true);
    setRecarga((n) => n + 1);
  };

  if (loading && !datos) {
    return (
      <div className="dashboard-module">
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando aviso de privacidad…</span>
        </div>
      </div>
    );
  }

  if (!datos) {
    return (
      <div className="dashboard-module">
        <div className="info-banner info-banner--warning">
          <AlertTriangle size={15} />
          <span>{error || "No se pudo cargar el aviso de privacidad."}</span>
        </div>
      </div>
    );
  }

  const guardado = datos.borrador || { resumen_chat: "", contenido: "" };
  const hayCambios = resumen !== guardado.resumen_chat || contenido !== guardado.contenido;
  const siguienteVersion = (datos.vigente || 0) + 1;
  const excedeResumen = resumen.length > datos.limite_resumen;
  const excedeContenido = contenido.length > datos.limite_contenido;
  const vacio = !resumen.trim() || !contenido.trim();
  const conMarcaEjemplo = resumen.includes(datos.marca_ejemplo) || contenido.includes(datos.marca_ejemplo);
  const puedePublicar = !vacio && !excedeResumen && !excedeContenido && !conMarcaEjemplo && !guardando;
  const cuerpoPreview = `${resumen.trim()}\n\nPolítica completa: ${datos.url_publica}`;

  const motivoBloqueo = vacio
    ? "Completa el mensaje del chat y la política completa para poder publicar."
    : conMarcaEjemplo
      ? `Quita la marca "${datos.marca_ejemplo}" y completa el texto antes de publicar.`
      : excedeResumen || excedeContenido
        ? "Reduce el texto que excede el límite de caracteres."
        : "";

  const guardarBorrador = async () => {
    setGuardando(true);
    setError("");
    setExito("");
    try {
      const res = await privacyApi.guardarBorradorPrivacidad({ resumen_chat: resumen, contenido });
      setDatos((d) => ({ ...d, borrador: res.borrador }));
      setExito("Borrador guardado. Aún no es visible para los pacientes.");
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const descartar = () => {
    setResumen(guardado.resumen_chat);
    setContenido(guardado.contenido);
    setExito("");
    setError("");
  };

  const publicar = async () => {
    if (hayCambios && !(await guardarBorrador())) {
      setConfirmar(false);
      return;
    }
    try {
      const res = await privacyApi.publicarPrivacidad();
      setConfirmar(false);
      setExito(`Se publicó la versión ${res.version}. Desde ahora el bot la muestra a los pacientes.`);
      recargar();
    } catch (e) {
      setConfirmar(false);
      setError(e.message);
    }
  };

  const abrirVersion = async (version) => {
    try {
      setVersionAbierta(await privacyApi.getVersionPrivacidad(version));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Aviso de privacidad</h2>
          <p className="section-subtitle">
            Texto que el bot muestra antes de atender a un paciente por WhatsApp y política completa
            publicada en {datos.url_publica}
          </p>
        </div>
      </div>

      <div className="info-banner info-banner--warning">
        <AlertTriangle size={15} />
        <span>
          Las versiones publicadas no se pueden editar. Cada publicación crea una versión nueva y la
          anterior se conserva como registro de lo que aceptaron los pacientes.
        </span>
      </div>

      {error && (
        <div className="info-banner info-banner--warning">
          <AlertTriangle size={15} />
          <span>{error}</span>
        </div>
      )}
      {exito && (
        <div className="info-banner info-banner--success">
          <CheckCircle2 size={15} />
          <span>{exito}</span>
        </div>
      )}

      <div className="privacidad-grid">
        <div className="chart-card">
          <div className="privacidad-card-head">
            <h3 className="chart-title">Borrador</h3>
            <span className="texto-secundario">
              Se publicará como versión {siguienteVersion}
              {hayCambios ? " · cambios sin guardar" : ""}
            </span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="privacidad-resumen">
              Mensaje del chat
            </label>
            <textarea
              id="privacidad-resumen"
              className={`form-input privacidad-textarea${excedeResumen ? " form-input--error" : ""}`}
              rows={6}
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
            />
            <div className="privacidad-contador">
              <span className="texto-secundario">
                Lo primero que lee el paciente. Al final se agrega el enlace a la política completa.
              </span>
              <span className={excedeResumen ? "form-error" : "texto-secundario"}>
                {resumen.length} / {datos.limite_resumen}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="privacidad-contenido">
              Política completa
            </label>
            <textarea
              id="privacidad-contenido"
              className={`form-input privacidad-textarea${excedeContenido ? " form-input--error" : ""}`}
              rows={16}
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
            />
            <div className="privacidad-contador">
              <span className="texto-secundario">
                Separa los párrafos con una línea en blanco. Una línea que termina en dos puntos se
                muestra como título.
              </span>
              <span className={excedeContenido ? "form-error" : "texto-secundario"}>
                {contenido.length.toLocaleString("es-PE")} caracteres
              </span>
            </div>
          </div>

          {motivoBloqueo && <p className="form-error">{motivoBloqueo}</p>}

          <div className="privacidad-acciones">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setConfirmar(true)}
              disabled={!puedePublicar}
            >
              Publicar versión {siguienteVersion}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={guardarBorrador}
              disabled={!hayCambios || guardando}
            >
              {guardando ? "Guardando…" : "Guardar borrador"}
            </button>
            <button type="button" className="btn btn--ghost" onClick={descartar} disabled={!hayCambios || guardando}>
              Descartar cambios
            </button>
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Vista previa en WhatsApp</h3>
          <div className="wa-preview">
            <div className="wa-preview__burbuja">
              {resumen.trim() ? cuerpoPreview : <span className="texto-secundario">Sin texto</span>}
            </div>
            <div className="wa-preview__botones">
              <span>Continuar</span>
              <span>No acepto</span>
            </div>
          </div>
          <p className="texto-secundario" style={{ marginTop: 12 }}>
            Si el teléfono del paciente no puede mostrar botones, recibe el mismo texto con la
            indicación «Responde 1 para Continuar o 2 para No acepto».
          </p>
        </div>
      </div>

      <div className="chart-card" style={{ marginTop: "1.5rem" }}>
        <h3 className="chart-title">Versiones publicadas</h3>
        {datos.versiones.length === 0 ? (
          <div className="empty-state empty-state--compact">
            <FileText size={40} />
            <h3>Sin versiones publicadas</h3>
            <p>Mientras no publiques la primera versión, el bot no atiende por WhatsApp.</p>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Versión</th>
                    <th>Estado</th>
                    <th>Publicada por</th>
                    <th>Fecha</th>
                    <th>Aceptaron</th>
                    <th>Rechazaron</th>
                    <th>Revocaron</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {datos.versiones.map((v) => (
                    <tr key={v.version}>
                      <td className="num-mono">AVISO-v{v.version}</td>
                      <td>
                        {v.version === datos.vigente ? (
                          <span className="level-badge level-badge--success">Vigente</span>
                        ) : (
                          <span className="level-badge">Archivada</span>
                        )}
                      </td>
                      <td>{v.publicado_por_nombre || "—"}</td>
                      <td>{formatDateTimeLabel(v.fecha_publicacion, { withYear: true })}</td>
                      <td className="num-mono">{v.aceptaron}</td>
                      <td className="num-mono">{v.rechazaron}</td>
                      <td className="num-mono">{v.revocaron}</td>
                      <td>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => abrirVersion(v.version)}>
                          Ver texto
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="texto-secundario" style={{ marginTop: 8 }}>
              Cantidad de números de WhatsApp distintos por decisión. Los números no se muestran.
            </p>
          </>
        )}
      </div>

      {confirmar && (
        <ConfirmDialog
          titulo={`¿Publicar la versión ${siguienteVersion} del aviso de privacidad?`}
          descripcion={
            datos.vigente
              ? `Reemplazará a la versión ${datos.vigente}. Los ${datos.aceptaciones_activas} pacientes que aceptaron deberán aceptar de nuevo en su próxima conversación.`
              : "Desde ese momento el bot pedirá la aceptación a cada paciente antes de atenderlo."
          }
          requiereMotivo={false}
          textoConfirmar="Sí, publicar"
          textoCancelar="Cancelar"
          onConfirm={publicar}
          onCancel={() => setConfirmar(false)}
        />
      )}

      {versionAbierta && (
        <div
          className="modal-backdrop"
          onClick={(e) => e.target === e.currentTarget && setVersionAbierta(null)}
        >
          <div className="modal">
            <div className="modal__header">
              <div className="modal__header-icon">
                <FileText size={20} />
              </div>
              <div>
                <h2 className="modal__title">AVISO-v{versionAbierta.version}</h2>
                <p className="modal__subtitle">
                  Publicada por {versionAbierta.publicado_por_nombre || "—"} el{" "}
                  {formatDateTimeLabel(versionAbierta.fecha_publicacion, { withYear: true })}
                </p>
              </div>
              <button className="modal__close" onClick={() => setVersionAbierta(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal__body">
              <p className="form-label">Mensaje enviado por WhatsApp</p>
              <div className="privacidad-texto">{versionAbierta.cuerpo_whatsapp}</div>
              <p className="form-label" style={{ marginTop: 16 }}>
                Política completa
              </p>
              <div className="privacidad-texto">{versionAbierta.contenido}</div>
            </div>
            <div className="modal__footer">
              <a
                className="btn btn--ghost"
                href={`${datos.url_publica}/v/${versionAbierta.version}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink size={14} /> Página pública
              </a>
              <button className="btn btn--primary" onClick={() => setVersionAbierta(null)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
