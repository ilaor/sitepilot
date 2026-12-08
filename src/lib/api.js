// ============================================================
// Cliente de la API de SitePilot (backend Express en /api)
// En local Vite reenvía /api al backend de Docker (vite.config.js);
// en producción Apache lo sirve en el mismo dominio.
// El token JWT dura 15 min: si caduca se renueva una vez con la
// cookie httpOnly de refresco y se repite la petición.
// ============================================================

const BASE = '/api';
const STORAGE_KEY = 'sitepilot.session';

let session = null;
try {
  session = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || null;
} catch {
  session = null;
}

const save = (next) => {
  session = next;
  if (next) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  else sessionStorage.removeItem(STORAGE_KEY);
};

export const getSession = () => session;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// El backend devuelve el error en `msg` (texto u objeto de jsonwebtoken) o en `errors` (express-validator)
const messageFrom = (body, fallback) => {
  if (!body) return fallback;
  if (typeof body.msg === 'string') return body.msg;
  if (body.errors) {
    const first = Object.values(body.errors)[0];
    if (first && first.msg) return first.msg;
  }
  return fallback;
};

const isTokenError = (status, body) =>
  status === 401 ||
  (status === 400 && body && body.msg && typeof body.msg === 'object' && /Token|JsonWebToken/.test(body.msg.name || ''));

const raw = async (path, { method = 'GET', body, token } = {}) => {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['x-token'] = token;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    credentials: 'same-origin',
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, ok: res.ok && (!data || data.ok !== false), data };
};

let refreshing = null;
const refreshToken = () => {
  if (!refreshing) {
    refreshing = raw('/auth/refresh', { method: 'POST' })
      .then((r) => {
        if (!r.ok || !r.data?.token) throw new ApiError('La sesión ha caducado. Vuelve a iniciar sesión.', 401);
        save({ ...session, token: r.data.token });
        return r.data.token;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

let onExpired = () => {};
export const setOnSessionExpired = (fn) => {
  onExpired = fn;
};

export const request = async (path, opts = {}) => {
  let r = await raw(path, { ...opts, token: session?.token });
  if (!r.ok && session && isTokenError(r.status, r.data)) {
    try {
      const token = await refreshToken();
      r = await raw(path, { ...opts, token });
    } catch (e) {
      save(null);
      onExpired();
      throw e;
    }
  }
  if (!r.ok) throw new ApiError(messageFrom(r.data, 'No se ha podido completar la operación.'), r.status);
  return r.data?.result ?? r.data;
};

// ---------------- Autenticación ----------------
export const login = async (email, contrasena) => {
  const r = await raw('/auth/login', { method: 'POST', body: { email, contrasena } });
  if (!r.ok || !r.data?.token) {
    throw new ApiError(
      r.status === 429 ? messageFrom(r.data, 'Demasiados intentos.') : 'Correo o contraseña incorrectos.',
      r.status
    );
  }
  save({ token: r.data.token, user: r.data.usuario });
  return r.data.usuario;
};

export const logout = async () => {
  try {
    if (session) await raw('/auth/logout', { token: session.token });
  } finally {
    save(null);
  }
};

// ---------------- Recursos ----------------
export const api = {
  folders: () => request('/folders'),
  createFolder: (nombre) => request('/folders', { method: 'POST', body: { nombre } }),
  renameFolder: (id, nombre) => request(`/folders/${id}`, { method: 'PUT', body: { nombre } }),
  deleteFolder: (id) => request(`/folders/${id}`, { method: 'DELETE' }),

  myBuildings: () => request('/buildings/mine'),
  createBuilding: (data) => request('/buildings/mine', { method: 'POST', body: data }),
  setTechnicians: (id, technician_ids) => request(`/buildings/${id}/technicians`, { method: 'PUT', body: { technician_ids } }),

  technicians: () => request('/technicians'),
  createTechnician: (data) => request('/technicians', { method: 'POST', body: data }),

  buildingIncidents: (id) => request(`/incidents/building/${id}`),
  updateIncident: (id, data) => request(`/incidents/${id}`, { method: 'PUT', body: data })
};
