import type { AuditEntry } from "@/features/licenses/types/license.types";

export const MOCK_AUDIT_ENTRIES: AuditEntry[] = [
  {
    id: 108,
    actor: "admin.user@license-platform.local",
    action: "license.issue",
    target: "lic_plt_01J9A8",
    detail: {
      clientId: "CL-1010",
      type: "platform",
      deploymentId: "stratos-ops-staging",
      expiresInDays: 90,
    },
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: 107,
    actor: "admin.user@license-platform.local",
    action: "license.issue",
    target: "lic_sdk_01J9A3",
    detail: {
      clientId: "CL-1003",
      type: "sdk",
      appId: "org.helioshealth.patientpass",
      expiresInDays: 90,
    },
    createdAt: "2026-11-20T14:15:00Z",
  },
  {
    id: 106,
    actor: "admin.user@license-platform.local",
    action: "license.issue",
    target: "lic_plt_01J9A6",
    detail: {
      clientId: "CL-1006",
      type: "platform",
      deploymentId: "solstice-civic-prod",
      nccUserLimit: 100,
    },
    createdAt: "2026-11-05T11:10:00Z",
  },
  {
    id: 105,
    actor: "admin.user@license-platform.local",
    action: "license.renew",
    target: "lic_plt_01J9A4",
    detail: {
      clientId: "CL-1004",
      deploymentId: "meridian-grid-us-east",
      expiresInDays: 180,
    },
    createdAt: "2026-10-18T08:45:00Z",
  },
  {
    id: 104,
    actor: "admin.user@license-platform.local",
    action: "license.issue",
    target: "lic_sdk_01J9A1",
    detail: {
      clientId: "CL-1001",
      type: "sdk",
      appId: "com.northstarfin.identity.wallet",
      features: ["issuance", "verification", "offline-credentials", "biometric-bind"],
    },
    createdAt: "2026-10-01T09:00:00Z",
  },
  {
    id: 103,
    actor: "security.ops@license-platform.local",
    action: "license.revoke",
    target: "lic_sdk_01J9A5",
    detail: {
      clientId: "CL-1005",
      reason: "Signing key rotated following contract termination",
    },
    createdAt: "2026-08-24T16:20:00Z",
  },
];
