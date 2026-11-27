---
description: Screenshot and critique a page against the design system and anti-AI-look rules
argument-hint: <route e.g. /product/sony-a7-iv>
---

Review route $ARGUMENTS.

1. Ensure dev server is running (`npm run dev`), then use Playwright to capture full-page screenshots at 1440x900 and 390x844.
2. Critique as a demanding senior designer against `docs/DESIGN_TOKENS.md` (anti-AI-look checklist), `docs/MOTION.md`, and the `design-taste-frontend` and `ui-ux-pro-max` skills. List the top 8 issues ranked by visual impact.
3. Fix them, re-screenshot, and summarise before/after in under 10 lines.
