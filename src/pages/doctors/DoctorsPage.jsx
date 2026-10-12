import { useState } from "react";
import DoctorManagement from "./DoctorManagement";
import SpecialtyManagement from "./SpecialtyManagement";
import Reassignment from "./Reassignment";
import { Stethoscope, Repeat, ShieldAlert, BookOpen } from "lucide-react";

const PESTANAS_POR_ROL = {
  DUENO: [
    { id: "gestion", label: "Gestión de médicos", icono: Stethoscope },
    { id: "especialidades", label: "Especialidades", icono: BookOpen },
  ],
  SECRETARIA: [{ id: "reasignacion", label: "Reasignación de citas", icono: Repeat }],
};

export default function DoctorsPage({ userRole, onPendientesChange }) {
  const rol = (userRole || "").toUpperCase();
  const pestanas = PESTANAS_POR_ROL[rol] || [];
  const [activa, setActiva] = useState(pestanas[0]?.id);

  if (pestanas.length === 0) {
    return (
      <div className="dashboard-module">
        <div className="empty-state">
          <ShieldAlert size={48} />
          <h3>Acceso denegado</h3>
          <p>Tu rol no tiene acceso al módulo de médicos.</p>
        </div>
      </div>
    );
  }

  const pestanaActiva = pestanas.find((p) => p.id === activa) || pestanas[0];

  return (
    <div className="dashboard-module">
      <div className="filter-tabs" role="tablist" style={{ width: "fit-content", marginBottom: "1rem" }}>
        {pestanas.map(({ id, label, icono: Icono }) => (
          <button
            key={id}
            className={`filter-tab ${pestanaActiva.id === id ? "filter-tab--active" : ""}`}
            role="tab"
            aria-selected={pestanaActiva.id === id}
            onClick={() => setActiva(id)}
          >
            <Icono size={14} /> {label}
          </button>
        ))}
      </div>

      {pestanaActiva.id === "gestion" && <DoctorManagement />}
      {pestanaActiva.id === "especialidades" && <SpecialtyManagement />}
      {pestanaActiva.id === "reasignacion" && (
        <Reassignment onPendientesChange={onPendientesChange} />
      )}
    </div>
  );
}
