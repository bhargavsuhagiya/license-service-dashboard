import { useMemo, useState } from "react";
import { Building2, FlaskConical, Search, ShieldCheck, Users } from "lucide-react";
import { useSsiSandboxes } from "@/hooks/useSsiSandboxes";
import type {
  SandboxApprovalStatus,
  SsiSandboxEntry,
} from "@/features/ssi-sandboxing/types/sandbox.types";
import { SsiSandboxTable } from "@/features/ssi-sandboxing/components/SsiSandboxTable";
import { SandboxQuotaDialog } from "@/features/ssi-sandboxing/components/SandboxQuotaDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type ApprovalFilter = "all" | SandboxApprovalStatus;

export function PortalLicensingPage() {
  const { sandboxes, isLoading, error, updateSandboxQuotas } = useSsiSandboxes();
  const [approvalFilter, setApprovalFilter] = useState<ApprovalFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingEntry, setEditingEntry] = useState<SsiSandboxEntry | null>(null);

  const filteredEntries = useMemo(() => {
    if (approvalFilter === "all") return sandboxes;
    return sandboxes.filter((entry) => entry.approvalStatus === approvalFilter);
  }, [sandboxes, approvalFilter]);

  const approvedCount = sandboxes.filter((s) => s.approvalStatus === "Approved").length;
  const totalIssuers = sandboxes.reduce((sum, s) => sum + s.issuerCount, 0);
  const totalVerifiers = sandboxes.reduce((sum, s) => sum + s.verifierCount, 0);
  const totalHolders = sandboxes.reduce((sum, s) => sum + s.holderCount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Portal Licensing"
        description="Manage network, issuer, verifier, service, claim, and holder quotas for Super Admin-approved NCC users."
      />

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Summary KPI strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-start justify-between p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Approved NCC Users</p>
              <p className="text-2xl font-semibold text-foreground">{approvedCount}</p>
              <p className="text-xs text-muted-foreground">{sandboxes.length} total entries</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-primary">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start justify-between p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Allocated Issuers</p>
              <p className="text-2xl font-semibold text-foreground">{totalIssuers}</p>
              <p className="text-xs text-muted-foreground">Across active portals</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-primary">
              <Building2 className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start justify-between p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Allocated Verifiers</p>
              <p className="text-2xl font-semibold text-foreground">{totalVerifiers}</p>
              <p className="text-xs text-muted-foreground">Across active portals</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-primary">
              <FlaskConical className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start justify-between p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Allocated Holders</p>
              <p className="text-2xl font-semibold text-foreground">{totalHolders}</p>
              <p className="text-xs text-muted-foreground">Combined holder capacity</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-primary">
              <Users className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AG Grid Table Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { value: "all", label: "All" },
                { value: "Approved", label: "Approved" },
                { value: "Pending Approval", label: "Pending Approval" },
                { value: "Suspended", label: "Suspended" },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.value}
                size="sm"
                variant={approvalFilter === tab.value ? "default" : "outline"}
                onClick={() => setApprovalFilter(tab.value)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter portal licenses..."
              aria-label="Filter portal licenses"
              className="pl-9"
            />
          </div>
        </div>

        <CardContent className="p-0">
          <SsiSandboxTable
            entries={filteredEntries}
            loading={isLoading}
            quickFilterText={searchQuery}
            onConfigureQuotas={setEditingEntry}
          />
        </CardContent>
      </Card>

      <SandboxQuotaDialog
        entry={editingEntry}
        onClose={() => setEditingEntry(null)}
        onSave={updateSandboxQuotas}
      />
    </div>
  );
}
