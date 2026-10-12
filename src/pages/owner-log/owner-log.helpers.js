export const TIPO_INCIDENCIA = {
  BD: "Base de datos",
  RENIEC: "Consulta de DNI (RENIEC)",
  TWILIO: "Envío de WhatsApp (Twilio)",
  ESPECIALIDAD: "Especialidad no disponible",
  MERCADO_PAGO: "Mercado Pago",
  IA: "Asistente de IA",
  SIN_CONTACTO: "Paciente sin teléfono",
  DESCONOCIDO: "Sin clasificar",
};

export const ESTADO_SOLICITUD = {
  PENDIENTE: "todavía sin atender",
  CONTACTADO: "la secretaría ya contactó al paciente",
  RESUELTO: "resuelta",
  DESCARTADO: "descartada",
};

export const FRASE_PASO = {
  esperando_intencion: "al inicio de la conversación",
  inicio: "al inicio de la conversación",
  confirmar_cambio_flujo: "al confirmar un cambio de trámite",
  esperando_dni: "al pedirle el DNI",
  esperando_dni_apoderado: "al pedirle el DNI del apoderado",
  confirmar_aviso_paciente: "al leer el aviso de privacidad",
  confirmar_paciente_conocido: "al confirmar para quién es la cita",
  elegir_paciente_familiar: "al elegir para quién es la cita",
  esperando_compania_seguro: "al indicar la aseguradora",
  confirmar_aseguradora: "al indicar la aseguradora",
  esperando_placa_vehiculo: "al indicar la placa del vehículo",
  confirmar_placa: "al indicar la placa del vehículo",
  esperando_fecha_orden: "al indicar la fecha de la orden médica",
  confirmar_fecha_orden: "al indicar la fecha de la orden médica",
  esperando_servicio_soat: "al elegir el servicio SOAT",
  confirmar_servicio_soat: "al elegir el servicio SOAT",
  esperando_especialidad: "al elegir especialidad",
  elegir_especialidad_sugerida: "al elegir especialidad",
  confirmar_especialidad: "al elegir especialidad",
  confirmar_medicos: "al elegir el médico",
  confirmar_solicitud: "al confirmar un pedido sin médico disponible",
  esperando_preferencia_horaria: "al elegir el horario",
};

const CONECTORES = new Set(["de", "del", "la", "las", "los", "y", "e", "en"]);

export function nombreLegible(nombre) {
  if (!nombre) return "";
  return nombre
    .toLocaleLowerCase("es")
    .split(" ")
    .map((p, i) => (i > 0 && CONECTORES.has(p) ? p : p.charAt(0).toLocaleUpperCase("es") + p.slice(1)))
    .join(" ")
    .replace(/\bSoat\b/g, "SOAT");
}

