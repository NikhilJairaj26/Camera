# Milestones — Phase 1 (clickable UI prototype)

Rule: one milestone per Claude Code session. Each ends with: `npm run build` passes, Playwright smoke + screenshots (1440 + 390), self-review vs DESIGN_TOKENS anti-AI checklist, `web-design-guidelines` audit, commit + push (auto-deploys to Vercel), log entry below.

## M1 Foundation
- [x] Verify scaffold, add path aliases, Prettier + tailwind plugin
- [x] Tokens in `globals.css` + `@theme`; fonts via next/font
- [x] Zod schemas + types (`src/lib/data`), repository interfaces + mock impl (`src/lib/repo`)
- [x] Seed JSON (`src/mock`) per DATA_MODEL incl. price history; scripts/generate-seed.ts if helpful
- [x] Layout shell: Nav (mega menu), Footer, WhatsApp button, SmoothScroll (Lenis+GSAP), ApertureTransition, ViewfinderHUD, FocusPull, PriceFlip primitives
- [x] Storefront UI primitives: Button, Tag, PriceBlock, ProductCard, SectionHeader, FrameCorners
- [x] `/styleguide` route showing all primitives (noindex)
- [x] Playwright config + first smoke test

## M2 Home
- [x] HeroSequence with placeholder sequence (generate a temporary sequence from a CC model render OR a simple procedural canvas fallback clearly marked TEMP) + poster; swap-ready for `public/renders/hero/`
- [x] Shop by what you shoot, Featured, New arrivals FilmStrip, Brands rail, Shot-on gallery, Kit teaser, Trust strip
- [x] Home sections driven by `HomeSection` data (order/enabled)

## M3 Shop + Product
- [x] `/shop`, `/shop/[category]` with URL-synced filters, sort, grid/list, quick view, compare tray
- [x] `/product/[slug]` full spec (SPEC.md), ProductViewer (R3F, lazy) with fallback gallery + ZoomRing, SpecCallouts, sparkline, variants, PIN mock, EMI, shutter add-to-cart
- [x] Product JSON-LD

## M4 Tools
- [x] Compare, Kit Builder, Mount Finder, Search overlay (Cmd/Ctrl+K)

## M5 Commerce screens
- [x] Cart drawer + page, Checkout (mock payment + confirmation), Account (mock login), Rentals, Used, Trade-in flow

## M6 Content
- [x] Journal list + article, About, Contact/Service, Shoot pages, Brands, Out-of-focus 404

## M7 Admin UI (mock-persisted)
- [x] `npx shadcn@latest init` with components alias `@/components/admin/ui` (scope shadcn styles to `/admin` so storefront stays custom)
- [x] Admin shell + mock login; Dashboard
- [x] Products list + editor with live preview, Media, Spec templates, Taxonomy + mount matrix
- [x] Prices & stock grid, bulk %, CSV import diff + export, history
- [x] Home builder, Kits, Inbox modules, Journal editor (Tiptap), Settings, Users, Analytics
- [x] "Reset demo data" button; storefront reflects admin edits live

## M8 Polish + demo deploy
- [x] Reduced motion pass, mobile pass, keyboard pass
- [x] Lighthouse budget met; bundle check (no three on non-product routes)
- [x] Metadata, OG images, robots noindex, sitemap
- [x] Credits page for CC-BY assets
- [x] Production deploy; write `DEMO_SCRIPT.md` (2-minute click path for the client meeting)

---

# Phase 2 — real backend

Same rules as Phase 1 (one milestone per session, build + tests green, log entry, commit + push). The UI keeps talking to `src/lib/repo` only; `REPO=mock|db` picks the implementation, so the Phase 1 demo keeps working until the db is switched on. Accounts and env vars: `docs/SETUP_PHASE2.md`.

## P2-M1 Database: Neon Postgres + Drizzle
- [x] Drizzle + `@neondatabase/serverless` (HTTP driver); `drizzle.config.ts`; `src/lib/db/schema.ts` with a table for every DATA_MODEL entity (relational keys and filters as columns, nested shapes as typed `jsonb`, statuses as enums, display order kept)
- [x] Generated SQL migrations in `drizzle/`, plus a trigger that writes `price_history` on every price insert/change (so no code path can skip it)
- [x] Seed script `npm run db:seed` loads `src/mock` (dates shifted to "now") into the db, idempotent
- [x] Shared repo core: mock and db implementations run the same query code over a loaded snapshot; db snapshot read inside `'use cache'` with `cacheTag`s ready for P2-M3
- [x] `PriceRepo.update` / `bulkUpdate` implemented on the db (stamps `verifiedAt`, source; history via trigger)
- [x] `REPO=mock|db` switch in `src/lib/repo/index.ts`; mock stays the default
- [x] Parity test on an in-memory Postgres (PGlite): migrations apply, seed loads, every read method returns the same data as the mock, a price change writes history
- [ ] Run migrations + seed against Neon (needs `DATABASE_URL`), deploy a preview with `REPO=db`, smoke tests green

## P2-M2 Admin auth
- [ ] `users` with password hashes (argon2id) + `sessions` table; seed the owner from env (`ADMIN_EMAIL`, `ADMIN_PASSWORD`)
- [ ] Login / logout server actions, HTTP-only secure session cookie, rotation on login, 30-day sliding expiry
- [ ] `proxy.ts` (Next 16 middleware) guards `/admin/**`; role checks in every server action (owner, staff = no price edits, editor = journal only)
- [ ] Replace the mock login and "View as" switch; users page creates/edits real users (owner only)
- [ ] Tests: anonymous redirect, each role's allowed and forbidden actions

