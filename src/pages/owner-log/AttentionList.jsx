import { ArrowRight, CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";

const ICONOS = { crit: CircleAlert, warn: TriangleAlert };

export default function AttentionList({ pendientes, onNavigate }) {
  return (
    <section className="owner-log-card">
      <h3 className="owner-log-card__title">Necesita tu atención</h3>
      {pendientes.length === 0 ? (
        <p className="owner-log-empty owner-log-empty--good">
          <CircleCheck size={16} /> No hay nada pendiente en este periodo.
        </p>
      ) : (
        <ul className="owner-log-attention">
          {pendientes.map((p) => {
            const Icono = ICONOS[p.nivel];
            return (
              <li key={p.clave} className={`owner-log-attention__item owner-log-attention__item--${p.nivel}`}>
                <Icono size={18} className="owner-log-attention__icon" />
                <div className="owner-log-attention__text">
                  <span>{p.texto}</span>
                  {p.ayuda && <small>{p.ayuda}</small>}
                </div>
                {p.accion && onNavigate && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => onNavigate(p.accion.seccion)}
                  >
                    {p.accion.etiqueta} <ArrowRight size={14} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
