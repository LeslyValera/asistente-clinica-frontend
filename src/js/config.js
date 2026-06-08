export const CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || "https://backend-clinica-santa-ana.onrender.com",
  ENDPOINTS: {
    CITAS: "/api/citas",
    MEDICOS: "/api/medicos",
  },
  ESTADOS: {
    PENDIENTE_COORDINACION: "PENDIENTE_COORDINACION",
    PENDIENTE_CARTA: "PENDIENTE_CARTA",
    CITA_COORDINADA: "CITA_COORDINADA",
    CONFIRMADA: "CONFIRMADA",
    HISTORIAL: "HISTORIAL",
  },
};