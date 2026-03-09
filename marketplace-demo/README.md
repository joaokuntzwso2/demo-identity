# WSO2 Identity Server 7.2 — Marketplace IAM/CIAM Demo (React SPA)

## What this demo shows
- OIDC login/logout (Auth Code + PKCE) with WSO2 IS 7.2 using `@asgardeo/react`
- Marketplace-style UI (landing, dashboard, profile)
- Protected API calls (`/api/me` for any signed-in user, `/api/admin` for admin roles)
- Role-based route guard for `/admin`

## Prereqs
- Node.js 20+
- WSO2 Identity Server 7.2 with a SPA application configured

## Configure
1. Copy `.env.example` to `.env`
2. Fill:
   - `VITE_IS_SERVER_ORIGIN` (e.g., https://is.company.com:9443)
   - `VITE_IS_CLIENT_ID` (SPA application's client id)
   - Redirect URLs must match WSO2 IS app config:
     - `http://localhost:5173/callback`
     - `http://localhost:5173/`

## Run
```bash
npm i
npm run dev
