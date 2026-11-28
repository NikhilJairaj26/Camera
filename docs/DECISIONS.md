# Decisions log

Append new decisions at the bottom: `YYYY-MM-DD — decision — reason`.

| Area | Decision | Reason |
| --- | --- | --- |
| Creative direction | "Through the Viewfinder" (camera as navigation) + "Precision Lab" engineering detailing on product pages | Unique to cameras; premium; not templated |
| Theme | Dark-first ("darkroom black"); product spec areas and admin on warm off-white "studio paper" | Renders glow on dark; specs read better on light |
| Imagery | Real Blender renders + real photography only, zero AI images | Client must not see anything that looks generated |
| Hero | Pre-rendered Blender image sequence scrubbed on canvas (exploded camera -> dive through lens) | Photoreal + 60fps on phones; realtime 3D only for product viewer |
| Selling model | Cart + checkout UI AND "Request a quote" (kits, price-on-request) | Client chooses at demo |
| Prices | CMS-managed, "updated X ago" stamps, bulk CSV, price history; adapter interface for future Tally/Zoho/Busy sync; no scraping | Reliable now, automatable later |
| Scope | All features in Phase 1 UI incl. Kit Builder, Compare, Mount Finder, Rentals, Used/Trade-in | Prototype shows full vision |
| Build order | Phase 1 UI prototype (mock data) -> Phase 2 backend -> Phase 3 production + handover | Fast client sign-off; no throwaway work |
| Data layer | Repository interfaces with mock impl (Zustand-persisted for admin edits) | Phase 2 swaps to Neon + Drizzle with no UI changes |
| Hosting | Vercel project `camera-store-prototype` (team: crunchly). Production `*.vercel.app` URL is public; preview URLs need Vercel login | Shareable demo link for client |
| Store name | Placeholder "Aperture & Co." until client name confirmed | Non-blocking |
| Emojis | None anywhere | Owner preference across all client sites |

## Log
- 2026-11-27 — Plan locked, kit generated, Vercel project created.
- 2026-11-28 — Mock repo reads inside `'use cache'` + `cacheLife('hours')` and shifts all seed timestamps so the seed anchor = now — Next 16 Cache Components forbids `Date.now()` in prerender; demo prices never go stale.
- 2026-11-28 — Relative stamps take `now` from `repo.settings.now()` (server-computed) — deterministic render, no hydration mismatch.
- 2026-11-28 — Price stamp is steel when fresh, amber after 7 days, price hidden after 30 — SPEC "amber after 7 days" wins over the generic token note.
- 2026-11-28 — ApertureTransition intercepts same-origin `<a>` clicks globally (capture phase) instead of a custom Link — every `next/link` gets the iris for free; opt out with `data-no-transition`.
- 2026-11-28 — Seed includes 14 brands, not 6 — the ASSETS catalogue needs Sigma, Tamron, Godox, DJI etc.; DATA_MODEL "6 brands" was a rough count.
- 2026-11-28 — Sentence case for headings/buttons (not Title Case) — shop-owner voice per DESIGN_TOKENS.
- 2026-11-28 — No stock-photo stand-ins: products use hand-built SVG line drawings (ProductSchematic), journal uses typographic covers, "Shot on" is EXIF-led — image fetching was not permitted and the owner wants no visible placeholder boxes.
- 2026-11-28 — shadcn tokens live under `.admin` in globals.css instead of a separate stylesheet — one Tailwind entry, storefront untouched.
- 2026-11-28 — Storefront submissions (orders, quotes, rentals, trade-ins) write to the persisted admin store so the CMS inbox shows them during the demo.
- 2026-11-28 — Admin "View as" role switch demonstrates permissions (staff: no price edits; editor: journal only) without real auth.
- 2026-11-28 — Hero = real Blender render of the FED rangefinder (CC-BY, Sketchfab) with modelled internals (boards, shutter, sensor, 6 elements, 9-blade iris), not the procedural TEMP drawing. Labels follow 3D anchors exported per frame. Source scene in `blender/`; preview render committed, final 200-frame GPU render to replace it. — Matches the client reference (Fujifilm-style exploded view) without AI imagery.
- 2026-11-28 — Hero windows rebuilt as bezel + dark cavity + recessed glass; screws back out (40–54) before the explode (now 54–110) and go back in after it closes (166–178); internal screws wait for a clear path and shell screws hover once out. — Fixes the window shimmer (coplanar faces) and makes the teardown read as a real disassembly without parts passing through each other.
