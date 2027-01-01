# Matchday FC — Sports Club Management Frontend

A standalone React frontend for exploring a sports-club management experience. The project includes a seeded local demo and a public deployment.

**Live demo:** [overgeared-sports-club.vercel.app](https://overgeared-sports-club.vercel.app)

## Highlights

- Public club homepage and coach showcase.
- Member sign-in and registration flows, membership plans, checkout, and receipts.
- Staff-facing views for the dashboard, coaches, members, sports, facilities, equipment, tournaments, registrations, sessions, attendance, memberships, and payments.
- Seeded demo data stored in browser local storage, so the local demo can be explored without a configured backend.
- Persistent light/dark theme selection.

## Built with

React 19, TypeScript, Vite, React Router, TanStack Query, React Hook Form, and Zod. Vitest and Playwright are used for tests.

## Run locally

Requirements: Node.js 24.x and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The seeded demo is enabled by default. The optional HTTP adapter requires a compatible API; it is not needed for the seeded local demo.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

The repository contains club and sport artwork, but no dedicated application screenshot. The deployed demo above is the best way to preview the interface.
