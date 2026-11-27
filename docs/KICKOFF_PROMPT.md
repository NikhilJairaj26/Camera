# Kickoff prompt for Claude Code

Paste everything between the lines into Claude Code (run `claude` inside `D:\Projects\camera-store`).

---

You are the lead engineer and design-minded frontend developer on this project: a premium camera and equipment store website ("Aperture & Co." placeholder) that must make the client say "wow" — cinematic, real renders, zero AI-generated look. Right now we are building **Phase 1: a fully clickable UI prototype** (storefront + custom admin CMS on mock data) deployed to Vercel for client review.

**Step 1 — Load context (token-efficiently).**
Read `CLAUDE.md` fully. Then read `docs/MILESTONES.md`, `docs/DECISIONS.md` and `docs/DESIGN_TOKENS.md`. Skim the headings of `docs/SPEC.md`, `docs/MOTION.md`, `docs/DATA_MODEL.md`, `docs/ASSETS.md` so you know what is where — read their details only when a task needs them (CLAUDE.md has the map). Ignore `docs/RENDER_BRIEF.md` (that is for me, in Blender) except the export format.

**Step 2 — Verify the environment and report in under 15 lines.**
- List the skills available in `.claude/skills` and confirm you can see: frontend-design, ui-ux-pro-max, design-taste-frontend, vercel-react-best-practices, web-design-guidelines, viewfinder-motion. Confirm the superpowers plugin is active.
- Confirm MCP servers context7, playwright, vercel respond (`/mcp`).
- Confirm `npm run build` passes on the fresh scaffold and `vercel` is linked (`.vercel/project.json` exists) and `git remote -v` points to `NikhilJairaj26/Camera`.
- Note the installed versions of next, react, tailwindcss, gsap, three; use context7 for their current APIs instead of memory.
If anything is missing, tell me the exact command to fix it, then continue with what works.

**Step 3 — Build milestone M1 (Foundation)** following `.claude/commands/milestone.md` exactly (plan briefly, build, verify with tsc/lint/build/Playwright screenshots at 1440 and 390, anti-AI-look self-review, web-design-guidelines audit, tick checklist, log, commit, push). The `/styleguide` route must show every primitive and the motion primitives working so I can judge the look before we build pages.

**Non-negotiables (also in CLAUDE.md):**
- No AI-generated images; real photos/renders or deliberate "PHOTO PENDING" placeholders only.
- No emojis anywhere.
- Follow DESIGN_TOKENS exactly: dark "darkroom" storefront, one red accent used sparingly, Space Grotesk / Inter / JetBrains Mono, hairline rules, viewfinder motif. If something looks like a generic template, redo it.
- Motion follows MOTION.md and the `viewfinder-motion` skill; every animation has a reduced-motion fallback.
- All data through `src/lib/repo` (mock now, Postgres later).
- Don't ask me to approve routine choices. Ask only when the spec is contradictory or you need an asset/decision from me — batch those questions at the end of your report.

When M1 is done, stop and give me: what was built, the Vercel preview URL, screenshots paths, and anything you need from me. For each following session I will just say `/milestone` (or `/milestone M3`).

---

## Later prompts (copy as needed)
- Next milestone: `/milestone`
- Critique a page: `/review-ui /product/sony-a7-iv`
- Swap in the real hero render after Blender export: `I exported the hero PNG sequence to renders/raw. Run npm run frames -- renders/raw, update manifest, verify the HeroSequence reads it, check mobile performance, commit and push.`
- Before the client demo: `Do M8 fully, then write docs/DEMO_SCRIPT.md: a 2-minute click path that shows the wow moments first, then the CMS editing a price and the storefront updating live.`
