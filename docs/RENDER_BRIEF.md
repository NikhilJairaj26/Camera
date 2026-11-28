# Hero render (Blender) — how it is made and how to re-render

The hero is a real Blender render: the FED rangefinder (CC BY 4.0, Sketchfab, credited in `src/mock/credits.json`) with new materials and modelled internals: chassis plate, focal-plane shutter (two curtains of slats, fires at frame 118), sensor package with bond pads, main logic board and top board with components, gold flex cable that stretches with the explode, battery and card bay, 6 lathe-turned glass elements with spacers, and a 9-blade iris.

Iris: blades (`iris_blade0..8`) pivot on pins at r=0.355 inside `aperture_ring` and only swing inward; verified to stay within r=0.37 at every frame (barrel outer radius 0.425), open hole 0.27, stopped down 0.155. Don't increase the stop-down angle past about -20 degrees or the blade ends show at the rim.
Shutter: 5+5 slats (`curtain1_slat*`, `curtain2_slat*`) fold into stacks inside `shutter_housing` (scaled taller); curtain 1 drops at frame 118, curtain 2 unfolds over the window by 128, both reset by 148.

## Files (`blender/`)
| File | Purpose |
| --- | --- |
| `hero_camera.blend` | The scene. Groups are empties named `G_*` (lens_front, elem0..5, aperture, shutter, sensor, board, top, bottom, shell...). Camera `HeroCam` tracks `cam_target`. Label anchors are `anchor_*` empties parented to their groups |
| `build_scene.py` | Rebuilds the .blend from the source FBX (reference; you normally edit the .blend directly) |
| `render_gpu.py` | Final GPU render of all 200 frames to `blender/renders/raw/` (gitignored) |
| `export_labels.py` | Writes per-frame label anchor positions (`labels_200.json`, `labels_100.json`) |

## Timeline (200 frames, 24 fps)
1–40 rotate in, assembled · 40–110 explode (staggered) · 110–140 hold, shutter fires 118–127 · 140–175 reassemble · 175–200 dive into the lens.

## Final render (on a PC with a GPU)
```powershell
cd D:\Projects\camera-store
blender -b blender/hero_camera.blend -P blender/render_gpu.py -f 120   # test one frame first
blender -b blender/hero_camera.blend -P blender/render_gpu.py          # all 200 frames
npm run frames -- blender/renders/raw                                  # webp sets + labels + manifest
```
- For 1440p / Retina desktops: set 2560x1440 in `render_gpu.py` and run `npm run frames -- blender/renders/raw --width 2560`.
- `--sat 0` gives pure black and white, `--sat 1` full colour (default 0.55, muted darkroom look).
- `--step 2` uses every second frame (lighter page).

## After changing camera moves or explode distances
```powershell
blender -b blender/hero_camera.blend -P blender/export_labels.py -- 1 labels_200.json
blender -b blender/hero_camera.blend -P blender/export_labels.py -- 2 labels_100.json
```
Then re-render and re-run `npm run frames`. Label copy lives in `RENDER_LABELS` in `src/components/motion/HeroSequence.tsx`; label timing is `labelWindow` in `src/mock/hero-manifest.json`.
