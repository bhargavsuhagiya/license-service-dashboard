import { useMemo } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { Eye } from "lucide-react";
import { enterpriseGridTheme } from "@/lib/agGridTheme";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AuditEntry } from "@/features/licenses/types/license.types";

function formatAuditTimestamp(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getActionVariant(action: string | null): BadgeProps["variant"] {
  if (!action) return "secondary";
  if (action.includes("revoke")) return "destructive";
  if (action.includes("renew")) return "warning";
  if (action.includes("issue")) return "success";
  return "secondary";
}

function ActionCellRenderer(params: ICellRendererParams<AuditEntry, string | null>) {
  const action = params.value ?? "unknown";
  return (
    <div className="flex h-full items-center">
      <Badge variant={getActionVariant(action)}>{action}</Badge>
    </div>
  );
}

interface AuditLogsTableProps {
  entries: AuditEntry[];
  loading?: boolean;
  quickFilterText?: string;
  onInspect: (entry: AuditEntry) => void;
}

export function AuditLogsTable({
  entries,
  loading = false,
  quickFilterText = "",
  onInspect,
}: AuditLogsTableProps) {
  const defaultColDef = useMemo<ColDef<AuditEntry>>(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
      flex: 1,
      minWidth: 120,
    }),
    [],
  );

  const columnDefs = useMemo<ColDef<AuditEntry>[]>(
    () => [
      {
        headerName: "ID",
        field: "id",
        minWidth: 80,
        maxWidth: 95,
        flex: 0.4,
        cellClass: "font-mono text-xs text-slate-600",
      },
      {
        headerName: "When",
        field: "createdAt",
        minWidth: 170,
        maxWidth: 195,
        flex: 0.9,
        valueFormatter: (params) => formatAuditTimestamp(params.value as string | undefined),
        cellClass: "text-xs text-slate-600",
      },
      {
        headerName: "Actor",
        field: "actor",
        minWidth: 210,
        valueFormatter: (params) => (params.value as string | null) || "—",
        cellClass: "text-xs font-medium text-slate-900",
      },
      {
        headerName: "Action",
        field: "action",
        minWidth: 135,
        maxWidth: 160,
        flex: 0.7,
        cellRenderer: ActionCellRenderer,
      },
      {
        headerName: "Target",
        field: "target",
        minWidth: 150,
        maxWidth: 185,
        flex: 0.8,
        valueFormatter: (params) => (params.value as string | null) || "—",
        cellClass: "font-mono text-xs text-slate-700",
      },
      {
        headerName: "Detail",
        field: "detail",
        minWidth: 240,
        flex: 1.4,
        valueGetter: (params) =>
          params.data?.detail ? JSON.stringify(params.data.detail) : "—",
        cellClass: "font-mono text-xs text-slate-600",
      },
      {
        headerName: "Actions",
        colId: "actions",
        minWidth: 95,
        maxWidth: 110,
        flex: 0.5,
        sortable: false,
        filter: false,
        resizable: false,
        pinned: "right",
        cellRenderer: (params: ICellRendererParams<AuditEntry>) => {
          const entry = params.data;
          if (!entry) return null;
          return (
            <div className="flex h-full items-center justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onInspect(entry)}
                aria-label={`Inspect audit entry ${entry.id}`}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <Eye className="h-3.5 w-3.5" />
                View
              </Button>
            </div>
          );
        },
      },
    ],
    [onInspect],
  );

  return (
    <div className="w-full overflow-x-auto">
      <div className="h-[520px] min-w-[880px] w-full">
        <AgGridReact<AuditEntry>
          theme={enterpriseGridTheme}
          rowData={entries}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          quickFilterText={quickFilterText}
          loading={loading}
          pagination
          paginationPageSize={10}
          paginationPageSizeSelector={[10, 25, 50]}
          animateRows={false}
          suppressCellFocus
          overlayNoRowsTemplate='<span class="text-sm text-slate-500">No audit entries match the current criteria.</span>'
        />
      </div>
    </div>
  );
}
