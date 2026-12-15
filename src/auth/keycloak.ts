import Keycloak, { type KeycloakConfig, type KeycloakTokenParsed } from "keycloak-js";
import type { AuthUser } from "@/types/auth.types";

interface KeycloakEnvConfig {
  url: string;
  realm: string;
  clientId: string;
}

function readKeycloakEnv(): KeycloakEnvConfig {
  const url = import.meta.env.VITE_KEYCLOAK_URL?.trim();
  const realm = import.meta.env.VITE_KEYCLOAK_REALM?.trim();
  const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID?.trim();

  if (!url || !realm || !clientId) {
    throw new Error(
      "Missing Keycloak environment variables. Ensure VITE_KEYCLOAK_URL, VITE_KEYCLOAK_REALM, and VITE_KEYCLOAK_CLIENT_ID are configured.",
    );
  }

  return { url, realm, clientId };
}

let keycloakInstance: Keycloak | null = null;
let initPromise: Promise<boolean> | null = null;

/**
 * Returns the singleton Keycloak client configured from Vite environment variables.
 */
export function getKeycloak(): Keycloak {
  if (!keycloakInstance) {
    const config: KeycloakConfig = readKeycloakEnv();
    keycloakInstance = new Keycloak(config);
  }
  return keycloakInstance;
}

/**
 * Initializes Keycloak once using Authorization Code flow + PKCE (S256).
 * Memoized so React 19 StrictMode double-mounts never re-initialize the instance.
 */
export function initKeycloak(): Promise<boolean> {
  if (!initPromise) {
    const kc = getKeycloak();
    initPromise = kc
      .init({
        onLoad: "check-sso",
        pkceMethod: "S256",
        checkLoginIframe: false,
        responseMode: "query",
      })
      .catch((err: unknown) => {
        // Allow retry if initialization failed (e.g., Keycloak was temporarily offline).
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
}

interface ExtendedTokenParsed extends KeycloakTokenParsed {
  preferred_username?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  email?: string;
}

/**
 * Maps Keycloak's parsed ID/access token claims into a typed application user.
 */
export function extractAuthUser(kc: Keycloak): AuthUser | null {
  if (!kc.authenticated || !kc.tokenParsed) {
    return null;
  }

  const claims = kc.tokenParsed as ExtendedTokenParsed;
  const fullName = [claims.given_name, claims.family_name].filter(Boolean).join(" ");
  const username = claims.preferred_username ?? claims.sub ?? "user";
  const displayName = claims.name || fullName || username;

  return {
    id: claims.sub ?? username,
    username,
    name: displayName,
    email: claims.email ?? "",
    roles: claims.realm_access?.roles ?? [],
  };
}
