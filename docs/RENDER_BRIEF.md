# Hero render (Blender) — how it is made and how to re-render

The hero is a real Blender render: the FED rangefinder (CC BY 4.0, Sketchfab, credited in `src/mock/credits.json`) with new materials and modelled internals: chassis plate, focal-plane shutter (two curtains of slats, fires at frame 118), sensor package with bond pads, main logic board and top board with components, gold flex cable that stretches with the explode, battery and card bay, 6 lathe-turned glass elements with spacers, and a 9-blade iris.

Iris: blades (`iris_blade0..8`) pivot on pins at r=0.355 inside `aperture_ring` and only swing inward; verified to stay within r=0.37 at every frame (barrel outer radius 0.425), open hole 0.27, stopped down 0.155. Don't increase the stop-down angle past about -20 degrees or the blade ends show at the rim.
Shutter: 5+5 slats (`curtain1_slat*`, `curtain2_slat*`) fold into stacks inside `shutter_housing` (scaled taller); curtain 1 drops at frame 118, curtain 2 unfolds over the window by 128, both reset by 148.

## Files (`blender/`)
| File | Purpose |
| --- | --- |
| `hero_camera.blend` | The scene. Groups are empties named `G_*` (lens_front, elem0..5, aperture, shutter, sensor, board, top, bottom, shell...). Camera `HeroCam` tracks `cam_target`. Label anchors are `anchor_*` empties parented to their groups |
| `build_scene.py` | Rebuilds the .blend from the source FBX (reference; you normally edit the .blend directly) |
| `render_gpu.py` | GPU render to `blender/renders/raw/` (gitignored). OptiX on the discrete NVIDIA GPU only; prints devices and the selection. Options: `--res WxH --samples N --step N --frame N --start/--end --border x0,x1,y0,y1 --out` |
| `fix_windows.py` | One-off (already applied): rebuilt the rangefinder/viewfinder windows and removed coplanar overlaps on the top plate |
| `rig_screws.py` | One-off (already applied): screw rigs, unscrew timing, explode start 40 -> 54 and close 175 -> 166 |
| `export_labels.py` | Writes per-frame label anchor positions (`labels_200.json`, `labels_100.json`) |

## Timeline (200 frames, 24 fps)
1–40 rotate in, assembled · 40–54 screws back out · 54–110 explode (group starts 54–64, staggered front to back) · 110–140 hold, shutter fires 118–127 · 140–166 reassemble · 166–178 screws spin back in · 175–200 dive into the lens.

Internal screws can only come out once the body shell has slid past them, so they wait for a clear path (chosen by `rig_screws.py` from a BVH sweep): chassis 58–72 out / 152–164 in, sensor 74–92 and board 80–94 out / 166–178 in. Label fade (`labelWindow` 0.48–0.56 in, 0.68–0.74 out = frames 96–112 / 136–148) is unchanged.

## Screw rig
Each screw (34 rigs, 35 meshes: front shell `Icosphere.001–.005`, top band `Cylinder.004/.006/.007`, top plate `Cylinder.008–.010`, bottom `Cylinder.029–.037`, internal `chassis_screw*`, `sensor_screw*`, `pcb_screw*`) hangs off two empties:
`G_<host>` -> `screw_rig.<name>` (static, local +Z = screw axis out of the surface, found by ray-casting against the host) -> `screw_drive.<name>` (animated local Z offset + spin) -> screw mesh.
- Screws: 2.5 turns counter-clockwise seen from the head, out by 2.5x head height. Bottom turn-keys (`Cylinder.029`, `.036` with its lever `.037`): half a turn, out by one height.
- Body shell screws (`G_shell`) hover where they came out instead of riding with the shell: the shell slides back over every internal part, and would drag them through the chassis, board and battery. The shell is at rest whenever they are in.
- Verified with BVH overlap every 2 frames 40–178: backing out adds no contact with any part.
- Known, pre-existing: the body shell `Cube_low` itself passes through the chassis plate (and over the chassis screws) at about frames 58–62 and 160–164. That is the explode path of the shell, not the screws.

## Rangefinder / viewfinder windows
Built like the real camera: chrome bezel -> 6 mm-unit lip -> dark matte cavity (`window_cavity`, open-front tube or tray, 0.06 deep) -> glass pane (`window_glass`, a faintly tinted copy of `lens_glass`, 0.003 thick) 0.010 behind the bezel face, 0.004 clear of the cavity wall. Objects: cavities reuse `Cylinder.018/.020/.022/.026_low` and `Cube.006_low`; panes are `window_glass_*`, all under `G_top`.
The old shimmer came from near-coplanar faces: the closed-front black box `Cube.006_low` 0.0003 behind the viewfinder bezel face, the bezel `Cube.005_low` 0.0005 into the housing, `Plane_low` 0.001 into the housing top, and `Plane.001_low` (rear eyepiece plate, 0.006 bevel on a 0.010 plate). All are now at least 0.0017 clear (BVH scan).

## Current render (2026-11-28)
2560x1440, 192 samples, adaptive + OptiX denoiser, frames 1..199 step 2 (100 frames), on an RTX 4060 Laptop (OptiX): 10 min 45 s total, about 6.4 s per frame, 1.8 GB VRAM, 85 C average (89 C peak, mild software thermal slowdown, clocks held about 2.25 GHz). Converted with `npm run frames -- blender/renders/raw --width 2560` (2560 + 960 webp, 8.9 MB total, poster 62 KB).

## Blender version
The scene was last saved by 5.3. On the office laptop (RTX 4060) Blender 5.3.0 is blocked by Windows Smart App Control (unsigned bundled DLLs), so work is done in Blender 5.0.1; a save/reload fingerprint and pixel diff against the 5.3 frames showed no loss.

## Final render (on a PC with a GPU)
```powershell
cd D:\Projects\camera-store
blender -b blender/hero_camera.blend -P blender/render_gpu.py -- --frame 120                      # test one frame first
blender -b blender/hero_camera.blend -P blender/render_gpu.py -- --res 2560x1440 --samples 128 --step 2   # final, 100 frames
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
