export const REGIMENES = [
  { value: "FIJO", label: "Horario fijo" },
  { value: "REQUERIMIENTO", label: "Previa cita" },
];

export const regimenLabel = (valor) =>
  REGIMENES.find((r) => r.value === valor)?.label || valor || "—";

export const ESTADO_LABEL = {
  PENDIENTE_ELECCION_PAGO: "Elección de pago",
  PENDIENTE_PAGO: "Pendiente de pago",
  PAGO_EXPIRADO: "Pago vencido",
  PENDIENTE_APROBACION_CARTA: "Carta en aprobación",
  CITA_COORDINADA: "Coordinada",
  PENDIENTE_REASIGNACION: "Pendiente de reasignación",
};

export const estadoLabel = (estado) => ESTADO_LABEL[estado] || estado;

export function nombreMedico(nombres, apellidos) {
  if (!nombres && !apellidos) return "—";
  return `Dr(a). ${nombres || ""} ${apellidos || ""}`.trim();
}
