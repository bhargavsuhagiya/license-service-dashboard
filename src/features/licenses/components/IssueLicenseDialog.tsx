import { useState, type FormEvent } from "react";
import { Check, Copy, Pencil, Plus } from "lucide-react";
import type { ClientRecord } from "@/features/clients/types/client.types";
import type { IssueLicenseInput } from "@/features/licenses/types/license.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface IssueLicenseDialogProps {
  clients: ClientRecord[];
  onIssue: (input: IssueLicenseInput) => Promise<string>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialClientId?: string;
  initialAppId?: string;
  initialAppName?: string;
  initialIosTeamId?: string;
  initialAndroidCertSha256?: string;
  hideTrigger?: boolean;
}

const EXPIRY_OPTIONS = [
  { days: 30, label: "30 days" },
  { days: 60, label: "60 days" },
  { days: 90, label: "90 days" },
  { days: 180, label: "6 months (180 days)" },
  { days: 365, label: "1 year (365 days)" },
  { days: 730, label: "2 years (730 days)" },
  { days: 1095, label: "3 years (1095 days)" },
] as const;

export function IssueLicenseDialog({
  clients,
  onIssue,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  initialClientId,
  initialAppId,
  initialAppName,
  initialIosTeamId,
  initialAndroidCertSha256,
  hideTrigger = false,
}: IssueLicenseDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [issuedLicense, setIssuedLicense] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (controlledOnOpenChange) {
      controlledOnOpenChange(next);
    }
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
  };

  async function handleCopy() {
    if (!issuedLicense) return;
    try {
      await navigator.clipboard.writeText(issuedLicense);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard permission denied
    }
  }

  const formKey = `${initialClientId ?? clients[0]?.id ?? "empty"}-${initialAppId ?? ""}`;

  return (
    <>
      {!hideTrigger && (
        <Button
          onClick={() => {
            setIssuedLicense(null);
            setCopied(false);
            setOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Issue License
        </Button>
      )}

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setIssuedLicense(null);
            setCopied(false);
          }
        }}
      >
        <DialogContent>
          {issuedLicense ? (
            <>
              <DialogHeader>
                <DialogTitle>License Issued</DialogTitle>
                <DialogDescription>
                  Deliver this signed <code>license.lic</code> artifact to the client deployment.
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-md border border-border bg-background p-3">
                <pre className="max-h-44 overflow-auto break-all whitespace-pre-wrap font-mono text-xs text-foreground">
                  {issuedLicense}
                </pre>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => void handleCopy()}>
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy license.lic"}
                </Button>
                <Button onClick={() => setOpen(false)}>Done</Button>
              </DialogFooter>
            </>
          ) : (
            open && (
              <IssueLicenseForm
                key={formKey}
                clients={clients}
                initialClientId={initialClientId}
                initialAppId={initialAppId}
                initialAppName={initialAppName}
                initialIosTeamId={initialIosTeamId}
                initialAndroidCertSha256={initialAndroidCertSha256}
                onCancel={() => setOpen(false)}
                onSubmit={async (input) => {
                  const signed = await onIssue(input);
                  setIssuedLicense(signed);
                }}
              />
            )
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

interface IssueLicenseFormProps {
  clients: ClientRecord[];
  initialClientId?: string;
  initialAppId?: string;
  initialAppName?: string;
  initialIosTeamId?: string;
  initialAndroidCertSha256?: string;
  onCancel: () => void;
  onSubmit: (input: IssueLicenseInput) => Promise<void>;
}

function IssueLicenseForm({
  clients,
  initialClientId,
  initialAppId,
  initialAppName,
  initialIosTeamId,
  initialAndroidCertSha256,
  onCancel,
  onSubmit,
}: IssueLicenseFormProps) {
  const [clientId, setClientId] = useState(initialClientId ?? clients[0]?.id ?? "");
  const [expiresInDays, setExpiresInDays] = useState<number>(365);
  const [isEditingExpiry, setIsEditingExpiry] = useState(!initialClientId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedClient = clients.find((c) => c.id === clientId);
  const resolvedAppName = initialAppName ?? selectedClient?.appName ?? selectedClient?.name ?? "";
  const resolvedAppId = initialAppId ?? selectedClient?.appId ?? "";
  const resolvedIosTeamId = initialIosTeamId ?? selectedClient?.iosTeamId ?? "";
  const resolvedAndroidCert =
    initialAndroidCertSha256 ?? selectedClient?.androidCertSha256 ?? "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      await onSubmit({
        clientId,
        type: "sdk",
        expiresInDays,
        limits: {
          appId: resolvedAppId.trim(),
          iosTeamId: resolvedIosTeamId.trim() || undefined,
          androidCertSha256: resolvedAndroidCert.trim() || undefined,
          features: ["issuance", "verification"],
        },
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to issue license.");
    } finally {
      setSaving(false);
    }
  }

  const canSubmit = Boolean(clientId) && resolvedAppId.trim().length > 0;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Issue SDK License</DialogTitle>
        <DialogDescription>
          Review pre-filled client details and select the license expiry duration.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="issue-client" className="text-sm font-medium text-foreground">
              Client
            </label>
            {initialClientId ? (
              <Input
                id="issue-client"
                value={`${selectedClient?.name ?? clientId} (${clientId})`}
                disabled
                className="bg-muted"
              />
            ) : (
              <select
                id="issue-client"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                required
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.id})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="issue-expiry" className="text-sm font-medium text-foreground">
              Expires In (days) *
            </label>
            <select
              id="issue-expiry"
              value={expiresInDays}
              disabled={!isEditingExpiry}
              onChange={(e) => setExpiresInDays(Number(e.target.value))}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted disabled:opacity-80"
            >
              {EXPIRY_OPTIONS.map(({ days, label }) => (
                <option key={days} value={days}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {resolvedAppName && (
            <div className="space-y-1.5">
              <label htmlFor="sdk-appname" className="text-sm font-medium text-foreground">
                App Name
              </label>
              <Input id="sdk-appname" value={resolvedAppName} disabled className="bg-muted" />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="sdk-appid" className="text-sm font-medium text-foreground">
              App ID (Bundle / Package)
            </label>
            <Input
              id="sdk-appid"
              value={resolvedAppId || "—"}
              disabled
              className="bg-muted font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="sdk-ios" className="text-sm font-medium text-foreground">
                iOS Team ID
              </label>
              <Input
                id="sdk-ios"
                value={resolvedIosTeamId || "—"}
                disabled
                className="bg-muted font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sdk-android" className="text-sm font-medium text-foreground">
                Android Cert SHA-256
              </label>
              <Input
                id="sdk-android"
                value={resolvedAndroidCert || "—"}
                disabled
                className="bg-muted font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

        <DialogFooter className="pt-2">
          {!isEditingExpiry && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditingExpiry(true)}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Expiry
            </Button>
          )}
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving || !canSubmit}>
            {saving ? "Signing..." : "Issue & Sign"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
