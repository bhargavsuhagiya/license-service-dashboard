export type ClientStatus = "Active" | "Inactive" | "Pending";

export interface ClientRecord {
  id: string;
  name: string;
  organization: string;
  email: string;
  appName?: string;
  appId?: string;
  iosTeamId?: string;
  androidCertSha256?: string;
  status: ClientStatus;
  createdAt: string;
}

export interface CreateClientInput {
  name: string;
  organization: string;
  email: string;
  status: ClientStatus;
}
