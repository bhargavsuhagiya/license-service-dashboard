import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Route guard protecting all authenticated application routes.
 * Redirects unauthenticated users directly to Keycloak's hosted login page (PKCE S256).
 */
export function RequireAuth() {
  const { status, isAuthenticated, isLoading, error, login } = useAuth();
  const location = useLocation();
  const hasTriggeredRedirect = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const hasOAuthCallback = params.has("code") || params.has("error");
    if (status === "unauthenticated" && !hasOAuthCallback && !hasTriggeredRedirect.current) {
      hasTriggeredRedirect.current = true;
      void login(location.pathname);
    }
  }, [status, location.pathname, location.search, login]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner label="Verifying authentication session..." />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md border-border shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              <CardTitle>Authentication Unavailable</CardTitle>
            </div>
            <CardDescription>
              Unable to connect to the identity provider to verify your session.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <p className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}
            <Button
              className="w-full"
              onClick={() => {
                hasTriggeredRedirect.current = false;
                void login(location.pathname);
              }}
            >
              <RefreshCw className="h-4 w-4" />
              Retry Keycloak Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner label="Redirecting to Keycloak login..." />
      </div>
    );
  }

  return <Outlet />;
}
