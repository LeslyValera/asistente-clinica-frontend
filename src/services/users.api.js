import { CONFIG } from '../config/api.config';
import { fetchBase } from './http-client';

export const usersApi = {
  async getUsuarios() {
    const data = await fetchBase(CONFIG.ENDPOINTS.USUARIOS);
    return Array.isArray(data) ? data : [];
  },

  async crearUsuario(payload) {
    return fetchBase(CONFIG.ENDPOINTS.USUARIOS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async editarUsuario(id, payload) {
    return fetchBase(`${CONFIG.ENDPOINTS.USUARIOS}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async eliminarUsuario(id) {
    return fetchBase(`${CONFIG.ENDPOINTS.USUARIOS}/${id}`, {
      method: 'DELETE',
    });
  },

  async resetPasswordUsuario(id, nuevaPassword) {
    return fetchBase(`${CONFIG.ENDPOINTS.USUARIOS}/${id}/reset-password`, {
      method: 'PATCH',
      body: JSON.stringify({ nueva_password: nuevaPassword }),
    });
  },

  async reemplazarPasswordDeveloper(nuevaPassword) {
    return fetchBase(CONFIG.ENDPOINTS.REEMPLAZAR_PASSWORD_DEV, {
      method: 'PATCH',
      body: JSON.stringify({ nueva_password: nuevaPassword }),
    });
  },

  async cambiarPasswordPropia(passwordActual, nuevaPassword) {
    return fetchBase(CONFIG.ENDPOINTS.CAMBIAR_PASSWORD, {
      method: 'PATCH',
      body: JSON.stringify({ password_actual: passwordActual, nueva_password: nuevaPassword }),
    });
  },
};
