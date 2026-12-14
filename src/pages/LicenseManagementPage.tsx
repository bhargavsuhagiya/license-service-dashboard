import { KeyRound } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export function LicenseManagementPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="License Management"
        description="Issue, renew, inspect, and revoke cryptographic enterprise licenses."
      />

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-background text-primary">
            <KeyRound className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            License Operations Console
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            License key generation, entitlement policies, and lifecycle workflows will be integrated
            here in the next milestone.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
