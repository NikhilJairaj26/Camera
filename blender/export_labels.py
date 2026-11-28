# Re-export label anchor positions after you change the camera or explode.
#   blender -b hero_camera.blend -P export_labels.py -- 1 labels_200.json   (every frame)
#   blender -b hero_camera.blend -P export_labels.py -- 2 labels_100.json   (every 2nd frame)
import bpy, json, sys
from bpy_extras.object_utils import world_to_camera_view

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
STEP = int(args[0]) if args else 1
OUT = bpy.path.abspath("//" + (args[1] if len(args) > 1 else f"labels_{200 // STEP}.json"))
sc = bpy.context.scene; cam = sc.camera
keys = ["lens", "elements", "aperture", "shutter", "sensor", "board", "top", "battery"]
frames = []
for f in range(sc.frame_start, sc.frame_end + 1, STEP):
    sc.frame_set(f)
    row = {}
    for k in keys:
        co = world_to_camera_view(sc, cam, bpy.data.objects[f"anchor_{k}"].matrix_world.translation)
        row[k] = [round(co.x, 4), round(1 - co.y, 4)]
    frames.append(row)
json.dump({"frames": len(frames), "anchors": keys, "data": frames}, open(OUT, "w"))
print("wrote", OUT, len(frames))
