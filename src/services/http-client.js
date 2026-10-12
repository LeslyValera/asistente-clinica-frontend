import { CONFIG } from '../config/api.config';

let currentAccessToken = null;
let alSesionInvalida = null;

export function setAuthToken(token) {
  currentAccessToken = token;
}

export function setOnSesionInvalida(callback) {
  alSesionInvalida = callback;
}

export async function fetchBase(path, opts = {}) {
  const url = `${CONFIG.BASE_URL}${path}`;
  const tokenEnviado = currentAccessToken;
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(tokenEnviado ? { Authorization: `Bearer ${tokenEnviado}` } : {}),
    ...(opts.headers || {}),
  };

  const response = await fetch(url, { ...opts, headers });

  if (response.status === 401 && tokenEnviado && tokenEnviado === currentAccessToken && alSesionInvalida) {
    alSesionInvalida();
  }

  if (!response.ok) {
    let msg =
      response.status === 404
        ? 'El servidor no reconoce esta operación (404). Reinicia o actualiza el backend para cargar los últimos cambios.'
        : `Error ${response.status}: ${response.statusText}`;
    const errBody = await response.json().catch(() => null);
    msg = errBody?.error || errBody?.message || msg;
    throw new Error(msg);
  }

  if (response.status === 204) return null;
  return response.json();
}

export async function verificarConexion() {
  try {
    await fetch(`${CONFIG.BASE_URL}/health`, { method: 'GET', signal: AbortSignal.timeout(4000) });
    return true;
  } catch {
    return false;
  }
}
