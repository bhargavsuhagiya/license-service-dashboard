import { useCallback, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useClients } from "@/hooks/useClients";
import { useLicenses } from "@/hooks/useLicenses";
import type { ClientRecord, CreateClientInput } from "@/features/clients/types/client.types";
import { ClientsTable } from "@/features/clients/components/ClientsTable";
import { ClientFormDialog } from "@/features/clients/components/ClientDialogs";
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

export function ClientsRequestPage() {
  const { clients, isLoading, error, createClient, updateClient, activateClient } = useClients();
  const { issueLicense } = useLicenses();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClients, setSelectedClients] = useState<ClientRecord[]>([]);
  const [licenseTarget, setLicenseTarget] = useState<ClientRecord | null>(null);
  const [activateTarget, setActivateTarget] = useState<ClientRecord | null>(null);
  const [activating, setActivating] = useState(false);
  const [formState, setFormState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    client: ClientRecord | null;
  }>({
    open: false,
    mode: "create",
    client: null,
  });

  const handleOpenCreate = useCallback(() => {
    setFormState({ open: true, mode: "create", client: null });
  }, []);

  const handleViewClient = useCallback((client: ClientRecord) => {
    setLicenseTarget(client);
  }, []);

  const handleFormSubmit = useCallback(
    (data: CreateClientInput, existingId?: string) => {
      if (existingId) {
        updateClient(existingId, data);
      } else {
        void createClient(data);
      }
    },
    [createClient, updateClient],
  );

  async function handleConfirmActivate() {
    if (!activateTarget) return;
    setActivating(true);
    try {
      await activateClient(activateTarget.id);
      setActivateTarget(null);
    } finally {
      setActivating(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients Request"
        description="Manage and monitor registered client requests. Click a Pending badge to activate."
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Add Client
          </Button>
        }
      />

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter clients..."
              aria-label="Filter clients"
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {selectedClients.length > 0 && (
              <span className="font-medium text-primary">
                {selectedClients.length} selected
              </span>
            )}
            <span>{clients.length} total clients</span>
          </div>
        </div>

        <CardContent className="p-0">
          <ClientsTable
            clients={clients}
            loading={isLoading}
            quickFilterText={searchQuery}
            onViewClient={handleViewClient}
            onRequestActivate={setActivateTarget}
            onSelectionChange={setSelectedClients}
          />
        </CardContent>
      </Card>

      <ClientFormDialog
        open={formState.open}
        mode={formState.mode}
        initialClient={formState.client}
        onOpenChange={(open) => setFormState((prev) => ({ ...prev, open }))}
        onSubmit={handleFormSubmit}
      />

      {/* Pending -> Active confirmation dialog */}
      <Dialog
        open={Boolean(activateTarget)}
        onOpenChange={(open) => !open && setActivateTarget(null)}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Activate Client</DialogTitle>
            <DialogDescription>
              Change status of <strong>{activateTarget?.name}</strong> (
              <code>{activateTarget?.id}</code>) from <strong>Pending</strong> to{" "}
              <strong>Active</strong>? This enables SDK license issuance for this client.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setActivateTarget(null)}
              disabled={activating}
            >
              Cancel
            </Button>
            <Button onClick={() => void handleConfirmActivate()} disabled={activating}>
              {activating ? "Activating..." : "Confirm Activation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pre-filled Issue SDK License modal triggered from Active client View action */}
      <IssueLicenseDialog
        clients={clients}
        onIssue={issueLicense}
        open={Boolean(licenseTarget)}
        onOpenChange={(open) => {
          if (!open) setLicenseTarget(null);
        }}
        initialClientId={licenseTarget?.id}
        initialAppId={licenseTarget?.appId}
        initialAppName={licenseTarget?.appName ?? licenseTarget?.name}
        initialIosTeamId={licenseTarget?.iosTeamId}
        initialAndroidCertSha256={licenseTarget?.androidCertSha256}
        hideTrigger
      />
    </div>
  );
}
