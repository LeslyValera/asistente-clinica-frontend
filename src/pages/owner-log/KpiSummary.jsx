import { diasDelRango, formatSoles, nombreLegible, plural } from "./owner-log.helpers";

const formatPorcentaje = (n) => `${n.toLocaleString("es-PE", { maximumFractionDigits: 1 })}%`;

function Comparacion({ actual, anterior, etiqueta, formato = (n) => n, invertido = false }) {
  if (actual === null || actual === undefined || anterior === null || anterior === undefined) return null;
  const diferencia = Math.round((Number(actual) - Number(anterior)) * 10) / 10;
  if (diferencia === 0) {
    return <span className="owner-log-kpi__delta">Igual que {etiqueta}</span>;
  }
  const mejora = invertido ? diferencia < 0 : diferencia > 0;
  return (
    <span className={`owner-log-kpi__delta owner-log-kpi__delta--${mejora ? "up" : "down"}`}>
      {diferencia > 0 ? "+" : "−"}
      {formato(Math.abs(diferencia))} vs {etiqueta}
    </span>
  );
}

function Kpi({ etiqueta, valor, alerta, comparacion, detalle }) {
  return (
    <div className="owner-log-kpi">
      <span className="owner-log-kpi__label">{etiqueta}</span>
      <strong className={`owner-log-kpi__value ${alerta ? "owner-log-kpi__value--alert" : ""}`}>{valor}</strong>
      {comparacion}
      {detalle && <span className="owner-log-kpi__detail">{detalle}</span>}
    </div>
  );
}

export default function KpiSummary({ data, idEspecialidad }) {
  const exitos = data.exitos || {};
  const anterior = data.anterior || {};
  const dias = diasDelRango(data.rango);
  const etiqueta = dias === 1 ? "el día anterior" : `los ${dias} días previos`;
  const pagos = exitos.pagos_en_linea ?? 0;
  const perdidos = data.perdidos ?? 0;

  return (
    <div className="owner-log-kpis">
      <Kpi
        etiqueta="Citas agendadas"
        valor={exitos.citas_agendadas ?? 0}
        comparacion={<Comparacion actual={exitos.citas_agendadas} anterior={anterior.citas_agendadas} etiqueta={etiqueta} />}
        detalle={exitos.especialidad_top ? `Más pedida: ${nombreLegible(exitos.especialidad_top)}` : null}
      />
      <Kpi
        etiqueta="Ingresos"
        valor={formatSoles(exitos.ingresos)}
        comparacion={
          <Comparacion actual={exitos.ingresos} anterior={anterior.ingresos} etiqueta={etiqueta} formato={formatSoles} />
        }
        detalle={`${pagos} ${plural(pagos, "pago", "pagos")} en línea`}
      />
      <Kpi
        etiqueta="Conversión"
        valor={data.conversion === null || data.conversion === undefined ? "—" : formatPorcentaje(data.conversion)}
        comparacion={
          <Comparacion
            actual={data.conversion}
            anterior={anterior.conversion}
            etiqueta={etiqueta}
            formato={(n) => `${n.toLocaleString("es-PE", { maximumFractionDigits: 1 })} pts`}
          />
        }
        detalle={
          idEspecialidad
            ? "No se calcula por especialidad"
            : data.embudo?.escribieron
              ? `de ${data.embudo.escribieron} ${plural(data.embudo.escribieron, "conversación", "conversaciones")}`
              : "Nadie escribió en este periodo"
        }
      />
      <Kpi
        etiqueta="Pacientes perdidos"
        valor={perdidos}
        alerta={perdidos > 0}
        comparacion={<Comparacion actual={data.perdidos} anterior={anterior.perdidos} etiqueta={etiqueta} invertido />}
        detalle={idEspecialidad ? "pidieron y no había médico" : "escribieron y no agendaron"}
      />
    </div>
  );
}
