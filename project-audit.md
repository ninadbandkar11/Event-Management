# Eventora project audit

**Audit date:** 11 December 2026  
**Scope:** Existing repository at the project root, supplied event-management SQL schema, Vite/Vercel configuration, installed npm dependency tree, API boundary, route structure, and current build/test commands.

## Executive summary

This is an existing React 19 + Vite 7 single-page frontend using React Router 7. It does not contain a Django backend or database driver. The project has the right static deployment shape for Vercel; `vercel.json` supplies the SPA rewrite needed for direct nested-route refreshes. Node 26.x is pinned and currently supported by Vercel. A production build completed successfully during this audit.

Before this audit, sample records were imported directly by UI components, the frontend fell back to sample events when the API URL was absent, API requests had no timeout/auth/error abstraction, and there was no seed-mode environment switch or automated test command. Those behaviors are being replaced with an explicit seed/backend/offline mode, a schema-shaped local CRUD service, centralized API handling, error/loading/empty states, and tests.

## Detected technologies

| Area | Finding |
| --- | --- |
| Framework | React 19.3.1 with Vite 7.3.8 |
| Languages | JavaScript/JSX and CSS; SQL schema is supplied separately |
| Runtime/package manager | Node 26.x; npm 11.21.3 locally; npm lockfile v3 |
| Routing | React Router DOM 7.18.7, client-side routes |
| Animation | Framer Motion 12.43.0 plus the supplied WebGL/DOM carousel components |
| Icons | lucide-react 0.468.0 |
| Styling | Project-authored CSS; no Tailwind, Bootstrap, or component framework |
| Backend | Future separate Django REST Framework service; no backend source or database driver in this repository |
| Deployment | Vercel static build, output `dist/`, SPA rewrite in `vercel.json` |
| External assets | Unsplash image URLs and Google Fonts loaded by the document |

## Routes found

| URL | Screen |
| --- | --- |
| `/` | Agency/event landing page |
| `/explore` | Searchable and filterable event list |
| `/events/:id` | Event details and booking preview |
| `/about` | About page |
| `/organizer` | Proposal request form UI |
| `/login`, `/register` | Authentication UI previews |
| `/studio` | Event workspace/dashboard |
| `*` | Custom not-found screen |

The SPA rewrite lets Vercel return the app shell for nested paths; React Router selects the page or branded wildcard route in the browser.

## SQL schema and API mapping

The supplied MySQL schema contains fourteen tables: `Event_Categories`, `Event_Venues`, `Event_Customers`, `Event_Staff`, `Event_Vendors`, `Event_Sponsors`, `Event_Details`, `Event_Bookings`, `Event_Feedback`, `Staff_Assignments`, `Vendor_Assignments`, `Sponsor_Assignments`, `Event_Payments`, and `Event_Tickets`. The central API client maps these to DRF-style collection paths and supports list/retrieve/create/patch/replace/delete.

The schema has no image URL or ticket price in `Event_Details`; those are optional serializer-derived values. Image placeholder behavior avoids displaying broken image icons when the API omits an image.

## Issues identified and changes made

- **Seed data and UI were coupled:** seed records now live in `src/data/seed.js`; local mock CRUD lives in `src/lib/mockApi.js`.
- **No seed toggle / fake fallback:** `VITE_ENABLE_SEED_DATA` controls the mode. Production defaults to no seed data. A disabled seed mode with no API reports offline/errors and shows empty states rather than inventing event records.
- **API setup was scattered/incomplete:** `src/lib/api.js` owns endpoint names, URL, timeout, JSON/multipart handling, bearer-token header hook, response normalization, and HTTP/network/timeout/CORS errors.
- **No local schema CRUD:** seed mode exposes all fourteen resources and persists changes in browser `localStorage`; reset support is centralized.
- **Loading/error/empty UI:** event lists, details, and dashboard now load through the service boundary and have explicit loading, retry/error, and empty states.
- **Runtime errors could blank a route:** a route-level React error boundary provides recovery links.
- **Not-found page lacked browser-back action:** a back action is included with home/explore navigation.
- **Vercel route handling:** retained the SPA rewrite and added Vercel schema validation metadata.
- **Build dependencies were production dependencies:** Vite and its React plugin are now categorized as development dependencies.
- **Deployment documentation and tests were absent:** added `deployment.md`, this audit, and native Node tests for the local CRUD service.
- **Environment safety:** `.env.example` documents only public values; `.gitignore` excludes real environment files and build/deployment artifacts.
- **Large first route bundle:** homepage and dashboard use lazy route imports. The supplied animated carousel is limited to event data, with reduced-motion handling in its component styles/code.

## Package and security review

Installed top-level versions (`npm ls --depth=0`):

```text
@vitejs/plugin-react 5.2.0
framer-motion 12.43.0
lucide-react 0.468.0
react 19.3.1
react-dom 19.3.1
react-router-dom 7.18.7
vite 7.3.8
```

No package upgrades were needed for the build. The npm advisory audit completed with zero reported vulnerabilities at audit time. Vite/plugin are build-time tools and are categorized in `devDependencies`. The browser token hook stores tokens in memory only; no persistent access token is stored. Frontend `VITE_*` variables are public build-time data, not secret storage.

## Validation performed

- `npm.cmd ls --depth=0` — all declared top-level packages resolve.
- `npm.cmd test` — four local mock CRUD tests pass.
- `npm.cmd run build` — Vite production build succeeds.
- `npm.cmd audit --json` — zero known vulnerabilities reported across runtime and build dependencies at audit time.
- `npm.cmd run preview` with `GET /events/1` — returned HTTP 200 and the React root shell for a nested direct URL.
- Visual browser/device validation and a live Vercel deployment were not performed; no browser automation or Vercel account/connection is configured. Use the deployment guide's Preview-deployment checks before production release.

## Remaining limitations

- Organizer proposal, login/register, and booking submission flows are UI previews; their database/API contracts are not defined by the supplied fourteen-table schema. They do not claim to write data.
- Live DRF endpoint behavior, authentication policy, CORS, and deployed database records cannot be verified until the backend is available.
- Remote Unsplash/Google Fonts requests need network access and their own availability; a local event SVG placeholder is used for missing event images.
- GitHub repository creation, Vercel project setup, custom domain wiring, and external deployment require the user's accounts and were not performed here.
