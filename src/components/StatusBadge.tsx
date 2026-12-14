import { Badge } from "@/components/ui/badge";
import type { LicenseStatus } from "@/lib/api";

/** Maps a license status to a coloured badge. */
export function StatusBadge({ status }: { status: LicenseStatus }) {
  const variant =
    status === "active" ? "success" : status === "revoked" ? "destructive" : "warning";
  return <Badge variant={variant}>{status}</Badge>;
}
