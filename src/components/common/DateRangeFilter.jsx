import { Calendar, X } from "lucide-react";

export default function DateRangeFilter({
  desde,
  hasta,
  onChange,
  max,
  permitirVacio = true,
}) {
  const invalido = Boolean(desde && hasta && desde > hasta);

  const campo = (etiqueta, clave, valor, limites) => (
    <label
      className={`filter-date-picker ${invalido ? "filter-date-picker--error" : ""}`}
    >
      <Calendar size={14} />
      <span className="filter-date-label">{etiqueta}</span>
      <input
        type="date"
        className="filter-date-input"
        value={valor}
        min={limites.min || undefined}
        max={limites.max || undefined}
        onChange={(e) => onChange(clave, e.target.value)}
      />
      {permitirVacio && valor && (
        <button
          type="button"
          className="filter-date-clear"
          onClick={() => onChange(clave, "")}
          title={`Quitar fecha «${etiqueta}»`}
        >
          <X size={12} />
        </button>
      )}
    </label>
  );

  return (
    <div className="filtro-rango">
      <div className="filtro-rango__campos">
        {campo("Desde", "desde", desde, { max: hasta || max })}
        {campo("Hasta", "hasta", hasta, { min: desde, max })}
      </div>
      {invalido && (
        <span className="form-error">
          La fecha «Desde» no puede ser posterior a «Hasta».
        </span>
      )}
    </div>
  );
}
