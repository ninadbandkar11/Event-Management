# Eventora deployment guide

## 1. Project overview

Eventora is a client-rendered event management frontend. It uses React and Vite, supports a local seed-data mode, and can connect to a separate Django REST Framework (DRF) API. Vercel serves the static production build; the Django API and its database must be hosted separately.

## 2. Technology stack and detected versions

Versions below are from the installed lockfile on 11 December 2026.

| Tool | Version |
| --- | --- |
| Node.js | 26.15.0 locally; project requires `26.x` |
| npm | 11.21.3 locally |
| React / React DOM | 19.3.1 |
| Vite | 7.3.8 |
| React Router DOM | 7.18.7 |
| Framer Motion | 12.43.0 |
| lucide-react | 0.468.0 |
| Vite React plugin | 5.2.0 |

The UI uses project CSS, Framer Motion, and Lucide icons. It does not use a CSS framework or a browser database driver. `package-lock.json` is the npm lockfile and should be committed with changes to `package.json`.

## 3. System requirements

- Node.js `26.x` and npm 11 or a compatible npm version.
- Git for source control and GitHub deployment.
- A Vercel account for hosting.
- An independently hosted Django/DRF API for live backend mode.

Check local versions with:

```powershell
node --version
npm.cmd --version
```

Vite 7 itself requires Node 20.19+ or 22.12+, and this project pins Node 26.x because Vercel now supports Node 26 LTS. See [Vite's requirements](https://vite.dev/guide/) and [Vercel's Node 26 announcement](https://vercel.com/changelog/node-js-26-lts-is-now-generally-available-on-vercel).

## 4. Project folder structure

```text
public/                 Static files, favicon, event image fallback
src/
  components/           Homepage, dashboard, FluxLines, CircularCarousel
  data/                 Event presentation utilities and separate seed records
  lib/                  Central API client and mock CRUD service
  App.jsx                Routes, page states, shared header/footer
  main.jsx               React entry point and global stylesheet imports
  *.css                  Theme and responsive styles
tests/                  Node test-runner tests for local CRUD services
.env.example             Safe local configuration template
.gitignore               Excludes environment files, build output, and caches
vercel.json              SPA rewrite for direct React Router URLs
vite.config.js           Vite React plugin configuration
```

## 5. Installation

From the project root:

```powershell
npm.cmd ci
```

`npm ci` installs the exact versions from `package-lock.json`. If PowerShell blocks the `npm` script shim due to its execution policy, use `npm.cmd` as above.

## 6. Local development setup

Create a local environment file and start Vite:

```powershell
Copy-Item .env.example .env
npm.cmd run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`. The development default enables seed data if `VITE_ENABLE_SEED_DATA` is omitted. Seed CRUD changes are saved in browser `localStorage` under `eventora:seed:v1`.

To reset local seed changes, clear that key in browser storage or call `api.resetSeedData()` from application code.

## 7. Environment variables

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Public base URL for the Django REST API. No trailing slash is required. |
| `VITE_ENABLE_SEED_DATA` | `true` or `false` | Uses the local mock database when `true`; uses the real API when `false`. |
| `VITE_API_TIMEOUT_MS` | `15000` | Request timeout in milliseconds; values below 1000 use the 15-second default. |

Vite variables prefixed by `VITE_` are included in browser code. Put only public URLs and flags there. Never place passwords, Django `SECRET_KEY`, database credentials, private API tokens, or payment secrets in these values. `.env` files are ignored by Git; `.env.example` contains safe examples only.

If the seed flag is omitted, local Vite development defaults to seed mode and production builds default to backend/offline mode. Set the variable explicitly in Vercel to choose the intended production behavior.

## 8. Enabling and disabling seed mode

For a local demo, set:

```env
VITE_ENABLE_SEED_DATA=true
```

For real API data, set:

```env
VITE_ENABLE_SEED_DATA=false
VITE_API_BASE_URL=https://api.example.com/api
```

Restart the local development server after changing `.env`. In seed mode, list/create/retrieve/update/replace/delete operations use the local mock service and persist in the browser. These operations are demonstrations and do not reach Django. In backend mode, no sample event records are inserted into empty or failed API responses. Empty results display an empty state; API failures display an error and retry action.

## 9. API and future backend configuration

The shared client is `src/lib/api.js`; resource paths are centralized in `API_RESOURCES`. CRUD methods are shared by all resources. The client supports JSON and multipart/form-data creation, in-memory bearer-token headers through `api.setAccessToken(token)`, centralized HTTP/network/timeout/CORS errors, and a configurable timeout. Tokens are not written to persistent browser storage.

The suggested DRF router paths follow the supplied SQL schema. Adjust only the central resource map if the backend uses different routes.

| SQL table | Collection path | Primary key |
| --- | --- | --- |
| `Event_Categories` | `/event-categories/` | `category_id` |
| `Event_Venues` | `/event-venues/` | `venue_id` |
| `Event_Customers` | `/event-customers/` | `customer_id` |
| `Event_Staff` | `/event-staff/` | `staff_id` |
| `Event_Vendors` | `/event-vendors/` | `vendor_id` |
| `Event_Sponsors` | `/event-sponsors/` | `sponsor_id` |
| `Event_Details` | `/events/` | `event_id` |
| `Event_Bookings` | `/bookings/` | `booking_id` |
| `Event_Feedback` | `/feedback/` | `feedback_id` |
| `Staff_Assignments` | `/staff-assignments/` | `assignment_id` |
| `Vendor_Assignments` | `/vendor-assignments/` | `event_vendor_id` |
| `Sponsor_Assignments` | `/sponsor-assignments/` | `event_sponsor_id` |
| `Event_Payments` | `/payments/` | `payment_id` |
| `Event_Tickets` | `/tickets/` | `ticket_id` |

Each collection supports `GET` and `POST`. A detail path `/<id>/` supports `GET`, `PATCH`, `PUT`, and `DELETE`. DRF array and paginated `{ count, next, previous, results }` responses are accepted. For event cards, serializers should provide `category_name`, `venue_name`, and venue `city`. The SQL event table has no image or ticket-price columns; the adapter accepts optional derived `image_url` and `starting_price`, otherwise uses the local generic image placeholder and neutral ticket text.

When deploying Django, allow the Vercel production domain and preview domains in Django's CORS configuration. If using cookie authentication, configure CSRF and same-site cookies in Django. Do not assume frontend validation replaces server-side authorization or input validation. Authentication, proposal submission, and booking writes remain unconnected until their API contract is agreed; the current screens state this clearly and do not claim to persist those actions.

## 10. Production build instructions

Run the unit tests and production build before deployment:

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

The production output directory is `dist/`. Vercel detects Vite and normally selects `npm run build` and `dist` automatically. The existing `vercel.json` adds only the SPA rewrite required by React Router.

## 11. Create a Vercel account/project

1. Sign in to [Vercel](https://vercel.com/).
2. Choose **Add New → Project**.
3. Import the GitHub repository after completing the GitHub steps below.
4. Keep the Vite framework preset. Confirm the root directory is the repository root.

## 12. Prepare a GitHub repository

This workspace now has a local Git repository on `main` and an initial commit (`c97668f`). No GitHub remote has been added and nothing has been pushed. For a fresh copy that has not been initialized, use:

```powershell
git init -b main
git add .
git status
git commit -m "Prepare Eventora frontend for deployment"
```

Review `git status` before committing. `.env`, `.env.*` files, `node_modules`, `dist`, `.vercel`, and logs are ignored; `.env.example` remains included.

## 13. Create GitHub repository and push

1. On GitHub, create a new empty repository, for example `eventora-event-management`. Do not initialize it with a README if you already committed the local project.
2. Copy the repository's HTTPS or SSH URL, then run:

```powershell
git remote add origin https://github.com/YOUR-ACCOUNT/eventora-event-management.git
git push -u origin main
```

Replace `YOUR-ACCOUNT` with your GitHub username or organization. This project has no configured remote; no repository has been created or pushed from this workspace.

## 14. Connect GitHub to Vercel

In Vercel, select **Add New → Project**, authorize GitHub if requested, and import the repository. Select `main` as the production branch. Vercel creates a production deployment for pushes to `main` and Preview deployments for other branches and pull requests.

## 15. Vercel build settings

Verify these settings in **Project → Settings → Build and Deployment**:

- Framework preset: **Vite**
- Root directory: `.` (repository root)
- Install command: `npm install` (Vercel uses the lockfile; `npm ci` is also suitable)
- Build command: `npm run build`
- Output directory: `dist`
- Node.js version: `26.x` (also constrained by `package.json` and `.nvmrc`)

No Vercel Functions or server-side rendering are required for this static frontend.

## 16. Production environment variables

In **Project → Settings → Environment Variables**, add the values for Production and Preview as appropriate:

```text
VITE_API_BASE_URL=https://YOUR-DJANGO-API-DOMAIN/api
VITE_ENABLE_SEED_DATA=false
VITE_API_TIMEOUT_MS=15000
```

Use the real public API URL. Do not copy `.env` secrets into Vercel frontend variables. Vite injects these values at build time, so changing them requires a new deployment.

For a public design demo with no backend, `VITE_ENABLE_SEED_DATA=true` is available, but it displays editable browser-local demonstration data, not shared or persisted server records.

## 17. Deploy the application

After connecting the repository, choose **Deploy** in Vercel. The same deployment can be triggered by pushing a commit to `main`. Watch the build log; it should run `npm install` and `npm run build` and publish `dist/`.

## 18. Test a deployed application

After deployment:

1. Open the deployment URL and visit `/`, `/explore`, `/about`, `/organizer`, `/studio`, `/login`, and `/register`.
2. Open an event detail from Explore and refresh the event URL directly.
3. Open an unknown path and confirm the branded 404 page appears.
4. Check the browser console and Network panel for failed chunks, API requests, or images.
5. In backend mode, check API CORS and response schemas. In seed mode, confirm a CRUD change survives a refresh in that browser.
6. Check the header menu and carousel with mouse, keyboard, and a mobile viewport.

Automated local checks are `npm test` and `npm run build`. Browser/device testing should also be done against the Vercel Preview deployment; no Vercel account or remote deployment is connected from this workspace.

## 19. Custom domain

In Vercel, open **Project → Settings → Domains**, add the domain, and copy the DNS records Vercel provides into your domain registrar. Wait for Vercel's DNS/TLS checks to pass. Add the final custom origin to Django CORS and CSRF trusted-origin settings as needed.

## 20. Troubleshooting

| Symptom | Check |
| --- | --- |
| Direct route refresh returns a Vercel 404 | Confirm `vercel.json` is at the project root and its SPA rewrite is deployed. |
| Build reports unsupported Node | Confirm Node is `26.x` in Vercel settings and `package.json`; trigger a fresh deployment. |
| No events appear in backend mode | Confirm `VITE_ENABLE_SEED_DATA=false`, the API URL, endpoint path, published records, and response schema. Empty backend responses intentionally do not fall back to sample records. |
| API reports a network/CORS error | Test the API URL independently, enable HTTPS, and allow the exact Vercel origin in Django CORS. |
| A route is blank while loading | Check the browser console and chunk requests. The route loading state and error boundary should expose a recoverable message. |
| Images fail | Check the event serializer's `image_url`; the frontend uses a local SVG placeholder when absent. Homepage editorial photography uses Unsplash URLs. |
| PowerShell says `npm.ps1` scripts are disabled | Use `npm.cmd` commands in PowerShell. |
| Local mock data has unexpected edits | Clear `localStorage` key `eventora:seed:v1` or invoke `api.resetSeedData()`. |

## 21. Update the project after deployment

Make a focused change on a feature branch, run tests/build, then commit and push:

```powershell
git checkout -b update/eventora-content
npm.cmd test
npm.cmd run build
git add .
git commit -m "Update Eventora frontend"
git push -u origin update/eventora-content
```

Vercel creates a Preview deployment for that branch. Review it, merge the pull request into `main`, and Vercel automatically builds and deploys the production branch.

## 22. Redeploy changes

The normal redeployment is a push/merge to the configured production branch. A manual redeploy is available from the deployment's Vercel dashboard when needed. A redeploy uses the environment variables configured for that environment.

## 23. Connect the future Django backend

1. Implement DRF viewsets/serializers for the schema resources and agree on authentication and proposal/booking contracts.
2. Set `VITE_API_BASE_URL` to the deployed API root and `VITE_ENABLE_SEED_DATA=false` in Vercel.
3. Ensure the event endpoint returns `event_id`, `event_name`, `start_datetime`, category/venue display names, venue city, and optional `image_url`/`starting_price`.
4. Configure Django CORS, TLS, CSRF if cookies are used, and server-side permission/input validation.
5. Deploy a new frontend build. Endpoint paths can be adjusted centrally in `src/lib/api.js`.

The frontend API map is a proposed contract; it does not create Django endpoints or a database. Authentication, event proposal intake, and booking submission still need backend routes and agreed payloads.

## 24. Roll back

In Vercel, open **Deployments**, choose a known-good deployment, and use **Promote to Production** or redeploy it. If the issue is a Git change, revert the commit and push the revert; the normal production branch build will publish the rollback.

## 25. Production maintenance checklist

- Keep Node and dependencies current within supported major versions; review lockfile changes.
- Run `npm ci`, `npm test`, `npm run build`, and `npm audit` during updates.
- Review Django CORS, authorization, validation, rate limits, and logs separately from this frontend.
- Keep secrets out of `VITE_*` variables and Git.
- Verify API response shape and direct route refresh after deployments.
- Monitor external image/font availability and replace remote assets with owned assets if required.
- Confirm the production seed flag remains false after the backend is connected.