## P2-M3 Admin writes to the db
- [ ] Server actions for products, variants, taxonomy, spec templates, home builder, kits, journal, settings; zod-validated input, role-checked
- [ ] `revalidateTag` per product / category / home / settings so the storefront updates without a redeploy
- [ ] Prices grid writes through `PriceRepo` (stamps verified, history); bulk % and CSV import keep the diff preview (flag > 15% jumps) and apply in one statement
- [ ] Price history sheet reads the db; "Mark all verified"
- [ ] Remove the client-side admin store merge from the storefront (data now comes from the db); keep the Phase 1 demo mode behind `REPO=mock`

## P2-M4 Media on Vercel Blob
- [ ] Upload route (owner/staff) with signed client uploads; size and type limits
- [ ] `sharp` processing: AVIF + WebP sizes, dimensions and blur placeholder stored on the `MediaRef`
- [ ] 360 sets (ordered frames) and `.glb` (size cap 3 MB, Draco expected) as media types; ProductViewer reads the product's model
- [ ] Media library: search, alt text editor (required), credits for CC assets, delete only when unused

## P2-M5 Commerce
- [ ] Cart persisted server-side per session; stock checked at checkout
- [ ] Razorpay (test mode): create order server-side, Checkout.js, verify the signature server-side, webhook for `payment.captured`; idempotent order creation
- [ ] Orders, quotes, rentals, trade-ins written to the db from the storefront forms; admin inbox reads and updates them
- [ ] WhatsApp reply links in the inbox; email notifications left as a `TODO(owner)` hook (provider to be chosen)
- [ ] Order confirmation page and account order history from the db

## P2-M6 Hardening
- [ ] Rate limits on login, forms and checkout (per IP + per session)
- [ ] zod on every server action and route handler; consistent error results
- [ ] Playwright e2e against `REPO=db` (seeded test database), including checkout in Razorpay test mode
- [ ] Lighthouse budget re-checked with real data; DB query count per page reviewed
- [ ] Backups / branch strategy on Neon documented; `noindex` lifted only when the client signs off

## Log
<!-- YYYY-MM-DD — Mx — what was done / what's next (3 lines max) -->
- 2026-11-28 — M2 — HeroSequence (procedural exploded-camera line drawing marked TEMP; auto-switches to Blender frames via src/mock/hero-manifest.json), ProductSchematic line drawings instead of photo placeholders, all 8 home sections driven by HomeSection data with live admin overrides.
- 2026-11-28 — M3 — Shop with URL-synced filters/sort/grid-list, quick view (native dialog), compare tray; product page with ZoomRing gallery, sparkline, PIN/EMI, shutter add-to-cart, paper Precision Lab callouts, compat "goes great with", JSON-LD. ProductViewer (R3F) built but dormant until a .glb exists.
- 2026-11-28 — M4 — Compare (paper, grouped rows, highlight differences, sticky header, share link), Kit Builder (mount-filtered lenses with adapter notes, PriceFlip total, motion layout stack, quote/cart/save), Mount Finder, Cmd/Ctrl+K Fuse search with recents.
- 2026-11-28 — M5 — Cart drawer + page (coupon DEMO5, GST breakdown), checkout (RHF + zod, Indian states, PIN, pickup, mock Razorpay, confirmation), mock account (password demo), rentals + booking, used, trade-in estimate. Storefront submissions land in the admin store for the M7 inbox.
  Next: M6 content pages, M7 admin CMS, M8 polish + DEMO_SCRIPT.
- 2026-11-28 — M6 — Journal (real article copy, typographic covers, Tiptap renderer), About with credits, Contact/quote/service form (prefilled from product/kit), shoot pages, brands, out-of-focus 404. Smoke test strict again (no 404s anywhere).
- 2026-11-28 — M7 — Admin CMS on shadcn (tokens scoped to .admin): login (demo), dashboard, products + editor with live preview, prices grid (keyboard, bulk %, CSV diff with >15% flag, export, history, mark verified), media, spec templates, taxonomy + mount matrix, home builder, kits, inbox with quote-to-order, Tiptap journal, settings, users with View-as roles, analytics, Reset demo data. Price/stock/home edits show live on the storefront (e2e tested).
- 2026-11-28 — M8 — Reduced-motion/mobile/keyboard passes (tests), Lighthouse mobile: home 88, product 90, a11y 96, CLS 0; three.js proven absent off product routes; robots disallow, sitemap, OG card; search index moved to /api/search + lazy Fuse; DEMO_SCRIPT.md. Phase 1 complete.
- 2026-11-28 — Hero render — Real Blender exploded-camera sequence replaces the TEMP drawing (100-frame preview committed). Labels track 3D anchors; desktop/mobile framing tuned. Next: final 200-frame GPU render (`blender -b blender/hero_camera.blend -P blender/render_gpu.py`, then `npm run frames -- blender/renders/raw`), add the model author's Sketchfab username to credits.json.
- 2026-11-28 — Hero HQ — Re-rendered at 1920x1080, 48 samples, f/11 (whole camera in focus), smoothed lens rings; webp q80. Next: 2560 GPU render on the PC for 1440p/Retina.
- 2026-11-28 — Hero fix — Iris rebuilt (blades swung outward through the lens barrel when closing); shutter curtains now fold inside the housing. blender/hero_camera.blend updated; frames 41–199 re-rendered.
- 2026-11-28 — Hero final — Windows rebuilt as real recessed glass (flicker was near-coplanar faces), screws back out before the explode and back in after; final 2560x1440 192-sample render, labels re-exported and de-collided. Phase 2 planned; P2-M1 db layer built and parity-tested on PGlite. Next: Neon credentials, then migrate + seed + preview with REPO=db.
