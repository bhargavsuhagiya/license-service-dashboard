import { ScrollText } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export function AuditLogsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Immutable security trail of authentication and license administration events."
      />

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-background text-primary">
            <ScrollText className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            Security Audit Trail
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Actor activity, IP metadata, and signed license state transitions will stream into this
            view once backend audit endpoints are wired up.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
