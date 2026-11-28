# Final render on your PC (GPU). From the folder containing hero_camera.blend:
#   blender -b hero_camera.blend -P render_gpu.py
# Output: renders/raw/frame_0001.png ... frame_0200.png (1920x1080)
import bpy

prefs = bpy.context.preferences.addons["cycles"].preferences
for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
    try:
        prefs.compute_device_type = backend
        prefs.refresh_devices()
        if any(d.type == backend for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == backend
            print("Using", backend)
            break
    except TypeError:
        continue

sc = bpy.context.scene
sc.cycles.device = "GPU"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, 100
sc.cycles.samples = 96            # raise to 192 for the final client version
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True
sc.render.use_persistent_data = True   # faster frame-to-frame
sc.render.filepath = "//renders/raw/frame_"
sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(animation=True)
