import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LogOut, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/auth/useAuth";
import { PRIMARY_NAV_ITEMS } from "@/routes/navigation";
import { TrustGridLogo } from "@/components/common/TrustGridLogo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AppSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppSidebar({
  collapsed,
  mobileOpen,
  onCloseMobile,
}: AppSidebarProps) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [logoutPromptOpen, setLogoutPromptOpen] = useState(false);

  const displayName = user?.name || user?.username || "Authenticated User";
  const displayEmail = user?.email || user?.username || "";

  useEffect(() => {
    onCloseMobile();
  }, [pathname, onCloseMobile]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  async function handleConfirmLogout() {
    setLogoutPromptOpen(false);
    await logout();
  }

  return (
    <TooltipProvider delayDuration={150}>
      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200 lg:static lg:translate-x-0",
          collapsed ? "lg:w-16" : "lg:w-64",
          mobileOpen ? "w-64 translate-x-0" : "-translate-x-full w-64",
        )}
      >
        {/* Brand bar with TrustGrid logo */}
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-sidebar-border px-4",
            collapsed ? "lg:justify-center lg:px-2" : "justify-between",
          )}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-sidebar-active p-1.5">
              <TrustGridLogo className="h-5 w-5" />
            </div>
            <div
              className={cn("min-w-0 leading-tight", collapsed && "lg:hidden")}
            >
              <div className="truncate text-sm font-semibold text-white">
                TrustGrid
              </div>
              <div className="truncate text-[11px] text-sidebar-muted">
                License Platform
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-sidebar-muted hover:bg-sidebar-active hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-2.5 py-4">
          {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const link = (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-active-icon",
                    collapsed && "lg:justify-center lg:px-2",
                    isActive
                      ? "bg-sidebar-active text-white"
                      : "text-sidebar-muted hover:bg-sidebar-active/60 hover:text-white",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        "h-4.5 w-4.5 shrink-0 transition-colors",
                        isActive
                          ? "text-sidebar-white"
                          : "text-sidebar-muted group-hover:text-white",
                      )}
                    />
                    <span className={cn("truncate", collapsed && "lg:hidden")}>
                      {label}
                    </span>
                  </>
                )}
              </NavLink>
            );

            if (!collapsed) {
              return link;
            }

            return (
              <Tooltip key={to}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right" className="hidden lg:block">
                  {label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>

        {/* User profile & logout section at bottom of sidebar */}
        <div className="border-t border-sidebar-border p-3">
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-md px-1.5 py-2",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            {collapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {getInitials(displayName)}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right" className="hidden lg:block">
                  <div className="font-medium">{displayName}</div>
                  {displayEmail && (
                    <div className="text-[11px] text-slate-300">
                      {displayEmail}
                    </div>
                  )}
                </TooltipContent>
              </Tooltip>
            ) : (
              <>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {getInitials(displayName)}
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-sm font-medium text-white">
                    {displayName}
                  </div>
                  {displayEmail && (
                    <div className="truncate text-[11px] text-sidebar-muted">
                      {displayEmail}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setLogoutPromptOpen(true)}
                  aria-label="Sign out"
                  className="mt-1.5 flex w-full items-center justify-center rounded-md px-2 py-2 text-sidebar-muted transition-colors hover:bg-sidebar-active hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-active-icon cursor-pointer"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="hidden lg:block">
                Sign out
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={() => setLogoutPromptOpen(true)}
              className="mt-1.5 flex w-full items-center gap-2.5 rounded-md border border-slate-700/80 bg-sidebar-active/70 px-3 py-2 text-xs font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-active hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-active-icon cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0 text-sidebar-active-icon" />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </aside>

      {/* Logout confirmation prompt */}
      <Dialog open={logoutPromptOpen} onOpenChange={setLogoutPromptOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Sign out</DialogTitle>
            <DialogDescription>
              Are you sure you want to sign out of your TrustGrid License
              Management session?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setLogoutPromptOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleConfirmLogout()}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
