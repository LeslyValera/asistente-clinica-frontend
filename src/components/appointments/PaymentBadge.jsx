import { Shield } from "lucide-react";

export default function PaymentBadge({ cita }) {
  if (cita.tipo_paciente === "Seguro SOAT") {
    return (
      <span className="pago-badge pago-badge--seguro">
        <Shield size={11} /> Seguro
      </span>
    );
  }
  if (cita.canal_pago === "digital") {
    return cita.pago_confirmado ? (
      <span className="pago-badge pago-badge--si">✓ Digital</span>
    ) : (
      <span className="pago-badge pago-badge--no">Pendiente digital</span>
    );
  }
  if (cita.canal_pago === "presencial") {
    return cita.pago_confirmado ? (
      <span className="pago-badge pago-badge--si">✓ Presencial</span>
    ) : (
      <span className="pago-badge pago-badge--no">Pendiente caja</span>
    );
  }
  return <span className="text-muted">—</span>;
}
