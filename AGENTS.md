# Frontend agent guide

## Project overview

- This directory contains the React 19, TypeScript, Vite frontend for Matchday FC.
- Node.js 24 is required. Install dependencies with the project's lockfile; do not add a dependency for functionality already covered by the existing stack.
- Useful scripts: `npm run dev`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, and `npm run build`.
- Prefer the existing components, hooks, feature contexts, and CSS conventions. Keep changes focused and preserve existing route behavior and data contracts.

## Route and layout ownership

- `src/App.tsx` is the route table and authentication/staff route guard owner.
- Public pages: `/` (homepage), `/login`, `/signup`.
- Authenticated standalone pages: `/checkout/:planSlug`, `/receipt/:receiptNo`.
- Authenticated operational pages use `src/components/AppShell.tsx`: `/dashboard`, `/coaches`, `/staff`, `/sports`, `/facilities`, `/equipment`, `/tournaments`, `/registrations`, `/sessions`, `/attendance`, and `/access-denied`.
- `/members`, `/memberships`, and `/payments` are staff-only routes nested under the operational shell.
- Keep fallback/legacy redirects in `src/App.tsx` and page-title behavior in the existing title hook or shell. Add routes in the proper guard/layout group rather than bypassing those boundaries.
- `src/components/StandaloneHeader.tsx` is for public/auth/checkout/receipt/fallback page chrome. Operational navigation and settings belong to `AppShell`.

## Theme and styling

- `src/features/theme/ThemeContext.tsx` owns theme state and persistence (`matchday-theme`). New visitors default to dark; explicit light/dark choices persist across routes and visits. Keep the root `data-theme`, `.dark` class, `color-scheme`, and browser `theme-color` synchronized.
- Shared color tokens are defined in `src/styles/tokens.css` as RGB-channel custom properties. Use semantic tokens such as `--sc-surface`, `--sc-on-surface`, `--sc-on-surface-variant`, `--sc-primary`, `--sc-outline`, and `--sc-outline-variant` rather than adding page-specific light/dark hex values.
- Add tokens only when a repeated semantic need is not already covered. Keep intentionally cinematic media treatments and the white backing behind the UPI QR image where needed for its readability.
- Use `ThemeToggle` for theme controls. Any new standalone page header should expose the theme control; operational routes inherit the control through `AppShell`.
- Preserve keyboard focus visibility, accessible names, adequate contrast, mobile layouts, and reduced-motion behavior when touching UI styles.

## Design and implementation skills

Before UI/UX work, read and follow the local skills:

- `.opencode/skills/ui-ux-pro-max/SKILL.md` — design-system and targeted UI/UX research. Its local search scripts use Python 3 and do not need network access.
- `.opencode/skills/ponytail/SKILL.md` — favor the smallest complete change, reuse existing project patterns, and include a meaningful check for non-trivial behavior.

Treat skill output as guidance; project requirements and existing product patterns take precedence. Do not add dependencies or persist new design-system output unless the task calls for it.

## Verification

- For logic or behavior changes, add or update a focused test first, then run it and the relevant project checks.
- For UI changes, check both themes at desktop and phone widths and exercise keyboard focus for interactive controls.
- Before finishing, run at least `npm run typecheck`, `npm run lint`, and `npm test`; run `npm run build` and relevant Playwright tests for route/layout/theme changes.
- Do not start a separate backend server for frontend verification. Use the configured Vite development workflow.
