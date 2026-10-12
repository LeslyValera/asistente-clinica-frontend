import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const reportsApi = {
  async getReportes() {
    return fetchBase(CONFIG.ENDPOINTS.REPORTES);
  },

  async getBitacoraDueno({ desde, hasta, idEspecialidad = '' } = {}) {
    const params = new URLSearchParams();
    if (desde) params.set('desde', desde);
    if (hasta) params.set('hasta', hasta);
    if (idEspecialidad) params.set('id_especialidad', idEspecialidad);
    return fetchBase(`${CONFIG.ENDPOINTS.BITACORA_DUENO}?${params}`);
  },
};
