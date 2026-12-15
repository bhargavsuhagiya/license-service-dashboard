import { useState, type FormEvent } from "react";
import type { ClientRecord, ClientStatus, CreateClientInput } from "@/features/clients/types/client.types";
import { formatDate } from "@/lib/utils";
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

interface ClientFormDialogProps {
  open: boolean;
  mode: "create" | "edit";
  initialClient?: ClientRecord | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateClientInput, existingId?: string) => void;
}

const STATUS_OPTIONS: ClientStatus[] = ["Active", "Pending", "Inactive"];

export function ClientFormDialog({
  open,
  mode,
  initialClient,
  onOpenChange,
  onSubmit,
}: ClientFormDialogProps) {
  const formKey = open
    ? `${mode}-${initialClient?.id ?? "new"}`
    : "closed";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Add Client" : "Edit Client"}</DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Register a new enterprise client in the local workspace."
              : `Update registration details for ${initialClient?.id ?? "client"}.`}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <ClientFormBody
            key={formKey}
            mode={mode}
            initialClient={initialClient}
            onCancel={() => onOpenChange(false)}
            onSubmit={(data, existingId) => {
              onSubmit(data, existingId);
              onOpenChange(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface ClientFormBodyProps {
  mode: "create" | "edit";
  initialClient?: ClientRecord | null;
  onCancel: () => void;
  onSubmit: (data: CreateClientInput, existingId?: string) => void;
}

function ClientFormBody({ mode, initialClient, onCancel, onSubmit }: ClientFormBodyProps) {
  const [name, setName] = useState(mode === "edit" && initialClient ? initialClient.name : "");
  const [organization, setOrganization] = useState(
    mode === "edit" && initialClient ? initialClient.organization : "",
  );
  const [email, setEmail] = useState(mode === "edit" && initialClient ? initialClient.email : "");
  const [status, setStatus] = useState<ClientStatus>(
    mode === "edit" && initialClient ? initialClient.status : "Active",
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !organization.trim() || !email.trim()) return;
    onSubmit(
      {
        name: name.trim(),
        organization: organization.trim(),
        email: email.trim(),
        status,
      },
      initialClient?.id,
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="client-name" className="text-sm font-medium text-foreground">
          Client Name
        </label>
        <Input
          id="client-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Northstar Identity Suite"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="client-org" className="text-sm font-medium text-foreground">
          Organization
        </label>
        <Input
          id="client-org"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          placeholder="Northstar Financial Group"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="client-email" className="text-sm font-medium text-foreground">
          Contact Email
        </label>
        <Input
          id="client-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="platform-ops@company.com"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="client-status" className="text-sm font-medium text-foreground">
          Status
        </label>
        <select
          id="client-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as ClientStatus)}
          className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <DialogFooter className="pt-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!name.trim() || !organization.trim() || !email.trim()}>
          {mode === "create" ? "Create Client" : "Save Changes"}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface ClientViewDialogProps {
  client: ClientRecord | null;
  onClose: () => void;
}

export function ClientViewDialog({ client, onClose }: ClientViewDialogProps) {
  return (
    <Dialog open={Boolean(client)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{client?.name ?? "Client Details"}</DialogTitle>
          <DialogDescription>Client profile summary ({client?.id}).</DialogDescription>
        </DialogHeader>

        {client && (
          <dl className="grid grid-cols-1 gap-3 rounded-md border border-border bg-background p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Client ID</dt>
              <dd className="mt-0.5 font-mono text-xs text-foreground">{client.id}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Status</dt>
              <dd className="mt-1">
                <Badge
                  variant={
                    client.status === "Active"
                      ? "success"
                      : client.status === "Pending"
                        ? "warning"
                        : "muted"
                  }
                >
                  {client.status}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Organization</dt>
              <dd className="mt-0.5 text-foreground">{client.organization}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Registered</dt>
              <dd className="mt-0.5 text-foreground">{formatDate(client.createdAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-muted-foreground">Contact Email</dt>
              <dd className="mt-0.5 text-foreground">{client.email}</dd>
            </div>
          </dl>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
