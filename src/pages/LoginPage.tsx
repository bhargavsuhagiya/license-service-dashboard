import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, KeyRound, Lock, LogIn } from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import { STATIC_DEMO_CREDENTIALS } from "@/auth/staticAuth";
import { isApiConfigured } from "@/lib/api";
import { APP_ROUTES } from "@/routes/navigation";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { TrustGridLogo } from "@/components/common/TrustGridLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LoginPage() {
  const { mode, isAuthenticated, isLoading, error, login, loginWithCredentials, clearError } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const apiEnabled = isApiConfigured();

  const [username, setUsername] = useState<string>(
    apiEnabled ? "" : STATIC_DEMO_CREDENTIALS.username,
  );
  const [password, setPassword] = useState<string>(
    apiEnabled ? "" : STATIC_DEMO_CREDENTIALS.password,
  );
  const [submitting, setSubmitting] = useState(false);

  const fromState = location.state as { from?: { pathname?: string } } | null;
  const redirectTarget = fromState?.from?.pathname || APP_ROUTES.dashboard;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner label="Checking existing session..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  async function handleCredentialSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearError();
    setSubmitting(true);
    try {
      const ok = await loginWithCredentials({ username, password });
      if (ok) {
        navigate(redirectTarget, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-sidebar p-2.5 shadow-sm">
            <TrustGridLogo className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            TrustGrid License Management Platform
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === "keycloak"
              ? "Sign in with your corporate single sign-on credentials."
              : apiEnabled
                ? "Sign in with your license-service-backend admin account."
                : "Sign in with the local development administrator credentials."}
          </p>
        </div>

        <Card className="border-border shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-base">
              {mode === "keycloak" ? "Single Sign-On" : "Administrator Sign In"}
            </CardTitle>
            <CardDescription>
              {mode === "keycloak"
                ? "Authentication is managed exclusively through Keycloak (OIDC PKCE S256)."
                : apiEnabled
                  ? "Authenticates against POST /auth/login on license-service-backend."
                  : "Static development mode is active (VITE_API_BASE is unset)."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-xs text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1">
                  <p className="font-medium">Authentication Error</p>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {mode === "static" ? (
              <form onSubmit={(e) => void handleCredentialSubmit(e)} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-username" className="text-sm font-medium text-foreground">
                    {apiEnabled ? "Admin Email" : "Username"}
                  </label>
                  <Input
                    id="login-username"
                    type={apiEnabled ? "email" : "text"}
                    autoComplete="username"
                    placeholder={apiEnabled ? "bhargavs@trustgrid.com" : "admin.user"}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="login-password" className="text-sm font-medium text-foreground">
                    Password
                  </label>
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                {!apiEnabled && (
                  <div className="rounded-md border border-border bg-background px-3 py-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Dummy Credentials:</span>{" "}
                    <code>{STATIC_DEMO_CREDENTIALS.username}</code> /{" "}
                    <code>{STATIC_DEMO_CREDENTIALS.password}</code>
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={submitting || !username || !password}
                >
                  <LogIn className="h-4 w-4" />
                  {submitting ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            ) : (
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  clearError();
                  void login(redirectTarget);
                }}
              >
                <KeyRound className="h-4 w-4" />
                Sign in with Keycloak
              </Button>
            )}

            <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-muted-foreground">
              <Lock className="h-3.5 w-3.5" />
              <span>Access restricted to authorized administrators</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
