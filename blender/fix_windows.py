# Rebuild the rangefinder / viewfinder windows on the top plate as real recessed glass, and remove the
# coplanar overlaps that made the top plate shimmer.
#   blender -b blender/hero_camera.blend -P blender/fix_windows.py -- [--dry]
# Idempotent: stamps scene["fix_windows"] and refuses to run twice.
#
# Construction (like a real rangefinder): chrome bezel -> 4 mm lip -> dark matte cavity (open-front tube/tray)
# -> glass pane 10 mm behind the bezel face, inside the cavity. Every new surface keeps >= 4 mm-units clear of the
# bezel bore so nothing is coplanar.
import math
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

DRY = "--dry" in sys.argv
sc = bpy.context.scene
if sc.get("fix_windows") and not DRY:
    sys.exit("fix_windows already applied to this file")
O = bpy.data.objects
G_TOP = O["G_top"]
HOUSING = O["Cube.007_low"]

LIP = 0.006  # cavity rim sits this far behind the bezel face, and this far inside the bore
GLASS_BACK = 0.010  # glass front face this far behind the bezel face
GLASS_T = 0.003
GLASS_CLEAR = 0.004  # gap between glass edge and cavity wall
CAVITY_DEPTH = 0.06


# ---------------------------------------------------------------- materials
def window_glass():
    m = bpy.data.materials.get("window_glass")
    if not m:
        m = bpy.data.materials["lens_glass"].copy()
        m.name = "window_glass"
        bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Base Color"].default_value = (0.93, 0.95, 0.94, 1)  # faint green-grey, like old RF glass
    return m


def window_cavity():
    m = bpy.data.materials.get("window_cavity")
    if not m:
        m = bpy.data.materials.new("window_cavity")
        m.use_nodes = True
        bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Base Color"].default_value = (0.006, 0.006, 0.007, 1)
        bsdf.inputs["Roughness"].default_value = 0.7
    return m


# ---------------------------------------------------------------- geometry helpers (world space)
def basis(axis):
    up = Vector((0, 0, 1)) if abs(axis.z) < 0.9 else Vector((1, 0, 0))
    u = up.cross(axis).normalized()
    return u, axis.cross(u).normalized()


def ring_pts(center, u, v, r, seg):
    return [center + (u * math.cos(a) + v * math.sin(a)) * r for a in (i * 2 * math.pi / seg for i in range(seg))]


def rect_pts(center, u, v, hu, hv):
    return [center + u * a * hu + v * b * hv for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]


def slab(outline, n, t):
    """Closed prism: front face on `outline`, extruded back along -n by t."""
    bm = bmesh.new()
    f = [bm.verts.new(p) for p in outline]
    b = [bm.verts.new(p - n * t) for p in outline]
    bm.faces.new(f)
    bm.faces.new(list(reversed(b)))
    for i in range(len(f)):
        j = (i + 1) % len(f)
        bm.faces.new((f[i], f[j], b[j], b[i]))
    return bm


def tray(outline, n, depth):
    """Open-front cavity: walls + back, normals facing the viewer."""
    bm = bmesh.new()
    f = [bm.verts.new(p) for p in outline]
    b = [bm.verts.new(p - n * depth) for p in outline]
    for i in range(len(f)):
        j = (i + 1) % len(f)
        bm.faces.new((f[i], b[i], b[j], f[j]))
    bm.faces.new(b)
    return bm


def put_mesh(o, bm, mat):
    """Replace o's mesh with a world-space bmesh (o keeps transform, parent, animation)."""
    o.data = o.data.copy()
    bm.transform(o.matrix_world.inverted())
    bm.to_mesh(o.data)
    bm.free()
    o.data.materials.clear()
    o.data.materials.append(mat)
    for m in [m for m in o.modifiers if m.type == "BEVEL"]:
        o.modifiers.remove(m)


