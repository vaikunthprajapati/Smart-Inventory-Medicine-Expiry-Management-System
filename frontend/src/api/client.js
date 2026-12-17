// Central HTTP client. All services go through request().
const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';
const KEY = 'pharmastock_token';
export const tokenStore = {
  get: () => localStorage.getItem(KEY),
  set: (t) => localStorage.setItem(KEY, t),
  clear: () => localStorage.removeItem(KEY),
};
export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}
export async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(BASE + path);
  if (params) Object.entries(params).forEach(([k, v]) => v != null && url.searchParams.set(k, v));
  const headers = { 'Content-Type': 'application/json' };
  if (tokenStore.get()) headers.Authorization = `Bearer ${tokenStore.get()}`;
  let res;
  try {
    res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running and the API URL is correct.', 0);
  }
  if (res.status === 401 && !path.includes('/auth/')) {
    tokenStore.clear();
    window.dispatchEvent(new Event('auth:expired'));
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.message || `Request failed (${res.status})`, res.status);
  return data;
}
