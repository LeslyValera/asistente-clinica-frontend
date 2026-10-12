import {
  Activity,
  AlertTriangle,
  Archive,
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileCheck2,
  Inbox,
  Lock,
  MessageSquare,
  ShieldCheck,
  Stethoscope,
  Terminal,
  Timer,
  User,
  Users,
} from "lucide-react";

export const ROLES_MODULO_MEDICOS = ["DUENO", "SECRETARIA"];

export const SECCIONES = {
  particulares: {
    titulo: "Particular: Coordinar",
    menu: "Particular: Coordinar",
    icono: CalendarCheck,
  },
  soat: {
    titulo: "Seguro: Coordinar Médico y Fecha",
    menu: "Seguro: Coordinar",
    icono: ShieldCheck,
  },
  solicitudes: {
    titulo: "Pedidos de especialistas por conseguir",
    menu: "Especialistas por conseguir",
    icono: Inbox,
    roles: ["SECRETARIA"],
  },
  aprobacion_cartas: {
    titulo: "Aprobación de Cartas de Garantía",
    menu: "Aprobar Cartas",
    icono: FileCheck2,
  },
  pendiente_pago: {
    titulo: "Pendiente Pago",
    menu: "Pendiente Pago",
    icono: CreditCard,
  },
  pago_expirado: {
    titulo: "Pagos Vencidos",
    menu: "Pagos Vencidos",
    icono: AlertTriangle,
  },
  coordinadas: {
    titulo: "Citas Coordinadas",
    menu: "Citas Coordinadas",
    icono: CalendarClock,
  },
  confirmadas: {
    titulo: "Citas Confirmadas",
    menu: "Citas Confirmadas",
    icono: BadgeCheck,
  },
  historial: { titulo: "Historial Clínico", menu: "Historial", icono: Archive },
  reportes: {
    titulo: "Métricas Gerenciales",
    menu: "Métricas Gerenciales",
    icono: Activity,
  },
  whatsapp: {
    titulo: "Métricas de WhatsApp",
    menu: "Métricas WhatsApp",
    icono: MessageSquare,
  },
  sesiones: {
    titulo: "Bitácora de Sesiones",
    menu: "Bitácora de Sesiones",
    icono: Timer,
    roles: ["DEVELOPER"],
  },
  bitacora: {
    titulo: "Bitácora del Asistente",
    menu: "Bitácora del Asistente",
    icono: ClipboardList,
    roles: ["DUENO"],
  },
  privacidad: {
    titulo: "Aviso de privacidad",
    menu: "Aviso de privacidad",
    icono: Lock,
    roles: ["DUENO"],
  },
  logs: {
    titulo: "Logs de Auditoría",
    menu: "Logs de Auditoría",
    icono: Terminal,
  },
  usuarios: {
    titulo: "Gestión de Usuarios",
    menu: "Gestión Usuarios",
    icono: Users,
  },
  medicos: {
    titulo: "Médicos",
    menu: "Médicos",
    icono: Stethoscope,
    roles: ROLES_MODULO_MEDICOS,
  },
  perfil: { titulo: "Mi Perfil", menu: "Mi Perfil", icono: User },
};

const item = (seccion, conContador = false) => ({ seccion, conContador });

export const MENU_POR_ROL = {
  SECRETARIA: {
    grupo: "Citas",
    items: [
      item("particulares", true),
      item("soat", true),
      item("solicitudes", true),
      item("pendiente_pago", true),
      item("pago_expirado", true),
      item("coordinadas", true),
      item("confirmadas", true),
      item("historial"),
      item("medicos", true),
    ],
  },
  ADMINISTRACION: {
    grupo: "Gestión",
    items: [item("aprobacion_cartas", true)],
  },
  DUENO: {
    grupo: "Administración",
    items: [
      item("historial"),
      item("reportes"),
      item("bitacora"),
      item("privacidad"),
      item("usuarios"),
      item("medicos"),
    ],
  },
  DEVELOPER: {
    grupo: "Métricas y Logs",
    items: [item("reportes"), item("whatsapp"), item("sesiones"), item("logs")],
  },
};

export const MENU_SISTEMA = { grupo: "Sistema", items: [item("perfil")] };

const SECCION_INICIAL = {
  SECRETARIA: "particulares",
  ADMINISTRACION: "aprobacion_cartas",
  DUENO: "reportes",
  DEVELOPER: "reportes",
};

export const SECCION_POR_DEFECTO = "particulares";

export function seccionInicial(rol) {
  return SECCION_INICIAL[rol] || SECCION_POR_DEFECTO;
}

export function puedeVerSeccion(seccion, rol) {
  const roles = SECCIONES[seccion]?.roles;
  return !roles || roles.includes(rol);
}
