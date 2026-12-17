import { useMemo, useState } from "react";
import { Download, Pencil, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useClients } from "@/hooks/useClients";
import { useLicenses } from "@/hooks/useLicenses";
import type { LicenseRecord } from "@/features/licenses/types/license.types";
import { LicensesTable } from "@/features/licenses/components/LicensesTable";
import { IssueLicenseDialog } from "@/features/licenses/components/IssueLicenseDialog";
import { PageHeader } from "@/components/common/PageHeader";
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

const RENEW_EXPIRY_OPTIONS = [
  { days: 30, label: "30 days" },
  { days: 60, label: "60 days" },
  { days: 90, label: "90 days" },
  { days: 180, label: "6 months (180 days)" },
  { days: 365, label: "1 year (365 days)" },
  { days: 730, label: "2 years (730 days)" },
  { days: 1095, label: "3 years (1095 days)" },
] as const;

export function SdkLicensePage() {
  const { clients } = useClients();
  const { licenses, isLoading, error, issueLicense, renewLicense, revokeLicense } = useLicenses();
  const [searchQuery, setSearchQuery] = useState("");
  const [inspecting, setInspecting] = useState<LicenseRecord | null>(null);
  const [renewTarget, setRenewTarget] = useState<LicenseRecord | null>(null);
  const [renewDays, setRenewDays] = useState<number>(365);
  const [isEditingRenewDays, setIsEditingRenewDays] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<LicenseRecord | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const clientNameById = useMemo(
    () => new Map(clients.map((c) => [c.id, c.organization || c.name])),
    [clients],
  );

  const filteredLicenses = useMemo(() => {
    return licenses.map((l) => ({
      ...l,
      clientName: l.clientName || clientNameById.get(l.clientId) || l.clientId,
    }));
  }, [licenses, clientNameById]);

  async function handleConfirmRenew() {
    if (!renewTarget) return;
    setActionBusy(true);
    try {
      await renewLicense(renewTarget.id, renewDays);
      setRenewTarget(null);
      setIsEditingRenewDays(false);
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
        <div className="flex items-center justify-end border-b border-border px-4 py-3">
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
            onRenew={(lic) => {
              setRenewDays(365);
              setIsEditingRenewDays(false);
              setRenewTarget(lic);
            }}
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
              <p className="text-xs text-muted-foreground">
                {inspecting.revokeReason
                  ? `Revoked: ${inspecting.revokeReason}`
                  : "Ed25519 Signed SDK Entitlements"}
              </p>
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
              <Button onClick={() => handleDownloadLic(inspecting)}>
                <Download className="h-4 w-4" />
                Download license.lic
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Renew Confirmation Dialog with Client Details & Editable Expiry */}
      <Dialog
        open={Boolean(renewTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRenewTarget(null);
            setIsEditingRenewDays(false);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renew SDK License</DialogTitle>
            <DialogDescription>
              Review client details and issue a new signed license for{" "}
              <code>{renewTarget?.id}</code>.
            </DialogDescription>
          </DialogHeader>

          {renewTarget && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Client</label>
                  <Input
                    value={`${renewTarget.clientName || renewTarget.clientId} (${renewTarget.clientId})`}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="renew-expiry" className="text-sm font-medium text-foreground">
                    Renew Duration (days)
                  </label>
                  <select
                    id="renew-expiry"
                    value={renewDays}
                    disabled={!isEditingRenewDays}
                    onChange={(e) => setRenewDays(Number(e.target.value))}
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted disabled:opacity-80"
                  >
                    {RENEW_EXPIRY_OPTIONS.map(({ days, label }) => (
                      <option key={days} value={days}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  App ID (Bundle / Package)
                </label>
                <Input
                  value={String(renewTarget.payloadJson.appId ?? "—")}
                  disabled
                  className="bg-muted font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">iOS Team ID</label>
                  <Input
                    value={String(renewTarget.payloadJson.iosTeamId ?? "—")}
                    disabled
                    className="bg-muted font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">
                    Current Expiry
                  </label>
                  <Input
                    value={formatDate(renewTarget.expiresAt)}
                    disabled
                    className="bg-muted text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="pt-2">
            {!isEditingRenewDays && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditingRenewDays(true)}
                disabled={actionBusy}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Expiry
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => {
                setRenewTarget(null);
                setIsEditingRenewDays(false);
              }}
              disabled={actionBusy}
            >
              Cancel
            </Button>
            <Button onClick={() => void handleConfirmRenew()} disabled={actionBusy}>
              {actionBusy ? "Renewing..." : "Renew & Sign"}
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
