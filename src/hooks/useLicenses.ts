import { useCallback, useEffect, useState } from "react";
import { api, isApiConfigured } from "@/lib/api";
import { MOCK_CLIENTS } from "@/features/clients/data/mockClients";
import { MOCK_LICENSES } from "@/features/licenses/data/mockLicenses";
import type {
  IssueLicenseInput,
  LicenseRecord,
} from "@/features/licenses/types/license.types";

function normalizeLicense(row: LicenseRecord): LicenseRecord {
  return {
    ...row,
    type: row.type ?? "sdk",
  };
}

/**
 * Licenses data hook.
 * Connects to /admin/licenses (issue, renew, revoke) when VITE_API_BASE is set.
 */
export function useLicenses(clientId?: string) {
  const [licenses, setLicenses] = useState<LicenseRecord[]>(() =>
    isApiConfigured()
      ? []
      : clientId
        ? MOCK_LICENSES.filter((l) => l.clientId === clientId)
        : MOCK_LICENSES,
  );
  const [isLoading, setIsLoading] = useState<boolean>(isApiConfigured());
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!isApiConfigured()) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await api.listLicenses(clientId);
      setLicenses(rows.map(normalizeLicense));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load licenses.");
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let active = true;
    api
      .listLicenses(clientId)
      .then((rows) => {
        if (!active) return;
        setLicenses(rows.map(normalizeLicense));
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load licenses.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [clientId]);

  const issueLicense = useCallback(
    async (input: IssueLicenseInput): Promise<string> => {
      if (isApiConfigured()) {
        const res = await api.issueLicense(input);
        await reload();
        return res.license;
      }

      const id = `lic_${input.type === "sdk" ? "sdk" : "plt"}_${Date.now().toString(36).toUpperCase()}`;
      const now = new Date();
      const expires = new Date(now.getTime() + input.expiresInDays * 86_400_000);
      const client = MOCK_CLIENTS.find((c) => c.id === input.clientId);
      const encodedPayload = btoa(
        JSON.stringify({
          kid: "tg-ed25519-2026-01",
          type: input.type,
          ...input.limits,
        }),
      );
      const licenseString = `TG1.${encodedPayload}.SIG_LOCAL_DEMO`;

      const created: LicenseRecord = {
        id,
        clientId: input.clientId,
        clientName: client?.name ?? input.clientId,
        type: input.type,
        kid: "tg-ed25519-2026-01",
        payloadJson: { ...input.limits },
        status: "active",
        effectiveStatus: "active",
        issuedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
        revokedAt: null,
        revokeReason: null,
        licenseString,
        createdAt: now.toISOString(),
      };

      setLicenses((prev) => [created, ...prev]);
      return licenseString;
    },
    [reload],
  );

  const renewLicense = useCallback(
    async (id: string, expiresInDays = 90) => {
      if (isApiConfigured()) {
        await api.renewLicense(id, expiresInDays);
        await reload();
        return;
      }

      setLicenses((prev) => {
        const source = prev.find((lic) => lic.id === id);
        if (!source) return prev;

        const now = new Date();
        const nextExpiry = new Date(now.getTime() + expiresInDays * 86_400_000).toISOString();
        const newId = `lic_${source.type === "sdk" ? "sdk" : "plt"}_${Date.now().toString(36).toUpperCase()}`;
        const encodedPayload = btoa(
          JSON.stringify({
            kid: source.kid,
            type: source.type,
            ...source.payloadJson,
            renewedFrom: source.id,
          }),
        );

        const renewedLicense: LicenseRecord = {
          ...source,
          id: newId,
          status: "active",
          effectiveStatus: "active",
          issuedAt: now.toISOString(),
          expiresAt: nextExpiry,
          revokedAt: null,
          revokeReason: null,
          licenseString: `TG1.${encodedPayload}.SIG_LOCAL_RENEWED`,
          createdAt: now.toISOString(),
        };

        return [renewedLicense, ...prev];
      });
    },
    [reload],
  );

  const revokeLicense = useCallback(
    async (id: string, reason?: string) => {
      if (isApiConfigured()) {
        await api.revokeLicense(id, reason);
        await reload();
        return;
      }

      const revokedAt = new Date().toISOString();
      setLicenses((prev) =>
        prev.map((lic) =>
          lic.id === id
            ? {
                ...lic,
                status: "revoked",
                effectiveStatus: "revoked",
                revokedAt,
                revokeReason: reason?.trim() || "Revoked by administrator",
              }
            : lic,
        ),
      );
    },
    [reload],
  );

  return {
    licenses,
    isLoading,
    error,
    reload,
    issueLicense,
    renewLicense,
    revokeLicense,
  };
}
