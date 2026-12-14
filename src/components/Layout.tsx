import { NavLink, Outlet } from "react-router-dom";
import { KeyRound, Users, ScrollText, ShieldCheck, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout, type AdminView } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/audit", label: "Audit log", icon: ScrollText },
];

/** App shell: fixed sidebar (with the signed-in admin + logout) + routed content area. */
export function Layout({ admin }: { admin: AdminView }) {
  return (
    <div className="min-h-screen flex bg-muted/30">
      <aside className="w-60 shrink-0 border-r bg-background flex flex-col">
        <div className="h-14 flex items-center gap-2 px-5 border-b">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <div className="leading-tight">
            <div className="text-sm font-semibold">Trustgrid</div>
            <div className="text-xs text-muted-foreground">License Service</div>
          </div>
        </div>
        <nav className="p-3 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto p-3 space-y-2">
          {/* Signed-in admin + sign out */}
          <div className="px-2">
            <div className="text-sm font-medium truncate">{admin.name || admin.email}</div>
            {admin.name && <div className="text-xs text-muted-foreground truncate">{admin.email}</div>}
          </div>
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => logout()}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
          <div className="px-2 pt-1 text-xs text-muted-foreground flex items-center gap-2">
            <KeyRound className="h-3.5 w-3.5" />
            Ed25519 signing
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-5xl px-8 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
