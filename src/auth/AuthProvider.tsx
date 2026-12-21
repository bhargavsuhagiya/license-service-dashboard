import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AuthContext } from "@/auth/authContext";
import { extractAuthUser, getKeycloak, initKeycloak } from "@/auth/keycloak";
import { configureApiAuth } from "@/lib/api";
import type { AuthContextValue, AuthStatus, AuthUser } from "@/types/auth.types";

const TOKEN_MIN_VALIDITY_SECONDS = 60;
const TOKEN_REFRESH_INTERVAL_MS = 30_000;

function formatAuthError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === "object" && error !== null && "error_description" in error) {
    const desc = (error as { error_description?: unknown }).error_description;
    if (typeof desc === "string" && desc.length > 0) {
      return desc;
    }
  }
  return "Unable to reach the Keycloak authentication server.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("initializing");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(token);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    configureApiAuth({
      // Read the LIVE Keycloak token as the source of truth. tokenRef is only a React-state
      // mirror updated in an effect, which runs child-first — so on the first render after login
      // the DashboardPage's mount fetches fire BEFORE that effect, seeing a stale/null ref and
      // getting 401. Reading getKeycloak().token here avoids that ordering trap entirely; the ref
      // stays as a fallback for the brief window before Keycloak is initialized.
      getToken: () => {
        try {
          return getKeycloak().token ?? tokenRef.current;
        } catch {
          return tokenRef.current;
        }
      },
      onUnauthorized: () => {
        setError(
          "Backend API returned 401 Unauthorized. Ensure license-service-backend accepts Keycloak tokens.",
        );
      },
    });
  }, []);

  const syncSessionState = useCallback(() => {
    try {
      const kc = getKeycloak();
      if (kc.authenticated) {
        tokenRef.current = kc.token ?? null; // sync immediately, before any child effect runs
        setUser(extractAuthUser(kc));
        setToken(kc.token ?? null);
        setStatus("authenticated");
      } else {
        tokenRef.current = null;
        setUser(null);
        setToken(null);
        setStatus("unauthenticated");
      }
    } catch (err: unknown) {
      tokenRef.current = null;
      setUser(null);
      setToken(null);
      setError(formatAuthError(err));
      setStatus("error");
    }
  }, []);

  const refreshToken = useCallback(async (): Promise<boolean> => {
    try {
      const kc = getKeycloak();
      if (!kc.authenticated) {
        return false;
      }
      const refreshed = await kc.updateToken(TOKEN_MIN_VALIDITY_SECONDS);
      if (refreshed) {
        tokenRef.current = kc.token ?? null;
        setToken(kc.token ?? null);
        setUser(extractAuthUser(kc));
      }
      return true;
    } catch {
      tokenRef.current = null;
      setUser(null);
      setToken(null);
      setError("Your session has expired. Please sign in again.");
      setStatus("unauthenticated");
      return false;
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrapKeycloak() {
      try {
        const kc = getKeycloak();

        kc.onAuthSuccess = () => {
          if (!active) return;
          setError(null);
          syncSessionState();
        };

        kc.onAuthRefreshSuccess = () => {
          if (!active) return;
          syncSessionState();
        };

        kc.onAuthRefreshError = () => {
          if (!active) return;
          setUser(null);
          setToken(null);
          setError("Your session expired and could not be refreshed. Please sign in again.");
          setStatus("unauthenticated");
        };

        kc.onAuthLogout = () => {
          if (!active) return;
          setUser(null);
          setToken(null);
          setStatus("unauthenticated");
        };

        kc.onTokenExpired = () => {
          void refreshToken();
        };

        await initKeycloak();
        if (!active) return;
        syncSessionState();
      } catch (err: unknown) {
        if (!active) return;
        setUser(null);
        setToken(null);
        setError(formatAuthError(err));
        setStatus("error");
      }
    }

    void bootstrapKeycloak();

    return () => {
      active = false;
    };
  }, [refreshToken, syncSessionState]);

  useEffect(() => {
    if (status !== "authenticated") {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      void refreshToken();
    }, TOKEN_REFRESH_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [status, refreshToken]);

  const login = useCallback(async (redirectPath?: string) => {
    setError(null);
    try {
      const kc = getKeycloak();
      const url = redirectPath
        ? new URL(redirectPath, window.location.origin)
        : new URL("/dashboard", window.location.origin);
      // Strip stale OAuth callback params so they never nest inside redirect_uri.
      for (const param of ["code", "state", "session_state", "iss"]) {
        url.searchParams.delete(param);
      }
      await kc.login({ redirectUri: url.toString() });
    } catch (err: unknown) {
      setError(formatAuthError(err));
      setStatus("error");
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const kc = getKeycloak();
      await kc.logout({
        redirectUri: `${window.location.origin}/login`,
      });
    } catch (err: unknown) {
      setUser(null);
      setToken(null);
      setError(formatAuthError(err));
      setStatus("unauthenticated");
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: AuthContextValue = {
    status,
    isAuthenticated: status === "authenticated",
    isLoading: status === "initializing",
    user,
    token,
    error,
    login,
    logout,
    refreshToken,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
