import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const doctorsApi = {
  async getMedicos(especialidad = null) {
    const query = especialidad ? `?especialidad=${encodeURIComponent(especialidad)}` : '';
    const data = await fetchBase(`${CONFIG.ENDPOINTS.MEDICOS}${query}`);
    return Array.isArray(data) ? data : (data?.data ?? data?.medicos ?? []);
  },

  async getMedicosGestion({ estado = 'activos', idEspecialidad = '', q = '' } = {}) {
    const params = new URLSearchParams({ estado });
    if (idEspecialidad) params.set('id_especialidad', idEspecialidad);
    if (q.trim()) params.set('q', q.trim());
    const data = await fetchBase(`${CONFIG.ENDPOINTS.MEDICOS_GESTION}?${params}`);
    return Array.isArray(data) ? data : [];
  },

  async crearMedico(payload) {
    return fetchBase(CONFIG.ENDPOINTS.MEDICOS_GESTION, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async editarMedico(id, payload) {
    return fetchBase(`${CONFIG.ENDPOINTS.MEDICOS_GESTION}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async contarCitasFuturasMedico(id) {
    const data = await fetchBase(`${CONFIG.ENDPOINTS.MEDICOS_GESTION}/${id}/citas-futuras`);
    return data?.total ?? 0;
  },

  async inhabilitarMedico(id) {
    return fetchBase(`${CONFIG.ENDPOINTS.MEDICOS_GESTION}/${id}/inhabilitar`, { method: 'PATCH' });
  },

  async rehabilitarMedico(id) {
    return fetchBase(`${CONFIG.ENDPOINTS.MEDICOS_GESTION}/${id}/rehabilitar`, { method: 'PATCH' });
  },
};
