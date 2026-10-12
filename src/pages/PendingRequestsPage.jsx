import { useState, useEffect, useRef } from "react";
import { pendingRequestsApi } from "../services/pending-requests.api";
import {
  Loader2,
  AlertTriangle,
  Inbox,
  X,
  CheckCircle2,
  PhoneCall,
  Info,
  MessageCircle,
} from "lucide-react";
import { formatDateTimeLabel } from "../utils/dates";

const FILTROS = [
  { value: "", label: "Abiertas" },
  { value: "RESUELTO", label: "Resueltas" },
  { value: "DESCARTADO", label: "Descartadas" },
  { value: "TODAS", label: "Todas" },
];

const ESTADOS = {
  PENDIENTE: { texto: "Sin atender", clase: "level-badge--danger" },
  CONTACTADO: { texto: "Contactado", clase: "level-badge--warning" },
  RESUELTO: { texto: "Resuelto", clase: "level-badge--success" },
  DESCARTADO: { texto: "Descartado", clase: "" },
};

const ACCIONES = {
  CONTACTADO: {
    titulo: "Marcar como contactado",
    ayuda: "Ya hablaste con el paciente y estás buscando un especialista.",
    notaObligatoria: false,
  },
  RESUELTO: {
    titulo: "Marcar como resuelta",
    ayuda:
      "Se consiguió especialista y la cita quedó registrada. Indica con quién y para cuándo.",
    notaObligatoria: true,
    aviso:
      "Le avisaremos que conseguimos un especialista y que pronto recibirá los detalles de su cita.",
  },
  DESCARTADO: {
    titulo: "Descartar solicitud",
    ayuda:
      "El paciente ya no necesita la atención o no se pudo conseguir especialista. Indica el motivo.",
    notaObligatoria: true,
    aviso:
      "Le avisaremos que por ahora no conseguimos un especialista y que puede llamarnos si necesita atención pronto.",
  },
};

const RESULTADO_AVISO = {
  enviado: {
    clase: "info-banner--success",
    texto: (s) => `Se avisó por WhatsApp a ${s.nombres || "el paciente"}.`,
  },
  no_enviado: {
    clase: "info-banner--warning",
    texto: (s) =>
      `No se pudo enviar el WhatsApp a ${s.nombres || "el paciente"}. Llámalo al ${s.telefono} para avisarle.`,
  },
};

