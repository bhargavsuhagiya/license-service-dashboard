import { useCallback, useEffect, useState } from "react";
import { api, isApiConfigured, type ApiClientRecord } from "@/lib/api";
import { MOCK_CLIENTS } from "@/features/clients/data/mockClients";
import type { ClientRecord, CreateClientInput } from "@/features/clients/types/client.types";

function mapApiClient(row: ApiClientRecord): ClientRecord {
  const contactName = [row.firstName, row.lastName].filter(Boolean).join(" ").trim();
  return {
    id: row.id,
    name: row.appName || contactName || row.companyName,
    organization: row.companyName,
    email: row.email || "—",
    appName: row.appName ?? undefined,
    appId: row.appId ?? undefined,
    status: "Active",
    createdAt: row.createdAt,
  };
}

/**
 * Clients data hook.
 * Uses the Admin API (/admin/clients) when VITE_API_BASE is set, otherwise
 * uses local mock client data for development.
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
    async (id: string) => {
      if (isApiConfigured()) {
        await api.updateClientStatus(id, "Active");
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
