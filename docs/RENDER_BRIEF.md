# Hero render brief (Blender) — for Nikhil, not Claude Code

Goal: a photoreal pre-rendered sequence of a generic mirrorless camera that rotates in, explodes into parts, reassembles, turns its lens to the viewer, opens the aperture and dollies through the glass.

## Model
- Generic unbranded mirrorless body + standard zoom (Sketchfab CC0/CC-BY or BlenderKit). Remove/replace any logos with a plain engraved "APERTURE & CO." or nothing.
- Needs separable parts: body shell, top plate, grip, sensor block, shutter unit, mount ring, lens barrel, 8–12 glass elements, aperture blades (model a 9-blade iris if absent: simple curved plates rotated around centre).
- Name objects clearly (`body_shell`, `sensor`, `shutter`, `mount`, `lens_el_01`...). Export the same model as `.glb` for the product viewer too.

## Scene
- Cycles, 1920x1080, 24 fps, 200 frames (~8.3 s). Denoise on. Motion blur light.
- Black seamless backdrop (#0B0B0C), one large key softbox top-left, two strip rims, subtle floor reflection. HDRI from Poly Haven ("studio_small_09" or similar) at low strength for reflections.
- Materials: matte black polycarbonate with fine texture, anodised metal mount, coated glass with slight green/purple reflection.

## Animation timeline (frames)
| Frames | Action |
| --- | --- |
| 1–60 | Camera rotates in from 3/4 back view to 3/4 front, slow push-in |
| 61–130 | Exploded view: parts separate along optical axis + top plate lifts; hold 20 frames (labels are HTML, not rendered) |
| 131–160 | Reassemble while rotating so lens faces viewer |
| 161–185 | Aperture blades open from f/16 to f/1.4 |
| 186–200 | Camera dollies into the lens, frame goes to near-white (transition into site) |

## Export
1. Render PNG sequence to `renders/raw/frame_####.png`.
2. Convert (script provided in repo `scripts/convert-frames.mjs`, uses sharp): AVIF q50 + WebP q70 at 1920w and 960w, to `public/renders/hero/` and `public/renders/hero/960/`.
3. Export `poster.avif` from frame 1 (< 150 KB).
4. Target 60–90 KB per frame (1920w AVIF).

Until this is ready, the site uses a TEMP placeholder sequence; swapping is just replacing files (frame count read from `public/renders/hero/manifest.json`).
