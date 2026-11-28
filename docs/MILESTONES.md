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
