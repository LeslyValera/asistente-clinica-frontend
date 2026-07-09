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
      } catch {
        // cuerpo de error no es JSON; se mantiene el mensaje por defecto
      }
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

  async rechazarCarta(id, motivoRechazo) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/rechazar-carta`, {
      method: 'PATCH',
      body: JSON.stringify({ motivo_rechazo: motivoRechazo }),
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

  async getEspecialidades() {
    const data = await this.fetchBase(CONFIG.ENDPOINTS.ESPECIALIDADES);
    return Array.isArray(data) ? data : (data?.data ?? []);
  },

  async validarPaciente(documento, tipoDocumento = 'DNI') {
    return this.fetchBase(CONFIG.ENDPOINTS.VALIDAR_PACIENTE, {
      method: 'POST',
      body: JSON.stringify({ dni: documento, tipo_documento: tipoDocumento }),
    });
  },

  async registrarCitaManual(payload) {
    return this.fetchBase(CONFIG.ENDPOINTS.REGISTRAR_MANUAL, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getReportes() {
    return this.fetchBase(CONFIG.ENDPOINTS.REPORTES);
  },

  async getMedicos(especialidad = null) {
    const query = especialidad ? `?especialidad=${encodeURIComponent(especialidad)}` : '';
    const data = await this.fetchBase(`${CONFIG.ENDPOINTS.MEDICOS}${query}`);
    return Array.isArray(data) ? data : (data?.data ?? data?.medicos ?? []);
  },

  async getLogs() {
    const data = await this.fetchBase(CONFIG.ENDPOINTS.LOGS);
    return Array.isArray(data) ? data : [];
  },

  // --- Usuarios CRUD ---
  async getUsuarios() {
    const data = await this.fetchBase(CONFIG.ENDPOINTS.USUARIOS);
    return Array.isArray(data) ? data : [];
  },

  async crearUsuario(payload) {
    return this.fetchBase(CONFIG.ENDPOINTS.USUARIOS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async editarUsuario(id, payload) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.USUARIOS}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async eliminarUsuario(id) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.USUARIOS}/${id}`, {
      method: 'DELETE',
    });
  },

  async resetPasswordUsuario(id, nuevaPassword) {
    return this.fetchBase(`${CONFIG.ENDPOINTS.USUARIOS}/${id}/reset-password`, {
      method: 'PATCH',
      body: JSON.stringify({ nueva_password: nuevaPassword }),
    });
  },

  async reemplazarPasswordDeveloper(nuevaPassword) {
    return this.fetchBase(CONFIG.ENDPOINTS.REEMPLAZAR_PASSWORD_DEV, {
      method: 'PATCH',
      body: JSON.stringify({ nueva_password: nuevaPassword }),
    });
  },

  async getWhatsAppMetrics() {
    return this.fetchBase(CONFIG.ENDPOINTS.WHATSAPP_METRICS);
  },

  async cambiarPasswordPropia(passwordActual, nuevaPassword) {
    return this.fetchBase(CONFIG.ENDPOINTS.CAMBIAR_PASSWORD, {
      method: 'PATCH',
      body: JSON.stringify({ password_actual: passwordActual, nueva_password: nuevaPassword }),
    });
  },

  async verificarConexion() {
    try {
      await fetch(`${CONFIG.BASE_URL}/health`, { method: 'GET', signal: AbortSignal.timeout(4000) });
      return true;
    } catch {
      return false;
    }
  },
};
