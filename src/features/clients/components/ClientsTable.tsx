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

function StatusCellRenderer(params: ICellRendererParams<ClientRecord, ClientStatus>) {
  const status = params.value;
  if (!status) return null;
  const config = STATUS_BADGE_MAP[status];
  return (
    <div className="flex h-full items-center">
      <Badge variant={config.variant}>
        <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} />
        {status}
      </Badge>
    </div>
  );
}

interface ClientsTableProps {
  clients: ClientRecord[];
  loading?: boolean;
  quickFilterText?: string;
  onViewClient: (client: ClientRecord) => void;
  onEditClient: (client: ClientRecord) => void;
  onSelectionChange?: (selected: ClientRecord[]) => void;
}

export function ClientsTable({
  clients,
  loading = false,
  quickFilterText = "",
  onViewClient,
  onEditClient,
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
        cellRenderer: StatusCellRenderer,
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
        minWidth: 155,
        maxWidth: 170,
        flex: 0.8,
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
              onEdit={onEditClient}
            />
          );
        },
      },
    ],
    [onEditClient, onViewClient],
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
