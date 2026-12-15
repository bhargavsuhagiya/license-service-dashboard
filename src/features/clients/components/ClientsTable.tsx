import { useMemo } from "react";
import type {
  ColDef,
  ICellRendererParams,
  RowSelectionOptions,
} from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { enterpriseGridTheme } from "@/lib/agGridTheme";
import { formatDate } from "@/lib/utils";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { ClientTableActions } from "@/features/clients/components/ClientTableActions";
import type { ClientRecord, ClientStatus } from "@/features/clients/types/client.types";

const STATUS_BADGE_MAP: Record<ClientStatus, { variant: BadgeProps["variant"]; dotClass: string }> = {
  Active: { variant: "success", dotClass: "bg-emerald-500" },
  Inactive: { variant: "muted", dotClass: "bg-slate-400" },
  Pending: { variant: "warning", dotClass: "bg-amber-500" },
};

interface ClientsTableProps {
  clients: ClientRecord[];
  loading?: boolean;
  quickFilterText?: string;
  onViewClient: (client: ClientRecord) => void;
  onRequestActivate?: (client: ClientRecord) => void;
  onSelectionChange?: (selected: ClientRecord[]) => void;
}

export function ClientsTable({
  clients,
  loading = false,
  quickFilterText = "",
  onViewClient,
  onRequestActivate,
  onSelectionChange,
}: ClientsTableProps) {
  const rowSelection = useMemo<RowSelectionOptions<ClientRecord>>(
    () => ({
      mode: "multiRow",
      checkboxes: true,
      headerCheckbox: true,
      enableClickSelection: false,
    }),
    [],
  );

  const defaultColDef = useMemo<ColDef<ClientRecord>>(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
      flex: 1,
      minWidth: 130,
    }),
    [],
  );

  const columnDefs = useMemo<ColDef<ClientRecord>[]>(
    () => [
      {
        headerName: "Client ID",
        field: "id",
        minWidth: 120,
        maxWidth: 140,
        flex: 0.7,
        cellClass: "font-mono text-xs text-slate-700",
      },
      {
        headerName: "Client Name",
        field: "name",
        minWidth: 180,
        cellClass: "font-medium text-slate-900",
      },
      {
        headerName: "Organization",
        field: "organization",
        minWidth: 190,
      },
      {
        headerName: "Email",
        field: "email",
        minWidth: 220,
        cellClass: "text-slate-600",
      },
      {
        headerName: "Status",
        field: "status",
        minWidth: 125,
        maxWidth: 145,
        flex: 0.7,
        cellRenderer: (params: ICellRendererParams<ClientRecord, ClientStatus>) => {
          const status = params.value;
          const client = params.data;
          if (!status || !client) return null;
          const config = STATUS_BADGE_MAP[status];
          if (status === "Pending" && onRequestActivate) {
            return (
              <div className="flex h-full items-center">
                <button
                  type="button"
                  onClick={() => onRequestActivate(client)}
                  title="Click to activate client"
                  className="cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Badge
                    variant={config.variant}
                    className="transition-shadow hover:ring-2 hover:ring-amber-400/50"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} />
                    {status}
                  </Badge>
                </button>
              </div>
            );
          }
          return (
            <div className="flex h-full items-center">
              <Badge variant={config.variant}>
                <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} />
                {status}
              </Badge>
            </div>
          );
        },
      },
      {
        headerName: "Created At",
        field: "createdAt",
        minWidth: 135,
        maxWidth: 160,
        flex: 0.8,
        valueFormatter: (params) => formatDate(params.value as string | undefined),
        cellClass: "text-slate-600",
      },
      {
        headerName: "Actions",
        colId: "actions",
        minWidth: 120,
        maxWidth: 135,
        flex: 0.7,
        sortable: false,
        filter: false,
        resizable: false,
        pinned: "right",
        cellRenderer: (params: ICellRendererParams<ClientRecord>) => {
          if (!params.data) return null;
          return (
            <ClientTableActions
              client={params.data}
              onView={onViewClient}
            />
          );
        },
      },
    ],
    [onRequestActivate, onViewClient],
  );

  return (
    <div className="w-full overflow-x-auto">
      <div className="h-[540px] min-w-[780px] w-full">
        <AgGridReact<ClientRecord>
          theme={enterpriseGridTheme}
          rowData={clients}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          rowSelection={rowSelection}
          quickFilterText={quickFilterText}
          loading={loading}
          pagination
          paginationPageSize={10}
          paginationPageSizeSelector={[10, 25, 50]}
          animateRows={false}
          suppressCellFocus
          overlayNoRowsTemplate='<span class="text-sm text-slate-500">No clients match the current criteria.</span>'
          onSelectionChanged={(event) => {
            if (onSelectionChange) {
              onSelectionChange(event.api.getSelectedRows());
            }
          }}
        />
      </div>
    </div>
  );
}
