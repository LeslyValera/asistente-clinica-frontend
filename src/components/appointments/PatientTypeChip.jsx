export default function PatientTypeChip({ tipo }) {
  return (
    <span
      className={`type-chip ${tipo === "Seguro SOAT" ? "type-chip--soat" : "type-chip--particular"}`}
    >
      {tipo}
    </span>
  );
}
