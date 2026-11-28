# Screws back out before the camera comes apart, and spin back in after it closes.
#   blender -b blender/hero_camera.blend -P blender/rig_screws.py -- [--dry]
# Idempotent: stamps scene["rig_screws"] and refuses to run twice.
#
# Rig per screw:  G_<host>  ->  screw_rig.<name> (static empty, local +Z = screw axis pointing out of the surface)
#                            ->  screw_drive.<name> (animated: local Z offset + spin about Z)  ->  the screw mesh
# So each screw inherits its host group's explode and carries its own unscrew on top.
#
# Timeline (24 fps, 200 frames):
#   40-54  screws back out (2.5 turns, 2.5x head height), then hold just off the part
#   54-64  groups start to separate (old 40-50 starts + 14, stagger kept)
#   ...    110 fully exploded, 118-127 shutter fires, 140 reassembly starts (unchanged)
#   166    groups fully closed (was 175)
#   166-178 screws spin back in; camera dive 175-200 unchanged
import math
import re
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

DRY = "--dry" in sys.argv
sc = bpy.context.scene
if sc.get("rig_screws") and not DRY:
    sys.exit("rig_screws already applied to this file")
O = bpy.data.objects

OUT_START, OUT_END = 40, 54
IN_START, IN_END = 166, 178
EXPLODE_SHIFT = 14  # every G_* explode start moves 40 -> 54, stagger kept
CLOSE_OLD, CLOSE_NEW = 175, 166
SCREW_TURNS, SCREW_TRAVEL = 2.5, 2.5  # turns, x head height
LOCK_TURNS, LOCK_TRAVEL = 0.5, 1.0  # bottom turn-keys: half a turn, one height out

PAT = re.compile(r"^(Icosphere\.00[1-5]|Cylinder\.00[46789]|Cylinder\.010|Cylinder\.0(29|3[0-7]))_low$"
                 r"|^(chassis|sensor|pcb)_screw(\.\d+)?$")
LOCKS = {"Cylinder.029_low", "Cylinder.036_low"}
JOIN = {"Cylinder.037_low": "Cylinder.036_low"}  # the right lock's lever turns with its key
# The body shell slides back over every internal part, so its screws, once out, would be dragged through the
# chassis, board and battery. Removed screws hover where they came out instead; the shell is at rest whenever they
# are in, so they still sit exactly in their holes.
DETACH = {"G_shell"}


def host(o):
    p = o.parent
    while p and not p.name.startswith("G_"):
        p = p.parent
    return p


def under(o, g):
    p = o.parent
    while p:
        if p == g:
            return True
        p = p.parent
    return False


def tree(objs):
    bm = bmesh.new()
    for o in objs:
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        t = bmesh.new()
        t.from_mesh(me)
        t.transform(o.matrix_world)
        tmp = bpy.data.meshes.new("_t")
        t.to_mesh(tmp)
        bm.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
        t.free()
        o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh_clear()
    return BVHTree.FromBMesh(bm)


def fcurves(o):
    ad = o.animation_data
    if not ad or not ad.action:
        return []
    out = []
    for layer in ad.action.layers:
        for strip in layer.strips:
            cb = strip.channelbag(ad.action_slot)
            if cb:
                out.extend(cb.fcurves)
    return out


sc.frame_set(1)
screws = sorted((o for o in O if o.type == "MESH" and PAT.match(o.name)), key=lambda o: o.name)
names = {s.name for s in screws}
non_screw = [o for o in O if o.type == "MESH" and o.name not in names]
host_trees, all_tree = {}, tree(non_screw)

