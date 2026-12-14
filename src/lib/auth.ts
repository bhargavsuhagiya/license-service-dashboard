/**
 * Admin session handling for the dashboard.
 * The JWT from POST /auth/login is kept in localStorage and sent as a Bearer token on every
 * Admin API call (see api.ts). There is no sign-up — accounts are created with the backend's
 * `npm run create-admin` CLI.
 */
const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:4000";
const TOKEN_KEY = "tg_license_token";

export interface AdminView {
  id: string;
  email: string;
  name: string | null;
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** Exchange email + password for a session token. Throws with the server message on failure. */
export async function login(email: string, password: string): Promise<AdminView> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || "login failed");
  }
  const data = (await res.json()) as { token: string; admin: AdminView };
  setToken(data.token);
  return data.admin;
}

/** Validate the current token and return the admin (used by the route guard on load). */
export async function fetchMe(): Promise<AdminView> {
  const token = getToken();
  if (!token) throw new Error("no session");
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("unauthorized");
  return ((await res.json()) as { admin: AdminView }).admin;
}

export function logout(): void {
  clearToken();
  window.location.href = "/login";
}
