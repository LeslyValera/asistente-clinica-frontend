import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const privacyApi = {
  async getPrivacidadGestion() {
    return fetchBase(CONFIG.ENDPOINTS.PRIVACIDAD_GESTION);
  },

  async guardarBorradorPrivacidad(payload) {
    return fetchBase(`${CONFIG.ENDPOINTS.PRIVACIDAD_GESTION}/borrador`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async publicarPrivacidad() {
    return fetchBase(`${CONFIG.ENDPOINTS.PRIVACIDAD_GESTION}/publicar`, { method: 'POST' });
  },

  async getVersionPrivacidad(version) {
    return fetchBase(`${CONFIG.ENDPOINTS.PRIVACIDAD_GESTION}/versiones/${encodeURIComponent(version)}`);
  },
};
