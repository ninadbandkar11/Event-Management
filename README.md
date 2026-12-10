# Eventora

React + Vite event management frontend for Vercel, designed to work with local seed data today and a separate Django REST Framework API later.

## Quick start

Requirements: Node.js `26.x` and npm.

```powershell
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run dev
```

PowerShell users can use `npm.cmd` if the `npm` script shim is blocked by the local execution policy.

## Modes

- Local Vite development defaults to seed mode when `VITE_ENABLE_SEED_DATA` is omitted.
- Set `VITE_ENABLE_SEED_DATA=true` to use the schema-shaped local CRUD store.
- Set `VITE_ENABLE_SEED_DATA=false` and configure `VITE_API_BASE_URL` to use Django.
- Production defaults to no seed records. Empty or failed API responses do not silently fall back to sample data.

Only public configuration belongs in `VITE_*` variables. Never put credentials or secrets in frontend environment files.

## Commands

```powershell
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

## Routes

`/`, `/explore`, `/events/:id`, `/about`, `/organizer`, `/login`, `/register`, `/studio`, and the custom wildcard 404 page.

## Documentation

- [Deployment guide](deployment.md) — local setup, seed/API configuration, GitHub, Vercel, domains, troubleshooting, and rollback.
- [Project audit](project-audit.md) — detected stack, schema mapping, changes, checks, and known backend limitations.

The frontend API path map in `src/lib/api.js` follows the supplied SQL schema. It is a proposed DRF contract; it does not create a backend or database. Proposal intake, authentication, and booking writes need backend endpoints before they can persist.
