import {
  FlaskConical,
  KeyRound,
  LayoutDashboard,
  ScrollText,
  Users,
  type LucideIcon,
} from "lucide-react";

export const APP_ROUTES = {
  login: "/login",
  dashboard: "/dashboard",
  clients: "/clients",
  licenseManagement: "/license-management",
  ssiSandboxing: "/ssi-sandboxing",
  auditLogs: "/audit-logs",
} as const;

export interface NavItem {
  to: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    to: APP_ROUTES.dashboard,
    label: "Dashboard",
    description: "Platform overview & license health",
    icon: LayoutDashboard,
  },
  {
    to: APP_ROUTES.clients,
    label: "Clients",
    description: "Manage and monitor registered clients",
    icon: Users,
  },
  {
    to: APP_ROUTES.licenseManagement,
    label: "License Management",
    description: "Issue, renew, and revoke enterprise licenses",
    icon: KeyRound,
  },
  {
    to: APP_ROUTES.ssiSandboxing,
    label: "SSI Sandboxing",
    description: "Manage sandbox quotas for approved NCC users",
    icon: FlaskConical,
  },
  {
    to: APP_ROUTES.auditLogs,
    label: "Audit Logs",
    description: "Security and administrative event history",
    icon: ScrollText,
  },
];

export function getPageMeta(pathname: string): { title: string; section: string } {
  const match = PRIMARY_NAV_ITEMS.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
  if (match) {
    return { title: match.label, section: "Platform" };
  }
  return { title: "Overview", section: "Platform" };
}
