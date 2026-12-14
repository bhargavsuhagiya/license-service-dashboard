import { useState } from "react";
import { Plus, Copy, Check } from "lucide-react";
import { api, type IssueLimits, type LicenseType } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * Issue-license wizard. Fields switch on the license type:
 *  - sdk:      appId (required) + signing identity + features
 *  - platform: deploymentId (required) + nccUserLimit + entitlements
 * On success it shows the signed license.lic for copying.
 */
export function IssueLicenseDialog({
  clientId,
  onIssued,
}: {
  clientId: string;
  onIssued: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<LicenseType>("sdk");
  const [expiresInDays, setExpiresInDays] = useState(90);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // sdk fields
  const [appId, setAppId] = useState("");
  const [iosTeamId, setIosTeamId] = useState("");
  const [androidCertSha256, setAndroidCertSha256] = useState("");
  const [features, setFeatures] = useState("issuance, verification");
  // platform fields
  const [deploymentId, setDeploymentId] = useState("");
  const [nccUserLimit, setNccUserLimit] = useState(10);
  const [maxNetworks, setMaxNetworks] = useState(5);
  const [maxIssuers, setMaxIssuers] = useState(10);
  const [maxVerifiers, setMaxVerifiers] = useState(10);
  const [maxServices, setMaxServices] = useState(20);

  function reset() {
    setIssued(null);
    setError(null);
    setCopied(false);
  }

  async function submit() {
    setSaving(true);
    setError(null);
    try {
      const limits: IssueLimits =
        type === "sdk"
          ? {
              appId,
              iosTeamId: iosTeamId || undefined,
              androidCertSha256: androidCertSha256 || undefined,
              features: features
                .split(",")
                .map((f) => f.trim())
                .filter(Boolean),
            }
          : {
              deploymentId,
              nccUserLimit,
              entitlements: {
                maxNetworks,
                maxIssuersPerNetwork: maxIssuers,
                maxVerifiersPerNetwork: maxVerifiers,
                maxServices,
              },
            };
      const res = await api.issueLicense({ clientId, type, expiresInDays, limits });
      setIssued(res.license);
      onIssued();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function copy() {
    if (!issued) return;
    await navigator.clipboard.writeText(issued);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4" /> Issue license
        </Button>
      </DialogTrigger>
      <DialogContent>
        {issued ? (
          <>
            <DialogHeader>
              <DialogTitle>License issued</DialogTitle>
              <DialogDescription>
                Hand this <code>license.lic</code> to the client. It is signed and cannot be edited.
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-md border bg-muted/40 p-3">
              <pre className="text-xs break-all whitespace-pre-wrap max-h-40 overflow-auto">
                {issued}
              </pre>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={copy}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy license"}
              </Button>
              <Button onClick={() => setOpen(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Issue license</DialogTitle>
              <DialogDescription>Sign a new license for this client.</DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select value={type} onValueChange={(v) => setType(v as LicenseType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sdk">SDK (mobile app)</SelectItem>
                      <SelectItem value="platform">Platform (portal deployment)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Expires in (days)</Label>
                  <Input
                    type="number"
                    value={expiresInDays}
                    onChange={(e) => setExpiresInDays(Number(e.target.value))}
                  />
                </div>
              </div>

              {type === "sdk" ? (
                <div className="space-y-3">
                  <Row label="App ID (bundle / package) *">
                    <Input value={appId} onChange={(e) => setAppId(e.target.value)} placeholder="com.acme.wallet" />
                  </Row>
                  <div className="grid grid-cols-2 gap-3">
                    <Row label="iOS Team ID">
                      <Input value={iosTeamId} onChange={(e) => setIosTeamId(e.target.value)} placeholder="AB12CD34EF" />
                    </Row>
                    <Row label="Android cert SHA-256">
                      <Input
                        value={androidCertSha256}
                        onChange={(e) => setAndroidCertSha256(e.target.value)}
                        placeholder="A1:B2:…"
                      />
                    </Row>
                  </div>
                  <Row label="Features (comma-separated)">
                    <Input value={features} onChange={(e) => setFeatures(e.target.value)} />
                  </Row>
                </div>
              ) : (
                <div className="space-y-3">
                  <Row label="Deployment ID *">
                    <Input value={deploymentId} onChange={(e) => setDeploymentId(e.target.value)} placeholder="acme-prod" />
                  </Row>
                  <div className="grid grid-cols-2 gap-3">
                    <Row label="NCC user limit">
                      <NumberInput value={nccUserLimit} onChange={setNccUserLimit} />
                    </Row>
                    <Row label="Max networks">
                      <NumberInput value={maxNetworks} onChange={setMaxNetworks} />
                    </Row>
                    <Row label="Max issuers / network">
                      <NumberInput value={maxIssuers} onChange={setMaxIssuers} />
                    </Row>
                    <Row label="Max verifiers / network">
                      <NumberInput value={maxVerifiers} onChange={setMaxVerifiers} />
                    </Row>
                    <Row label="Max services">
                      <NumberInput value={maxServices} onChange={setMaxServices} />
                    </Row>
                  </div>
                </div>
              )}

              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={submit}
                disabled={saving || (type === "sdk" ? !appId : !deploymentId)}
              >
                {saving ? "Signing…" : "Issue & sign"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function NumberInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />;
}
