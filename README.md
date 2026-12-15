# Enterprise License Management Platform

Frontend foundation for an enterprise License Management Platform built with **React 19**, **Vite**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui**, **React Router DOM**, **Keycloak (`keycloak-js`)**, and **AG Grid Community**.

## Tech Stack

- **Package manager:** `pnpm`
- **Framework:** React 19 + TypeScript (strict mode)
- **Build tool:** Vite 8
- **Styling & UI:** Tailwind CSS v4 + shadcn/ui (Radix primitives) + Lucide Icons
- **Routing:** React Router DOM (`createBrowserRouter`)
- **Authentication:** `keycloak-js` (Authorization Code + PKCE S256) + local static mode for quick preview
- **Data Grid:** AG Grid React (`ag-grid-community` + `ag-grid-react`)

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `VITE_AUTH_MODE` | `"static"` for local dummy credentials, or `"keycloak"` for Keycloak OIDC | `static` |
| `VITE_KEYCLOAK_URL` | Base URL of your Keycloak server (when `VITE_AUTH_MODE=keycloak`) | `http://localhost:8080` |
| `VITE_KEYCLOAK_REALM` | Keycloak realm name | `license-platform` |
| `VITE_KEYCLOAK_CLIENT_ID` | Public OIDC client ID | `license-dashboard` |

## Authentication Modes

### 1. Static Dummy Credentials (Default for Quick Preview)

With `VITE_AUTH_MODE=static`, `/login` signs in locally using the pre-configured dummy administrator credentials (matching `keycloak/realm-export.json`):

- **Username:** `admin.user`
- **Password:** `DevPass!2026`

### 2. Keycloak OIDC (Existing Account / Realm Import)

You can connect your existing Keycloak instance without Docker:

1. Either import `keycloak/realm-export.json` into your Keycloak server, or configure an existing realm with a public client (`license-dashboard`) using:
   - **Standard Flow:** Enabled (Authorization Code)
   - **PKCE Code Challenge Method:** `S256`
   - **Direct Access Grants:** Disabled
   - **Registration:** Disabled
   - **Valid Redirect URIs:** `http://localhost:5173/*`, `http://localhost:4173/*`
   - **Web Origins:** `http://localhost:5173`, `http://localhost:4173`
2. Set your Keycloak URL, realm, and client ID in `.env` and switch `VITE_AUTH_MODE=keycloak`:
   ```env
   VITE_AUTH_MODE=keycloak
   VITE_KEYCLOAK_URL=https://your-keycloak-host.example.com
   VITE_KEYCLOAK_REALM=license-platform
   VITE_KEYCLOAK_CLIENT_ID=license-dashboard
   ```

## Running the Frontend

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173`.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start Vite development server on port `5173` |
| `pnpm build` | Run TypeScript project build (`tsc -b`) and Vite production bundle |
| `pnpm preview` | Serve the production build locally on port `4173` |
| `pnpm lint` | Run ESLint across the repository |
| `pnpm typecheck` | Run strict TypeScript type-checking (`tsc -p tsconfig.app.json --noEmit`) |