plan = []
for s in screws:
    if s.name in JOIN:
        continue
    g = host(s)
    if g.name not in host_trees:
        host_trees[g.name] = tree([o for o in non_screw if under(o, g)])
    d = s.dimensions
    i = min(range(3), key=lambda k: d[k])
    L = d[i]
    c = s.matrix_world @ (sum((Vector(v) for v in s.bound_box), Vector()) / 8)
    if g.name == "G_bottom":
        axis, how = Vector((0, 0, -1)), "bottom plate: out is down"
        zs = [(s.matrix_world @ Vector(v)).z for v in s.bound_box]
        L = max(zs) - min(zs)  # world height
    else:
        ax = (s.matrix_world.to_3x3() @ Vector([1.0 if k == i else 0.0 for k in range(3)])).normalized()
        axis, how = None, ""
        for t, label in ((host_trees[g.name], "host"), (all_tree, "any part")):
            hp, hn = t.ray_cast(c, ax, 0.2), t.ray_cast(c, -ax, 0.2)
            dp = hp[3] if hp[0] else None
            dn = hn[3] if hn[0] else None
            if dp is None and dn is None:
                continue
            # the surface the screw sits on is the near side; out is the other way
            into = ax if dn is None or (dp is not None and dp < dn) else -ax
            axis, how = -into, f"{label} surface {min(x for x in (dp, dn) if x is not None):.3f} behind"
            break
    lock = s.name in LOCKS
    plan.append(dict(screw=s, host=g, axis=axis, L=L, centre=c, how=how,
                     turns=LOCK_TURNS if lock else SCREW_TURNS, travel=(LOCK_TRAVEL if lock else SCREW_TRAVEL) * L,
                     extra=[O[k] for k, v in JOIN.items() if v == s.name]))

for p in plan:
    a = p["axis"]
    print(f"SCREW {p['screw'].name:18s} {p['host'].name:10s} axis {tuple(round(x, 2) for x in a)}  L={p['L']:.3f} "
          f"out {p['travel']:.3f}  {p['turns']} turns  ({p['how']})"
          + (f"  +{[e.name for e in p['extra']]}" if p["extra"] else ""))
print("SCREW count", len(plan), "rigs,", len(screws), "meshes")
if DRY:
    sys.exit(0)

# ---------------------------------------------------------------- 1) rigs
coll = O["G_top"].users_collection[0]


def empty(name, size):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type, e.empty_display_size = "ARROWS", size
    coll.objects.link(e)
    return e


def parent_keep(child, parent):
    mw = child.matrix_world.copy()
    child.parent = parent
    child.matrix_parent_inverse = parent.matrix_world.inverted()
    child.matrix_world = mw


for p in plan:
    s, a = p["screw"], p["axis"]
    up = Vector((0, 0, 1)) if abs(a.z) < 0.9 else Vector((1, 0, 0))
    x = up.cross(a).normalized()
    y = a.cross(x).normalized()
    rot = Matrix((x, y, a)).transposed().to_4x4()
    rig = empty(f"screw_rig.{s.name}", p["L"] * 2)
    rig.matrix_world = Matrix.Translation(p["centre"]) @ rot
    if p["host"].name not in DETACH:
        parent_keep(rig, p["host"])
    drive = empty(f"screw_drive.{s.name}", p["L"] * 2)
    drive.parent = rig
    drive.matrix_parent_inverse = Matrix.Identity(4)
    drive.matrix_basis = Matrix.Identity(4)
    bpy.context.view_layer.update()
    for m in [s, *p["extra"]]:
        parent_keep(m, drive)
    p["rig"], p["drive"] = rig, drive

# ---------------------------------------------------------------- 2) groups separate only after the screws are out
moved = {}
for g in (o for o in O if o.name.startswith("G_") and o.type == "EMPTY"):
    for fc in fcurves(g):
        kps = fc.keyframe_points
        for kp in kps:
            f = round(kp.co.x)
            if 40 <= f <= 50:  # explode start (40 + stagger)
                d = EXPLODE_SHIFT
            elif f == CLOSE_OLD:  # fully closed
                d = CLOSE_NEW - CLOSE_OLD
            else:
                continue
            kp.co.x += d
            kp.handle_left.x += d
            kp.handle_right.x += d
            moved.setdefault(g.name, set()).add(f"{f}->{f + d}")
        fc.update()
for g, m in sorted(moved.items()):
    print("KEYS", g, sorted(m))

# ---------------------------------------------------------------- 3) unscrew windows, checked against every other part
# A screw backs out 40-54 if its whole path is clear then; internal screws (blocked by the body shell until it has
# slid past) back out in the first clear 14-frame window instead, and go back in before their path closes again.
SPAN_OUT, SPAN_IN = OUT_END - OUT_START, IN_END - IN_START
dg = bpy.context.evaluated_depsgraph_get()


def mesh_tri(o):
    e = o.evaluated_get(dg)
    me = e.to_mesh()
    verts = [v.co.copy() for v in me.vertices]
    polys = [tuple(pl.vertices) for pl in me.polygons]
    e.to_mesh_clear()
    return verts, polys


