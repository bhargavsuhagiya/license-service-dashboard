import { Navigate } from "react-router-dom";
import { AlertCircle, KeyRound, Lock } from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import { APP_ROUTES } from "@/routes/navigation";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { TrustGridLogo } from "@/components/common/TrustGridLogo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LoginPage() {
  const { isAuthenticated, isLoading, error, login, clearError } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner label="Checking existing session..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={APP_ROUTES.dashboard} replace />;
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
            Sign in with your corporate single sign-on credentials.
          </p>
        </div>

        <Card className="border-border shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-base">Single Sign-On</CardTitle>
            <CardDescription>
              Authentication is managed exclusively through Keycloak (OIDC PKCE S256).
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

            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                clearError();
                void login(APP_ROUTES.dashboard);
              }}
            >
              <KeyRound className="h-4 w-4" />
              Sign in with Keycloak
            </Button>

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
