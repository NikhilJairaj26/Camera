---
description: Build the next (or a named) milestone from docs/MILESTONES.md end to end
argument-hint: [M1..M8 optional]
---

Work on milestone $ARGUMENTS (if empty, the first milestone with unchecked items in `docs/MILESTONES.md`).

1. Read `docs/MILESTONES.md`, then only the docs CLAUDE.md maps to this milestone's work.
2. Write a short plan (files to create/edit, components reused) using the superpowers writing-plans approach. Keep it under 40 lines. Do not ask me to approve unless something in the spec is contradictory; otherwise proceed.
3. Build it. Reuse existing primitives. Follow DESIGN_TOKENS, MOTION, and the hard rules in CLAUDE.md.
4. Verify: `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx playwright test`. Take screenshots at 1440 and 390 of each new page and review them against the anti-AI-look checklist; fix what fails.
5. Run the `web-design-guidelines` skill on changed UI files and fix high-priority findings.
6. Tick the checklist items, add a 3-line log entry, commit with `feat(mX): ...`, `git push` (Vercel auto-deploys a preview).
7. Report back in under 15 lines: what was built, the preview URL if available, anything I need to supply (assets, decisions).
