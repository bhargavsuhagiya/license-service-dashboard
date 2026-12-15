import { useLocation } from "react-router-dom";
import { ChevronRight, Menu, PanelLeft } from "lucide-react";
import { getPageMeta } from "@/routes/navigation";
import { TrustGridLogo } from "@/components/common/TrustGridLogo";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export function AppHeader({
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
}: AppHeaderProps) {
  const { pathname } = useLocation();
  const pageMeta = getPageMeta(pathname);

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

        {/* Mobile TrustGrid brand */}
        <div className="flex items-center gap-2 lg:hidden">
          <TrustGridLogo className="h-5 w-5" />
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

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {/* <span className="hidden rounded-md border border-border bg-background px-2.5 py-1 font-medium sm:inline-block">
          Ed25519 License Console
        </span> */}
      </div>
    </header>
  );
}
