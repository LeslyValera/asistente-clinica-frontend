import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const pendingRequestsApi = {
  async getSolicitudesPendientes({ estado = '', idEspecialidad = '' } = {}) {
    const params = new URLSearchParams();
    if (estado) params.set('estado', estado);
    if (idEspecialidad) params.set('id_especialidad', idEspecialidad);
    const query = params.toString();
    return fetchBase(`${CONFIG.ENDPOINTS.SOLICITUDES_PENDIENTES}${query ? `?${query}` : ''}`);
  },

  async actualizarSolicitud(id, payload) {
    return fetchBase(`${CONFIG.ENDPOINTS.SOLICITUDES_PENDIENTES}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
