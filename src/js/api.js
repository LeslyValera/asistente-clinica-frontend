import { CONFIG } from './config';

export const API = {
  async fetchBase(path, opts = {}) {
    const url = `${CONFIG.BASE_URL}${path}`;
    console.log(`[API] ${opts.method || "GET"} ${url}`, opts.body || "");

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(opts.headers || {}),
      },
      ...opts,
    });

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

  async patchCita(id, body) {
    return await this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  async getMedicos() {
    const data = await this.fetchBase(CONFIG.ENDPOINTS.MEDICOS);
    return Array.isArray(data) ? data : (data?.data ?? data?.medicos ?? []);
  },

  async verificarConexion() {
    try {
      await fetch(`${CONFIG.BASE_URL}/health`, {
        method: "GET",
        signal: AbortSignal.timeout(4000),
      });
      return true;
    } catch (_) {
      return false;
    }
  }
};