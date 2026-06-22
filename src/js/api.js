import { CONFIG } from './config';

let currentAccessToken = null;

export const API = {
  setAuthToken(token) {
    currentAccessToken = token;
  },

  async fetchBase(path, opts = {}) {
    const url = `${CONFIG.BASE_URL}${path}`;
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(currentAccessToken ? { Authorization: `Bearer ${currentAccessToken}` } : {}),
      ...(opts.headers || {}),
    };

    const response = await fetch(url, { ...opts, headers });

    if (!response.ok) {
      let msg = `Error ${response.status}: ${response.statusText}`;
      try {
        const errBody = await response.json();
        msg = errBody.error || errBody.message || msg;
      } catch (_) {}
      throw new Error(msg);
    }

    if (response.status === 204) return null;
    return response.json();
  },

  async getCitas(estado) {
    const data = await this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}?estado=${estado}`);
    return Array.isArray(data) ? data : (data?.data ?? data?.citas ?? []);
  },

  async coordinarCita(id, body) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/coordinar`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },

  async aprobarCartaSeguro(id, numeroAutorizacion) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/aprobar-carta`, {
      method: 'PATCH',
      body: JSON.stringify({ numero_autorizacion: numeroAutorizacion }),
    });
  },

  async marcarAtendido(id) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/marcar-atendido`, { method: 'PATCH' });
  },

  async marcarNoAsistio(id) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/marcar-no-asistio`, { method: 'PATCH' });
  },

  async confirmarPagoPresencial(id) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/confirmar-pago-presencial`, { method: 'PATCH' });
  },

  async editarCita(id, body) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  async eliminarCita(id, motivo) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({ motivo }),
    });
  },

  async getMedicos() {
    const data = await this.fetchBase(CONFIG.ENDPOINTS.MEDICOS);
    return Array.isArray(data) ? data : (data?.data ?? data?.medicos ?? []);
  },

  async getLogs() {
    const data = await this.fetchBase(CONFIG.ENDPOINTS.LOGS);
    return Array.isArray(data) ? data : [];
  },

  async verificarConexion() {
    try {
      await fetch(`${CONFIG.BASE_URL}/health`, { method: 'GET', signal: AbortSignal.timeout(4000) });
      return true;
    } catch (_) {
      return false;
    }
  },
};