import { FRASE_PASO, plural } from "./owner-log.helpers";

const ETAPAS = [
  ["escribieron", "Escribieron"],
  ["recibieron_respuesta", "Recibieron respuesta"],
  ["llegaron_dni", "Llegaron al DNI"],
  ["llegaron_especialidad", "Eligieron especialidad"],
  ["llegaron_horario", "Eligieron horario"],
  ["agendaron", "Agendaron cita"],
];

export default function ConversationFunnel({ embudo, idEspecialidad }) {
  let contenido;
  if (idEspecialidad) {
    contenido = (
      <p className="owner-log-empty">
        Las conversaciones no quedan ligadas a una especialidad. Quita el filtro de especialidad para ver el embudo.
      </p>
    );
  } else if (!embudo || !embudo.escribieron) {
    contenido = <p className="owner-log-empty">Nadie escribió al asistente en este periodo.</p>;
  } else {
    const total = embudo.escribieron;
    contenido = (
      <>
        <ol className="owner-log-funnel">
          {ETAPAS.map(([clave, etiqueta]) => {
            const n = embudo[clave] ?? 0;
            const porcentaje = Math.round((n * 100) / total);
            return (
              <li key={clave} className="owner-log-funnel__row">
                <span className="owner-log-funnel__label">{etiqueta}</span>
                <span className="owner-log-funnel__track">
                  <span
                    className={`owner-log-funnel__bar ${clave === "agendaron" ? "owner-log-funnel__bar--done" : ""}`}
                    style={{ width: `${porcentaje}%` }}
                  />
                </span>
                <span className="owner-log-funnel__value">
                  {n} <small>{porcentaje}%</small>
                </span>
              </li>
            );
          })}
        </ol>
        {embudo.paso_mas_abandonado && (
          <p className="owner-log-note">
            Donde más se van: {FRASE_PASO[embudo.paso_mas_abandonado] || "durante la conversación"} (
            {embudo.abandonos_en_ese_paso}{" "}
            {plural(embudo.abandonos_en_ese_paso, "conversación", "conversaciones")}).
          </p>
        )}
        {embudo.en_curso > 0 && (
          <p className="owner-log-note">
            {embudo.en_curso} {plural(embudo.en_curso, "conversación sigue", "conversaciones siguen")} en curso y
            todavía no se {plural(embudo.en_curso, "cuenta", "cuentan")}.
          </p>
        )}
      </>
    );
  }

  return (
    <section className="owner-log-card">
      <h3 className="owner-log-card__title">Dónde se pierden los pacientes</h3>
      {contenido}
    </section>
  );
}
