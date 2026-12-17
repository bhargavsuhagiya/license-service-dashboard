import { Link } from "react-router-dom";
import { Activity, KeyRound, Layers, ShieldAlert, Smartphone, Users } from "lucide-react";
import { useClients } from "@/hooks/useClients";
import { useLicenses } from "@/hooks/useLicenses";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import { useSsiSandboxes } from "@/hooks/useSsiSandboxes";
import { APP_ROUTES } from "@/routes/navigation";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardPage() {
  const { clients } = useClients();
  const { licenses } = useLicenses();
  const { entries } = useAuditLogs();
  const { sandboxes } = useSsiSandboxes();

  const activeLicenses = licenses.filter((l) => (l.effectiveStatus ?? l.status) === "active").length;
  const sdkCount = licenses.filter((l) => l.type === "sdk").length;
  const portalCount = sandboxes.filter((s) => s.approvalStatus === "Approved").length;
  const inactiveOrRevoked = licenses.filter(
    (l) => (l.effectiveStatus ?? l.status) !== "active",
  ).length;

  const stats = [
    {
      label: "Registered Clients",
      value: clients.length,
      helper: `${clients.filter((c) => c.status === "Active").length} active organizations`,
      icon: Users,
    },
    {
      label: "Active Licenses",
      value: activeLicenses,
      helper: `${licenses.length} total issued`,
      icon: KeyRound,
    },
    {
      label: "SDK / Portal",
      value: `${sdkCount} / ${portalCount}`,
      helper: "Mobile SDK / Approved Portals",
      icon: Layers,
    },
    {
      label: "Expired / Revoked",
      value: inactiveOrRevoked,
      helper: "Requires renewal or review",
      icon: ShieldAlert,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of active client licenses, SDK vs Platform deployments, and recent audit activity."
        actions={
          <Button asChild>
            <Link to={APP_ROUTES.sdkLicense}>Manage SDK Licenses</Link>
          </Button>
        }
      />

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, helper, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex items-start justify-between p-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground">{helper}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-primary">
                <Icon className="h-4.5 w-4.5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* License Breakdown & Recent Audit Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Licenses (SDK & Platform)</CardTitle>
            <Link
              to={APP_ROUTES.sdkLicense}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-border pt-0">
            {licenses.slice(0, 5).map((lic) => (
              <div key={lic.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-primary">
                    {lic.type === "sdk" ? (
                      <Smartphone className="h-4 w-4" />
                    ) : (
                      <Layers className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {lic.clientName || lic.clientId}
                    </p>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {lic.type === "sdk"
                        ? String(lic.payloadJson.appId ?? lic.id)
                        : String(lic.payloadJson.deploymentId ?? lic.id)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={lic.type === "sdk" ? "default" : "secondary"}>
                    {lic.type === "sdk" ? "SDK" : "Platform"}
                  </Badge>
                  <Badge
                    variant={
                      lic.status === "active"
                        ? "success"
                        : lic.status === "expired"
                          ? "warning"
                          : "destructive"
                    }
                  >
                    {lic.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Audit Events</CardTitle>
            <Link
              to={APP_ROUTES.auditLogs}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-border pt-0">
            {entries.slice(0, 5).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {entry.action || "event"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {entry.actor || "system"} · <span className="font-mono">{entry.target}</span>
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatDate(entry.createdAt)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
