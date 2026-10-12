import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const reassignmentApi = {
  async getMedicosReasignacion() {
    const data = await fetchBase(`${CONFIG.ENDPOINTS.REASIGNACION}/medicos`);
    return Array.isArray(data) ? data : [];
  },

  async getCitasAfectadas(idMedico = null) {
    const query = idMedico ? `?id_medico=${encodeURIComponent(idMedico)}` : '';
    const data = await fetchBase(`${CONFIG.ENDPOINTS.REASIGNACION}/afectadas${query}`);
    return Array.isArray(data) ? data : [];
  },

  async getPendientesReasignacion() {
    const data = await fetchBase(`${CONFIG.ENDPOINTS.REASIGNACION}/pendientes`);
    return Array.isArray(data) ? data : [];
  },

  async enviarAReasignacion(idCita) {
    return fetchBase(`${CONFIG.ENDPOINTS.REASIGNACION}/citas/${idCita}/enviar`, { method: 'POST' });
  },

  async enviarTodasAReasignacion(idMedico) {
    return fetchBase(`${CONFIG.ENDPOINTS.REASIGNACION}/medicos/${idMedico}/enviar-todas`, { method: 'POST' });
  },

  async asignarReasignacion(idCita, payload) {
    return fetchBase(`${CONFIG.ENDPOINTS.REASIGNACION}/citas/${idCita}/asignar`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async cancelarPorClinica(idCita) {
    return fetchBase(`${CONFIG.ENDPOINTS.REASIGNACION}/citas/${idCita}/cancelar`, { method: 'POST' });
  },
};