export const formatSoles = (n) =>
  `S/ ${Number(n || 0).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const plural = (n, uno, varios) => (n === 1 ? uno : varios);

export function diasDelRango(rango) {
  if (!rango?.desde || !rango?.hasta) return 1;
  return Math.round((Date.parse(rango.hasta) - Date.parse(rango.desde)) / 86400000) + 1;
}

export function construirPendientes(data, idEspecialidad) {
  const dolor = data.dolor || {};
  const items = [];

  if (dolor.solicitudes_sin_atender > 0) {
    const n = dolor.solicitudes_sin_atender;
    const especialidades = [
      ...new Set(
        (data.eventos || [])
          .filter((ev) => ["sin_cobertura", "no_ofrecida"].includes(ev.tipo) && ev.estado_nuevo === "PENDIENTE" && ev.especialidad)
          .map((ev) => nombreLegible(ev.especialidad)),
      ),
    ];
    const que = especialidades.length ? especialidades.join(", ") : "una especialidad";
    items.push({
      nivel: "crit",
      clave: "sin_cobertura",
      texto: `${n} ${plural(n, "paciente espera", "pacientes esperan")} que la secretaría le consiga un especialista (${que}) y todavía no ${plural(n, "lo", "los")} atiende.`,
      accion: { etiqueta: "Ir a Médicos", seccion: "medicos" },
    });
  }

  const noOfrecidas = data.especialidades_no_ofrecidas || [];
  const totalNoOfrecidas = noOfrecidas.reduce((suma, e) => suma + e.total, 0);
  if (totalNoOfrecidas > 0) {
    const detalle = noOfrecidas.map((e) => `${nombreLegible(e.especialidad)} (${e.total})`).join(", ");
    items.push({
      nivel: "warn",
      clave: "no_ofrecidas",
      texto: `${totalNoOfrecidas} ${plural(totalNoOfrecidas, "paciente pidió", "pacientes pidieron")} especialidades que no ofrecemos: ${detalle}.`,
      ayuda: "Puede ser una oportunidad para sumar esa especialidad.",
      accion: { etiqueta: "Ir a Médicos", seccion: "medicos" },
    });
  }

  const sinFecha = data.citas_esperando_fecha;
  if (sinFecha?.total > 0) {
    const quien = [nombreLegible(sinFecha.especialidad), sinFecha.medico_preferido ? `con ${sinFecha.medico_preferido}` : null]
      .filter(Boolean)
      .join(" ");
    items.push({
      nivel: "warn",
      clave: "citas_sin_fecha",
      texto: `${sinFecha.total} ${plural(sinFecha.total, "cita sigue", "citas siguen")} esperando fecha; la más antigua lleva ${sinFecha.dias} ${plural(sinFecha.dias, "día", "días")} (${quien}).`,
    });
  }

  if (dolor.sin_respuesta > 0) {
    const n = dolor.sin_respuesta;
    items.push({
      nivel: "crit",
      clave: "sin_respuesta",
      texto: `${n} ${plural(n, "paciente escribió", "pacientes escribieron")} y el asistente no respondió.`,
      ayuda: "Avísale a soporte técnico.",
    });
  }

  if (!idEspecialidad && dolor.incidencias > 0) {
    const n = dolor.incidencias;
    const tipos = (data.incidencias_por_tipo || [])
      .map((f) => `${TIPO_INCIDENCIA[f.tipo] || f.tipo} (${f.total})`)
      .join(", ");
    items.push({
      nivel: "crit",
      clave: "incidencias",
      texto: `${n} ${plural(n, "falla", "fallas")} del sistema${tipos ? `: ${tipos}` : ""}.`,
      ayuda: "Avísale a soporte técnico.",
    });
  }

  if (dolor.cartas_rechazadas > 0) {
    const n = dolor.cartas_rechazadas;
    items.push({
      nivel: "warn",
      clave: "cartas",
      texto: `${n} ${plural(n, "carta de garantía SOAT rechazada", "cartas de garantía SOAT rechazadas")}.`,
    });
  }

  if (dolor.cancelaciones > 0) {
    const n = dolor.cancelaciones;
    items.push({ nivel: "warn", clave: "cancelaciones", texto: `${n} ${plural(n, "cita cancelada", "citas canceladas")}.` });
  }

  if (dolor.inasistencias > 0) {
    const n = dolor.inasistencias;
    items.push({
      nivel: "warn",
      clave: "inasistencias",
      texto: `${n} ${plural(n, "paciente no asistió", "pacientes no asistieron")} a su cita.`,
    });
  }

  if (dolor.abandonadas > 0) {
    const n = dolor.abandonadas;
    items.push({
      nivel: "warn",
      clave: "abandonadas",
      texto: `${n} ${plural(n, "conversación quedó", "conversaciones quedaron")} a medias.`,
    });
  }

  return items;
}

export function veredicto(data, pendientes) {
  const exitos = data.exitos || {};
  const citas = exitos.citas_agendadas ?? 0;
  const base = `${citas} ${plural(citas, "cita", "citas")} y ${formatSoles(exitos.ingresos)} cobrados`;
  const hayCriticos = pendientes.some((p) => p.nivel === "crit");
  const tono = hayCriticos ? "crit" : pendientes.length ? "warn" : "good";
  const TITULOS = {
    good: citas > 0 ? `Todo en orden: ${base}` : "Todo en orden, sin citas nuevas",
    warn: citas > 0 ? `${base}, con algunos avisos` : "Sin citas nuevas y con algunos avisos",
    crit: citas > 0 ? `${base}, pero hubo problemas` : "Sin citas nuevas y hubo problemas",
  };
  const titulo = TITULOS[tono];
  const criticos = pendientes.filter((p) => p.nivel === "crit").length;
  const avisos = pendientes.length - criticos;
  const partes = [
    criticos ? `${criticos} ${plural(criticos, "problema por resolver", "problemas por resolver")}` : null,
    avisos ? `${avisos} ${plural(avisos, "aviso", "avisos")} para revisar` : null,
  ].filter(Boolean);
  const detalle = partes.length ? partes.join(" · ") : "No hay pendientes en este periodo";
  return { tono, titulo, detalle };
}
