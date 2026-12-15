import { useState, type FormEvent } from "react";
import { formatDate } from "@/lib/utils";
import type {
  SandboxQuotas,
  SsiSandboxEntry,
} from "@/features/ssi-sandboxing/types/sandbox.types";
import { Badge } from "@/components/ui/badge";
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

interface SandboxQuotaDialogProps {
  entry: SsiSandboxEntry | null;
  onClose: () => void;
  onSave: (id: string, quotas: SandboxQuotas) => Promise<void>;
}

export function SandboxQuotaDialog({
  entry,
  onClose,
  onSave,
}: SandboxQuotaDialogProps) {
  return (
    <Dialog open={Boolean(entry)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configure SSI Sandbox Limits</DialogTitle>
          <DialogDescription>
            Adjust entity and credential limits synced with the shared NCC sandbox database.
          </DialogDescription>
        </DialogHeader>

        {entry && (
          <SandboxQuotaForm
            key={entry.id}
            entry={entry}
            onCancel={onClose}
            onSave={async (quotas) => {
              await onSave(entry.id, quotas);
              onClose();
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface SandboxQuotaFormProps {
  entry: SsiSandboxEntry;
  onCancel: () => void;
  onSave: (quotas: SandboxQuotas) => Promise<void>;
}

function SandboxQuotaForm({ entry, onCancel, onSave }: SandboxQuotaFormProps) {
  const [networkCount, setNetworkCount] = useState(entry.networkCount);
  const [issuerCount, setIssuerCount] = useState(entry.issuerCount);
  const [verifierCount, setVerifierCount] = useState(entry.verifierCount);
  const [serviceCount, setServiceCount] = useState(entry.serviceCount);
  const [claimCount, setClaimCount] = useState(entry.claimCount);
  const [holderCount, setHolderCount] = useState(entry.holderCount);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid =
    Number.isInteger(networkCount) &&
    networkCount >= 0 &&
    Number.isInteger(issuerCount) &&
    issuerCount >= 0 &&
    Number.isInteger(verifierCount) &&
    verifierCount >= 0 &&
    Number.isInteger(serviceCount) &&
    serviceCount >= 0 &&
    Number.isInteger(claimCount) &&
    claimCount >= 0 &&
    Number.isInteger(holderCount) &&
    holderCount >= 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({
        networkCount,
        issuerCount,
        verifierCount,
        serviceCount,
        claimCount,
        holderCount,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save sandbox quotas.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="rounded-md border border-border bg-background p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-foreground">{entry.userName}</p>
            <p className="text-muted-foreground">
              {entry.organization} · {entry.email}
            </p>
          </div>
          <Badge variant="success">{entry.approvalStatus}</Badge>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
          <span>
            NCC User: <code className="text-foreground">{entry.nccUserId}</code>
          </span>
          <span>Approved: {formatDate(entry.approvedAt)}</span>
          {entry.approvedBy && <span>By: {entry.approvedBy}</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <QuotaNumberField
          id="quota-networks"
          label="No. of Networks"
          value={networkCount}
          onChange={setNetworkCount}
        />
        <QuotaNumberField
          id="quota-issuers"
          label="No. of Issuers"
          value={issuerCount}
          onChange={setIssuerCount}
        />
        <QuotaNumberField
          id="quota-verifiers"
          label="No. of Verifiers"
          value={verifierCount}
          onChange={setVerifierCount}
        />
        <QuotaNumberField
          id="quota-services"
          label="No. of Services"
          value={serviceCount}
          onChange={setServiceCount}
        />
        <QuotaNumberField
          id="quota-claims"
          label="No. of Claims"
          value={claimCount}
          onChange={setClaimCount}
        />
        <QuotaNumberField
          id="quota-holders"
          label="Holder Count"
          value={holderCount}
          onChange={setHolderCount}
        />
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <DialogFooter className="pt-2">
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving || !valid}>
          {saving ? "Saving..." : "Save Sandbox Limits"}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface QuotaNumberFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (next: number) => void;
}

function QuotaNumberField({ id, label, value, onChange }: QuotaNumberFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <Input
        id={id}
        type="number"
        min={0}
        step={1}
        value={Number.isNaN(value) ? 0 : value}
        onChange={(e) => {
          const parsed = Number.parseInt(e.target.value, 10);
          onChange(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
        }}
        required
      />
    </div>
  );
}
