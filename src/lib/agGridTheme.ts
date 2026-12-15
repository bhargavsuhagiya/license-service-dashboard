import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";

ModuleRegistry.registerModules([AllCommunityModule]);

export const enterpriseGridTheme = themeQuartz.withParams({
  backgroundColor: "#FFFFFF",
  foregroundColor: "#0F172A",
  headerBackgroundColor: "#F8FAFC",
  headerTextColor: "#475569",
  borderColor: "#E2E8F0",
  rowHoverColor: "#F1F5F9",
  selectedRowBackgroundColor: "#EFF6FF",
  accentColor: "#2563EB",
  fontFamily: '"Poppins", ui-sans-serif, system-ui, sans-serif',
  fontSize: 13,
  headerFontSize: 12,
  headerFontWeight: 600,
  rowHeight: 48,
  headerHeight: 42,
  wrapperBorderRadius: 0,
});
