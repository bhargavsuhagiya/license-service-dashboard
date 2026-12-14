/**
 * Typed client for the License Service Admin API.
 * All admin calls carry the bearer token from VITE_ADMIN_TOKEN.
 */

import { getToken, clearToken } from "./auth";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:4000";

/* ----------------------------------------------------------------- types */
export type LicenseType = "sdk" | "platform";
export type LicenseStatus = "active" | "revoked" | "expired";

export interface Client {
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
  createdAt: string;
  Licenses?: License[];
}

export interface License {
  id: string;
  clientId: string;
  type: LicenseType;
  kid: string;
  payloadJson: Record<string, unknown>;
  status: LicenseStatus;
  effectiveStatus?: LicenseStatus;
  issuedAt: string;
  expiresAt: string;
  revokedAt: string | null;
  revokeReason: string | null;
  licenseString: string;
  createdAt: string;
}

export interface AuditEntry {
  id: number;
  actor: string | null;
  action: string | null;
  target: string | null;
  detail: Record<string, unknown> | null;
  createdAt: string;
}

export interface IssueLimits {
  appId?: string;
  iosTeamId?: string;
  androidCertSha256?: string;
  features?: string[];
  deploymentId?: string;
  nccUserLimit?: number;
  entitlements?: Record<string, number>;
}

export interface IssueResult {
  license: string; // the license.lic file
  licenseId: string;
  payload: Record<string, unknown>;
}

/* ------------------------------------------------------------- transport */
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken() ?? ""}`,
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    // Session expired or missing — drop the token and send the user to login.
    if (res.status === 401) {
      clearToken();
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      /* non-JSON error body */
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/* ------------------------------------------------------------------- api */
export const api = {
  // clients
  listClients: () => request<Client[]>("/admin/clients"),
  getClient: (id: string) => request<Client>(`/admin/clients/${id}`),
  createClient: (data: Partial<Client> & { companyName: string }) =>
    request<Client>("/admin/clients", { method: "POST", body: JSON.stringify(data) }),

  // licenses
  listLicenses: (clientId?: string) =>
    request<License[]>(`/admin/licenses${clientId ? `?clientId=${clientId}` : ""}`),
  issueLicense: (data: {
    clientId: string;
    type: LicenseType;
    expiresInDays: number;
    limits: IssueLimits;
  }) => request<IssueResult>("/admin/licenses", { method: "POST", body: JSON.stringify(data) }),
  renewLicense: (id: string, expiresInDays?: number) =>
    request<IssueResult>(`/admin/licenses/${id}/renew`, {
      method: "POST",
      body: JSON.stringify({ expiresInDays }),
    }),
  revokeLicense: (id: string, reason?: string) =>
    request<{ ok: boolean; status: string }>(`/admin/licenses/${id}/revoke`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),

  // audit
  listAudit: () => request<AuditEntry[]>("/admin/audit"),
};
