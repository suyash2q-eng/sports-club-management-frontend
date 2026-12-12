# Sidebar Toggle Implementation Plan

> **For agentic workers:** Implement the checked steps in order in the current session; use the test-first cycle below.

**Goal:** Replace desktop hover expansion with a stable, explicit toggle and center the emblem in every expanded sidebar/drawer.

**Architecture:** Keep the existing floating desktop rail and mobile drawer. Add independent desktop expansion state and a semantic toggle; retain mobile drawer state and close behavior. Use a centered brand area and explicit CSS transitions that honor reduced motion.

**Tech Stack:** React, TypeScript, CSS, Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-12-sidebar-toggle-design.md`

## Global Constraints

- Desktop rail starts collapsed and pointer hover does not change its state.
- Expanded rail remains open until explicitly toggled; it floats without shifting workspace content.
- Emblem remains horizontally centered while the rail/drawer is open on desktop and mobile.
- Preserve mobile top-bar open, close control, backdrop, Escape, route-close, and body scroll lock behavior.
- Preserve navigation, authorization, and reduced-motion support.

## Review Focus

- Pointer movement over a collapsed rail must not expand it; E2E covers hover before and after toggle.
- Toggle must expose its current state and action to assistive technology; E2E checks accessible name and `aria-expanded`.
- Opening the rail must center the emblem without shifting the workspace; E2E checks emblem geometry and main-area position.
- Mobile drawer still centers its emblem and retains its existing close flow; E2E checks geometry after opening the drawer.
- Reduced-motion users must not receive the animated transition; retain/verify the existing reduced-motion assertion.

---

### Task 1: Make the application rail explicitly toggleable

**Files:**
- Modify: `e2e/club-flows.spec.ts` — replace hover-driven expectations in the desktop sidebar test and assert centered emblem in both desktop and mobile open states.
- Modify: `src/components/AppShell.tsx` — add desktop-only rail state and accessible toggle; preserve existing mobile drawer state and controls.
- Modify: `src/styles/shell.css` — remove hover/focus expansion selectors, center the open brand area, and apply reduced-motion-aware transition styling.

**Interfaces:**
- The `aside.rail` receives a desktop expanded class while the explicit toggle is open.
- The toggle has button name `Expand navigation` or `Collapse navigation`, and `aria-expanded` tracks desktop state.
- Mobile continues to use `.rail.is-open` and its current top-bar menu button.

- [ ] **Step 1: Write the failing E2E assertions**

  Update `desktop sidebar keeps only the club mark and floats without shifting content` to verify hover keeps width `84px`, click expands to `252px`, expanded state survives moving the pointer away, clicking again collapses it, and the emblem center matches the rail center while open. In `staff workspaces remain within a 390px viewport with hidden scrollbars`, assert the emblem center matches the open drawer center after opening the menu.

- [ ] **Step 2: Run the focused tests and confirm they fail for missing toggle/centering behavior**

  Run: `npm run test:e2e -- --grep "desktop sidebar|staff workspaces"`
  Expected: FAIL because the desktop toggle is not present and hover controls expansion.

- [ ] **Step 3: Implement the semantic desktop toggle and centered open brand**

  Add a desktop-only `desktopRailOpen` state in `AppShell.tsx`. Add a labeled button with `aria-expanded` that toggles the state. Give the rail an expanded class only when that state is true. Keep mobile drawer state separate. In `shell.css`, replace hover/focus-driven desktop expansion with the explicit class, maintain the floating overlay geometry, center `.rail-brand`, and transition the rail width and labels using explicit properties with a reduced-motion override.

- [ ] **Step 4: Re-run focused tests**

  Run: `npm run test:e2e -- --grep "desktop sidebar|staff workspaces"`
  Expected: PASS for hover independence, toggle state, desktop/mobile emblem centering, content position, and existing drawer behavior.

- [ ] **Step 5: Run complete frontend verification**

  Run: `npm test`, `npm run test:e2e`, `npm run build`, and `npm run lint`.
  Expected: unit tests, E2E tests, typecheck/build pass; report any existing lint warnings separately.
