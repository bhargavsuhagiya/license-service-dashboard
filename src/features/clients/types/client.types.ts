export type ClientStatus = "Active" | "Inactive" | "Pending";

export interface ClientRecord {
  id: string;
  name: string;
  organization: string;
  companyName?: string;
  companyType?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  appName?: string;
  appLink?: string;
  notes?: string;
  appId?: string;
  androidPackageName?: string;
  androidCertSha256?: string;
  iosBundleId?: string;
  iosTeamId?: string;
  status: ClientStatus;
  createdAt: string;
}

export interface CreateClientInput {
  name: string;
  organization: string;
  email: string;
  status: ClientStatus;
}
