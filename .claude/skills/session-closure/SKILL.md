---
name: session-closure
description: Use at the end of every working session, or when the user says "wrap up", "close the session", "end session" or "save progress". Verifies the work, updates docs/PROGRESS.md, records decisions and commits locally.
---

# Session closure

Run these steps in order. Keep output short; the user reads the final summary only.

1. **Verify**
   - `npm run check` (typecheck + lint). Fix anything you introduced.
   - `npm run test` if logic changed. `npm run test:ui` if a page or the mascot changed.
   - If UI changed and the `verify-ui` skill hasn't run this session, run it now.
   - Never mark work done that fails these.

2. **Update `docs/PROGRESS.md`** (keep the file under ~150 lines; move old "Done" entries to the archive section as one-liners):
   - **Phase**: current phase and % of its checklist done.
   - **Done this session**: bullet per shipped thing, with the main files touched.
   - **Next**: the very next 1–3 concrete tasks, specific enough that a fresh session can start without asking.
   - **Open issues / known bugs**: anything broken, skipped or hacky, with file:line.
   - **Needs from Nikhil**: secrets, accounts, content or decisions only he can provide.

3. **Record decisions**: any non-obvious choice made this session → one entry in `docs/DECISIONS.md`
   (date, decision, why, alternatives rejected). Skip if none.

4. **Keep docs true**: if the schema, a route, a mascot API or a design token changed, update the matching doc
   (`CONTENT-MODEL.md`, `PLAN.md`, `MASCOT.md`, `DESIGN.md`) in the same commit. Placeholder content that
   still needs real data → make sure it's listed in `docs/CLIENT-CONTENT-CHECKLIST.md`.

5. **Commit** (local only, never push):
   - `git add -A` then a conventional commit: `feat(scope): …`, `fix(scope): …`, `docs: …`, `chore: …`.
   - One commit per logical change if the session did several unrelated things.
   - No emojis.

6. **Report** to the user in ≤ 8 lines: what shipped, what's next, anything they must do.
