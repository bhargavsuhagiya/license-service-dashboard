import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { RequireAuth } from "@/auth/RequireAuth";
import { AppLayout } from "@/components/layout/AppLayout";
import { APP_ROUTES } from "@/routes/navigation";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ClientsPage } from "@/pages/ClientsPage";
import { LicenseManagementPage } from "@/pages/LicenseManagementPage";
import { SsiSandboxingPage } from "@/pages/SsiSandboxingPage";
import { AuditLogsPage } from "@/pages/AuditLogsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

const router = createBrowserRouter([
  {
    path: APP_ROUTES.login,
    element: <LoginPage />,
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/",
            element: <Navigate to={APP_ROUTES.dashboard} replace />,
          },
          {
            path: APP_ROUTES.dashboard,
            element: <DashboardPage />,
          },
          {
            path: APP_ROUTES.clients,
            element: <ClientsPage />,
          },
          {
            path: APP_ROUTES.licenseManagement,
            element: <LicenseManagementPage />,
          },
          {
            path: APP_ROUTES.ssiSandboxing,
            element: <SsiSandboxingPage />,
          },
          {
            path: APP_ROUTES.auditLogs,
            element: <AuditLogsPage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
