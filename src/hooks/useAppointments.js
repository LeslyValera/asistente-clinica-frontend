import { useState, useEffect, useRef } from "react";
import { appointmentsApi } from "../services/appointments.api";
import { CONFIG } from "../config/api.config";
import { toDateOnlyISO } from "../utils/dates";

const STATUS_BY_SECTION = {
  particulares: CONFIG.ESTADOS.PENDIENTE_COORDINACION,
  soat: CONFIG.ESTADOS.PENDIENTE_CARTA,
  aprobacion_cartas: CONFIG.ESTADOS.PENDIENTE_APROBACION_CARTA,
  pendiente_pago: CONFIG.ESTADOS.PENDIENTE_PAGO,
  pago_expirado: CONFIG.ESTADOS.PAGO_EXPIRADO,
  coordinadas: CONFIG.ESTADOS.CITA_COORDINADA,
  confirmadas: CONFIG.ESTADOS.CONFIRMADA,
  historial: CONFIG.ESTADOS.HISTORIAL,
};

const SORTED_BY_TIME = ["coordinadas", "confirmadas"];

const timeSortKey = (c) => c.hora_inicio_cita || "99:99";

export function useAppointments(section, onUpdateBadges) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("todos");
  const [dateRange, setDateRange] = useState({ desde: "", hasta: "" });
  const [timeOrder, setTimeOrder] = useState("asc");

  const lastRequest = useRef(0);

  const reload = async () => {
    const request = ++lastRequest.current;
    setLoading(true);
    try {
      const status =
        STATUS_BY_SECTION[section] ?? CONFIG.ESTADOS.PENDIENTE_COORDINACION;
      const data = await appointmentsApi.getCitas(status);
      if (request !== lastRequest.current) return;
      setAppointments(data);
      onUpdateBadges(section, data.length);
    } catch (e) {
      console.error("[useAppointments] reload error:", e);
    } finally {
      if (request === lastRequest.current) setLoading(false);
    }
  };

  useEffect(() => {
    setAppointments([]);
    setTypeFilter("todos");
    setDateRange({ desde: "", hasta: "" });
    setTimeOrder("asc");
    reload();
  }, [section]);

  const filtered = appointments
    .filter((c) => {
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        String(c.dni_paciente || "")
          .toLowerCase()
          .includes(q) ||
        `${c.nombres || ""} ${c.apellidos || ""}`.toLowerCase().includes(q);

      if (!matchSearch) return false;

      if (dateRange.desde || dateRange.hasta) {
        const fc = toDateOnlyISO(c.fecha_cita);
        if (!fc) return false;
        if (dateRange.desde && fc < dateRange.desde) return false;
        if (dateRange.hasta && fc > dateRange.hasta) return false;
      }

      if (typeFilter === "particular") return c.tipo_paciente === "Particular";
      if (typeFilter === "seguro") return c.tipo_paciente === "Seguro SOAT";
      return true;
    })
    .sort((a, b) => {
      if (SORTED_BY_TIME.includes(section)) {
        const ha = timeSortKey(a);
        const hb = timeSortKey(b);
        return timeOrder === "asc"
          ? ha.localeCompare(hb)
          : hb.localeCompare(ha);
      }
      return 0;
    });

  const privateCount = filtered.filter(
    (c) => c.tipo_paciente === "Particular",
  ).length;
  const insuredCount = filtered.filter(
    (c) => c.tipo_paciente === "Seguro SOAT",
  ).length;

  return {
    loading,
    reload,
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    dateRange,
    setDateRange,
    timeOrder,
    setTimeOrder,
    filtered,
    privateCount,
    insuredCount,
  };
}
