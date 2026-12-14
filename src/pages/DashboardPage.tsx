import { LayoutDashboard } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of active client licenses, issuance activity, and platform health."
      />

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-background text-primary">
            <LayoutDashboard className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            Analytics & Metrics Workspace
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Summary KPIs, license expiration timelines, and system telemetry will appear here once
            connected to the licensing backend API.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