def new_child(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    G_TOP.users_collection[0].objects.link(ob)
    me.materials.append(mat)
    ob.parent = G_TOP
    ob.matrix_parent_inverse = G_TOP.matrix_world.inverted()
    return ob


def wverts(o):
    return [o.matrix_world @ v.co for v in o.data.vertices]


def drop_bevel(o):
    for m in [m for m in o.modifiers if m.type == "BEVEL"]:
        o.modifiers.remove(m)


H_CENTRE = sum(wverts(HOUSING), Vector()) / len(HOUSING.data.vertices)
report = []

# ---------------------------------------------------------------- 1) coplanar overlaps with the top housing
# Plane_low: underside 0.001 inside the housing top, front skirt 0.0014 behind the housing front -> seat it deeper.
# Cube.005_low (rect bezel): back face 0.0005 inside the housing front -> seat it 0.0045 deep.
# Plane.001_low: rear eyepiece surround, a 0.01 plate already embedded with 0.0072 clear -> only its 0.006 bevel
# goes (wider than half the plate, it folds the edges onto each other).
MOVES = {"Plane_low": Vector((0, 0.004, -0.004)), "Cube.005_low": Vector((0, 0.004, 0)),
         "Plane.001_low": Vector((0, -0.002, 0))}  # its hidden front face: 0.0028 -> 0.0048 inside the housing
for name, d in MOVES.items():
    report.append((name, f"seated {tuple(round(x, 4) for x in d)} into the housing"))
report.append(("Plane.001_low", "bevel removed (0.006 bevel on a 0.010 plate)"))
if not DRY:
    for name, d in MOVES.items():
        O[name].matrix_world = Matrix.Translation(d) @ O[name].matrix_world
    drop_bevel(O["Plane.001_low"])
    bpy.context.view_layer.update()

glass, cav = window_glass(), window_cavity()

# ---------------------------------------------------------------- 2) round windows: (bezel ring, old flat disc)
ROUND = [("Cylinder.019_low", "Cylinder.020_low"), ("Cylinder.021_low", "Cylinder.022_low"),
         ("Cylinder.017_low", "Cylinder.018_low"), ("Cylinder.027_low", "Cylinder.026_low")]
for ring_n, disc_n in ROUND:
    R, D = O[ring_n], O[disc_n]
    c = D.matrix_world.translation.copy()
    axis = (D.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized()
    if (c - H_CENTRE).dot(axis) < 0:  # outward = away from the housing centre
        axis = -axis
    u, v = basis(axis)
    rv = wverts(R)
    face = max((p - c).dot(axis) for p in rv)
    r_in = min(((p - c) - axis * (p - c).dot(axis)).length for p in rv)
    o = c + axis * face  # bezel face plane, on axis
    r_cav = r_in - LIP
    r_gl = r_cav - GLASS_CLEAR
    report.append((ring_n, f"outward {tuple(round(x, 2) for x in axis)} bore r={r_in:.4f}; cavity r={r_cav:.4f} "
                           f"x {CAVITY_DEPTH} from -{LIP}; glass r={r_gl:.4f} at -{GLASS_BACK}"))
    if DRY:
        continue
    put_mesh(D, tray(ring_pts(o - axis * LIP, u, v, r_cav, 64), axis, CAVITY_DEPTH), cav)
    tag = disc_n.split("_")[0].replace(".", "")
    g = new_child(f"window_glass_{tag}", slab(ring_pts(o - axis * GLASS_BACK, u, v, r_gl, 64), axis, GLASS_T), glass)
    for p in g.data.polygons:
        p.use_smooth = False

# ---------------------------------------------------------------- 3) rectangular viewfinder window in bezel Cube.005
BZ, B = O["Cube.005_low"], O["Cube.006_low"]
n = Vector((0, -1, 0))  # front of the camera
u, v = Vector((1, 0, 0)), Vector((0, 0, 1))
bw = wverts(B)
bc = sum(bw, Vector()) / len(bw)
box_hu = max(abs((p - bc).dot(u)) for p in bw)
box_hv = max(abs((p - bc).dot(v)) for p in bw)
zw = wverts(BZ)
face = max((p - bc).dot(n) for p in zw)
# the bezel hole: front-plane bezel verts inside the old box footprint, ordered around the centre
loop = [p for p in zw if (p - bc).dot(n) > face - 0.0002
        and abs((p - bc).dot(u)) < box_hu + 0.005 and abs((p - bc).dot(v)) < box_hv + 0.005]
uv = [((p - bc).dot(u), (p - bc).dot(v)) for p in loop]
cu = (min(q[0] for q in uv) + max(q[0] for q in uv)) / 2  # centre by extents (point density is uneven)
cv = (min(q[1] for q in uv) + max(q[1] for q in uv)) / 2
loop2 = sorted({(round(a - cu, 5), round(b - cv, 5)) for a, b in uv}, key=lambda q: math.atan2(q[1], q[0]))
hole_hu = max(abs(q[0]) for q in loop2)
hole_hv = max(abs(q[1]) for q in loop2)
o = bc + u * cu + v * cv + n * face  # hole centre on the bezel face


def inset(depth, d):
    """Hole outline offset inward by d (mitred, so rounded corners clear by d too), `depth` behind the bezel face."""
    pts = [Vector((a, b)) for a, b in loop2]
    out = []
    for i, p in enumerate(pts):
        e1 = (p - pts[i - 1]).normalized()
        e2 = (pts[(i + 1) % len(pts)] - p).normalized()
        n1, n2 = Vector((-e1.y, e1.x)), Vector((-e2.y, e2.x))  # inward normals (loop is counter-clockwise)
        m = (n1 + n2).normalized()
        q = p + m * (d / max(0.5, m.dot(n1)))
        out.append(o - n * depth + u * q.x + v * q.y)
    return out


report.append(("Cube.006_low", "closed-front box whose black front face sat 0.0003 behind the bezel face (z-fight). "
                               f"Bezel hole {2 * hole_hu:.4f} x {2 * hole_hv:.4f}, "
                               f"{len(loop2)} pts; rebuilt as open-front cavity + glass"))
if not DRY:
    put_mesh(B, tray(inset(LIP, LIP), n, CAVITY_DEPTH), cav)
    new_child("window_glass_rect", slab(inset(GLASS_BACK, LIP + GLASS_CLEAR), n, GLASS_T), glass)

if not DRY:
    sc["fix_windows"] = 1
    bpy.ops.wm.save_mainfile()
for k, val in report:
    print("FIX", k, "|", val)
print("FIX done", "(dry run)" if DRY else "(saved)")
