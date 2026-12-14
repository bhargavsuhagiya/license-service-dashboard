import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { fetchMe, getToken, type AdminView } from "@/lib/auth";

type State = { status: "loading" } | { status: "authed"; admin: AdminView } | { status: "anon" };

/**
 * Route guard: validates the stored token against GET /auth/me on mount.
 * - loading  -> spinner
 * - authed   -> render children (the app), passing the admin down
 * - anon     -> redirect to /login
 */
export function RequireAuth({ children }: { children: (admin: AdminView) => React.ReactNode }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    if (!getToken()) {
      setState({ status: "anon" });
      return;
    }
    fetchMe()
      .then((admin) => setState({ status: "authed", admin }))
      .catch(() => setState({ status: "anon" }));
  }, []);

  if (state.status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }
  if (state.status === "anon") return <Navigate to="/login" replace />;
  return <>{children(state.admin)}</>;
}
