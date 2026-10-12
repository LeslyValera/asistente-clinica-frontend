import { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { reportsApi } from "../services/reports.api";
import {
  Loader2,
  DollarSign,
  Users,
  UserX,
  CalendarCheck,
  TrendingUp,
  CreditCard,
} from "lucide-react";

const COLORS = [
  "#038c9d",
  "#27ae60",
  "#e67e22",
  "#e74c3c",
  "#8e44ad",
  "#2980b9",
  "#16a085",
  "#d35400",
  "#c0392b",
  "#7f8c8d",
];

function formatMes(mes) {
  if (!mes) return "";
  const [y, m] = mes.split("-");
  const meses = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];
  return `${meses[parseInt(m) - 1]} ${y}`;
}

export default function ReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    reportsApi.getReportes()
      .then(setData)
      .catch((err) => setError(err.message || "Error al cargar reportes"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="dashboard-module">
        <div className="loader-container">
          <Loader2 size={32} className="icon-spin" />
          <span>Cargando métricas gerenciales…</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard-module">
        <div className="empty-state">
          <h3>Error al cargar reportes</h3>
          <p>
            {error ||
              "No se pudieron obtener los datos. Verifica que el backend esté activo."}
          </p>
        </div>
      </div>
    );
  }

  const { resumen, porEspecialidad, porCanal, porTipo, porMes } = data;

  const totalCitas = parseInt(resumen.total_citas) || 0;
  const atendidas = parseInt(resumen.atendidas) || 0;
  const noAsistieron = parseInt(resumen.no_asistieron) || 0;
  const canceladas = parseInt(resumen.canceladas) || 0;
  const canceladasClinica = parseInt(resumen.canceladas_clinica) || 0;
  const ingresos = parseFloat(resumen.ingresos_confirmados) || 0;
  const enProceso = parseInt(resumen.en_proceso) || 0;
  const tasaInasistencia =
    atendidas + noAsistieron > 0
      ? ((noAsistieron / (atendidas + noAsistieron)) * 100).toFixed(1)
      : "0.0";

  const canalData = porCanal
    .filter((c) => c.canal !== "sin_asignar")
    .map((c) => ({
      name:
        c.canal === "digital"
          ? "Digital"
          : c.canal === "presencial"
            ? "Presencial"
            : c.canal,
      total: parseInt(c.total),
      confirmados: parseInt(c.confirmados),
    }));

  const tipoData = porTipo.map((t) => ({
    name: t.tipo_paciente,
    value: parseInt(t.total),
  }));

  const mesData = porMes.map((m) => ({
    name: formatMes(m.mes),
    Citas: parseInt(m.total),
    Atendidas: parseInt(m.atendidas),
    Inasistencias: parseInt(m.no_asistieron),
    Ingresos: parseFloat(m.ingresos),
  }));

  const espData = porEspecialidad.map((e) => ({
    name: e.nombre_especialidad,
    Total: parseInt(e.total),
    Atendidas: parseInt(e.atendidas),
    Inasistencias: parseInt(e.no_asistieron),
  }));

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Dashboard de Control Gerencial</h2>
          <p className="section-subtitle">
            Indicadores de gestión basados en datos reales de la clínica.
          </p>
        </div>
      </div>

      <div
        className="kpi-grid"
        style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
      >
        <div className="kpi-card kpi-card--blue">
          <span className="kpi-label">
            <DollarSign size={13} /> Ingresos Confirmados
          </span>
          <span className="kpi-value">
            S/ {ingresos.toLocaleString("es-PE", { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="kpi-card kpi-card--green">
          <span className="kpi-label">
            <CalendarCheck size={13} /> Total Citas
          </span>
          <span className="kpi-value">{totalCitas}</span>
          <span className="kpi-sub">
            {atendidas} atendidas · {enProceso} en proceso
          </span>
        </div>
        <div className="kpi-card kpi-card--yellow">
          <span className="kpi-label">
            <UserX size={13} /> Tasa de Inasistencia
          </span>
          <span className="kpi-value">{tasaInasistencia}%</span>
          <span className="kpi-sub">
            {noAsistieron} de {atendidas + noAsistieron} finalizadas
          </span>
        </div>
        <div className="kpi-card" style={{ background: "#fef0f0" }}>
          <span className="kpi-label">
            <Users size={13} /> Canceladas
          </span>
          <span className="kpi-value" style={{ color: "#e74c3c" }}>
            {canceladas}
          </span>
          <span className="kpi-sub">
            {canceladasClinica} por la clínica · {canceladas - canceladasClinica} otras
          </span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h4 className="chart-title">Citas por Especialidad</h4>
          {espData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={espData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={120}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip />
                <Legend />
                <Bar dataKey="Total" fill="#038c9d" name="Total" />
                <Bar dataKey="Atendidas" fill="#27ae60" name="Atendidas" />
                <Bar
                  dataKey="Inasistencias"
                  fill="#e74c3c"
                  name="No asistieron"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p
              className="text-muted"
              style={{ padding: "2rem", textAlign: "center" }}
            >
              Sin datos
            </p>
          )}
        </div>

        <div className="chart-card">
          <h4 className="chart-title">Distribución por Tipo de Paciente</h4>
          {tipoData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={tipoData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {tipoData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p
              className="text-muted"
              style={{ padding: "2rem", textAlign: "center" }}
            >
              Sin datos
            </p>
          )}
        </div>

        <div className="chart-card">
          <h4 className="chart-title">
            <CreditCard size={14} /> Canales de Pago
          </h4>
          {canalData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={canalData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#038c9d" name="Total" />
                <Bar
                  dataKey="confirmados"
                  fill="#27ae60"
                  name="Pagos confirmados"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p
              className="text-muted"
              style={{ padding: "2rem", textAlign: "center" }}
            >
              Sin datos de pagos
            </p>
          )}
        </div>

        <div className="chart-card">
          <h4 className="chart-title">
            <TrendingUp size={14} /> Tendencia Mensual
          </h4>
          {mesData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={mesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Citas"
                  stroke="#038c9d"
                  strokeWidth={2}
                  name="Citas totales"
                />
                <Line
                  type="monotone"
                  dataKey="Atendidas"
                  stroke="#27ae60"
                  strokeWidth={2}
                  name="Atendidas"
                />
                <Line
                  type="monotone"
                  dataKey="Inasistencias"
                  stroke="#e74c3c"
                  strokeWidth={2}
                  name="Inasistencias"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p
              className="text-muted"
              style={{ padding: "2rem", textAlign: "center" }}
            >
              Sin datos mensuales
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
