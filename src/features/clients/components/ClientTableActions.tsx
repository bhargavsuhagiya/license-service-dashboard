import { Eye, Pencil } from "lucide-react";
import type { ClientRecord } from "@/features/clients/types/client.types";
import { Button } from "@/components/ui/button";

interface ClientTableActionsProps {
  client: ClientRecord;
  onView: (client: ClientRecord) => void;
  onEdit: (client: ClientRecord) => void;
}

export function ClientTableActions({ client, onView, onEdit }: ClientTableActionsProps) {
  return (
    <div className="flex h-full items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onView(client)}
        aria-label={`View ${client.name}`}
        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
      >
        <Eye className="h-3.5 w-3.5" />
        View
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onEdit(client)}
        aria-label={`Edit ${client.name}`}
        className="h-7 px-2 text-xs text-primary hover:bg-primary/10 hover:text-primary-hover"
      >
        <Pencil className="h-3.5 w-3.5" />
        Edit
      </Button>
    </div>
  );
}
