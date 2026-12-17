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
  initialClient?: ClientRecord | null;
  initialClientId?: string;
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
  initialClient,
  initialClientId,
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

  const resolvedId = initialClient?.id ?? initialClientId ?? clients[0]?.id ?? "empty";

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
        <DialogContent className="max-w-2xl">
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
                key={resolvedId}
                clients={clients}
                initialClient={initialClient}
                initialClientId={initialClientId}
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
  initialClient?: ClientRecord | null;
  initialClientId?: string;
  onCancel: () => void;
  onSubmit: (input: IssueLicenseInput) => Promise<void>;
}

function IssueLicenseForm({
  clients,
  initialClient,
  initialClientId,
  onCancel,
  onSubmit,
}: IssueLicenseFormProps) {
  const [clientId, setClientId] = useState(
    initialClient?.id ?? initialClientId ?? clients[0]?.id ?? "",
  );
  const [expiresInDays, setExpiresInDays] = useState<number>(365);
  const [isEditingExpiry, setIsEditingExpiry] = useState(!initialClient && !initialClientId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected =
    initialClient && initialClient.id === clientId
      ? initialClient
      : clients.find((c) => c.id === clientId);

  const companyName = selected?.companyName ?? selected?.organization ?? "";
  const companyType = selected?.companyType ?? "";
  const firstName = selected?.firstName ?? "";
  const lastName = selected?.lastName ?? "";
  const email = selected?.email ?? "";
  const phone = selected?.phone ?? "";
  const appName = selected?.appName ?? "";
  const appLink = selected?.appLink ?? "";
  const notes = selected?.notes ?? "";
  const androidPackageName = selected?.androidPackageName ?? selected?.appId ?? "";
  const androidCertSha256 = selected?.androidCertSha256 ?? "";
  const iosBundleId = selected?.iosBundleId ?? selected?.appId ?? "";
  const iosTeamId = selected?.iosTeamId ?? "";

  const canSubmit =
    Boolean(clientId) &&
    companyName.trim().length > 0 &&
    email.trim().length > 0 &&
    phone.trim().length > 0 &&
    androidPackageName.trim().length > 0 &&
    iosBundleId.trim().length > 0 &&
    androidCertSha256.trim().length > 0 &&
    iosTeamId.trim().length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setSaving(true);
    setError(null);

    try {
      await onSubmit({
        clientId,
        type: "sdk",
        expiresInDays,
        limits: {
          appId: androidPackageName.trim() || iosBundleId.trim(),
          iosTeamId: iosTeamId.trim() || undefined,
          androidCertSha256: androidCertSha256.trim() || undefined,
          features: ["issuance", "verification"],
        },
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to issue license.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Issue SDK License</DialogTitle>
        <DialogDescription>
          Review pre-filled client details from the backend. Only expiry duration can be edited.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="issue-client" className="text-xs font-medium text-foreground">
              Client
            </label>
            {initialClient || initialClientId ? (
              <Input
                id="issue-client"
                value={`${selected?.name ?? clientId} (${clientId})`}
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
            <label htmlFor="issue-expiry" className="text-xs font-medium text-foreground">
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ReadOnlyField label="Company Name *" value={companyName} />
          <ReadOnlyField label="Company Type" value={companyType} />
          <ReadOnlyField label="First Name" value={firstName} />
          <ReadOnlyField label="Last Name" value={lastName} />
          <ReadOnlyField label="Email *" value={email} />
          <ReadOnlyField label="Phone *" value={phone} />
          <ReadOnlyField label="App Name" value={appName} />
          <ReadOnlyField label="App Link" value={appLink} />
          <ReadOnlyField label="Android Package Name *" value={androidPackageName} mono />
          <ReadOnlyField label="Android Cert SHA-256 *" value={androidCertSha256} mono />
          <ReadOnlyField label="iOS Bundle ID *" value={iosBundleId} mono />
          <ReadOnlyField label="iOS Team ID *" value={iosTeamId} mono />
          <div className="sm:col-span-2">
            <ReadOnlyField label="Notes" value={notes} />
          </div>
        </div>

        {!canSubmit && (
          <p className="text-xs text-amber-600">
            All 7 compulsory fields (*) must be populated by the backend before issuing.
          </p>
        )}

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

function ReadOnlyField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <Input
        value={value || "—"}
        disabled
        className={`bg-muted ${mono ? "font-mono text-xs" : "text-sm"}`}
      />
    </div>
  );
}
