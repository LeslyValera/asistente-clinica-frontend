import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const specialtiesApi = {
  async getEspecialidades({ incluirInactivas = false } = {}) {
    const query = incluirInactivas ? '?incluir_inactivas=1' : '';
    const data = await fetchBase(`${CONFIG.ENDPOINTS.ESPECIALIDADES}${query}`);
    return Array.isArray(data) ? data : (data?.data ?? []);
  },

  async getEspecialidadesGestion({ estado = 'activas', q = '' } = {}) {
    const params = new URLSearchParams({ estado });
    if (q.trim()) params.set('q', q.trim());
    const data = await fetchBase(`${CONFIG.ENDPOINTS.ESPECIALIDADES_GESTION}?${params}`);
    return Array.isArray(data) ? data : [];
  },

  async getImpactoEspecialidad(id) {
    return fetchBase(`${CONFIG.ENDPOINTS.ESPECIALIDADES_GESTION}/${id}/impacto`);
  },

  async crearEspecialidad(payload) {
    return fetchBase(CONFIG.ENDPOINTS.ESPECIALIDADES_GESTION, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async editarEspecialidad(id, payload) {
    return fetchBase(`${CONFIG.ENDPOINTS.ESPECIALIDADES_GESTION}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async inhabilitarEspecialidad(id, fechaFinAtencion = null) {
    return fetchBase(`${CONFIG.ENDPOINTS.ESPECIALIDADES_GESTION}/${id}/inhabilitar`, {
      method: 'PATCH',
      body: JSON.stringify({ fecha_fin_atencion: fechaFinAtencion || null }),
    });
  },

  async rehabilitarEspecialidad(id) {
    return fetchBase(`${CONFIG.ENDPOINTS.ESPECIALIDADES_GESTION}/${id}/rehabilitar`, { method: 'PATCH' });
  },
};