units = {}
for p in plan:
    sc.frame_set(1)
    rest_rig = p["rig"].matrix_world.copy()
    units[p["screw"].name] = [(mesh_tri(m), rest_rig.inverted() @ m.matrix_world) for m in [p["screw"], *p["extra"]]]
unit_names = {m.name for p in plan for m in [p["screw"], *p["extra"]]}
scene_meshes = [o for o in O if o.type == "MESH" and o.name not in unit_names and not o.hide_render]


def world_tree(o):
    verts, polys = mesh_tri(o)
    mw = o.matrix_world
    return BVHTree.FromPolygons([mw @ v for v in verts], polys)


frame_trees = {}


def scene_trees(f):
    if f not in frame_trees:
        sc.frame_set(f)
        frame_trees.clear()  # keep memory flat: one frame cached at a time
        frame_trees[f] = [(o.name, o.matrix_world.translation.copy(), world_tree(o)) for o in scene_meshes]
    return frame_trees[f]


def hits(p, f, out):
    """Parts the screw unit overlaps at frame f when backed out by fraction `out` (rest overlaps excluded)."""
    trees = scene_trees(f)
    rig = p["rig"].matrix_world
    pose = rig @ Matrix.Translation((0, 0, p["travel"] * out)) @ Matrix.Rotation(2 * math.pi * p["turns"] * out, 4, "Z")
    found = set()
    for (verts, polys), local in units[p["screw"].name]:
        mw = pose @ local
        t = BVHTree.FromPolygons([mw @ v for v in verts], polys)
        c = mw.translation
        for name, loc, ot in trees:
            if (loc - c).length < 3.5 and t.overlap(ot):
                found.add(name)
    return found


def clear(p, f, rest):
    """Backing out adds no new contact at frame f (contacts the screw already has fully in come from the explode
    path of the parts themselves and are reported separately)."""
    base = hits(p, f, 0.0) | rest
    return all(not (hits(p, f, k) - base) for k in (0.5, 1.0))


# frame-major sweep (one scene BVH build per frame): table[name][f] = path clear if backed out at f
rest = {p["screw"].name: hits(p, 1, 0.0) for p in plan}
FRAMES = list(range(OUT_START, IN_END + 1, 2))
table = {p["screw"].name: {} for p in plan}
for f in FRAMES:
    for p in plan:
        table[p["screw"].name][f] = clear(p, f, rest[p["screw"].name])

for p in plan:
    t = table[p["screw"].name]
    p["out"], p["in"] = (OUT_START, OUT_END), (IN_START, IN_END)
    if all(t.values()):
        continue
    # blocked somewhere: back out in the first window after which the path stays clear through the hold,
    # and go back in before the path closes again on reassembly
    out_s = next((f for f in FRAMES if f <= 100 and all(t[g] for g in FRAMES if f < g <= 140)), None)
    late = [g for g in FRAMES if g > 140 and not t[g]]
    in_e = late[0] - 2 if late else IN_END
    if out_s is None or in_e - SPAN_IN < 140:
        print("WINDOW", p["screw"].name, "no clear window found; left screwed in")
        p["out"] = p["in"] = None
        continue
    p["out"], p["in"] = (out_s, out_s + SPAN_OUT), (in_e - SPAN_IN, in_e)

for p in plan:
    drive = p["drive"]
    if p["out"] is None:
        continue
    (a, b), (c, d) = p["out"], p["in"]
    for f, out in ((1, 0), (a, 0), (b, 1), (c, 1), (d, 0), (sc.frame_end, 0)):
        drive.location = (0, 0, p["travel"] * out)
        # + about the outward axis = counter-clockwise seen from the head = unscrew
        drive.rotation_euler = (0, 0, 2 * math.pi * p["turns"] * out)
        drive.keyframe_insert("location", index=2, frame=f)
        drive.keyframe_insert("rotation_euler", index=2, frame=f)
    for fc in fcurves(drive):
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
    print(f"WINDOW {p['screw'].name:18s} out {a}-{b}  in {c}-{d}" + ("" if (a, d) == (OUT_START, IN_END) else "  (waits for a clear path)") + ("  [hovers]" if p["host"].name in DETACH else ""))

sc["rig_screws"] = 1
bpy.ops.wm.save_mainfile()
print("RIG done (saved)")
