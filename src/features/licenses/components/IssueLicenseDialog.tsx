import { useState, type FormEvent } from "react";
import { Check, Copy, Plus } from "lucide-react";
import type { ClientRecord } from "@/features/clients/types/client.types";
import type {
  IssueLicenseInput,
  IssueLimits,
  LicenseType,
} from "@/features/licenses/types/license.types";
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
}

export function IssueLicenseDialog({ clients, onIssue }: IssueLicenseDialogProps) {
  const [open, setOpen] = useState(false);
  const [issuedLicense, setIssuedLicense] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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

  return (
    <>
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
                key={clients[0]?.id ?? "empty"}
                clients={clients}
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
  onCancel: () => void;
  onSubmit: (input: IssueLicenseInput) => Promise<void>;
}

function IssueLicenseForm({ clients, onCancel, onSubmit }: IssueLicenseFormProps) {
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [type, setType] = useState<LicenseType>("sdk");
  const [expiresInDays, setExpiresInDays] = useState(90);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // SDK fields
  const [appId, setAppId] = useState("");
  const [iosTeamId, setIosTeamId] = useState("");
  const [androidCertSha256, setAndroidCertSha256] = useState("");
  const [features, setFeatures] = useState("issuance, verification");

  // Platform (Dashboard) fields
  const [deploymentId, setDeploymentId] = useState("");
  const [nccUserLimit, setNccUserLimit] = useState(10);
  const [maxNetworks, setMaxNetworks] = useState(5);
  const [maxIssuers, setMaxIssuers] = useState(10);
  const [maxVerifiers, setMaxVerifiers] = useState(10);
  const [maxServices, setMaxServices] = useState(20);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const limits: IssueLimits =
        type === "sdk"
          ? {
              appId: appId.trim(),
              iosTeamId: iosTeamId.trim() || undefined,
              androidCertSha256: androidCertSha256.trim() || undefined,
              features: features
                .split(",")
                .map((f) => f.trim())
                .filter(Boolean),
            }
          : {
              deploymentId: deploymentId.trim(),
              nccUserLimit,
              entitlements: {
                maxNetworks,
                maxIssuersPerNetwork: maxIssuers,
                maxVerifiersPerNetwork: maxVerifiers,
                maxServices,
              },
            };

      await onSubmit({
        clientId,
        type,
        expiresInDays: Math.max(1, expiresInDays),
        limits,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to issue license.");
    } finally {
      setSaving(false);
    }
  }

  const canSubmit =
    Boolean(clientId) &&
    expiresInDays >= 1 &&
    (type === "sdk" ? appId.trim().length > 0 : deploymentId.trim().length > 0);

  return (
    <>
      <DialogHeader>
        <DialogTitle>Issue License</DialogTitle>
        <DialogDescription>
          Generate a signed Ed25519 license for an SDK mobile app or Platform dashboard deployment.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="issue-client" className="text-sm font-medium text-foreground">
            Client
          </label>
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
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="issue-type" className="text-sm font-medium text-foreground">
              License Type
            </label>
            <select
              id="issue-type"
              value={type}
              onChange={(e) => setType(e.target.value as LicenseType)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="sdk">SDK (Mobile App)</option>
              <option value="platform">Platform (Dashboard Deployment)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="issue-expiry" className="text-sm font-medium text-foreground">
              Expires In (days)
            </label>
            <Input
              id="issue-expiry"
              type="number"
              min={1}
              value={expiresInDays}
              onChange={(e) => setExpiresInDays(Number(e.target.value))}
              required
            />
          </div>
        </div>

        {type === "sdk" ? (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="sdk-appid" className="text-sm font-medium text-foreground">
                App ID (Bundle / Package) *
              </label>
              <Input
                id="sdk-appid"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="com.acme.wallet"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="sdk-ios" className="text-sm font-medium text-foreground">
                  iOS Team ID
                </label>
                <Input
                  id="sdk-ios"
                  value={iosTeamId}
                  onChange={(e) => setIosTeamId(e.target.value)}
                  placeholder="AB12CD34EF"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sdk-android" className="text-sm font-medium text-foreground">
                  Android Cert SHA-256
                </label>
                <Input
                  id="sdk-android"
                  value={androidCertSha256}
                  onChange={(e) => setAndroidCertSha256(e.target.value)}
                  placeholder="A1:B2:C3:..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sdk-features" className="text-sm font-medium text-foreground">
                Features (comma-separated)
              </label>
              <Input
                id="sdk-features"
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="plt-deployment" className="text-sm font-medium text-foreground">
                Deployment ID *
              </label>
              <Input
                id="plt-deployment"
                value={deploymentId}
                onChange={(e) => setDeploymentId(e.target.value)}
                placeholder="acme-prod-eu"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="plt-users" className="text-sm font-medium text-foreground">
                  NCC User Limit
                </label>
                <Input
                  id="plt-users"
                  type="number"
                  min={1}
                  value={nccUserLimit}
                  onChange={(e) => setNccUserLimit(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="plt-networks" className="text-sm font-medium text-foreground">
                  Max Networks
                </label>
                <Input
                  id="plt-networks"
                  type="number"
                  min={1}
                  value={maxNetworks}
                  onChange={(e) => setMaxNetworks(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="plt-issuers" className="text-sm font-medium text-foreground">
                  Max Issuers / Network
                </label>
                <Input
                  id="plt-issuers"
                  type="number"
                  min={1}
                  value={maxIssuers}
                  onChange={(e) => setMaxIssuers(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="plt-verifiers" className="text-sm font-medium text-foreground">
                  Max Verifiers / Network
                </label>
                <Input
                  id="plt-verifiers"
                  type="number"
                  min={1}
                  value={maxVerifiers}
                  onChange={(e) => setMaxVerifiers(Number(e.target.value))}
                />
              </div>
              <div className="col-span-2 space-y-1.5">
                <label htmlFor="plt-services" className="text-sm font-medium text-foreground">
                  Max Services
                </label>
                <Input
                  id="plt-services"
                  type="number"
                  min={1}
                  value={maxServices}
                  onChange={(e) => setMaxServices(Number(e.target.value))}
                />
              </div>
            </div>
          </div>
        )}

        {error && <p className="text-xs text-destructive">{error}</p>}

        <DialogFooter className="pt-2">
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
