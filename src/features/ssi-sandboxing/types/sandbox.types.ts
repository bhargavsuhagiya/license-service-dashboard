export type SandboxApprovalStatus = "Approved" | "Pending Approval" | "Suspended";

export interface SandboxQuotas {
  networkCount: number;
  issuerCount: number;
  verifierCount: number;
  serviceCount: number;
  claimCount: number;
  holderCount: number;
}

export interface SsiSandboxEntry extends SandboxQuotas {
  id: string;
  nccUserId: string;
  userName: string;
  email: string;
  organization: string;
  approvalStatus: SandboxApprovalStatus;
  approvedAt: string | null;
  approvedBy: string | null;
  updatedAt: string;
}
