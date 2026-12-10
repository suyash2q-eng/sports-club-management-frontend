# Homepage Hero Artwork Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Animate the entire homepage with the project owner's WebM (MP4 fallback) and reveal the hero photo with a matching diagonal cut.

**Architecture:** Render the local WebM first, MP4 second, as a fixed, pointer-transparent background beneath all homepage content. Use a one-time CSS clip-path reveal on the hero photo, with both video and movement disabled for reduced-motion users. Playwright E2E coverage verifies viewport coverage, source selection, scrolling, and fallback behavior.

**Tech Stack:** React, TypeScript, Vite, HTML video, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-home-hero-artwork-design.md`

## Global Constraints
- Keep the Vite development server on `http://127.0.0.1:5173/`.
- Do not add an animation dependency or a remotely served runtime asset.
- Respect `prefers-reduced-motion: reduce` by not mounting the background video, showing the still poster, and disabling the hero reveal.
- Preserve the existing hero layout and photo card; keep the full-page background subdued enough for readable content.

## Review Focus
- Hero video resolves locally and plays silently in a loop — assert source, media flags, and playback state in E2E.
- Reduced-motion mode avoids mounting the video — assert the static poster is visible both after preference changes and on reload.
- The background poster is decorative and hidden from assistive technology; the foreground hero photo has descriptive alt text.
- Background remains fixed across scroll and does not block page interaction — assert viewport bounds and pointer transparency in E2E.
- Hero remains responsive — inspect at desktop and mobile viewports.

---

### Task 1: Replace the hero artwork and add accessible motion

**Files:**
- Add: `public/images/matchday-football-action.jpg`
- Add: `docs/image-assets.md`
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/styles/shell.css`
- Test: `e2e/club-flows.spec.ts`

**Interfaces:**
- Consumes: existing homepage hero, shell stylesheet, Playwright `page` fixture.
- Produces: local hero image at `/images/matchday-football-action.jpg`; CSS class `hero-artwork-image`; reduced-motion behavior via CSS media query.

- [x] **Step 1: Add a failing E2E regression test**
  - Verify homepage hero image `src` ends in `/images/matchday-football-action.jpg`.
  - Verify its accessible name describes two football players contesting the ball.
  - Verify overlay reads `ON THE PITCH` and `Built for the next match`.
  - Emulate reduced motion and assert the hero image has no active animation.
- [x] **Step 2: Run the focused Playwright test and confirm it fails on the old hero.**
  - Run: `npm run test:e2e -- --grep "homepage hero uses"`
  - Expected: FAIL because current markup still uses `hellish-training.jpeg` and old copy.
- [x] **Step 3: Bundle the Pexels asset and document attribution.**
  - Download the portrait photo locally to `public/images/matchday-football-action.jpg`.
  - Add source/photographer details and the Pexels photo/license URLs to `docs/image-assets.md`.
- [x] **Step 4: Update the hero markup and CSS.**
  - In `src/pages/HomePage.tsx`, switch the image path and descriptive alt text, add `hero-artwork-image`, and update overlay copy to the test values.
  - In `src/styles/shell.css`, add a gentle 22-second alternate pan/zoom animation and disable it under `prefers-reduced-motion: reduce`.
- [x] **Step 5: Run the focused regression test and confirm it passes.**
- [x] **Step 6: Run complete verification.**
  - Run `npm run test:e2e`, `npm test`, `npm run lint`, and `npm run build`.
  - Inspect the hero at desktop and mobile viewport widths with normal and reduced-motion preferences.

### Task 2: Use the supplied MP4 as a full-page background

**Files:**
- Add: `public/videos/home-matchday.mp4`
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/styles/shell.css`
- Modify: `docs/image-assets.md`
- Test: `e2e/club-flows.spec.ts`

- [x] **Step 1: Add a failing Playwright regression test** for full-viewport coverage, preferred WebM source, silent looped playback, scrolling, and reduced-motion fallbacks.
- [x] **Step 2: Confirm the test fails** before adding video markup.
- [x] **Step 3: Copy the supplied WebM and MP4 fallback into Vite public assets and verify metadata.** WebM is 1280×720, 5.04 seconds, 2.9 MB; MP4 fallback is 1920×1080, 5.04 seconds, 590 KB.
- [x] **Step 4: Implement the full-page video background, hero photo reveal, and still fallbacks.** Prefer WebM, fall back to MP4, and mount no motion media for reduced-motion users. Keep the media layer fixed and pointer-transparent behind page content.
- [x] **Step 5: Run the focused E2E test and confirm it passes for both normal and reduced motion.**
- [x] **Step 6: Run complete verification:** `npm run test:e2e`, `npm test`, `npm run lint`, and `npm run build`; visually inspect desktop and mobile rendering.
