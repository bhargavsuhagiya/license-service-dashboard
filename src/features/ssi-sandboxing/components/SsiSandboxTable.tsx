import { useMemo } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { SlidersHorizontal } from "lucide-react";
import { enterpriseGridTheme } from "@/lib/agGridTheme";
import { formatDate } from "@/lib/utils";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  SandboxApprovalStatus,
  SsiSandboxEntry,
} from "@/features/ssi-sandboxing/types/sandbox.types";

const APPROVAL_BADGE_MAP: Record<
  SandboxApprovalStatus,
  { variant: BadgeProps["variant"]; dotClass: string }
> = {
  Approved: { variant: "success", dotClass: "bg-emerald-500" },
  "Pending Approval": { variant: "warning", dotClass: "bg-amber-500" },
  Suspended: { variant: "destructive", dotClass: "bg-red-500" },
};

function ApprovalCellRenderer(
  params: ICellRendererParams<SsiSandboxEntry, SandboxApprovalStatus>,
) {
  const status = params.value;
  if (!status) return null;
  const config = APPROVAL_BADGE_MAP[status];
  return (
    <div className="flex h-full items-center">
      <Badge variant={config.variant}>
        <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} />
        {status}
      </Badge>
    </div>
  );
}

interface SsiSandboxTableProps {
  entries: SsiSandboxEntry[];
  loading?: boolean;
  quickFilterText?: string;
  onConfigureQuotas: (entry: SsiSandboxEntry) => void;
}

export function SsiSandboxTable({
  entries,
  loading = false,
  quickFilterText = "",
  onConfigureQuotas,
}: SsiSandboxTableProps) {
  const defaultColDef = useMemo<ColDef<SsiSandboxEntry>>(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
      flex: 1,
      minWidth: 105,
    }),
    [],
  );

  const columnDefs = useMemo<ColDef<SsiSandboxEntry>[]>(
    () => [
      {
        headerName: "Sandbox ID",
        field: "id",
        minWidth: 115,
        maxWidth: 130,
        flex: 0.7,
        cellClass: "font-mono text-xs text-slate-700",
      },
      {
        headerName: "NCC User",
        field: "userName",
        minWidth: 165,
        cellClass: "font-medium text-slate-900",
      },
      {
        headerName: "Email",
        field: "email",
        minWidth: 210,
        cellClass: "text-xs text-slate-600",
      },
      {
        headerName: "Organization",
        field: "organization",
        minWidth: 185,
      },
      {
        headerName: "Approval",
        field: "approvalStatus",
        minWidth: 155,
        maxWidth: 175,
        flex: 0.9,
        cellRenderer: ApprovalCellRenderer,
      },
      {
        headerName: "Networks",
        field: "networkCount",
        type: "numericColumn",
        minWidth: 100,
        maxWidth: 115,
        flex: 0.55,
        cellClass: "font-mono text-xs font-semibold text-slate-800",
      },
      {
        headerName: "Issuers",
        field: "issuerCount",
        type: "numericColumn",
        minWidth: 95,
        maxWidth: 110,
        flex: 0.55,
        cellClass: "font-mono text-xs font-semibold text-slate-800",
      },
      {
        headerName: "Verifiers",
        field: "verifierCount",
        type: "numericColumn",
        minWidth: 100,
        maxWidth: 115,
        flex: 0.55,
        cellClass: "font-mono text-xs font-semibold text-slate-800",
      },
      {
        headerName: "Services",
        field: "serviceCount",
        type: "numericColumn",
        minWidth: 100,
        maxWidth: 115,
        flex: 0.55,
        cellClass: "font-mono text-xs font-semibold text-slate-800",
      },
      {
        headerName: "Claims",
        field: "claimCount",
        type: "numericColumn",
        minWidth: 95,
        maxWidth: 110,
        flex: 0.55,
        cellClass: "font-mono text-xs font-semibold text-slate-800",
      },
      {
        headerName: "Holders",
        field: "holderCount",
        type: "numericColumn",
        minWidth: 100,
        maxWidth: 115,
        flex: 0.55,
        cellClass: "font-mono text-xs font-semibold text-slate-800",
      },
      {
        headerName: "Approved At",
        field: "approvedAt",
        minWidth: 130,
        maxWidth: 145,
        flex: 0.75,
        valueFormatter: (params) => formatDate(params.value as string | null | undefined),
        cellClass: "text-xs text-slate-600",
      },
      {
        headerName: "Actions",
        colId: "actions",
        minWidth: 140,
        maxWidth: 155,
        flex: 0.8,
        sortable: false,
        filter: false,
        resizable: false,
        pinned: "right",
        cellRenderer: (params: ICellRendererParams<SsiSandboxEntry>) => {
          const entry = params.data;
          if (!entry) return null;
          const isApproved = entry.approvalStatus === "Approved";
          return (
            <div className="flex h-full items-center justify-end">
              <Button
                variant="ghost"
                size="sm"
                disabled={!isApproved}
                onClick={() => onConfigureQuotas(entry)}
                aria-label={`Configure sandbox limits for ${entry.userName}`}
                title={
                  isApproved
                    ? "Set issuer, verifier, service, claim & holder limits"
                    : "Super Admin approval required before configuring limits"
                }
                className="h-7 px-2.5 text-xs text-primary hover:bg-primary/10 hover:text-primary-hover"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Set Limits
              </Button>
            </div>
          );
        },
      },
    ],
    [onConfigureQuotas],
  );

  return (
    <div className="w-full overflow-x-auto">
      <div className="h-[520px] min-w-[1160px] w-full">
        <AgGridReact<SsiSandboxEntry>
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
          overlayNoRowsTemplate='<span class="text-sm text-slate-500">No NCC sandbox entries found.</span>'
        />
      </div>
    </div>
  );
}
