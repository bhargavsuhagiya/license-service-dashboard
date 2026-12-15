import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { RequireAuth } from "@/auth/RequireAuth";
import { AppLayout } from "@/components/layout/AppLayout";
import { APP_ROUTES } from "@/routes/navigation";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ClientsRequestPage } from "@/pages/ClientsRequestPage";
import { SdkLicensePage } from "@/pages/SdkLicensePage";
import { PortalLicensingPage } from "@/pages/PortalLicensingPage";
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
            path: APP_ROUTES.clientsRequest,
            element: <ClientsRequestPage />,
          },
          {
            path: APP_ROUTES.sdkLicense,
            element: <SdkLicensePage />,
          },
          {
            path: APP_ROUTES.portalLicensing,
            element: <PortalLicensingPage />,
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
