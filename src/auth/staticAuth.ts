import type { AuthMode, AuthUser, StaticCredentials } from "@/types/auth.types";

const STATIC_SESSION_KEY = "license_platform_static_session";

/**
 * Local development dummy credentials matching keycloak/realm-export.json.
 * Used only when VITE_AUTH_MODE=static.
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
  } catch {
    // Ignore storage failures in restricted contexts
  }
}
