# GPU render of the hero sequence (OptiX on the discrete NVIDIA GPU only; refuses CPU/iGPU).
#   blender -b blender/hero_camera.blend -P blender/render_gpu.py -- [--res 2560x1440] [--samples 128]
#           [--step 2] [--frame 120] [--start 1] [--end 200] [--border x0,x1,y0,y1] [--out //renders/raw/frame_]
# Output defaults to blender/renders/raw/frame_0001.png ... (gitignored).
import argparse
import sys

import bpy

BACKEND = "OPTIX"  # RTX 4060 Laptop (Ada); CUDA is the fallback only if OptiX is missing

ap = argparse.ArgumentParser()
ap.add_argument("--res", default="2560x1440")
ap.add_argument("--samples", type=int, default=128)
ap.add_argument("--step", type=int, default=1)
ap.add_argument("--frame", type=int)
ap.add_argument("--start", type=int)
ap.add_argument("--end", type=int)
ap.add_argument("--border", help="render region as fractions x0,x1,y0,y1 (y from bottom)")
ap.add_argument("--out", default="//renders/raw/frame_")
args = ap.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])

prefs = bpy.context.preferences.addons["cycles"].preferences
devices = []
for be in (BACKEND, "CUDA"):
    prefs.compute_device_type = be
    prefs.refresh_devices()
    print("Cycles devices:", [(d.name, d.type) for d in prefs.devices])
    devices = [d for d in prefs.devices if d.type == be and "NVIDIA" in d.name]
    if devices:
        break
if not devices:
    sys.exit("No discrete NVIDIA GPU visible to Cycles. Check the GPU mode (not Eco/iGPU-only), driver, Blender version.")
for d in prefs.devices:
    d.use = d in devices
print(f"Selected: {prefs.compute_device_type} -> {[d.name for d in devices]}")

sc = bpy.context.scene
sc.cycles.device = "GPU"
w, h = (int(v) for v in args.res.lower().split("x"))
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
sc.cycles.samples = args.samples
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True
sc.cycles.denoiser = "OPTIX"
sc.render.use_persistent_data = True  # BVH/textures kept across frames
sc.render.filepath = args.out
sc.render.image_settings.file_format = "PNG"
if args.border:
    x0, x1, y0, y1 = (float(v) for v in args.border.split(","))
    sc.render.use_border, sc.render.use_crop_to_border = True, True
    sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0, x1, y0, y1

if args.frame:
    sc.frame_set(args.frame)
    sc.render.filepath = f"{args.out}{args.frame:04d}"
    bpy.ops.render.render(write_still=True)
else:
    sc.frame_start = args.start or sc.frame_start
    sc.frame_end = args.end or sc.frame_end
    sc.frame_step = args.step
    print(f"Rendering {sc.frame_start}..{sc.frame_end} step {sc.frame_step} at {w}x{h}, {args.samples} spp")
    bpy.ops.render.render(animation=True)
