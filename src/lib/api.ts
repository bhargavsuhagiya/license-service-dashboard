import type {
  AuditEntry,
  IssueLicenseInput,
  IssueResult,
  LicenseRecord,
} from "@/features/licenses/types/license.types";
import type {
  SandboxQuotas,
  SsiSandboxEntry,
} from "@/features/ssi-sandboxing/types/sandbox.types";

/**
 * Typed client for the TrustGrid License Service Admin API (ported from dev branch).
 */
const API_BASE = import.meta.env.VITE_API_BASE?.trim() ?? "";

export interface ApiClientRecord {
  id: string;
  companyName: string;
  companyType: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  appName: string | null;
  appId?: string | null;
  appLink: string | null;
  notes: string | null;
  createdAt: string;
  Licenses?: LicenseRecord[];
}

export function isApiConfigured(): boolean {
  return API_BASE.length > 0;
}

let tokenProvider: () => string | null = () => null;
let unauthorizedHandler: () => void = () => {};

/**
 * Registers token and 401 handlers from AuthProvider without creating circular imports.
 */
export function configureApiAuth(options: {
  getToken: () => string | null;
  onUnauthorized: () => void;
}): void {
  tokenProvider = options.getToken;
  unauthorizedHandler = options.onUnauthorized;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE) {
    throw new Error("VITE_API_BASE is not configured.");
  }

  const token = tokenProvider();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401) {
      unauthorizedHandler();
    }
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // non-JSON error body
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  // Clients
  listClients: () => request<ApiClientRecord[]>("/admin/clients"),
  getClient: (id: string) =>
    request<ApiClientRecord>(`/admin/clients/${encodeURIComponent(id)}`),
  createClient: (data: Partial<ApiClientRecord> & { companyName: string }) =>
    request<ApiClientRecord>("/admin/clients", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateClientStatus: (id: string, status: "Active" | "Inactive" | "Pending") =>
    request<ApiClientRecord>(`/admin/clients/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Licenses (SDK & Platform / Dashboard)
  listLicenses: (clientId?: string) => {
    const query = clientId
      ? `?${new URLSearchParams({ clientId }).toString()}`
      : "";
    return request<LicenseRecord[]>(`/admin/licenses${query}`);
  },
  issueLicense: (data: IssueLicenseInput) =>
    request<IssueResult>("/admin/licenses", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  renewLicense: (id: string, expiresInDays?: number) =>
    request<IssueResult>(`/admin/licenses/${encodeURIComponent(id)}/renew`, {
      method: "POST",
      body: JSON.stringify({ expiresInDays }),
    }),
  revokeLicense: (id: string, reason?: string) =>
    request<{ ok: boolean; status: string }>(
      `/admin/licenses/${encodeURIComponent(id)}/revoke`,
      {
        method: "POST",
        body: JSON.stringify({ reason }),
      },
    ),

  // Audit
  listAudit: () => request<AuditEntry[]>("/admin/audit"),

  // SSI Sandboxing (shared DB with NCC user approval)
  listSsiSandboxes: () => request<SsiSandboxEntry[]>("/admin/ssi-sandboxes"),
  updateSsiSandboxQuotas: (id: string, quotas: SandboxQuotas) =>
    request<SsiSandboxEntry>(
      `/admin/ssi-sandboxes/${encodeURIComponent(id)}/quotas`,
      {
        method: "PATCH",
        body: JSON.stringify(quotas),
      },
    ),
};
