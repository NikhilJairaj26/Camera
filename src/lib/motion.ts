// Easing + duration tokens: docs/MOTION.md. CSS mirrors live in globals.css (--ease-lens, --ease-shutter).
// GSAP names "lensRing" / "shutter" are registered as CustomEases in src/lib/gsap.ts.
export const ease = {
  lensRing: "cubic-bezier(0.22, 1, 0.36, 1)",
  shutter: "cubic-bezier(0.7, 0, 0.3, 1)",
  filmAdvance: "steps(1)",
} as const;

export const duration = {
  micro: 0.15,
  ui: 0.28,
  transitionIn: 0.4,
  transitionOut: 0.35,
  focus: 0.7,
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
