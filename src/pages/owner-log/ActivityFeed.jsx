import { useState } from "react";
import {
  BotOff,
  CalendarCheck,
  CalendarX2,
  CheckCircle2,
  CreditCard,
  FileX2,
  Inbox,
  MessageCircleOff,
  SearchX,
  Stethoscope,
  TriangleAlert,
  UserX,
} from "lucide-react";
import { formatDayMonth, subtractDays } from "../../utils/dates";
import { ESTADO_SOLICITUD, FRASE_PASO, TIPO_INCIDENCIA, formatSoles, nombreLegible, plural } from "./owner-log.helpers";

const ICONOS = {
  cita_agendada: CalendarCheck,
  pago_confirmado: CreditCard,
  sin_cobertura: Stethoscope,
  no_ofrecida: SearchX,
  solicitud_resuelta: CheckCircle2,
  cancelacion: CalendarX2,
  inasistencia: UserX,
  carta_rechazada: FileX2,
  incidencia: TriangleAlert,
  sin_respuesta: BotOff,
  abandonada: MessageCircleOff,
};

function describir(ev) {
  const esp = nombreLegible(ev.especialidad) || "sin especialidad";
  switch (ev.tipo) {
    case "cita_agendada":
      return ev.tipo_paciente === "Seguro SOAT"
        ? { texto: `Cita SOAT registrada (${esp})`, detalle: "Espera la carta de garantía" }
        : { texto: `Cita de ${esp} agendada · ${formatSoles(ev.tarifa_aplicada)}` };
    case "pago_confirmado":
      return { texto: `Pago de ${esp} recibido por ${ev.detalle} · ${formatSoles(ev.tarifa_aplicada)}` };
    case "sin_cobertura":
      return {
        texto: `Un paciente pidió ${esp} y no hay médico activo`,
        detalle: `Pedido ${ESTADO_SOLICITUD[ev.estado_nuevo] || "registrado"}`,
      };
    case "no_ofrecida":
      return {
        texto: `Un paciente pidió ${esp}, que no ofrecemos`,
        detalle: `Pedido ${ESTADO_SOLICITUD[ev.estado_nuevo] || "registrado"}`,
      };
    case "solicitud_resuelta":
      return { texto: `La secretaría resolvió un pedido de ${esp}`, detalle: ev.detalle };
    case "cancelacion":
      return { texto: `Cita de ${esp} cancelada`, detalle: ev.detalle ? `Motivo: ${ev.detalle}` : null };
    case "inasistencia":
      return { texto: `Un paciente no asistió a su cita de ${esp}` };
    case "carta_rechazada":
      return {
        texto: `Carta SOAT rechazada${ev.especialidad ? ` (${esp})` : ""}`,
        detalle: ev.detalle ? `Motivo: ${ev.detalle}` : null,
      };
    case "incidencia": {
      const paso = String(ev.detalle || "").split(" · ")[0];
      return {
        texto: `Falla del sistema: ${TIPO_INCIDENCIA[ev.estado_nuevo] || "sin clasificar"}`,
        detalle: FRASE_PASO[paso] ? `Ocurrió ${FRASE_PASO[paso]}` : null,
      };
    }
    case "sin_respuesta":
      return { texto: "Un paciente escribió y el asistente no respondió" };
    case "abandonada":
      return { texto: `Un paciente dejó de responder ${FRASE_PASO[ev.detalle] || "durante la conversación"}` };
    default:
      return { texto: ev.tipo };
  }
}

function rotuloDia(dia, hoy) {
  if (dia === hoy) return "Hoy";
  if (dia === subtractDays(hoy, 1)) return "Ayer";
  return formatDayMonth(dia);
}

export default function ActivityFeed({ eventos, truncados, hoy }) {
  const [soloProblemas, setSoloProblemas] = useState(false);
  const problemas = eventos.filter((ev) => ev.tono !== "good");
  const visibles = soloProblemas ? problemas : eventos;

  const dias = [];
  for (const ev of visibles) {
    const dia = ev.fecha.slice(0, 10);
    if (!dias.length || dias[dias.length - 1].dia !== dia) dias.push({ dia, eventos: [] });
    dias[dias.length - 1].eventos.push(ev);
  }

  return (
    <section className="owner-log-card">
      <div className="owner-log-card__head">
        <h3 className="owner-log-card__title">Actividad</h3>
        <div className="filter-tabs">
          <button
            type="button"
            className={`filter-tab ${soloProblemas ? "" : "filter-tab--active"}`}
            aria-pressed={!soloProblemas}
            onClick={() => setSoloProblemas(false)}
          >
            Todo ({eventos.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${soloProblemas ? "filter-tab--active" : ""}`}
            aria-pressed={soloProblemas}
            onClick={() => setSoloProblemas(true)}
          >
            Problemas ({problemas.length})
          </button>
        </div>
      </div>

      {dias.length === 0 ? (
        <div className="empty-state empty-state--compact">
          <Inbox size={36} />
          <h3>{soloProblemas ? "Sin problemas" : "Sin actividad"}</h3>
          <p>{soloProblemas ? "No hubo problemas en este periodo." : "No pasó nada en este periodo."}</p>
        </div>
      ) : (
        dias.map(({ dia, eventos: delDia }) => (
          <div key={dia} className="owner-log-feed__day">
            <h4 className="owner-log-feed__day-title">
              {rotuloDia(dia, hoy)}
              <span>
                {delDia.length} {plural(delDia.length, "evento", "eventos")}
              </span>
            </h4>
            <ul className="owner-log-feed">
              {delDia.map((ev, i) => {
                const Icono = ICONOS[ev.tipo] || TriangleAlert;
                const { texto, detalle } = describir(ev);
                return (
                  <li key={`${ev.tipo}-${ev.id_cita ?? "s"}-${ev.fecha}-${i}`} className="owner-log-feed__item">
                    <time className="owner-log-feed__time" dateTime={ev.fecha}>
                      {ev.fecha.slice(11, 16)}
                    </time>
                    <span className={`owner-log-feed__icon owner-log-feed__icon--${ev.tono}`}>
                      <Icono size={16} />
                    </span>
                    <div className="owner-log-feed__body">
                      <span>{texto}</span>
                      {detalle && <small>{detalle}</small>}
                    </div>
                    {ev.id_cita && <span className="owner-log-feed__ref">Cita #{ev.id_cita}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}

      {truncados && <p className="owner-log-note">Se muestran los 300 eventos más recientes del periodo.</p>}
    </section>
  );
}
