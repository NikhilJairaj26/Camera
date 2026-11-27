---
name: verify-ui
description: Use after building or changing any page, component, style or the mascot, before calling the work done. Screenshots the affected routes at desktop and mobile, in day and night mode and with reduced motion, checks the console, overflow and accessibility basics, and fixes what it finds.
---

# Verify UI

Uses the `playwright-cli` skill (or `npx playwright` scripts in `tests/ui/`). Server: `npm run dev` (fast) or
`npm run preview` (Workers runtime — use this at the end of a phase).

## For each affected route
1. **Viewports**: 1440×900 and 390×844.
2. **Modes**: default; night (`document.documentElement.classList.add('night')`); reduced motion
   (`page.emulateMedia({ reducedMotion: 'reduce' })`); cat hidden (`localStorage['kat-hidden']='1'`).
3. **Checks**
   - Zero console errors / unhandled rejections.
   - No horizontal overflow: `document.documentElement.scrollWidth <= innerWidth`.
   - Every `img` has `alt`; every interactive element is reachable by Tab and has a visible focus ring.
   - Headings in order (one `h1`). Tap targets ≥ 44px on mobile.
   - Text contrast holds in night mode (it's an invert filter, so mostly fine — check photos and the cat's eyes).
   - Placeholder images fall back to the hatched panel when missing.
4. **Look at the screenshots** yourself. Compare against `docs/DESIGN.md`: ink weights, paper colour,
   sheet labels, spacing rhythm, type scale. Fix anything off before reporting.

## Mascot changes
- Open `/dev/cat`, step through every pose, both facings, night mode. Run `npm run snap -- --grep cat` and
  compare against the baseline snapshots. Update baselines only when the change is intentional, and say so.

## Audit pass (optional, end of a phase)
- Run `web-design-guidelines` against the changed routes and list findings. Apply only the ones that don't
  conflict with `docs/DESIGN.md`.

Save screenshots to `test-results/verify/<route>-<viewport>-<mode>.png`. Don't paste them into the chat unless asked.
