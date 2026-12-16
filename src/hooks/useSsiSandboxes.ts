import { useCallback, useEffect, useState } from "react";
import { api, isApiConfigured, type ApiNccUserRow } from "@/lib/api";
import { MOCK_SSI_SANDBOXES } from "@/features/ssi-sandboxing/data/mockSandboxes";
import type {
  SandboxApprovalStatus,
  SandboxQuotas,
  SsiSandboxEntry,
} from "@/features/ssi-sandboxing/types/sandbox.types";

function mapApprovalStatus(row: ApiNccUserRow): SandboxApprovalStatus {
  const status = row.subscription?.effectiveStatus ?? row.subscription?.status;
  if (status === "active") return "Approved";
  if (status === "suspended") return "Suspended";
  return "Pending Approval";
}

function mapNccUserRow(row: ApiNccUserRow): SsiSandboxEntry {
  const fullName = [row.firstName, row.lastName].filter(Boolean).join(" ").trim();
  const limits = row.subscription?.limits;
  return {
    id: `USR-${row.userId}`,
    nccUserId: String(row.userId),
    userName: fullName || row.email || `User #${row.userId}`,
    email: row.email || "—",
    organization: row.organization || "—",
    approvalStatus: mapApprovalStatus(row),
    approvedAt: row.subscription?.startDate ?? null,
    approvedBy: null,
    networkCount: limits?.maxNetworks ?? row.networkCount ?? 0,
    issuerCount: limits?.maxIssuersPerNetwork ?? 0,
    verifierCount: limits?.maxVerifiersPerNetwork ?? 0,
    serviceCount: limits?.maxServicesPerIssuer ?? 0,
    claimCount: limits?.maxClaimsPerVerifier ?? 0,
    holderCount: limits?.maxNccSubusers ?? 0,
    updatedAt: row.subscription?.startDate ?? new Date().toISOString(),
  };
}

/**
 * Portal Licensing data hook.
 * Reads NCC users & subscription limits from GET /admin/ncc-users and persists via
 * PUT /admin/ncc-users/:userId/limits when VITE_API_BASE is set.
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
      const rows = await api.listNccUsers();
      setSandboxes(rows.map(mapNccUserRow));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load portal licensing entries.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let active = true;
    api
      .listNccUsers()
      .then((rows) => {
        if (!active) return;
        setSandboxes(rows.map(mapNccUserRow));
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load portal licensing entries.");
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
        const numericId = Number(id.replace(/^USR-/, ""));
        await api.setNccUserLimits(numericId, {
          maxNetworks: quotas.networkCount,
          maxIssuersPerNetwork: quotas.issuerCount,
          maxVerifiersPerNetwork: quotas.verifierCount,
          maxServicesPerIssuer: quotas.serviceCount,
          maxClaimsPerVerifier: quotas.claimCount,
          maxNccSubusers: quotas.holderCount,
        });
        await reload();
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
    [reload],
  );

  return {
    sandboxes,
    isLoading,
    error,
    reload,
    updateSandboxQuotas,
  };
}
