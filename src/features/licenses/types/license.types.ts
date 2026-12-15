export type LicenseType = "sdk" | "platform";
export type LicenseStatus = "active" | "revoked" | "expired";

export interface PlatformEntitlements {
  maxNetworks: number;
  maxIssuersPerNetwork: number;
  maxVerifiersPerNetwork: number;
  maxServices: number;
}

export interface IssueLimits {
  // SDK fields
  appId?: string;
  iosTeamId?: string;
  androidCertSha256?: string;
  features?: string[];
  // Platform / Dashboard deployment fields
  deploymentId?: string;
  nccUserLimit?: number;
  entitlements?: PlatformEntitlements;
}

export interface LicenseRecord {
  id: string;
  clientId: string;
  clientName?: string;
  type: LicenseType;
  kid: string;
  payloadJson: IssueLimits & Record<string, unknown>;
  status: LicenseStatus;
  effectiveStatus?: LicenseStatus;
  issuedAt: string;
  expiresAt: string;
  revokedAt: string | null;
  revokeReason: string | null;
  licenseString: string;
  createdAt: string;
}

export interface IssueLicenseInput {
  clientId: string;
  type: LicenseType;
  expiresInDays: number;
  limits: IssueLimits;
}

export interface IssueResult {
  license: string;
  licenseId: string;
  payload: Record<string, unknown>;
}

export interface AuditEntry {
  id: number;
  actor: string | null;
  action: string | null;
  target: string | null;
  detail: Record<string, unknown> | null;
  createdAt: string;
}
