---
name: viewfinder-motion
description: Project motion rules for the camera store. Use whenever creating or editing any animation, scroll effect, page transition, hover/micro-interaction, canvas image sequence, or R3F scene in this repo.
---

# Viewfinder motion rules

Source of truth: `docs/MOTION.md`. This skill is the short checklist.

## Before writing animation code
1. Name the camera action this motion represents (focus, zoom, shutter, aperture, film advance, exposure readout). If none fits, the motion probably should not exist.
2. Check `src/components/motion/` for an existing primitive (SmoothScroll, ApertureTransition, FocusPull, ViewfinderHUD, HeroSequence, PriceFlip, FilmStrip, ZoomRing, SpecCallout). Reuse or extend; do not duplicate.
3. Use context7 for current GSAP / Lenis / R3F APIs if unsure.

## Implementation rules
- GSAP via `useGSAP(() => {...}, { scope: ref })` from `@gsap/react`. Register plugins once in `src/lib/gsap.ts`.
- Single ticker: Lenis is driven by `gsap.ticker.add((t) => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`.
- Easing from `src/lib/motion.ts`: `lensRing` (default), `shutter`, `filmAdvance`. No `elastic`, no `bounce`, no default springs.
- Animate transform / opacity only (filter only for FocusPull on small elements).
- Canvas sequences: one canvas, DPR capped at 2, draw on ScrollTrigger `onUpdate`, nearest-loaded-frame fallback, preload first 20 frames, read frame count from `manifest.json`.
- R3F: `next/dynamic(..., { ssr: false })`, mount on IntersectionObserver, `frameloop="demand"` when idle, Draco loader from local `/draco/`.
- Every component checks `useReducedMotion()` (from `motion/react`) or `matchMedia('(prefers-reduced-motion: reduce)')` and provides the fallback from the MOTION table.
- Clean up ScrollTriggers on unmount and on route change (`ScrollTrigger.getAll().forEach(t => t.kill())` only within scoped contexts).

## Review checklist
- [ ] 60 fps on mid Android (Chrome DevTools CPU 4x throttle) — no long tasks > 50ms during scroll
- [ ] Reduced-motion fallback works
- [ ] No layout shift caused by animation
- [ ] Works with keyboard and touch
- [ ] Feels mechanical and precise, not floaty