export default function PendingRequestsPage({ onPendientesChange }) {
  const [estado, setEstado] = useState("");
  const [datos, setDatos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);
  const [accion, setAccion] = useState(null);
  const [resultadoAviso, setResultadoAviso] = useState(null);

  const onPendientesRef = useRef(onPendientesChange);
  useEffect(() => {
    onPendientesRef.current = onPendientesChange;
  }, [onPendientesChange]);

  useEffect(() => {
    let vigente = true;
    pendingRequestsApi
      .getSolicitudesPendientes({ estado })
      .then((res) => {
        if (!vigente) return;
        setDatos(res);
        setError("");
        if (!estado) {
          onPendientesRef.current?.(
            res.solicitudes.filter((s) => s.estado === "PENDIENTE").length,
          );
        }
      })
      .catch((e) => vigente && setError(e.message))
      .finally(() => vigente && setLoading(false));
    return () => {
      vigente = false;
    };
  }, [estado, recarga]);

  const cambiarFiltro = (valor) => {
    if (valor === estado) return;
    setLoading(true);
    setEstado(valor);
  };

  const solicitudes = datos?.solicitudes || [];
  const demanda = datos?.demandaPorEspecialidad || [];

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            Pedidos de especialistas por conseguir
          </h2>
          <p className="section-subtitle">
            Pacientes que pidieron por WhatsApp una especialidad que no
            ofrecemos o que hoy no tiene médicos activos. Busca un especialista,
            contáctalos y registra qué pasó.
          </p>
        </div>
      </div>

      <div className="info-banner info-banner--success">
        <Info size={15} />
        <span>
          Cuando consigas especialista, registra la cita con «Nueva Cita» y al
          coordinarla escribe el nombre del médico externo. Después marca aquí
          la solicitud como resuelta.
        </span>
      </div>

      {resultadoAviso && RESULTADO_AVISO[resultadoAviso.aviso] && (
        <div
          className={`info-banner ${RESULTADO_AVISO[resultadoAviso.aviso].clase}`}
        >
          <MessageCircle size={15} />
          <span>
            {RESULTADO_AVISO[resultadoAviso.aviso].texto(resultadoAviso)}
          </span>
        </div>
      )}

      {demanda.length > 0 && (
        <div className="chart-card solicitudes-demanda">
          <h3 className="chart-title">
            Especialidades más pedidas (pedidos abiertos)
          </h3>
          <div className="chips">
            {demanda.map((d) => (
              <span key={d.especialidad} className="chip">
                {d.especialidad} · {d.total}
                {d.fuera_de_catalogo ? " · no la ofrecemos" : ""}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="medicos-toolbar">
        <div className="filter-tabs">
          {FILTROS.map((f) => (
            <button
              key={f.value || "abiertas"}
              type="button"
              className={`filter-tab ${estado === f.value ? "filter-tab--active" : ""}`}
              onClick={() => cambiarFiltro(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="info-banner info-banner--warning">
          <AlertTriangle size={15} />
          <span>{error}</span>
        </div>
      )}

      {loading && !datos ? (
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando solicitudes…</span>
        </div>
      ) : solicitudes.length === 0 ? (
        <div className="empty-state">
          <Inbox size={48} />
          <h3>Sin solicitudes</h3>
          <p>No hay solicitudes en esta vista.</p>
        </div>
      ) : (
        <div className="table-wrapper" style={{ opacity: loading ? 0.6 : 1 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Registrada</th>
                <th>Paciente</th>
                <th>Teléfono</th>
                <th>Especialidad</th>
                <th>Estado</th>
                <th>Seguimiento</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {solicitudes.map((s) => {
                const est = ESTADOS[s.estado] || { texto: s.estado, clase: "" };
                const abierta =
                  s.estado === "PENDIENTE" || s.estado === "CONTACTADO";
                return (
                  <tr
                    key={s.id}
                    className={
                      s.estado === "PENDIENTE" && s.dias_espera >= 2
                        ? "row--alerta"
                        : ""
                    }
                  >
                    <td>
                      {formatDateTimeLabel(s.registrada)}
                      {abierta && (
                        <div className="texto-secundario">
                          {s.dias_espera === 0
                            ? "hoy"
                            : `hace ${s.dias_espera} día(s)`}
                        </div>
                      )}
                    </td>
                    <td>
                      <strong>{s.nombres || "—"}</strong>
                      <div className="texto-secundario">
                        DNI {s.dni_paciente}
                      </div>
                    </td>
                    <td className="num-mono">{s.telefono}</td>
                    <td>
                      {s.especialidad}
                      {s.fuera_de_catalogo && (
                        <div className="texto-secundario">No la ofrecemos</div>
                      )}
                    </td>
                    <td>
                      <span className={`level-badge ${est.clase}`}>
                        {est.texto}
                      </span>
                    </td>
                    <td className="solicitud-nota">
                      {s.notas || (
                        <span className="texto-secundario">Sin notas</span>
                      )}
                      {s.atendido_por && (
                        <div className="texto-secundario">
                          {s.atendido_por}
                          {s.cerrada
                            ? ` · ${formatDateTimeLabel(s.cerrada)}`
                            : ""}
                        </div>
                      )}
                    </td>
                    <td className="action-cell">
                      {abierta ? (
                        <>
                          {s.estado === "PENDIENTE" && (
                            <button
                              type="button"
                              className="btn btn--ghost btn--sm"
                              onClick={() =>
                                setAccion({
                                  solicitud: s,
                                  estado: "CONTACTADO",
                                })
                              }
                            >
                              <PhoneCall size={13} /> Contactado
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() =>
                              setAccion({ solicitud: s, estado: "RESUELTO" })
                            }
                          >
                            <CheckCircle2 size={13} /> Resuelta
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() =>
                              setAccion({ solicitud: s, estado: "DESCARTADO" })
                            }
                          >
                            Descartar
                          </button>
                        </>
                      ) : (
                        <span className="texto-secundario">Cerrada</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {accion && (
        <ModalActualizar
          accion={accion}
          onClose={() => setAccion(null)}
          onSuccess={(actualizada) => {
            setAccion(null);
            setResultadoAviso(
              actualizada?.aviso && actualizada.aviso !== "omitido"
                ? actualizada
                : null,
            );
            setLoading(true);
            setRecarga((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}

function ModalActualizar({ accion, onClose, onSuccess }) {
  const { solicitud, estado } = accion;
  const config = ACCIONES[estado];
  const [notas, setNotas] = useState(solicitud.notas || "");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [avisar, setAvisar] = useState(true);

  const notaValida = !config.notaObligatoria || notas.trim().length >= 5;

  const guardar = async () => {
    setEnviando(true);
    setError("");
    try {
      const actualizada = await pendingRequestsApi.actualizarSolicitud(
        solicitud.id,
        {
          estado,
          notas: notas.trim(),
          ...(config.aviso ? { avisar_paciente: avisar } : {}),
        },
      );
      onSuccess(actualizada);
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal modal--small">
        <div className="modal__header">
          <div className="modal__header-icon">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <h2 className="modal__title">{config.titulo}</h2>
            <p className="modal__subtitle">
              {solicitud.nombres || `DNI ${solicitud.dni_paciente}`} ·{" "}
              {solicitud.especialidad}
            </p>
          </div>
          <button className="modal__close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal__body">
          <p className="texto-secundario" style={{ marginBottom: 12 }}>
            {config.ayuda}
          </p>
          {error && (
            <div className="info-banner info-banner--warning">
              <AlertTriangle size={15} />
              <span>{error}</span>
            </div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="solicitud-notas">
              Nota{" "}
              {config.notaObligatoria
                ? "(obligatoria, mínimo 5 caracteres)"
                : "(opcional)"}
            </label>
            <textarea
              id="solicitud-notas"
              className="form-input"
              rows={3}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej: Cita registrada con el Dr. Pérez (externo) para el 3 de octubre"
            />
          </div>
          {config.aviso && (
            <label className="aviso-paciente">
              <input
                type="checkbox"
                checked={avisar}
                onChange={(e) => setAvisar(e.target.checked)}
              />
              <span>
                <strong>Avisar al paciente por WhatsApp</strong>
                <span className="texto-secundario">{config.aviso}</span>
              </span>
            </label>
          )}
        </div>
        <div className="modal__footer">
          <button
            className="btn btn--ghost"
            onClick={onClose}
            disabled={enviando}
          >
            Cancelar
          </button>
          <button
            className="btn btn--primary"
            onClick={guardar}
            disabled={!notaValida || enviando}
          >
            {enviando ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}
