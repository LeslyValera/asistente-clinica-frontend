import { CircleCheck, CircleAlert, TriangleAlert } from "lucide-react";

const ICONOS = { good: CircleCheck, warn: TriangleAlert, crit: CircleAlert };

export default function VerdictBanner({ tono, titulo, detalle }) {
  const Icono = ICONOS[tono];
  return (
    <div className={`owner-log-verdict owner-log-verdict--${tono}`} role="status">
      <Icono size={28} />
      <div>
        <p className="owner-log-verdict__title">{titulo}</p>
        <p className="owner-log-verdict__detail">{detalle}</p>
      </div>
    </div>
  );
}
