import { useCallback, useEffect, useState } from "react";
import { api, isApiConfigured } from "@/lib/api";
import { MOCK_SSI_SANDBOXES } from "@/features/ssi-sandboxing/data/mockSandboxes";
import type {
  SandboxQuotas,
  SsiSandboxEntry,
} from "@/features/ssi-sandboxing/types/sandbox.types";

/**
 * SSI Sandboxing data hook.
 * Reads approved NCC sandbox entries from the shared DB API (/admin/ssi-sandboxes)
 * when VITE_API_BASE is configured, or uses local mock sandbox entries otherwise.
 */
export function useSsiSandboxes() {
  const [sandboxes, setSandboxes] = useState<SsiSandboxEntry[]>(() =>
    isApiConfigured() ? [] : MOCK_SSI_SANDBOXES,
  );
  const [isLoading, setIsLoading] = useState<boolean>(isApiConfigured());
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!isApiConfigured()) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await api.listSsiSandboxes();
      setSandboxes(rows);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load SSI sandbox entries.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let active = true;
    api
      .listSsiSandboxes()
      .then((rows) => {
        if (!active) return;
        setSandboxes(rows);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load SSI sandbox entries.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateSandboxQuotas = useCallback(
    async (id: string, quotas: SandboxQuotas): Promise<void> => {
      if (isApiConfigured()) {
        const updated = await api.updateSsiSandboxQuotas(id, quotas);
        setSandboxes((prev) => prev.map((entry) => (entry.id === id ? updated : entry)));
        return;
      }

      const now = new Date().toISOString();
      setSandboxes((prev) =>
        prev.map((entry) =>
          entry.id === id
            ? {
                ...entry,
                ...quotas,
                updatedAt: now,
              }
            : entry,
        ),
      );
    },
    [],
  );

  return {
    sandboxes,
    isLoading,
    error,
    reload,
    updateSandboxQuotas,
  };
}
