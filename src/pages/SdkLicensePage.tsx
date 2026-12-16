import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { useClients } from "@/hooks/useClients";
import { useLicenses } from "@/hooks/useLicenses";
import type { LicenseRecord, LicenseType } from "@/features/licenses/types/license.types";
import { LicensesTable } from "@/features/licenses/components/LicensesTable";
import { IssueLicenseDialog } from "@/features/licenses/components/IssueLicenseDialog";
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

type TypeFilter = "all" | LicenseType;

export function SdkLicensePage() {
  const { clients } = useClients();
  const { licenses, isLoading, error, issueLicense, renewLicense, revokeLicense } = useLicenses();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspecting, setInspecting] = useState<LicenseRecord | null>(null);
  const [renewTarget, setRenewTarget] = useState<LicenseRecord | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<LicenseRecord | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const clientNameById = useMemo(
    () => new Map(clients.map((c) => [c.id, c.organization || c.name])),
    [clients],
  );

  const filteredLicenses = useMemo(() => {
    const enriched = licenses.map((l) => ({
      ...l,
      clientName: l.clientName || clientNameById.get(l.clientId) || l.clientId,
    }));
    if (typeFilter === "all") return enriched;
    return enriched.filter((l) => l.type === typeFilter);
  }, [licenses, typeFilter, clientNameById]);

  async function handleConfirmRenew() {
    if (!renewTarget) return;
    setActionBusy(true);
    try {
      await renewLicense(renewTarget.id, 90);
      setRenewTarget(null);
    } finally {
      setActionBusy(false);
    }
  }

  async function handleConfirmRevoke() {
    if (!revokeTarget) return;
    setActionBusy(true);
    try {
      await revokeLicense(revokeTarget.id, revokeReason);
      setRevokeTarget(null);
      setRevokeReason("");
    } finally {
      setActionBusy(false);
    }
  }

  function triggerDownload(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  /** Download the signed, ready-to-ship license file (Base64 of {payload, signature, kid}). */
  function handleDownloadLic(license: LicenseRecord) {
    triggerDownload(
      license.licenseString,
      "license.lic",
      "application/octet-stream",
    );
  }

  /** Download the decoded entitlements as JSON (for inspection only — NOT the signed file). */
  function handleDownloadJson(license: LicenseRecord) {
    triggerDownload(
      JSON.stringify(license.payloadJson, null, 2),
      `${license.id}.json`,
      "application/json",
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="SDK License"
        description="Issue, renew, inspect, and revoke SDK licenses."
        actions={<IssueLicenseDialog clients={clients} onIssue={issueLicense} />}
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
                { value: "all", label: "All Licenses" },
                { value: "sdk", label: "SDK (Mobile)" },
                { value: "platform", label: "Platform (Dashboard)" },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.value}
                size="sm"
                variant={typeFilter === tab.value ? "default" : "outline"}
                onClick={() => setTypeFilter(tab.value)}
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
              placeholder="Filter licenses..."
              aria-label="Filter licenses"
              className="pl-9"
            />
          </div>
        </div>

        <CardContent className="p-0">
          <LicensesTable
            licenses={filteredLicenses}
            loading={isLoading}
            quickFilterText={searchQuery}
            onInspect={setInspecting}
            onRenew={setRenewTarget}
            onRevoke={(lic) => {
              setRevokeReason("");
              setRevokeTarget(lic);
            }}
          />
        </CardContent>
      </Card>

      {/* Inspect Signed Payload Dialog */}
      <Dialog open={Boolean(inspecting)} onOpenChange={(open) => !open && setInspecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>License Payload ({inspecting?.id})</DialogTitle>
            <DialogDescription>
              Signed with key <code>{inspecting?.kid}</code> for{" "}
              {inspecting?.clientName ?? inspecting?.clientId}.
            </DialogDescription>
          </DialogHeader>
          {inspecting && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant={inspecting.type === "sdk" ? "default" : "secondary"}>
                  {inspecting.type === "sdk" ? "SDK" : "Platform"}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {inspecting.revokeReason
                    ? `Revoked: ${inspecting.revokeReason}`
                    : "Ed25519 Signed Entitlements"}
                </span>
              </div>
              <pre className="max-h-60 overflow-auto rounded-md border border-border bg-background p-3 font-mono text-xs text-foreground">
                {JSON.stringify(inspecting.payloadJson, null, 2)}
              </pre>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setInspecting(null)}>
              Close
            </Button>
            {inspecting && (
              <>
                <Button variant="outline" onClick={() => handleDownloadJson(inspecting)}>
                  <Download className="h-4 w-4" />
                  Download JSON
                </Button>
                <Button onClick={() => handleDownloadLic(inspecting)}>
                  <Download className="h-4 w-4" />
                  Download license.lic
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Renew Confirmation Dialog */}
      <Dialog open={Boolean(renewTarget)} onOpenChange={(open) => !open && setRenewTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Renew License</DialogTitle>
            <DialogDescription>
              Extend <code>{renewTarget?.id}</code> for another 90 days with the same entitlements?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenewTarget(null)} disabled={actionBusy}>
              Cancel
            </Button>
            <Button onClick={() => void handleConfirmRenew()} disabled={actionBusy}>
              {actionBusy ? "Renewing..." : "Renew 90 Days"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Revoke Confirmation Dialog */}
      <Dialog open={Boolean(revokeTarget)} onOpenChange={(open) => !open && setRevokeTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Revoke License</DialogTitle>
            <DialogDescription>
              Revoking <code>{revokeTarget?.id}</code> locks every client holding it on next check.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <label htmlFor="revoke-reason" className="text-sm font-medium text-foreground">
              Reason (optional)
            </label>
            <Input
              id="revoke-reason"
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              placeholder="Contract ended or key compromised"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeTarget(null)} disabled={actionBusy}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleConfirmRevoke()}
              disabled={actionBusy}
            >
              {actionBusy ? "Revoking..." : "Revoke License"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
