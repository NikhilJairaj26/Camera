# Motion spec

Motion is mechanical, precise, camera-justified. Every animation maps to a real camera action (focus, zoom, shutter, aperture, film advance). Nothing floaty or bouncy.

## Global setup
- Lenis smooth scroll (lerp 0.1, `syncTouch: false`), driven by `gsap.ticker`; `ScrollTrigger.update` on Lenis scroll. One provider: `src/components/motion/SmoothScroll.tsx`.
- Use `@gsap/react` `useGSAP` with scope refs; always clean up.
- Easing tokens (export from `src/lib/motion.ts`):
  - `lensRing`: `cubic-bezier(0.22, 1, 0.36, 1)` — fast in, damped settle (default)
  - `shutter`: `cubic-bezier(0.7, 0, 0.3, 1)` — snappy open/close
  - `filmAdvance`: GSAP `steps(1)` ticks + `power3.out`
- Durations: micro 150ms, UI 280ms, transitions 600–750ms, scroll scenes = scrubbed.
- `prefers-reduced-motion: reduce` → disable Lenis, show still poster frames, replace transitions with 150ms fades, no auto-playing motion.

## Signature moments
| # | Name | Component | Behaviour | Fallback |
| --- | --- | --- | --- | --- |
| 1 | Hero sequence | `HeroSequence` | Pinned 400vh section. Canvas scrubs the Blender render (`public/renders/hero`, frame count from `src/mock/hero-manifest.json`; 100 preview frames now, 200 after the final GPU render). Preload first 20 frames, stream the rest, draw nearest loaded frame. Desktop: assembled camera slides right while the headline shows, zooms out to fit the exploded spread. Phones: tight crop assembled, zoom out to full width while exploded. Labels track real 3D anchors from `labels.json` (exported from Blender) with canvas leader lines, visible over `labelWindow` (48–74% of scroll). Beats: rotate in, explode, shutter fires, reassemble, dive into the lens. Procedural line-drawing sequence remains as fallback when the manifest is null | Exploded mid-frame + static labels |
| 2 | Aperture transition | `ApertureTransition` | 9 SVG blades rotate closed (shutter ease, 350ms) on route leave, open on enter (400ms). Use Next.js `useRouter` + a transition provider or View Transitions API | 150ms fade |
| 3 | Focus pull | `FocusPull` wrapper | On enter viewport: `filter: blur(12px)` → 0 over 700ms lensRing, plus a 1-frame green edge shimmer (mask gradient sweep using `--focus` at 30%) | None (just visible) |
| 4 | Viewfinder HUD | `ViewfinderHUD` | Fixed overlay: 4 corner brackets, centre AF point, bottom readout. f-number, shutter, ISO interpolate with scroll progress per page; shots-left counter decrements on page views. Toggle in footer ("HUD on/off"), remembered in localStorage. pointer-events none | Static, no interpolation |
| 5 | Product viewer | `ProductViewer` (R3F) | Orbit (damped), zoom limits, studio HDRI (Poly Haven, local file), contact shadows, "Explode" toggle animates named child meshes apart along their local axes, hotspots as HTML (drei `Html`). Lazy, `ssr:false`, IntersectionObserver mount | 360 image scrubber or gallery |
| 6 | Zoom-ring scrubber | `ZoomRing` | Horizontal ridged ring (SVG); drag/scroll-wheel rotates it with inertia; maps to gallery index. Keyboard arrows | Normal thumbnails |
| 7 | Spec callouts | `SpecCallout` | SVG leader lines draw (stroke-dashoffset) from product image point to label as section scrolls in | Lines shown static |
| 8 | Film strip | `FilmStrip` | Horizontal scroll-snapped strip with sprocket holes; each snap does a film-advance tick (tiny 2px jolt) | Plain horizontal scroll |
| 9 | Kit stack | `KitBuilder` | Selected items animate into a layered composition (motion `layout`), total counter uses PriceFlip | Instant |
| 10 | Price flip | `PriceFlip` | Each digit is a vertical strip that rolls to new value (280ms, stagger 20ms) | Instant text |
| 11 | Shutter add-to-cart | `useShutterAddToCart` | 120ms black blink over product image + GSAP Flip of thumbnail to cart icon; optional shutter sound (Freesound CC0, muted by default, toggle in HUD) | Toast only |
| 12 | Out-of-focus 404 | `app/not-found.tsx` | Whole page blurred 16px; radial mask around cursor sharpens; HUD shows `NO CARD` blinking `--signal` | Unblurred |

## Performance rules
- One RAF loop (gsap.ticker). No per-component requestAnimationFrame loops.
- Pause ScrollTriggers / canvas drawing when off-screen.
- Animate only `transform`, `opacity`, `filter` (filter only on small elements or once).
- Hero frames: AVIF primary, WebP fallback, two sizes (1920w, 960w) picked by viewport.
- Three.js bundle only imported in `src/components/three/*` via `next/dynamic`.
