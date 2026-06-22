export const CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || "https://backend-clinica-santa-ana.onrender.com",

  ENDPOINTS: {
    CITAS:   "/api/citas",
    MEDICOS: "/api/medicos",
    LOGS:    "/api/logs-auditoria",
  },

  ESTADOS: {
    PENDIENTE_COORDINACION:     "PENDIENTE_COORDINACION",
    PENDIENTE_CARTA:            "PENDIENTE_CARTA",
    PENDIENTE_APROBACION_CARTA: "PENDIENTE_APROBACION_CARTA",
    PENDIENTE_ELECCION_PAGO:    "PENDIENTE_ELECCION_PAGO",
    PENDIENTE_PAGO:             "PENDIENTE_PAGO",
    CITA_COORDINADA:            "CITA_COORDINADA",
    CONFIRMADA:                 "CONFIRMADA",
    NO_ASISTIO:                 "NO_ASISTIO",
    CANCELADO:                  "CANCELADO",
  },
};