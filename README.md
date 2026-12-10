# Matchday FC React frontend

**Live website:** [https://frontend-mocha-nine-73.vercel.app](https://frontend-mocha-nine-73.vercel.app)

Standalone React 19 + TypeScript + Vite SPA port of the Sports Club management UI. The original Django templates remain in the parent workspace as visual and workflow references.

Typography uses the supplied Yeager mechanical display typeface for headings and display text throughout the site, with Inter retained for body copy and controls. The Yeager OTF files and included commercial-use license are in `public/fonts/yeager/`; the typeface is by Jeremy Nelson / Jeremy Nelson Design.

## Local demo

Requirements: Node.js 24.x and npm.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open `http://127.0.0.1:5173/`. Seed data is enabled by default and persists in browser localStorage.

| Role   | Username | Password      |
| ------ | -------- | ------------- |
| Staff  | `staff`  | `matchday123` |
| Member | `member` | `matchday123` |

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

Playwright uses Chromium. Install the browser once with `npx playwright install chromium` when it is not already available.

## Environment

See `.env.example`. `VITE_ENABLE_SEED_DATA=true` selects the full local demo. Set it to `false` to use the HTTP adapter and set `VITE_API_BASE_URL`, `VITE_API_TIMEOUT`, and `VITE_AUTH_MODE`. API mode requires compatible JSON authentication, checkout, and receipt endpoints; the current Django project does not expose those JSON operations. `VITE_*` variables are public client values and must not contain secrets.

## Vercel

The SPA is configured for Vercel with `vercel.json` rewrites so React Router deep links resolve to `index.html`.

- Framework preset: Vite
- Root directory: `./`
- Install command: `npm ci`
- Build command: `npm run build`
- Output directory: `dist`
- Node.js: 24.x

The parent Django repository ignores `frontend/`; publish this directory through the separate frontend repository rather than pushing it through the parent repository.

## Principal directories

```text
src/components/     App shell and reusable UI
src/features/       Authentication and appearance state
src/hooks/          Data queries and UI hooks
src/lib/            Date, route, status, and timetable helpers
src/mocks/          Seeded demo database and service
src/pages/          Public, commerce, dashboard, directory, and schedule pages
src/services/       Service interface and HTTP adapter
src/styles/         Design tokens and original shell styling
public/images/      Localized club artwork and UPI QR
```

See [`docs/api-contract.md`](docs/api-contract.md), [`docs/deployment.md`](docs/deployment.md), and [`docs/frontend-audit.md`](docs/frontend-audit.md) for the full integration contract, deploy steps, and QA audit.
