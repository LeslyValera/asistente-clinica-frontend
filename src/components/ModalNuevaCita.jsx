import React, { useState, useEffect } from "react";
import {
  X,
  CalendarPlus,
  CreditCard,
  Search,
  Stethoscope,
  Tag,
  Phone,
  Sun,
  Moon,
  Building2,
  Hash,
  CheckCircle2,
  Loader2,
  User,
  UserCog,
  AlertCircle,
  Globe,
} from "lucide-react";
import { API } from "../js/api";

const TIPOS_DOC = [
  {
    value: "DNI",
    label: "DNI (Peruano)",
    maxLen: 8,
    placeholder: "Ej: 78015833",
  },
  {
    value: "CE",
    label: "Carné de Extranjería",
    maxLen: 12,
    placeholder: "Ej: CE001234567",
  },
  {
    value: "PASAPORTE",
    label: "Pasaporte",
    maxLen: 20,
    placeholder: "Ej: AB1234567",
  },
];

export default function ModalNuevaCita({ onClose, onSuccess }) {
  const [tipoDoc, setTipoDoc] = useState("DNI");
  const [documento, setDocumento] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [paciente, setPaciente] = useState(null);
  const [dniError, setDniError] = useState("");

  const [nombresManual, setNombresManual] = useState("");
  const [apellidosManual, setApellidosManual] = useState("");
  const [fechaNacManual, setFechaNacManual] = useState("");

  const [especialidades, setEspecialidades] = useState([]);
  const [loadingEsp, setLoadingEsp] = useState(true);
  const [errorEsp, setErrorEsp] = useState("");

  const [selectedEspecialidad, setSelectedEspecialidad] = useState("");
  const [tipoPaciente, setTipoPaciente] = useState("Particular");
  const [companiaSeguro, setCompaniaSeguro] = useState("");
  const [numeroPoliza, setNumeroPoliza] = useState("");
  const [preferencia, setPreferencia] = useState("Mañana");
  const [telefono, setTelefono] = useState("");
  const [dniApoderado, setDniApoderado] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const docConfig = TIPOS_DOC.find((d) => d.value === tipoDoc);
  const esExtranjero = tipoDoc !== "DNI";
  const requiereDatosManuales = paciente?.requiereDatosManuales || false;

  useEffect(() => {
    API.getEspecialidades()
      .then(setEspecialidades)
      .catch((err) => {
        console.error(
          "[ModalNuevaCita] Error cargando especialidades:",
          err.message,
        );
        setErrorEsp("No se pudieron cargar las especialidades.");
      })
      .finally(() => setLoadingEsp(false));
  }, []);

  const buscarPaciente = async () => {
    const docLimpio =
      tipoDoc === "DNI"
        ? documento.replace(/[^0-9]/g, "").trim()
        : documento.trim();

    if (tipoDoc === "DNI" && docLimpio.length !== 8) {
      setDniError("El DNI debe tener exactamente 8 dígitos.");
      setPaciente(null);
      return;
    }
    if (!docLimpio) {
      setDniError("Ingresa el número de documento.");
      setPaciente(null);
      return;
    }

    setDniError("");
    setBuscando(true);
    try {
      const result = await API.validarPaciente(docLimpio, tipoDoc);
      if (result.existe) {
        setPaciente(result);
        if (result.requiereDatosManuales) {
          setNombresManual("");
          setApellidosManual("");
          setFechaNacManual("");
        }
      } else if (result.requiereDatosManuales) {
        setPaciente(result);
        setNombresManual("");
        setApellidosManual("");
        setFechaNacManual("");
      } else {
        setDniError(result.error || "Documento no encontrado.");
        setPaciente(null);
      }
    } catch (err) {
      setDniError(err.message || "Error al buscar paciente.");
      setPaciente(null);
    } finally {
      setBuscando(false);
    }
  };

  const handleDocKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      buscarPaciente();
    }
  };

  const pacienteEncontrado =
    paciente && paciente.existe && !requiereDatosManuales;
  const pacienteNuevoReniec =
    paciente && paciente.nuevo && !requiereDatosManuales;
  const pacienteExtranjeroNuevo = requiereDatosManuales;
  const mostrarFormulario =
    pacienteEncontrado || pacienteNuevoReniec || pacienteExtranjeroNuevo;

  const esSeguro = tipoPaciente === "Seguro" || tipoPaciente === "Seguro SOAT";
  const esMenor =
    paciente &&
    !requiereDatosManuales &&
    (paciente.esMenorEdad || paciente.esMayorDeEdad === false);

  const handleSubmit = async () => {
    if (!mostrarFormulario) {
      alert("Primero busca y valida el documento del paciente.");
      return;
    }
    if (!selectedEspecialidad) {
      alert("Selecciona una especialidad.");
      return;
    }
    if (esSeguro && !companiaSeguro.trim()) {
      alert("Ingresa la compañía de seguro.");
      return;
    }
    if (esMenor && !dniApoderado.trim()) {
      alert("El paciente es menor de edad. Ingresa el DNI del apoderado.");
      return;
    }
    if (
      pacienteExtranjeroNuevo &&
      (!nombresManual.trim() || !apellidosManual.trim())
    ) {
      alert("Ingresa nombres y apellidos del paciente extranjero.");
      return;
    }

    setSubmitting(true);
    try {
      const docLimpio =
        tipoDoc === "DNI"
          ? documento.replace(/[^0-9]/g, "").trim()
          : documento.trim();

      const nombres = pacienteExtranjeroNuevo
        ? nombresManual.trim()
        : paciente.nombres;
      const apellidos = pacienteExtranjeroNuevo
        ? apellidosManual.trim()
        : paciente.apellidos;
      const fechaNac = pacienteExtranjeroNuevo
        ? fechaNacManual || null
        : paciente.fecha_nacimiento || null;

      const payload = {
        dni: docLimpio,
        nombres,
        apellidos,
        fecha_nacimiento: fechaNac,
        nombre_especialidad: selectedEspecialidad,
        tipo_paciente: tipoPaciente,
        preferencia_horaria: preferencia,
        telefono: telefono.replace(/[^0-9]/g, "").trim() || null,
        numero_poliza: esSeguro ? numeroPoliza.trim() || null : null,
        compania_seguro: esSeguro ? companiaSeguro.trim() || null : null,
        es_menor_edad: esMenor || false,
        dni_apoderado: esMenor ? dniApoderado.trim() : null,
      };

      const result = await API.registrarCitaManual(payload);
      onSuccess(result);
    } catch (err) {
      alert(err.message || "Error al registrar la cita.");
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
            <CalendarPlus size={20} />
          </div>
          <div>
            <h2 className="modal__title">Nueva Cita Presencial</h2>
            <p className="modal__subtitle">
              Registro manual de paciente que llega a recepción
            </p>
          </div>
          <button className="modal__close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal__body">
          {/* Tipo de documento */}
          <div className="form-group">
            <label className="form-label">
              <Globe size={14} /> Tipo de Documento
            </label>
            <select
              className="form-select"
              value={tipoDoc}
              onChange={(e) => {
                setTipoDoc(e.target.value);
                setPaciente(null);
                setDocumento("");
                setDniError("");
              }}
            >
              {TIPOS_DOC.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Número de documento */}
          <div className="form-group">
            <label className="form-label">
              <CreditCard size={14} /> N° de Documento
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                className="form-input"
                placeholder={docConfig.placeholder}
                value={documento}
                onChange={(e) => {
                  setDocumento(e.target.value);
                  setPaciente(null);
                  setDniError("");
                }}
                onKeyDown={handleDocKeyDown}
                maxLength={docConfig.maxLen}
                style={{ flex: 1 }}
              />
              <button
                className="btn btn--primary btn--sm"
                onClick={buscarPaciente}
                disabled={buscando}
              >
                {buscando ? (
                  <Loader2 size={14} className="icon-spin" />
                ) : (
                  <Search size={14} />
                )}
                {buscando ? "Buscando…" : "Buscar"}
              </button>
            </div>
          </div>

          {dniError && (
            <div className="info-banner info-banner--warning">
              <AlertCircle size={14} /> {dniError}
            </div>
          )}

          {pacienteEncontrado && !paciente.nuevo && (
            <div className="info-banner info-banner--success">
              <CheckCircle2 size={14} />
              <span>
                Paciente encontrado:{" "}
                <strong>
                  {paciente.nombres} {paciente.apellidos}
                </strong>
              </span>
            </div>
          )}

          {pacienteNuevoReniec && (
            <div className="info-banner info-banner--warning">
              <User size={14} />
              <span>
                Paciente nuevo (RENIEC):{" "}
                <strong>
                  {paciente.nombres} {paciente.apellidos}
                </strong>{" "}
                — se registrará automáticamente.
              </span>
            </div>
          )}

          {pacienteExtranjeroNuevo && (
            <>
              <div className="info-banner info-banner--warning">
                <Globe size={14} /> Documento extranjero. Ingresa los datos del
                paciente manualmente.
              </div>
              <div className="form-group">
                <label className="form-label">Nombres</label>
                <input
                  className="form-input"
                  placeholder="Nombres del paciente"
                  value={nombresManual}
                  onChange={(e) => setNombresManual(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Apellidos</label>
                <input
                  className="form-input"
                  placeholder="Apellidos del paciente"
                  value={apellidosManual}
                  onChange={(e) => setApellidosManual(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Fecha de Nacimiento (opcional)
                </label>
                <input
                  className="form-input"
                  type="date"
                  value={fechaNacManual}
                  onChange={(e) => setFechaNacManual(e.target.value)}
                />
              </div>
            </>
          )}

          {esMenor && (
            <>
              <div className="info-banner info-banner--warning">
                <UserCog size={14} /> El paciente es menor de edad. Se requiere
                DNI del apoderado.
              </div>
              <div className="form-group">
                <label className="form-label">
                  <UserCog size={14} /> DNI del Apoderado
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="DNI del padre/madre o tutor"
                  value={dniApoderado}
                  onChange={(e) => setDniApoderado(e.target.value)}
                  maxLength={8}
                />
              </div>
            </>
          )}

          {mostrarFormulario && (
            <>
              <hr className="modal__divider" />

              <div className="form-group">
                <label className="form-label">
                  <Stethoscope size={14} /> Especialidad
                </label>
                <select
                  className="form-select"
                  value={selectedEspecialidad}
                  onChange={(e) => setSelectedEspecialidad(e.target.value)}
                  disabled={loadingEsp}
                >
                  {loadingEsp ? (
                    <option>— Cargando especialidades… —</option>
                  ) : especialidades.length === 0 ? (
                    <option value="" disabled>
                      — No hay especialidades disponibles —
                    </option>
                  ) : (
                    <>
                      <option value="">— Seleccione especialidad —</option>
                      {especialidades.map((e) => (
                        <option key={e.id} value={e.nombre_especialidad}>
                          {e.nombre_especialidad} — S/{" "}
                          {parseFloat(e.tarifa_base).toFixed(2)}
                        </option>
                      ))}
                    </>
                  )}
                </select>
                {errorEsp && (
                  <p
                    className="text-muted"
                    style={{ marginTop: 6, color: "#e74c3c" }}
                  >
                    {errorEsp}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Tag size={14} /> Tipo de Paciente
                </label>
                <select
                  className="form-select"
                  value={tipoPaciente}
                  onChange={(e) => setTipoPaciente(e.target.value)}
                >
                  <option value="Particular">Particular</option>
                  <option value="Seguro">Seguro</option>
                  <option value="Seguro SOAT">Seguro SOAT</option>
                </select>
              </div>

              {esSeguro && (
                <>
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
                      placeholder="Número de póliza o placa vehicular (SOAT)"
                      value={numeroPoliza}
                      onChange={(e) => setNumeroPoliza(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label">
                  {preferencia === "Mañana" ? (
                    <Sun size={14} />
                  ) : (
                    <Moon size={14} />
                  )}{" "}
                  Preferencia Horaria
                </label>
                <select
                  className="form-select"
                  value={preferencia}
                  onChange={(e) => setPreferencia(e.target.value)}
                >
                  <option value="Mañana">Mañana</option>
                  <option value="Tarde">Tarde</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Phone size={14} /> Teléfono (opcional)
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: 51987654321"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                />
                <p className="text-muted" style={{ marginTop: 4 }}>
                  Solo números, sin espacios ni "+". Ejemplo:{" "}
                  <strong>51987654321</strong> (51 = Perú + número)
                </p>
              </div>
            </>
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
            disabled={submitting || !mostrarFormulario}
          >
            <CheckCircle2 size={16} />
            {submitting ? "Registrando…" : "Registrar Cita"}
          </button>
        </div>
      </div>
    </div>
  );
}
