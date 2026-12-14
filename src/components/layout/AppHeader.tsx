import { useLocation } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeft,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import { getPageMeta } from "@/routes/navigation";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.svg";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AppHeaderProps {
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppHeader({
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
}: AppHeaderProps) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const pageMeta = getPageMeta(pathname);
  const displayName = user?.name || user?.username || "Authenticated User";

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile drawer toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Desktop sidebar toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleDesktopSidebar}
          aria-label="Toggle sidebar"
          className="hidden lg:inline-flex"
        >
          <PanelLeft className="h-4.5 w-4.5 text-muted-foreground" />
        </Button>

        {/* Mobile brand placeholder */}
        <div className="flex items-center gap-2 lg:hidden">
          <img src={logo} alt="" sizes="20px" />
          <span className="text-sm font-semibold text-foreground">
            TrustGrid
          </span>
        </div>

        {/* Breadcrumb & current page title */}
        <nav
          aria-label="Breadcrumb"
          className="hidden items-center gap-1.5 text-sm sm:flex"
        >
          <span className="font-medium text-muted-foreground">
            {pageMeta.section}
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-semibold text-foreground">
            {pageMeta.title}
          </span>
        </nav>
      </div>

      {/* Authenticated user profile dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
              {getInitials(displayName)}
            </span>
            <span className="hidden max-w-40 truncate font-medium text-foreground sm:inline">
              {displayName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {displayName}
              </p>
              {user?.email && (
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              )}
              {user?.roles && user.roles.length > 0 && (
                <p className="truncate text-[11px] font-medium text-primary">
                  {user.roles
                    .filter((r) => !r.startsWith("default-roles-"))
                    .join(", ") || "Authenticated"}
                </p>
              )}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>
            <User className="h-4 w-4 text-muted-foreground" />
            <span>Keycloak SSO Session</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => {
              void logout();
            }}
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
