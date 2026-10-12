import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const appointmentsApi = {
  async getCitas(estado) {
    const data = await fetchBase(`${CONFIG.ENDPOINTS.CITAS}?estado=${estado}`);
    return Array.isArray(data) ? data : (data?.data ?? data?.citas ?? []);
  },

  async coordinarCita(id, body) {
    return fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/coordinar`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },

  async aprobarCartaSeguro(id, numeroAutorizacion) {
    return fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/aprobar-carta`, {
      method: 'PATCH',
      body: JSON.stringify({ numero_autorizacion: numeroAutorizacion }),
    });
  },

  async rechazarCarta(id, motivoRechazo) {
    return fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/rechazar-carta`, {
      method: 'PATCH',
      body: JSON.stringify({ motivo_rechazo: motivoRechazo }),
    });
  },

  async marcarAtendido(id) {
    return fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/marcar-atendido`, { method: 'PATCH' });
  },

  async marcarNoAsistio(id) {
    return fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/marcar-no-asistio`, { method: 'PATCH' });
  },

  async confirmarPagoPresencial(id) {
    return fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}/confirmar-pago-presencial`, { method: 'PATCH' });
  },

  async editarCita(id, body) {
    return fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  async eliminarCita(id, motivo) {
    return fetchBase(`${CONFIG.ENDPOINTS.CITAS}/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({ motivo }),
    });
  },

  async validarPaciente(documento, tipoDocumento = 'DNI') {
    return fetchBase(CONFIG.ENDPOINTS.VALIDAR_PACIENTE, {
      method: 'POST',
      body: JSON.stringify({ dni: documento, tipo_documento: tipoDocumento }),
    });
  },

  async registrarCitaManual(payload) {
    return fetchBase(CONFIG.ENDPOINTS.REGISTRAR_MANUAL, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
