import React from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, BarChart, Bar,
} from 'recharts';

const datosLatencia = [
  { name: '08:00', latencia: 1.2 },
  { name: '10:00', latencia: 1.5 },
  { name: '12:00', latencia: 1.8 },
  { name: '14:00', latencia: 1.4 },
  { name: '16:00', latencia: 1.1 },
  { name: '18:00', latencia: 1.3 },
];

const datosEficiencia = [
  { name: 'Pediatría',     IA: 45, Manual: 12 },
  { name: 'Ginecología',   IA: 30, Manual: 8  },
  { name: 'Traumatología', IA: 55, Manual: 15 },
  { name: 'Med. General',  IA: 80, Manual: 22 },
];

export default function Reportes() {
  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Métricas de Impacto Operativo e IA</h2>
          <p className="section-subtitle">
            KPIs estratégicos de performance del Agente de Voz (Retell AI / Vapi) y Latencias.
          </p>
        </div>
      </div>

      {/* FIX: 3 columnas explícitas para los 3 KPI cards */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-card--blue">
          <span className="kpi-label">Latencia Media Conversacional</span>
          <span className="kpi-value">1.38 s</span>
        </div>
        <div className="kpi-card kpi-card--green">
          <span className="kpi-label">Precisión de Intenciones (NER)</span>
          <span className="kpi-value" style={{ color: "#28a745" }}>89.4%</span>
        </div>
        <div className="kpi-card kpi-card--yellow">
          <span className="kpi-label">Tasa de Descongestionamiento</span>
          <span className="kpi-value" style={{ color: "#d68910" }}>74.2%</span>
        </div>
      </div>

      {/* Gráficas en 2 columnas */}
      <div className="charts-grid">
        <div className="chart-card">
          <h4 className="chart-title">Monitoreo de Latencia de Voz (Meta &lt; 2s)</h4>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={datosLatencia}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis label={{ value: 'Segundos', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="latencia"
                stroke="var(--primary-action)"
                strokeWidth={3}
                name="Latencia (s)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h4 className="chart-title">Citas Agendadas por Canal e Inyección MCP</h4>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={datosEficiencia}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="IA"     fill="var(--primary-action)" name="Agente de Voz" />
              <Bar dataKey="Manual" fill="#b0bec5"               name="Presencial/Manual" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}