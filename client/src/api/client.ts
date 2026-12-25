import axios from "axios";

const TOKEN_KEY = "access_token";
export const SESSION_ENDED = "session-ended";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

/** Where the API is. Empty means the same address as the client. */
const API_ORIGIN = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");

/** Pictures are stored as /api/uploads/…, which only resolves on the API's own address. */
export const assetUrl = (path: string) => (path.startsWith("/api/") ? API_ORIGIN + path : path);

const api = axios.create({ baseURL: `${API_ORIGIN}/api` });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  // A 401 while holding a token means it expired or was revoked.
  if (axios.isAxiosError(error) && error.response?.status === 401 && getToken()) {
    clearToken();
    window.dispatchEvent(new Event(SESSION_ENDED));
  }
  return Promise.reject(error);
});

/** The server's explanation if it gave one, otherwise something useful. */
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (!error.response || error.response.status >= 502) {
      return "Can't reach the server. Check that it's running and try again.";
    }
  }
  return "Something went wrong. Try again.";
}

export default api;
