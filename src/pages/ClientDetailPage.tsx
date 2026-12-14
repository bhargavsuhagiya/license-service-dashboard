import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw, Ban, Copy, Check } from "lucide-react";
import { api, type Client, type License } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/StatusBadge";
import { IssueLicenseDialog } from "@/components/IssueLicenseDialog";
import { formatDate } from "@/lib/utils";

export function ClientDetailPage() {
  const { id = "" } = useParams();
  const [client, setClient] = useState<Client | null>(null);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [c, ls] = await Promise.all([api.getClient(id), api.listLicenses(id)]);
      setClient(c);
      setLicenses(ls);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function revoke(licenseId: string) {
    const reason = window.prompt("Reason for revoking? (optional)") ?? undefined;
    if (!window.confirm("Revoke this license? Every client holding it locks on next check.")) return;
    await api.revokeLicense(licenseId, reason);
    await load();
  }

  async function renew(licenseId: string) {
    if (!window.confirm("Issue a fresh license (90 days) with the same terms?")) return;
    await api.renewLicense(licenseId);
    await load();
  }

  return (
    <div className="space-y-6">
      <Link to="/clients" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to clients
      </Link>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{client?.companyName ?? "…"}</h1>
          <p className="text-sm text-muted-foreground">
            {[client?.companyType, client?.email, client?.appName].filter(Boolean).join(" · ") || "—"}
          </p>
        </div>
        {client && <IssueLicenseDialog clientId={client.id} onIssued={load} />}
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Licenses</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>License ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Bound to</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {licenses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No licenses yet. Click “Issue license”.
                  </TableCell>
                </TableRow>
              ) : (
                licenses.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-mono text-xs">{l.id}</TableCell>
                    <TableCell className="uppercase text-xs font-medium">{l.type}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {boundTo(l)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={l.effectiveStatus ?? l.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDate(l.expiresAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <CopyLicenseButton license={l.licenseString} />
                        <Button size="sm" variant="ghost" onClick={() => renew(l.id)} title="Renew">
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          disabled={l.status === "revoked"}
                          onClick={() => revoke(l.id)}
                          title="Revoke"
                        >
                          <Ban className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

/** Human summary of what a license is bound to. */
function boundTo(l: License): string {
  const p = l.payloadJson as Record<string, unknown>;
  if (l.type === "sdk") return String(p.appId ?? "—");
  return `deployment: ${String(p.deploymentId ?? "—")}`;
}

function CopyLicenseButton({ license }: { license: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      size="sm"
      variant="ghost"
      title="Copy license.lic"
      onClick={async () => {
        await navigator.clipboard.writeText(license);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
    </Button>
  );
}
