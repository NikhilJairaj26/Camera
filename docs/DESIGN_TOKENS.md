# Design tokens and visual rules

## Concept in one line
The visitor is always looking through a camera: viewfinder frame lines, live exposure readouts, focus pulls, an aperture iris between pages. Product pages switch to "Precision Lab": engineering line drawings, spec callouts, machined-metal detailing.

## Colour (define in `src/app/globals.css` as CSS vars + Tailwind v4 `@theme`)
| Token | Hex | Use |
| --- | --- | --- |
| `--ink` | #0B0B0C | Main background (darkroom black) |
| `--graphite` | #17181A | Cards, panels, nav |
| `--graphite-2` | #222327 | Hover, raised panels |
| `--rule` | #2C2E33 | 1px hairlines on dark |
| `--steel` | #8A8F98 | Secondary text, labels |
| `--bone` | #E9E6DF | Primary text on dark |
| `--paper` | #F2EFE8 | Studio-paper surfaces (spec panels, admin bg) |
| `--paper-ink` | #141414 | Text on paper |
| `--paper-rule` | #D9D4C8 | Hairlines on paper |
| `--signal` | #E5432F | THE accent: REC dot, primary CTA, price drop. Max ~5% of any screen |
| `--focus` | #7CFF6B | Focus-peaking shimmer, "in stock" dot. Tiny doses only |
| `--amber` | #F2A93B | "Price updated" stamp, low stock, stale price |

Per-product accent (`product.accentColor`) may tint the product page hero glow and spec callout lines only.

## Typography
- Display: **Space Grotesk** (600/500), tight tracking (-0.02em to -0.04em), large sizes (clamp 48–160px for hero words). If owner later licenses PP Neue Machina / Neue Montreal, swap via one CSS var.
- Body: **Inter** (400/500), 16–18px, line-height 1.55.
- Data / spec / EXIF / prices / SKUs: **JetBrains Mono** (400/500), uppercase small labels with 0.08em tracking.
- Load via `next/font/google`, `display: swap`, subset latin.

Type scale (rem): 0.75 mono-label · 0.875 · 1 · 1.125 · 1.5 · 2 · 3 · 4.5 · 7 · 10 (hero).

## Layout
- 12-col grid, max width 1440, gutters 24 (mobile 16). Generous negative space.
- Hairline 1px rules (`--rule`) to separate, not boxes with shadows. Radius: 2px (UI), 0 for imagery. No pill buttons except tags.
- Section rhythm: 160px desktop / 96px mobile vertical spacing.
- Frame-line motif: thin corner brackets (viewfinder corners) around featured media.

## Components look
- Buttons: rectangular, 2px radius, mono uppercase label 12–13px, 44px min height. Primary = `--signal` bg, `--bone` text. Secondary = 1px `--rule` outline.
- Product card: image on `--graphite`, name in Inter 500, price in JetBrains Mono, tiny "updated 3h ago" stamp in `--amber` mono 11px, mount/sensor tags.
- Price: mono, large; MRP struck in `--steel`; savings in `--signal`.
- HUD readouts: mono 11px, `--bone` at 70% opacity, e.g. `f/2.8  1/250  ISO 100  [||||| ]  842`.

## Anti-AI-look checklist (review every page)
- [ ] No gradients except subtle real-light vignettes in renders
- [ ] No glassmorphism / backdrop-blur cards
- [ ] No glowing neon outlines
- [ ] No emoji
- [ ] No stock "abstract 3D blobs"
- [ ] Text hierarchy obvious at a glance; max 2 font sizes per component
- [ ] Copy sounds like a knowledgeable camera-shop owner, specific not generic ("Weather-sealed, 33MP, eye-AF that actually tracks birds" not "Unleash your creativity")
- [ ] Real alignment to grid; nothing randomly centered

## Light/dark
Storefront is dark. Product spec section, compare table, checkout form and admin use `--paper`. No user theme toggle in Phase 1.
