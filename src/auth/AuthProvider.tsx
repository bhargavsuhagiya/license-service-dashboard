import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AuthContext } from "@/auth/authContext";
import { extractAuthUser, getKeycloak, initKeycloak } from "@/auth/keycloak";
import {
  getAuthMode,
  getBackendSession,
  getStaticSessionUser,
  loginWithBackend,
  signInStatic,
  signOutStatic,
} from "@/auth/staticAuth";
import { configureApiAuth, isApiConfigured } from "@/lib/api";
import type {
  AuthContextValue,
  AuthStatus,
  AuthUser,
  StaticCredentials,
} from "@/types/auth.types";

const API_BASE = import.meta.env.VITE_API_BASE?.trim() ?? "";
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
  return "Unable to reach the authentication server.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const mode = getAuthMode();
  const apiEnabled = isApiConfigured();

  const initialBackend = mode === "static" && apiEnabled ? getBackendSession() : null;
  const initialStaticUser = mode === "static" && !apiEnabled ? getStaticSessionUser() : null;

  const [status, setStatus] = useState<AuthStatus>(() => {
    if (mode === "static") {
      if (apiEnabled) {
        return initialBackend ? "authenticated" : "unauthenticated";
      }
      return initialStaticUser ? "authenticated" : "unauthenticated";
    }
    return "initializing";
  });

  const [user, setUser] = useState<AuthUser | null>(
    initialBackend?.user ?? initialStaticUser,
  );
  const [token, setToken] = useState<string | null>(
    initialBackend?.token ?? (initialStaticUser ? "static-dev-session" : null),
  );
  const [error, setError] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(token);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    configureApiAuth({
      getToken: () => tokenRef.current,
      onUnauthorized: () => {
        if (mode === "static") {
          signOutStatic();
        }
        setUser(null);
        setToken(null);
        setError("Your session expired or was rejected by the backend. Please sign in again.");
        setStatus("unauthenticated");
      },
    });
  }, [mode]);

  const syncSessionState = useCallback(() => {
    try {
      const kc = getKeycloak();
      if (kc.authenticated) {
        setUser(extractAuthUser(kc));
        setToken(kc.token ?? null);
        setStatus("authenticated");
      } else {
        setUser(null);
        setToken(null);
        setStatus("unauthenticated");
      }
    } catch (err: unknown) {
      setUser(null);
      setToken(null);
      setError(formatAuthError(err));
      setStatus("error");
    }
  }, []);

  const refreshToken = useCallback(async (): Promise<boolean> => {
    if (mode === "static") {
      return apiEnabled ? Boolean(getBackendSession()) : Boolean(getStaticSessionUser());
    }
    try {
      const kc = getKeycloak();
      if (!kc.authenticated) {
        return false;
      }
      const refreshed = await kc.updateToken(TOKEN_MIN_VALIDITY_SECONDS);
      if (refreshed) {
        setToken(kc.token ?? null);
        setUser(extractAuthUser(kc));
      }
      return true;
    } catch {
      setUser(null);
      setToken(null);
      setError("Your session has expired. Please sign in again.");
      setStatus("unauthenticated");
      return false;
    }
  }, [apiEnabled, mode]);

  useEffect(() => {
    if (mode !== "keycloak") {
      return undefined;
    }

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
  }, [mode, refreshToken, syncSessionState]);

  useEffect(() => {
    if (mode !== "keycloak" || status !== "authenticated") {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      void refreshToken();
    }, TOKEN_REFRESH_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [mode, status, refreshToken]);

  const login = useCallback(
    async (redirectPath?: string) => {
      if (mode === "static") {
        return;
      }
      setError(null);
      try {
        const kc = getKeycloak();
        const targetUrl = redirectPath
          ? new URL(redirectPath, window.location.origin).toString()
          : `${window.location.origin}/dashboard`;
        await kc.login({ redirectUri: targetUrl });
      } catch (err: unknown) {
        setError(formatAuthError(err));
        setStatus("error");
      }
    },
    [mode],
  );

  const loginWithCredentials = useCallback(
    async (credentials: StaticCredentials): Promise<boolean> => {
      setError(null);
      if (apiEnabled) {
        try {
          const session = await loginWithBackend(
            API_BASE,
            credentials.username,
            credentials.password,
          );
          setUser(session.user);
          setToken(session.token);
          setStatus("authenticated");
          return true;
        } catch (err: unknown) {
          setError(formatAuthError(err));
          return false;
        }
      }

      const authedUser = signInStatic(credentials);
      if (!authedUser) {
        setError("Invalid username or password. Use the configured local dummy credentials.");
        return false;
      }
      setUser(authedUser);
      setToken("static-dev-session");
      setStatus("authenticated");
      return true;
    },
    [apiEnabled],
  );

  const logout = useCallback(async () => {
    if (mode === "static") {
      signOutStatic();
      setUser(null);
      setToken(null);
      setError(null);
      setStatus("unauthenticated");
      return;
    }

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
  }, [mode]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: AuthContextValue = {
    mode,
    status,
    isAuthenticated: status === "authenticated",
    isLoading: status === "initializing",
    user,
    token,
    error,
    login,
    loginWithCredentials,
    logout,
    refreshToken,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
