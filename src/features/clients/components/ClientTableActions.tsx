import { Eye } from "lucide-react";
import type { ClientRecord } from "@/features/clients/types/client.types";
import { Button } from "@/components/ui/button";

interface ClientTableActionsProps {
  client: ClientRecord;
  onView: (client: ClientRecord) => void;
}

export function ClientTableActions({ client, onView }: ClientTableActionsProps) {
  const canView = client.status === "Active" || client.status === "Pending";

  return (
    <div className="flex h-full items-center justify-end">
      <Button
        variant="ghost"
        size="sm"
        disabled={!canView}
        onClick={() => onView(client)}
        aria-label={`View and edit ${client.name}`}
        title={
          canView
            ? "Review details & issue SDK license"
            : "Inactive client"
        }
        className="h-7 px-2.5 text-xs text-primary hover:bg-primary/10 hover:text-primary-hover"
      >
        <Eye className="h-3.5 w-3.5" />
        View / Edit
      </Button>
    </div>
  );
}
