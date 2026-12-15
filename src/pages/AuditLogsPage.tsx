import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import type { AuditEntry } from "@/features/licenses/types/license.types";
import { AuditLogsTable } from "@/features/audit/components/AuditLogsTable";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ActionFilter = "all" | "issue" | "renew" | "revoke";

export function AuditLogsPage() {
  const { entries, isLoading, error } = useAuditLogs();
  const [actionFilter, setActionFilter] = useState<ActionFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspecting, setInspecting] = useState<AuditEntry | null>(null);

  const filteredEntries = useMemo(() => {
    if (actionFilter === "all") return entries;
    return entries.filter((entry) => entry.action?.includes(actionFilter));
  }, [entries, actionFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Immutable security trail of license issuance, renewals, and revocations."
      />

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { value: "all", label: "All Events" },
                { value: "issue", label: "Issued" },
                { value: "renew", label: "Renewed" },
                { value: "revoke", label: "Revoked" },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.value}
                size="sm"
                variant={actionFilter === tab.value ? "default" : "outline"}
                onClick={() => setActionFilter(tab.value)}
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
              placeholder="Filter audit logs..."
              aria-label="Filter audit logs"
              className="pl-9"
            />
          </div>
        </div>

        <CardContent className="p-0">
          <AuditLogsTable
            entries={filteredEntries}
            loading={isLoading}
            quickFilterText={searchQuery}
            onInspect={setInspecting}
          />
        </CardContent>
      </Card>

      <Dialog open={Boolean(inspecting)} onOpenChange={(open) => !open && setInspecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Audit Event #{inspecting?.id}</DialogTitle>
            <DialogDescription>
              Performed by {inspecting?.actor || "system"} on{" "}
              <code>{inspecting?.target || "—"}</code>
            </DialogDescription>
          </DialogHeader>

          {inspecting && (
            <div className="space-y-3">
              <Badge variant="secondary">{inspecting.action || "unknown"}</Badge>
              <pre className="max-h-60 overflow-auto rounded-md border border-border bg-background p-3 font-mono text-xs text-foreground">
                {JSON.stringify(inspecting.detail ?? {}, null, 2)}
              </pre>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setInspecting(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
