import { useState, useEffect } from 'react';
import { API } from '../js/api';
import {
  MessageSquare, Phone, Clock, ArrowDownCircle, ArrowUpCircle,
  RefreshCw, Loader2, Users, Zap, Search
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function WhatsAppMetrics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPhone, setSelectedPhone] = useState(null);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await API.getWhatsAppMetrics();
      setData(res);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-module" style={{ textAlign: 'center', padding: '3rem' }}>
        <Loader2 size={32} className="icon-spin" />
        <p>Cargando métricas de WhatsApp...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-module">
        <div className="info-banner info-banner--warning">{error}</div>
        <button className="btn btn--primary" onClick={fetchData} style={{ marginTop: '1rem' }}>
          <RefreshCw size={14} /> Reintentar
        </button>
      </div>
    );
  }

  const r = data?.resumen || {};
  const porNumero = data?.porNumero || [];
  const recientes = data?.recientes || [];
  const tiemposHora = (data?.tiemposHora || []).map(h => ({
    hora: `${String(h.hora).padStart(2, '0')}:00`,
    total: parseInt(h.total)
  }));

  const filteredRecientes = selectedPhone
    ? recientes.filter(m => m.telefono === selectedPhone)
    : search
    ? recientes.filter(m => m.telefono.includes(search) || (m.mensaje || '').toLowerCase().includes(search.toLowerCase()))
    : recientes;

  const formatMs = (ms) => {
    if (!ms) return '—';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatFecha = (f) => {
    if (!f) return '—';
    const d = new Date(f);
    return d.toLocaleString('es-PE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="dashboard-module">
      <div className="section-header">
        <div>
          <h2 className="section-title">Métricas de WhatsApp</h2>
          <p className="section-subtitle">Tiempos de respuesta, logs por número e interacciones.</p>
        </div>
        <div className="section-header__actions">
          <button className="btn btn--ghost btn--sm" onClick={fetchData}>
            <RefreshCw size={14} /> Actualizar
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card kpi-card--blue">
          <MessageSquare size={20} />
          <div>
            <div className="kpi-value">{parseInt(r.total_in || 0) + parseInt(r.total_out || 0)}</div>
            <div className="kpi-label">Mensajes Totales</div>
            <div className="kpi-sub">
              <ArrowDownCircle size={12} /> {r.total_in || 0} IN · <ArrowUpCircle size={12} /> {r.total_out || 0} OUT
            </div>
          </div>
        </div>
        <div className="kpi-card kpi-card--green">
          <Clock size={20} />
          <div>
            <div className="kpi-value">{formatMs(r.avg_response_ms)}</div>
            <div className="kpi-label">Tiempo Promedio Respuesta</div>
            <div className="kpi-sub">Máx: {formatMs(r.max_response_ms)}</div>
          </div>
        </div>
        <div className="kpi-card kpi-card--yellow">
          <Users size={20} />
          <div>
            <div className="kpi-value">{r.numeros_unicos || 0}</div>
            <div className="kpi-label">Números Únicos</div>
          </div>
        </div>
        <div className="kpi-card">
          <Zap size={20} />
          <div>
            <div className="kpi-value">{r.mensajes_24h || 0}</div>
            <div className="kpi-label">Mensajes (24h)</div>
          </div>
        </div>
      </div>

      <div className="charts-grid" style={{ marginTop: '1.5rem' }}>
        <div className="chart-card">
          <h3 className="chart-title">Mensajes Entrantes por Hora del Día</h3>
          {tiemposHora.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={tiemposHora}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="hora" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="total" fill="#038c9d" radius={[4, 4, 0, 0]} name="Mensajes" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>Sin datos aún</p>
          )}
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Interacciones por Número</h3>
          <div style={{ maxHeight: 250, overflowY: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Teléfono</th><th>IN</th><th>OUT</th><th>Avg. Resp.</th><th>Última</th>
                </tr>
              </thead>
              <tbody>
                {porNumero.map(n => (
                  <tr
                    key={n.telefono}
                    style={{ cursor: 'pointer', background: selectedPhone === n.telefono ? 'rgba(3,140,157,0.08)' : undefined }}
                    onClick={() => setSelectedPhone(selectedPhone === n.telefono ? null : n.telefono)}
                  >
                    <td><Phone size={12} /> {n.telefono}</td>
                    <td>{n.msgs_in}</td>
                    <td>{n.msgs_out}</td>
                    <td>{formatMs(n.avg_ms)}</td>
                    <td>{formatFecha(n.ultima_interaccion)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '0.75rem' }}>
          <h3 className="chart-title" style={{ margin: 0 }}>
            Logs Recientes
            {selectedPhone && (
              <span style={{ fontSize: '0.8rem', fontWeight: 400, marginLeft: 8 }}>
                Filtrando: {selectedPhone}
                <button className="btn btn--ghost btn--sm" onClick={() => setSelectedPhone(null)} style={{ marginLeft: 4, padding: '2px 6px' }}>✕</button>
              </span>
            )}
          </h3>
          {!selectedPhone && (
            <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'rgba(73,72,72,0.4)' }} />
              <input
                className="form-input"
                placeholder="Buscar por teléfono o mensaje..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 32 }}
              />
            </div>
          )}
        </div>
        <div className="table-wrapper" style={{ maxHeight: 400, overflowY: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha</th><th>Teléfono</th><th>Dir.</th><th>Mensaje</th><th>Paso</th><th>Resp. ms</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecientes.map(m => (
                <tr key={m.id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem' }}>{formatFecha(m.fecha)}</td>
                  <td><Phone size={11} /> {m.telefono}</td>
                  <td>
                    <span className={`level-badge ${m.direccion === 'IN' ? 'level-badge--info' : 'level-badge--success'}`}>
                      {m.direccion === 'IN' ? '↓ IN' : '↑ OUT'}
                    </span>
                  </td>
                  <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {m.mensaje || '—'}
                  </td>
                  <td style={{ fontSize: '0.75rem' }}>{m.paso_sesion || '—'}</td>
                  <td>{m.tiempo_respuesta_ms ? formatMs(m.tiempo_respuesta_ms) : '—'}</td>
                </tr>
              ))}
              {filteredRecientes.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>Sin mensajes registrados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
