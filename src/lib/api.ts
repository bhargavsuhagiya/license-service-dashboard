import type {
  AuditEntry,
  IssueLicenseInput,
  IssueResult,
  LicenseRecord,
} from "@/features/licenses/types/license.types";

/**
 * Typed client for license-service-backend (http://localhost:4001).
 */
const API_BASE = import.meta.env.VITE_API_BASE?.trim() ?? "";

export type BackendClientStatus = "pending" | "active" | "suspended";
export type BackendSubscriptionStatus = "active" | "suspended" | "expired" | "pending";

export interface ApiClientRecord {
  id: string;
  companyName: string;
  companyType: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  appName: string | null;
  appLink: string | null;
  notes: string | null;
  status: BackendClientStatus;
  tier: string;
  platform: string | null;
  androidPackageName: string | null;
  androidCertSha256: string | null;
  iosBundleId: string | null;
  iosTeamId: string | null;
  createdAt: string;
  updatedAt?: string;
  Licenses?: LicenseRecord[];
}

export interface ApproveClientResult {
  clientId: string;
  status: BackendClientStatus;
  licenseId: string;
  license: string;
  expiresAt: string;
  emailed: boolean;
  emailError: string | null;
}

export interface BackendSubscriptionLimits {
  maxNccSubusers: number;
  maxNetworks: number;
  maxIssuersPerNetwork: number;
  maxVerifiersPerNetwork: number;
  maxServicesPerIssuer: number;
  maxClaimsPerVerifier: number;
  maxDidsPerNetwork: number;
}

export interface ApiNccUserRow {
  userId: number;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  organization: string | null;
  networkCount: number;
  subscription: {
    id: number;
    status: BackendSubscriptionStatus;
    effectiveStatus: BackendSubscriptionStatus;
    planId: number | null;
    startDate: string | null;
    expiryDate: string | null;
    limits: BackendSubscriptionLimits;
  } | null;
}

export interface UpdateNccLimitsPayload extends Partial<BackendSubscriptionLimits> {
  status?: BackendSubscriptionStatus;
  planId?: number | null;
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
  // Clients (/admin/clients)
  listClients: () => request<ApiClientRecord[]>("/admin/clients"),
  getClient: (id: string) =>
    request<ApiClientRecord>(`/admin/clients/${encodeURIComponent(id)}`),
  createClient: (data: Partial<ApiClientRecord> & { companyName: string }) =>
    request<ApiClientRecord>("/admin/clients", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  approveClient: (id: string, expiresInDays = 30) =>
    request<ApproveClientResult>(
      `/admin/clients/${encodeURIComponent(id)}/approve`,
      {
        method: "POST",
        body: JSON.stringify({ expiresInDays }),
      },
    ),

  // SDK Licenses (/admin/licenses)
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
  renewLicense: (id: string, expiresInDays = 90) =>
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

  // Audit Logs (/admin/audit)
  listAudit: () => request<AuditEntry[]>("/admin/audit"),

  // Portal Licensing / NCC Users (/admin/ncc-users)
  listNccUsers: () => request<ApiNccUserRow[]>("/admin/ncc-users"),
  setNccUserLimits: (userId: number, payload: UpdateNccLimitsPayload) =>
    request<unknown>(`/admin/ncc-users/${encodeURIComponent(String(userId))}/limits`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};
