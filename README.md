# license-service-dashboard

Trustgrid SSI **License Service** admin console — the UI our team uses to manage clients and
issue / renew / revoke licenses. **Vite + React + TypeScript + Tailwind + shadcn/ui**.
It talks only to the License Service **Admin API** (see `../license-service-backend`).

## Screens
- **Login** — email + password; the only way in. Accounts are seeded with the backend's
  `npm run create-admin` CLI (no public sign-up).
- **Clients** — list every customer, add a new one (company + contact + app details).
- **Client detail** — the client's licenses with status, what each is bound to, and actions:
  **Issue license** (SDK or platform, with a guided form), **Renew**, **Revoke**, **Copy** `license.lic`.
- **Audit log** — every issue / renew / revoke, newest first.

## Run it
```bash
cp .env.example .env         # point VITE_API_BASE at the backend
npm install
npm run dev                  # http://localhost:5173
```
The backend must be running first (`cd ../license-service-backend && npm run dev`), and you need
an admin account to log in:
```bash
cd ../license-service-backend
npm run create-admin -- admin@trustgrid.local "StrongPassword" "Platform Admin"
```
Then open http://localhost:5173 and sign in.

### Auth
Login calls `POST /auth/login`, stores the returned JWT in `localStorage`, and sends it as a
Bearer token on every Admin API call. A `401` (expired/missing token) bounces you back to the
login page. There is no token baked into the build.

### Scripts
| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server (hot reload) |
| `npm run build` | type-check (`tsc`) + production build (`vite build`) |
| `npm run preview` | serve the production build |
| `npm run typecheck` | `tsc --noEmit` |

## Configuration
| Var | Purpose |
|---|---|
| `VITE_API_BASE` | base URL of the license-service-backend (default `http://localhost:4000`) |

> ⚠️ This is an **internal** console. Keep it behind your own network / SSO. Auth is a
> short-lived JWT held in `localStorage` — fine for an internal tool, not a public app.

## Project layout
```
src/
  main.tsx                 router (public /login + guarded app routes)
  lib/
    api.ts                 typed Admin API client (clients, licenses, audit)
    auth.ts                login / me / logout + token storage
    utils.ts               cn() + date formatting
  components/
    Layout.tsx             sidebar shell (admin + sign out)
    RequireAuth.tsx        route guard (validates the session via /auth/me)
    StatusBadge.tsx        active / revoked / expired badge
    IssueLicenseDialog.tsx issue wizard (SDK vs platform fields)
    ui/                    shadcn primitives (button, card, dialog, select, table, …)
  pages/
    LoginPage.tsx          email + password sign-in
    ClientsPage.tsx        list + add client
    ClientDetailPage.tsx   licenses + issue / renew / revoke / copy
    AuditPage.tsx          audit log
```

## How it maps to the plan
Issuing here calls `POST /admin/licenses`; the backend signs the license with Ed25519 and
returns the `license.lic` string, which you **Copy** and hand to the client. Revoking calls
`POST /admin/licenses/:id/revoke` — one click that locks every client holding that license on
its next status check. See `../license-service-backend/API.md` for the endpoints.
