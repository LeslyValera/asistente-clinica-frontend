import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const monitoringApi = {
  async getLogs() {
    const data = await fetchBase(CONFIG.ENDPOINTS.LOGS);
    return Array.isArray(data) ? data : [];
  },

  async getWhatsAppMetrics() {
    return fetchBase(CONFIG.ENDPOINTS.WHATSAPP_METRICS);
  },

  async getLogsSesiones({ desde, hasta, estado, limit, offset } = {}) {
    const params = new URLSearchParams();
    if (desde) params.set('desde', desde);
    if (hasta) params.set('hasta', hasta);
    if (estado) params.set('estado', estado);
    if (limit != null) params.set('limit', limit);
    if (offset != null) params.set('offset', offset);
    const query = params.toString();
    return fetchBase(`${CONFIG.ENDPOINTS.LOGS_SESIONES}${query ? `?${query}` : ''}`);
  },
};
