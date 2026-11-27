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
