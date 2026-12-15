import { useCallback, useEffect, useState } from "react";
import { api, isApiConfigured } from "@/lib/api";
import { MOCK_AUDIT_ENTRIES } from "@/features/licenses/data/mockAudit";
import type { AuditEntry } from "@/features/licenses/types/license.types";

/**
 * Audit log data hook backed by /admin/audit when VITE_API_BASE is set,
 * or local dummy audit entries otherwise.
 */
export function useAuditLogs() {
  const [entries, setEntries] = useState<AuditEntry[]>(() =>
    isApiConfigured() ? [] : MOCK_AUDIT_ENTRIES,
  );
  const [isLoading, setIsLoading] = useState<boolean>(isApiConfigured());
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!isApiConfigured()) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await api.listAudit();
      setEntries(rows);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load audit logs.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let active = true;
    api
      .listAudit()
      .then((rows) => {
        if (!active) return;
        setEntries(rows);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load audit logs.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return {
    entries,
    isLoading,
    error,
    reload,
  };
}
