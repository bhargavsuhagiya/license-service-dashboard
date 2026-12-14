export type AuthMode = "static" | "keycloak";

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email: string;
  roles: string[];
}

export type AuthStatus = "initializing" | "authenticated" | "unauthenticated" | "error";

export interface StaticCredentials {
  username: string;
  password: string;
}

export interface AuthContextValue {
  mode: AuthMode;
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  token: string | null;
  error: string | null;
  login: (redirectPath?: string) => Promise<void>;
  loginWithCredentials: (credentials: StaticCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
  clearError: () => void;
}
