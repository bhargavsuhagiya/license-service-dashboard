import { useCallback, useState } from "react";
import { MOCK_CLIENTS } from "@/features/clients/data/mockClients";
import type { ClientRecord, CreateClientInput } from "@/features/clients/types/client.types";

/**
 * Clients data hook backed by mock data for development.
 * Replace the internal operations with REST/GraphQL API calls when integrating the backend.
 */
export function useClients() {
  const [clients, setClients] = useState<ClientRecord[]>(MOCK_CLIENTS);
  const [isLoading] = useState(false);

  const createClient = useCallback((input: CreateClientInput) => {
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
  }, []);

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

  return {
    clients,
    isLoading,
    createClient,
    updateClient,
  };
}
