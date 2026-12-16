import type { AuthMode, AuthUser, StaticCredentials } from "@/types/auth.types";

const STATIC_SESSION_KEY = "license_platform_static_session";
const BACKEND_TOKEN_KEY = "license_platform_backend_token";
const BACKEND_USER_KEY = "license_platform_backend_user";

/**
 * Local development dummy credentials matching keycloak/realm-export.json.
 * Used only when VITE_AUTH_MODE=static AND VITE_API_BASE is empty.
 */
export const STATIC_DEMO_CREDENTIALS = {
  username: "admin.user",
  password: "DevPass!2026",
} as const;

const STATIC_DEMO_USER: AuthUser = {
  id: "static-admin-001",
  username: STATIC_DEMO_CREDENTIALS.username,
  name: "Alex Mercer",
  email: "admin.user@license-platform.local",
  roles: ["platform-admin"],
};

export function getAuthMode(): AuthMode {
  return import.meta.env.VITE_AUTH_MODE === "keycloak" ? "keycloak" : "static";
}

export function getStaticSessionUser(): AuthUser | null {
  try {
    return sessionStorage.getItem(STATIC_SESSION_KEY) === "1" ? STATIC_DEMO_USER : null;
  } catch {
    return null;
  }
}

export function signInStatic(credentials: StaticCredentials): AuthUser | null {
  const valid =
    credentials.username.trim() === STATIC_DEMO_CREDENTIALS.username &&
    credentials.password === STATIC_DEMO_CREDENTIALS.password;

  if (!valid) {
    return null;
  }

  try {
    sessionStorage.setItem(STATIC_SESSION_KEY, "1");
  } catch {
    // Ignore storage failures in restricted contexts
  }
  return STATIC_DEMO_USER;
}

export function signOutStatic(): void {
  try {
    sessionStorage.removeItem(STATIC_SESSION_KEY);
    sessionStorage.removeItem(BACKEND_TOKEN_KEY);
    sessionStorage.removeItem(BACKEND_USER_KEY);
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

export function getBackendSession(): { token: string; user: AuthUser } | null {
  try {
    const token = sessionStorage.getItem(BACKEND_TOKEN_KEY);
    const rawUser = sessionStorage.getItem(BACKEND_USER_KEY);
    if (!token || !rawUser) return null;
    return { token, user: JSON.parse(rawUser) as AuthUser };
  } catch {
    return null;
  }
}

export function saveBackendSession(token: string, user: AuthUser): void {
  try {
    sessionStorage.setItem(BACKEND_TOKEN_KEY, token);
    sessionStorage.setItem(BACKEND_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage failures
  }
}

export async function loginWithBackend(
  apiBase: string,
  email: string,
  password: string,
): Promise<{ token: string; user: AuthUser }> {
  const res = await fetch(`${apiBase}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || "Invalid email or password");
  }

  const data = (await res.json()) as {
    token: string;
    admin: { id: string; email: string; name: string | null };
  };

  const user: AuthUser = {
    id: data.admin.id,
    username: data.admin.email,
    name: data.admin.name || data.admin.email,
    email: data.admin.email,
    roles: ["platform-admin"],
  };

  saveBackendSession(data.token, user);
  return { token: data.token, user };
}
