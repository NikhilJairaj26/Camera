# CLAUDE.md — Camera Store Prototype ("Aperture & Co." placeholder)

Premium camera + equipment store. Phase 1 = fully clickable UI prototype (storefront + admin CMS) on mock data, deployed to Vercel for client review. No real backend yet, but every data access goes through a repository interface so Phase 2 can swap in Postgres without touching UI.

## Read-on-demand docs (do NOT read all of them every session)
| When you are doing... | Read |
| --- | --- |
| Anything, first time in a session | `docs/MILESTONES.md` (find the current milestone + its checklist) |
| Any visual/UI work | `docs/DESIGN_TOKENS.md` |
| Any animation / scroll / transition | `docs/MOTION.md` + skill `viewfinder-motion` |
| Pages, features, copy | `docs/SPEC.md` (only the section for the page you are on) |
| Types, mock data, repositories, admin | `docs/DATA_MODEL.md` |
| Images, 3D models, renders, credits | `docs/ASSETS.md`, `docs/RENDER_BRIEF.md` |
| Why something was decided | `docs/DECISIONS.md` (append new decisions here) |

## Stack
Next.js (App Router, TS, `src/`), Tailwind v4 + CSS variables, GSAP (+ScrollTrigger, Flip, @gsap/react), Lenis, motion (Framer Motion), React Three Fiber + drei (product pages only, lazy), Zustand (cart/compare/kit/admin-mock store, persisted), Fuse.js (search), Zod, react-hook-form, Papaparse (CSV), lucide-react, shadcn/ui (ADMIN ONLY). Playwright for tests.

## Commands
- `npm run dev` — dev server (Turbopack)
- `npm run build` — must pass before marking a milestone done
- `npm run lint` / `npx tsc --noEmit`
- `npx playwright test` — smoke tests in `tests/`
- Deploy preview: `vercel` · production demo: `vercel --prod`

## Folder map
```
src/app/(store)/...        storefront routes (see SPEC sitemap)
src/app/admin/...          CMS routes
src/components/ui          storefront primitives (custom, NOT shadcn)
src/components/admin/ui    shadcn components (admin only)
src/components/motion      ApertureTransition, FocusPull, ViewfinderHUD, HeroSequence, PriceFlip...
src/components/store       ProductCard, FilterBar, CompareTray, KitBuilder...
src/components/three       ProductViewer (R3F) — dynamic import, ssr:false
src/lib/repo               Repository interfaces + mock implementation (Phase 2: db impl)
src/lib/data               zod schemas + types
src/mock                   seed JSON (products, brands, mounts, kits, journal, orders...)
public/renders/hero        hero image sequence (frame_0001.webp ..., labels.json)
blender/                   hero source scene + render/label scripts (see docs/RENDER_BRIEF.md)
public/models              .glb files
scripts/                   frame conversion, seed generation
```

## Hard rules
1. **No AI-generated imagery.** Only real photos (Unsplash/Pexels placeholders, credited) and Blender renders. Never generate images. Use clearly labelled placeholders when an asset is missing.
2. **No emojis anywhere** in UI, copy, code comments shown to users, or commit messages.
3. **Anti-AI-look:** no gradient blobs, glassmorphism, neon glows, purple/blue gradients, generic "abstract 3D shapes", centered-hero-with-two-buttons templates. Follow `DESIGN_TOKENS.md`. One accent colour (`--signal`) used sparingly.
4. **All text over renders is live HTML**, never baked into images (CMS must edit it).
5. **Data access only via `src/lib/repo`.** Components never import `src/mock` directly.
6. **Performance budget** (`docs/SPEC.md#performance`): Three.js never ships on non-product routes; every animation has a `prefers-reduced-motion` fallback; images via `next/image` with AVIF/WebP.
7. **Server Components by default**; `"use client"` only for interactive leaves.
8. Prices formatted with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })`. Every price shows its "updated X ago" stamp.
9. Accessibility: semantic HTML, focus states visible, keyboard-operable 3D viewer + sliders, contrast AA.

## Working style (token efficiency)
- One milestone per session. Start: read `docs/MILESTONES.md`, plan, then build. End: tick checklist, add a 3-line log entry, commit.
- Build shared primitives/tokens first; reuse, never re-implement a component that exists.
- Prefer editing over rewriting files. Don't paste large files back to the user; summarise.
- Use subagents for research/review only (e.g. "check GSAP ScrollTrigger + Lenis integration docs via context7"). Main thread writes code.
- Use context7 MCP for current library APIs instead of guessing.
- After each page: run Playwright screenshot of desktop (1440) + mobile (390) and self-review against DESIGN_TOKENS before moving on.
- Commit after each completed checklist group: `feat(m3): product page spec table` style.

## Skills installed for this project
superpowers (plugin), frontend-design, ui-ux-pro-max, design-taste-frontend (taste-skill), vercel-react-best-practices, web-design-guidelines, viewfinder-motion (project custom). Use `web-design-guidelines` to audit each finished milestone.
