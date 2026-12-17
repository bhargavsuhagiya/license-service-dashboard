import { useCallback, useEffect, useState } from "react";
import {
  api,
  isApiConfigured,
  type ApiClientRecord,
  type BackendClientStatus,
} from "@/lib/api";
import { MOCK_CLIENTS } from "@/features/clients/data/mockClients";
import type {
  ClientRecord,
  ClientStatus,
  CreateClientInput,
} from "@/features/clients/types/client.types";

function mapClientStatus(status: BackendClientStatus | undefined): ClientStatus {
  if (status === "active") return "Active";
  if (status === "suspended") return "Inactive";
  return "Pending";
}

function mapApiClient(row: ApiClientRecord): ClientRecord {
  const contactName = [row.firstName, row.lastName].filter(Boolean).join(" ").trim();
  return {
    id: row.id,
    name: row.companyName || contactName || row.appName || row.id,
    organization: row.companyName,
    companyName: row.companyName,
    companyType: row.companyType ?? undefined,
    firstName: row.firstName ?? undefined,
    lastName: row.lastName ?? undefined,
    email: row.email || "",
    phone: row.phone ?? undefined,
    appName: row.appName ?? undefined,
    appLink: row.appLink ?? undefined,
    notes: row.notes ?? undefined,
    appId: row.androidPackageName || row.iosBundleId || undefined,
    androidPackageName: row.androidPackageName ?? undefined,
    androidCertSha256: row.androidCertSha256 ?? undefined,
    iosBundleId: row.iosBundleId ?? undefined,
    iosTeamId: row.iosTeamId ?? undefined,
    status: mapClientStatus(row.status),
    createdAt: row.createdAt,
  };
}

/**
 * Clients data hook.
 * Connects to /admin/clients and POST /admin/clients/:id/approve when VITE_API_BASE is set.
 */
export function useClients() {
  const [clients, setClients] = useState<ClientRecord[]>(() =>
    isApiConfigured() ? [] : MOCK_CLIENTS,
  );
  const [isLoading, setIsLoading] = useState<boolean>(isApiConfigured());
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!isApiConfigured()) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await api.listClients();
      setClients(rows.map(mapApiClient));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load clients.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let active = true;
    api
      .listClients()
      .then((rows) => {
        if (!active) return;
        setClients(rows.map(mapApiClient));
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load clients.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const createClient = useCallback(
    async (input: CreateClientInput) => {
      if (isApiConfigured()) {
        await api.createClient({
          companyName: input.organization,
          appName: input.name,
          email: input.email,
        });
        await reload();
        return;
      }

      setClients((prev) => {
        const nextNum = 1001 + prev.length;
        const record: ClientRecord = {
          id: `CL-${nextNum}`,
          name: input.name,
          organization: input.organization,
          email: input.email,
          status: input.status,
          createdAt: new Date().toISOString(),
        };
        return [record, ...prev];
      });
    },
    [reload],
  );

  const updateClient = useCallback((id: string, input: CreateClientInput) => {
    setClients((prev) =>
      prev.map((client) =>
        client.id === id
          ? {
              ...client,
              name: input.name,
              organization: input.organization,
              email: input.email,
              status: input.status,
            }
          : client,
      ),
    );
  }, []);

  const activateClient = useCallback(
    async (id: string, expiresInDays = 365) => {
      if (isApiConfigured()) {
        await api.approveClient(id, expiresInDays);
        await reload();
        return;
      }

      setClients((prev) =>
        prev.map((client) =>
          client.id === id ? { ...client, status: "Active" } : client,
        ),
      );
    },
    [reload],
  );

  return {
    clients,
    isLoading,
    error,
    reload,
    createClient,
    updateClient,
    activateClient,
  };
}
