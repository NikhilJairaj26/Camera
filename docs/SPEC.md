# Product spec

Placeholder brand: **Aperture & Co.** — "Camera gear, chosen by people who shoot." Kerala-based premium camera store (placeholder city: Kochi). Currency INR, GST inclusive pricing shown.

## Sitemap
| Page | Route | Features |
| --- | --- | --- |
| Home | `/` | Hero sequence → "Shop by what you shoot" (Wedding, Wildlife, Cinema, Travel, Astro, Street) → featured gear → new arrivals film strip → brands rail → "Shot on" gallery → Kit Builder teaser → store/trust strip (authorised dealer, GST invoice, EMI, service centre) |
| Shop | `/shop`, `/shop/[category]` | Filters: brand, mount, sensor size, price range, stock, condition. Grid/list toggle, sort (featured, price asc/desc, newest), add-to-compare checkbox → compare tray, quick view drawer, URL-synced filters |
| Product | `/product/[slug]` | See Product page below |
| Compare | `/compare?ids=` | Up to 3; spec rows grouped; "highlight differences" toggle; sticky product header; share link |
| Kit Builder | `/kit-builder` | 1 body → 2 lenses (filtered to body mount, adapters noted) → 3 accessories (cards, batteries, bag, tripod, filters) → summary with live total. Actions: request quote, add all to cart, save kit (account) |
| Mount Finder | `/mount-finder` | Choose camera → native lenses + adapted lenses with adapter + AF notes |
| Shoot pages | `/shoot/[type]` | Editorial intro, recommended kits at 3 budgets, products, journal links |
| Brands | `/brands`, `/brands/[brand]` | Brand strip + products |
| Rentals | `/rentals`, `/rentals/[slug]` | Per-day rate, date range picker, deposit, ID requirements, booking request form |
| Used | `/used` | Graded A/B/C, shutter count, warranty months, condition photos |
| Trade-in | `/trade-in` | Multi-step estimate form: item, condition, accessories, photo upload (mock), estimated range |
| Cart | drawer + `/cart` | Qty, remove, coupon, GST breakdown, delivery estimate |
| Checkout | `/checkout` | Contact, address (Indian states list, PIN), delivery/pickup, payment step (mock: "Razorpay will open here"), order confirmation page |
| Account | `/account` | Orders, quotes, rentals, wishlist, saved kits (mock login) |
| Journal | `/journal`, `/journal/[slug]` | Guides, reviews, buying advice; product embeds in articles |
| About | `/about` | Story, team, service workshop, store photos, map, hours, credits for CC-BY assets |
| Contact | `/contact` | Contact form, WhatsApp, sensor cleaning / repair booking |
| Search | overlay (Cmd/Ctrl+K and nav icon) | Fuse.js across products, brands, journal; recent searches |
| 404 | `not-found` | Out-of-focus page |
| Admin | `/admin/*` | See CMS |

## Global UI
- Nav: logo wordmark (type-set, no icon), Shop (mega menu by category with a small render per category), Shoot, Kit Builder, Rentals, Used, Journal; right: search, compare count, account, cart. Transparent over hero, `--ink` after scroll.
- Footer: categories, store info, hours, "Prices verified on <date>", HUD toggle, sound toggle, credits link.
- WhatsApp floating button (mono label, no emoji), bottom right, hidden on checkout.

## Product page (`/product/[slug]`)
Top (dark): breadcrumb; left media (ProductViewer if `model3d`, else 360 if `spin360`, else gallery with ZoomRing); right panel: brand, name, short pitch (1 line), price block (price, MRP struck, savings, "Price updated 3 h ago" amber mono, price-history sparkline 90 days with tooltip), variant selector (Body only / Kit with 24-70), stock + "Delivered by <date>" (PIN check mock), EMI from ₹X/month, CTAs: Add to cart (shutter effect), Request quote, WhatsApp us. Trust row.
Then (paper section): Precision Lab hero line-drawing with SpecCallouts (4–6 key specs); full spec table grouped by template; "In the box" list; "Shot on this" sample gallery (credited); "Goes great with" (compatible lenses/accessories from MountCompat + manual pairings); Q&A (static mock); related products; Journal articles.

## Pricing UX
- Every price shows "updated X ago" (amber after 7 days). If `verifiedAt` > 30 days: hide price, show "Call for best price" + WhatsApp.
- Price-on-request products: "Request price" CTA.
- Price drop badge when current < last price in history.

## CMS (`/admin`) — Phase 1 works on mock data persisted in localStorage (Zustand persist), with a "Reset demo data" button
Login screen (mock: any password `demo`). Light `--paper` theme, shadcn components.
| Module | Route | Features |
| --- | --- | --- |
| Dashboard | `/admin` | KPIs (orders today, open quotes, rentals out, low stock, stale prices), recent activity, top viewed |
| Products | `/admin/products`, `/admin/products/[id]` | Table with search/filter; editor with tabs: Basics, Media, Specs (template-driven fields), Pricing & stock, Variants, Pairings, SEO. Live preview pane rendering the real ProductPage component with unsaved data. Accent colour picker. Show-on-home toggle. Draft/Published/Scheduled |
| Media | `/admin/media` | Grid, upload (object URLs in Phase 1), type filter (image/360/glb/sequence), alt text editor |
| Spec templates | `/admin/specs` | Per-category field definitions (label, type, unit, group, showInCompare) |
| Taxonomy | `/admin/categories`, `/admin/brands`, `/admin/mounts` | CRUD; mount compatibility matrix editor |
| Prices & stock | `/admin/prices` | Spreadsheet-style inline editor (keyboard nav), bulk % change, CSV import with diff preview (flags >15% jumps), CSV export, history per item, "Mark all verified" |
| Home builder | `/admin/home` | Drag reorder sections, toggle, choose featured products, edit hero copy |
| Kits | `/admin/kits` | Curated kits per shoot type |
| Inbox | `/admin/orders`, `/admin/quotes`, `/admin/rentals`, `/admin/trade-ins` | Status pipelines (kanban or table), detail drawer, WhatsApp/email reply links, quote → order |
| Journal | `/admin/journal` | Rich text (Tiptap) with image + product embed blocks |
| Settings | `/admin/settings` | Store info, hours, contacts, delivery/EMI rules, GST %, legal pages |
| Users | `/admin/users` | Roles: owner, staff (no price edit), editor (journal only) |
| Analytics | `/admin/analytics` | Mock charts: visits, product views, zero-result searches, quote conversion |

## Performance
| Metric | Target |
| --- | --- |
| Lighthouse mobile performance | 90+ (home 85+) |
| LCP | < 2.0s on 4G |
| CLS | < 0.05 |
| JS gz on non-product routes | < 180 KB |
| Hero poster | < 150 KB |

## SEO
Metadata per route, OpenGraph images (static for Phase 1), Product JSON-LD with price + availability, sitemap.xml, robots.txt (noindex in Phase 1 prototype).
