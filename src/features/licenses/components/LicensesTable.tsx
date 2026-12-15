import { useMemo, useState } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { Ban, Check, Copy, Download, RefreshCw } from "lucide-react";
import { enterpriseGridTheme } from "@/lib/agGridTheme";
import { formatDate } from "@/lib/utils";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  LicenseRecord,
  LicenseStatus,
  LicenseType,
} from "@/features/licenses/types/license.types";

const STATUS_BADGE_MAP: Record<LicenseStatus, { variant: BadgeProps["variant"]; label: string }> = {
  active: { variant: "success", label: "Active" },
  expired: { variant: "warning", label: "Expired" },
  revoked: { variant: "destructive", label: "Revoked" },
};

function TypeCellRenderer(params: ICellRendererParams<LicenseRecord, LicenseType>) {
  const type = params.value;
  if (!type) return null;
  return (
    <div className="flex h-full items-center">
      <Badge variant={type === "sdk" ? "default" : "secondary"}>
        {type === "sdk" ? "SDK" : "Platform"}
      </Badge>
    </div>
  );
}

function StatusCellRenderer(params: ICellRendererParams<LicenseRecord>) {
  const record = params.data;
  if (!record) return null;
  const effective = record.effectiveStatus ?? record.status;
  const config = STATUS_BADGE_MAP[effective];
  return (
    <div className="flex h-full items-center">
      <Badge variant={config.variant}>{config.label}</Badge>
    </div>
  );
}

function CopyLicButton({ license }: { license: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(license);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => void handleCopy()}
      aria-label="Copy license.lic"
      title="Copy license.lic"
      className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );
}

function formatBoundTarget(license: LicenseRecord): string {
  const p = license.payloadJson;
  if (license.type === "sdk") {
    return String(p.appId ?? "—");
  }
  return String(p.deploymentId ?? "—");
}

function formatEntitlementsSummary(license: LicenseRecord): string {
  const p = license.payloadJson;
  if (license.type === "sdk") {
    const features = Array.isArray(p.features) ? p.features.join(", ") : "—";
    return features || "—";
  }
  const users = p.nccUserLimit ? `${p.nccUserLimit} users` : "—";
  const networks = p.entitlements?.maxNetworks ? `${p.entitlements.maxNetworks} networks` : "";
  return [users, networks].filter(Boolean).join(" · ");
}

interface LicensesTableProps {
  licenses: LicenseRecord[];
  loading?: boolean;
  quickFilterText?: string;
  onInspect: (license: LicenseRecord) => void;
  onRenew: (license: LicenseRecord) => void;
  onRevoke: (license: LicenseRecord) => void;
}

export function LicensesTable({
  licenses,
  loading = false,
  quickFilterText = "",
  onInspect,
  onRenew,
  onRevoke,
}: LicensesTableProps) {
  const defaultColDef = useMemo<ColDef<LicenseRecord>>(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
      flex: 1,
      minWidth: 120,
    }),
    [],
  );

  const columnDefs = useMemo<ColDef<LicenseRecord>[]>(
    () => [
      {
        headerName: "License ID",
        field: "id",
        minWidth: 145,
        maxWidth: 170,
        flex: 0.8,
        cellClass: "font-mono text-xs text-slate-700",
      },
      {
        headerName: "Client",
        field: "clientName",
        minWidth: 180,
        valueGetter: (params) => params.data?.clientName || params.data?.clientId || "—",
        cellClass: "font-medium text-slate-900",
      },
      {
        headerName: "Type",
        field: "type",
        minWidth: 110,
        maxWidth: 125,
        flex: 0.6,
        cellRenderer: TypeCellRenderer,
      },
      {
        headerName: "Bound To (App / Deployment)",
        colId: "boundTo",
        minWidth: 210,
        valueGetter: (params) => (params.data ? formatBoundTarget(params.data) : "—"),
        cellClass: "font-mono text-xs text-slate-700",
      },
      {
        headerName: "Limits / Features",
        colId: "summary",
        minWidth: 200,
        valueGetter: (params) => (params.data ? formatEntitlementsSummary(params.data) : "—"),
        cellClass: "text-xs text-slate-600",
      },
      {
        headerName: "Status",
        field: "status",
        minWidth: 115,
        maxWidth: 130,
        flex: 0.65,
        cellRenderer: StatusCellRenderer,
      },
      {
        headerName: "Expires",
        field: "expiresAt",
        minWidth: 130,
        maxWidth: 150,
        flex: 0.75,
        valueFormatter: (params) => formatDate(params.value as string | undefined),
        cellClass: "text-slate-600",
      },
      {
        headerName: "Actions",
        colId: "actions",
        minWidth: 165,
        maxWidth: 180,
        flex: 0.8,
        sortable: false,
        filter: false,
        resizable: false,
        pinned: "right",
        cellRenderer: (params: ICellRendererParams<LicenseRecord>) => {
          const record = params.data;
          if (!record) return null;
          return (
            <div className="flex h-full items-center justify-end gap-0.5">
              <CopyLicButton license={record.licenseString} />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onInspect(record)}
                aria-label={`Download JSON for ${record.id}`}
                title="View & download JSON"
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <Download className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRenew(record)}
                aria-label={`Renew ${record.id}`}
                title="Renew 90 days"
                className="h-7 px-2 text-xs text-primary hover:bg-primary/10 hover:text-primary-hover"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={record.status === "revoked"}
                onClick={() => onRevoke(record)}
                aria-label={`Revoke ${record.id}`}
                title="Revoke license"
                className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10"
              >
                <Ban className="h-3.5 w-3.5" />
              </Button>
            </div>
          );
        },
      },
    ],
    [onInspect, onRenew, onRevoke],
  );

  return (
    <div className="w-full overflow-x-auto">
      <div className="h-[520px] min-w-[920px] w-full">
        <AgGridReact<LicenseRecord>
          theme={enterpriseGridTheme}
          rowData={licenses}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          quickFilterText={quickFilterText}
          loading={loading}
          pagination
          paginationPageSize={10}
          paginationPageSizeSelector={[10, 25, 50]}
          animateRows={false}
          suppressCellFocus
          overlayNoRowsTemplate='<span class="text-sm text-slate-500">No licenses match the current criteria.</span>'
        />
      </div>
    </div>
  );
}
