# Builds the exploded-camera hero scene from the FED model.
# Run: python3 -I build_scene.py  -> writes hero_camera.blend
import bpy, bmesh, math, random
from mathutils import Vector, Matrix

random.seed(7)
OUT = "/home/claude/fedwork/hero_camera.blend"
SRC = "/home/claude/fed_src/source/FED_for_SP.fbx"
AX = Vector((0.32, 0.0, -0.15))  # lens axis (x,z); optical axis runs along -Y

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.fbx(filepath=SRC)

# ---------------------------------------------------------------- materials
def mat(name, base=(0.8, 0.8, 0.8), metal=0.0, rough=0.4, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*base, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    for k, v in kw.items():
        p.inputs[k].default_value = v
    return m

def bump(m, scale=600.0, strength=0.25, kind="voronoi"):
    nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    if kind == "voronoi":
        t = nt.nodes.new("ShaderNodeTexVoronoi"); t.inputs["Scale"].default_value = scale
        out = t.outputs["Distance"]
    else:
        t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale
        t.inputs["Detail"].default_value = 8
        out = t.outputs["Fac"]
    nt.links.new(tc.outputs["Object"], t.inputs["Vector"])
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = 0.002
    nt.links.new(out, b.inputs["Height"]); nt.links.new(b.outputs["Normal"], p.inputs["Normal"])

M = {}
M["chrome"] = mat("chrome", (0.86, 0.86, 0.85), 1.0, 0.16)
bump(M["chrome"], 1800, 0.04, "noise")
M["chrome_sat"] = mat("chrome_satin", (0.75, 0.75, 0.74), 1.0, 0.32)
bump(M["chrome_sat"], 2400, 0.05, "noise")
M["leather"] = mat("leather", (0.025, 0.025, 0.025), 0.0, 0.62)
bump(M["leather"], 140, 0.55, "voronoi")
M["black"] = mat("black_anodised", (0.02, 0.02, 0.022), 0.85, 0.32)
M["gunmetal"] = mat("gunmetal", (0.18, 0.18, 0.19), 1.0, 0.38)
bump(M["gunmetal"], 3000, 0.05, "noise")
M["glass"] = mat("lens_glass", (1, 1, 1), 0.0, 0.0, **{"Transmission Weight": 1.0, "IOR": 1.52,
            "Thin Film Thickness": 380.0, "Thin Film IOR": 1.38})
M["sensor"] = mat("sensor_glass", (0.03, 0.03, 0.04), 0.6, 0.05, **{"Thin Film Thickness": 520.0, "Thin Film IOR": 1.6, "Coat Weight": 1.0})
M["ceramic"] = mat("ceramic", (0.72, 0.70, 0.66), 0.0, 0.45)
M["chip"] = mat("chip_epoxy", (0.03, 0.03, 0.03), 0.0, 0.5)
M["gold"] = mat("flex_gold", (0.72, 0.42, 0.12), 0.6, 0.3)
M["copper"] = mat("contacts", (0.85, 0.75, 0.5), 1.0, 0.25)
M["white"] = mat("connector_white", (0.85, 0.85, 0.82), 0.0, 0.5)
M["slat"] = mat("shutter_slat", (0.015, 0.015, 0.016), 0.7, 0.28)

# PCB: dark solder mask with procedural copper traces
pcb = mat("pcb", (0.02, 0.045, 0.03), 0.0, 0.35, **{"Coat Weight": 0.6})
nt = pcb.node_tree; p = nt.nodes["Principled BSDF"]
tc = nt.nodes.new("ShaderNodeTexCoord")
br = nt.nodes.new("ShaderNodeTexBrick")
br.inputs["Scale"].default_value = 9.0; br.inputs["Mortar Size"].default_value = 0.012
br.inputs["Color1"].default_value = (0, 0, 0, 1); br.inputs["Color2"].default_value = (0, 0, 0, 1)
br.inputs["Mortar"].default_value = (1, 1, 1, 1)
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0
mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
gt = nt.nodes.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = 0.52
nt.links.new(tc.outputs["Object"], br.inputs["Vector"]); nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
nt.links.new(nz.outputs["Fac"], gt.inputs[0])
nt.links.new(br.outputs["Color"], mul.inputs[0]); nt.links.new(gt.outputs[0], mul.inputs[1])
mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
mix.inputs["A"].default_value = (0.02, 0.045, 0.03, 1); mix.inputs["B"].default_value = (0.55, 0.42, 0.22, 1)
nt.links.new(mul.outputs[0], mix.inputs["Factor"]); nt.links.new(mix.outputs["Result"], p.inputs["Base Color"])
mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = 0.35; mr.inputs["To Max"].default_value = 0.2
nt.links.new(mul.outputs[0], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], p.inputs["Roughness"])
M["pcb"] = pcb

# ------------------------------------------------------------- source parts
src = {o.name.replace("_low", ""): o for o in bpy.data.objects if o.type == "MESH"}

def assign(o, m):
    o.data.materials.clear(); o.data.materials.append(m)

def smooth(o, bevel=True, width=0.006):
    for poly in o.data.polygons: poly.use_smooth = True
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
        try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
        except Exception as e: print("smooth fail", o.name, e)
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL"); b.width = width; b.segments = 2
        b.limit_method = "ANGLE"; b.angle_limit = math.radians(35); b.harden_normals = False

chrome = ["Cube.001", "Cube.002", "Cube.007", "Cylinder.001", "Cylinder.002", "Cylinder.003", "Cylinder_low", "Cylinder",
          "Cylinder.011", "Cylinder.012", "Cylinder.013", "Cylinder.014", "Cylinder.015", "Cylinder.016",
          "Cylinder.029", "Cylinder.036", "Cylinder.037", "Cylinder.025", "Cylinder.005"]
satin = ["Cylinder.017", "Cylinder.019", "Cylinder.021", "Cylinder.027", "Cube.003", "Cube.005"]
blackp = ["Cube.006", "Cylinder.018", "Cylinder.020", "Cylinder.022", "Cylinder.026", "Plane", "Plane.001"]
for n, o in src.items():
    if n == "Cube": assign(o, M["leather"])
    elif n == "Sphere": assign(o, M["glass"])
    elif n in satin: assign(o, M["chrome_sat"])
    elif n in blackp: assign(o, M["black"])
    elif n.startswith("Icosphere") or n in ("Cylinder.004", "Cylinder.006", "Cylinder.007", "Cylinder.008",
            "Cylinder.009", "Cylinder.010", "Cylinder.030", "Cylinder.031", "Cylinder.032", "Cylinder.034", "Cylinder.035"):
        assign(o, M["chrome_sat"])
    else: assign(o, M["chrome"])
    smooth(o, bevel=(n not in ("Sphere",)), width=0.006 if n != "Cube" else 0.012)

# ----------------------------------------------------------- mesh helpers
COLL = bpy.data.collections.new("Internals"); sc.collection.children.link(COLL)

def new_obj(name, bm, m, coll=COLL):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); coll.objects.link(o)
    me.materials.append(m)
    return o

def box(name, size, loc, m, bev=0.004, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    o = new_obj(name, bm, m); o.location = loc
    if rot: o.rotation_euler = rot
    if bev:
        b = o.modifiers.new("bevel", "BEVEL"); b.width = bev; b.segments = 2; b.limit_method = "ANGLE"
    for poly in o.data.polygons: poly.use_smooth = False
    return o

def cyl(name, r, depth, loc, m, axis="Y", seg=48, bev=0.003, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r2 if r2 is not None else r, depth=depth)
    if axis == "Y": bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "X"))
    elif axis == "X": bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "Y"))
    o = new_obj(name, bm, m); o.location = loc
    smooth(o, bevel=bool(bev), width=bev or 0.003)
    return o

def ring(name, r_out, r_in, depth, loc, m, seg=96):
    # tube along Y
    bm = bmesh.new()
    prof = [(r_in, -depth / 2), (r_out, -depth / 2), (r_out, depth / 2), (r_in, depth / 2)]
    return lathe(name, prof, loc, m, seg, closed=True)

def lathe(name, prof, loc, m, seg=96, closed=False):
    """prof: list of (radius, y) pairs; revolved around Y axis."""
    bm = bmesh.new()
    vs = [bm.verts.new((r, y, 0)) for r, y in prof]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    if closed: es.append(bm.edges.new((vs[-1], vs[0])))
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 1, 0), angle=math.radians(360), steps=seg, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = new_obj(name, bm, m); o.location = loc
    for poly in o.data.polygons: poly.use_smooth = True
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
        try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
        except Exception: pass
    return o

def lens_element(name, r, t, c1, c2, y):
    """Spherical lens: r radius, t centre thickness, c1/c2 sagitta of front/back (+ convex)."""
    n = 18; prof = []
    for i in range(n + 1):  # front surface (towards -Y)
        rr = r * i / n; sag = c1 * (1 - (rr / r) ** 2)
        prof.append((rr, -t / 2 - sag))
    prof.append((r, t / 2 - c2 * 0))  # edge
    for i in range(n, -1, -1):
        rr = r * i / n; sag = c2 * (1 - (rr / r) ** 2)
        prof.append((rr, t / 2 + sag))
    prof[0] = (0.0, prof[0][1]); prof[-1] = (0.0, prof[-1][1])
    return lathe(name, prof, Vector((AX.x, y, AX.z)), M["glass"], seg=72)

def parent_keep(child, parent):
    bpy.context.view_layer.update()
    mw = child.matrix_world.copy(); child.parent = parent
    child.matrix_parent_inverse = parent.matrix_world.inverted()
    child.matrix_world = mw

def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); e.location = loc; e.empty_display_size = 0.3
    return e

# ------------------------------------------------------------- internals
# Chassis: mount plate with lens hole + two side frames
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(3.9, 0.05, 1.38), verts=bm.verts)
ch = new_obj("chassis_plate", bm, M["gunmetal"]); ch.location = (0.0, 0.31, -0.2)
hole = cyl("_hole", 0.45, 0.4, (AX.x, 0.31, AX.z), M["gunmetal"], bev=0); hole.hide_render = True; hole.hide_viewport = True
bo = ch.modifiers.new("hole", "BOOLEAN"); bo.object = hole; bo.operation = "DIFFERENCE"
for i, x in enumerate((-1.25, 1.85)):
    w = cyl(f"_lighten{i}", 0.22, 0.4, (x, 0.31, -0.2), M["gunmetal"], bev=0); w.hide_render = True; w.hide_viewport = True
    b2 = ch.modifiers.new(f"lt{i}", "BOOLEAN"); b2.object = w; b2.operation = "DIFFERENCE"
bv = ch.modifiers.new("bevel", "BEVEL"); bv.width = 0.006; bv.segments = 2; bv.limit_method = "ANGLE"
chassis_parts = [ch]
for x in (-1.7, -0.9, 1.4, 1.9):
    for z in (0.35, -0.75):
        chassis_parts.append(cyl("chassis_screw", 0.035, 0.03, (x, 0.28, z), M["chrome_sat"], bev=0.002))

# Shutter unit
SH_Y = 0.58
sh = box("shutter_housing", (1.75, 0.08, 1.3), (AX.x, SH_Y, AX.z), M["black"], bev=0.006)
win = box("_win", (1.15, 0.5, 0.82), (AX.x, SH_Y, AX.z), M["black"], bev=0); win.hide_render = True; win.hide_viewport = True
b3 = sh.modifiers.new("win", "BOOLEAN"); b3.object = win; b3.operation = "DIFFERENCE"
sh.modifiers.move(sh.modifiers.find("win"), 0)
shutter_parts = [sh]
shutter_parts.append(box("shutter_motor", (0.32, 0.12, 0.32), (AX.x + 1.0, SH_Y + 0.02, AX.z + 0.35), M["gunmetal"]))
shutter_parts.append(cyl("shutter_coil", 0.11, 0.18, (AX.x + 1.0, SH_Y - 0.08, AX.z - 0.25), M["copper"], bev=0.002))
curtainA, curtainB = [], []
for i in range(5):  # first curtain covers window at rest
    z = AX.z + 0.33 - i * 0.165
    curtainA.append(box(f"slatA{i}", (1.2, 0.012, 0.172), (AX.x, SH_Y - 0.03 - i * 0.002, z), M["slat"], bev=0.002))
for i in range(5):  # second curtain parked above window
    z = AX.z + 0.95 + i * 0.03
    curtainB.append(box(f"slatB{i}", (1.2, 0.012, 0.172), (AX.x, SH_Y - 0.05 - i * 0.002, z), M["slat"], bev=0.002))
cA = empty("curtainA"); cB = empty("curtainB")
for s in curtainA: parent_keep(s, cA)
for s in curtainB: parent_keep(s, cB)

# Sensor unit
SE_Y = 0.92
sensor_parts = []
sensor_parts.append(box("sensor_mount", (1.55, 0.035, 1.12), (AX.x, SE_Y + 0.05, AX.z), M["gunmetal"], bev=0.005))
sensor_parts.append(box("sensor_package", (1.08, 0.05, 0.8), (AX.x, SE_Y, AX.z), M["ceramic"], bev=0.006))
sensor_parts.append(box("sensor_die", (0.76, 0.012, 0.52), (AX.x, SE_Y - 0.03, AX.z), M["sensor"], bev=0.002))
for dx in (-0.66, 0.66):
    for dz in (-0.45, 0.45):
        sensor_parts.append(cyl("sensor_screw", 0.04, 0.03, (AX.x + dx, SE_Y + 0.02, AX.z + dz), M["chrome_sat"], bev=0.002))
for i in range(14):  # bond pads along package edge
    x = AX.x - 0.45 + i * 0.07
    sensor_parts.append(box("sensor_pad", (0.03, 0.006, 0.05), (x, SE_Y - 0.027, AX.z + 0.33), M["copper"], bev=0))
    sensor_parts.append(box("sensor_pad", (0.03, 0.006, 0.05), (x, SE_Y - 0.027, AX.z - 0.33), M["copper"], bev=0))

# Main logic board
PB_Y = 1.13
board = []
board.append(box("main_pcb", (3.8, 0.035, 1.3), (0.0, PB_Y, -0.2), M["pcb"], bev=0.003))
F = PB_Y - 0.0175  # front face y
def comp(name, sx, sz, h, x, z, m):
    board.append(box(name, (sx, h, sz), (x, F - h / 2, z), m, bev=min(0.004, h / 4)))
comp("soc", 0.46, 0.46, 0.05, -0.9, -0.05, M["chip"])
comp("soc_lid", 0.36, 0.36, 0.012, -0.9, -0.05, M["chrome_sat"]); board[-1].location.y -= 0.05
comp("ram_a", 0.36, 0.22, 0.03, -0.25, 0.2, M["chip"])
comp("ram_b", 0.36, 0.22, 0.03, -0.25, -0.2, M["chip"])
comp("pmic", 0.22, 0.22, 0.025, 1.05, 0.25, M["chip"])
comp("isp", 0.3, 0.3, 0.03, 1.45, -0.35, M["chip"])
comp("conn_flex_a", 0.5, 0.09, 0.05, 0.32, 0.36, M["white"])
comp("conn_flex_b", 0.42, 0.09, 0.05, 1.5, 0.3, M["chip"])
comp("conn_batt", 0.12, 0.35, 0.07, -1.7, -0.55, M["white"])
comp("crystal", 0.16, 0.07, 0.035, 0.55, -0.6, M["chrome_sat"])
comp("shield_can", 0.6, 0.4, 0.045, 0.55, -0.2, M["chrome_sat"])
for i in range(16):
    x = random.uniform(-1.8, 1.8); z = random.uniform(-0.8, 0.4)
    if abs(x + 0.9) < 0.35 and abs(z + 0.05) < 0.35: continue
    board.append(cyl("cap", random.choice((0.03, 0.04, 0.05)), 0.08, (x, F - 0.04, z), M["gunmetal"], bev=0.002))
for i in range(70):
    x = random.uniform(-1.85, 1.85); z = random.uniform(-0.82, 0.42)
    comp("smd", random.choice((0.04, 0.05, 0.06)), random.choice((0.02, 0.025)), 0.012, x, z,
         random.choice((M["chip"], M["ceramic"], M["copper"])))
for x in (-1.82, 1.82):
    for z in (0.38, -0.78):
        board.append(cyl("pcb_screw", 0.04, 0.03, (x, F - 0.015, z), M["chrome_sat"], bev=0.002))

# Top board (under top plate)
TB = []
TB.append(box("top_pcb", (2.5, 0.75, 0.03), (0.2, 0.75, 0.47), M["pcb"], bev=0.003))
for i in range(28):
    x = random.uniform(-0.95, 1.35); y = random.uniform(0.45, 1.05)
    s = random.choice((0.04, 0.06, 0.1, 0.16))
    TB.append(box("top_comp", (s, s * 0.7, 0.02 + s * 0.15), (x, y, 0.495 + s * 0.07), random.choice((M["chip"], M["chip"], M["ceramic"])), bev=0.002))
TB.append(cyl("dial_encoder", 0.14, 0.06, (1.26, 0.72, 0.52), M["chrome_sat"], axis="Z", bev=0.003))
TB.append(cyl("shutter_switch", 0.09, 0.05, (-0.56, 0.78, 0.52), M["chrome_sat"], axis="Z", bev=0.003))

# Battery + card
BAT = []
BAT.append(box("battery", (0.58, 0.75, 1.05), (-1.55, 0.74, -0.38), M["black"], bev=0.02))
BAT.append(box("battery_contacts", (0.3, 0.12, 0.02), (-1.55, 0.74, 0.15), M["copper"], bev=0.002))
BAT.append(box("card", (0.45, 0.025, 0.6), (1.75, 0.72, -0.5), M["chip"], bev=0.004))
for i in range(8):
    BAT.append(box("card_pin", (0.035, 0.03, 0.09), (1.6 + i * 0.045, 0.705, -0.72), M["copper"], bev=0))

# Lens internals: glass elements + aperture
ELEM = []
ELEM.append(lens_element("elem_1", 0.4, 0.05, 0.07, -0.02, -1.22))
ELEM.append(lens_element("elem_2", 0.37, 0.06, 0.05, 0.05, -1.0))
ELEM.append(lens_element("elem_3", 0.33, 0.03, -0.04, -0.04, -0.78))
ELEM.append(lens_element("elem_4", 0.33, 0.05, 0.03, 0.06, -0.3))
ELEM.append(lens_element("elem_5", 0.35, 0.06, 0.06, 0.04, -0.06))
ELEM.append(lens_element("elem_6", 0.3, 0.04, 0.04, 0.02, 0.14))
for i, e in enumerate(ELEM):  # retaining ring per element
    pass
SPACERS = []
for y, r in ((-1.11, 0.4), (-0.42, 0.36), (0.04, 0.36)):
    SPACERS.append(lathe("spacer", [(r - 0.04, -0.03), (r, -0.03), (r, 0.03), (r - 0.04, 0.03)], Vector((AX.x, y, AX.z)), M["black"], 72, True))

AP_Y = -0.55
ap_ring = lathe("aperture_ring", [(0.34, -0.025), (0.42, -0.025), (0.42, 0.025), (0.34, 0.025)], Vector((AX.x, AP_Y, AX.z)), M["black"], 96, True)
blades = []
ap_rot = empty("aperture_rotor", (AX.x, AP_Y, AX.z))
for i in range(9):
    # crescent blade in local XZ, pivot at ring radius
    bm = bmesh.new(); pts = []
    for k in range(13):
        a = math.radians(-10 + k * 9)
        pts.append((0.38 * math.cos(a), 0.38 * math.sin(a)))
    for k in range(12, -1, -1):
        a = math.radians(-10 + k * 9)
        pts.append((0.38 * math.cos(a) - 0.2 * math.cos(math.radians(55)) + 0.02, 0.38 * math.sin(a) - 0.21))
    vs = [bm.verts.new((x - 0.38, 0, z)) for x, z in pts]
    f = bm.faces.new(vs)
    bmesh.ops.solidify(bm, geom=[f], thickness=0.004)
    o = new_obj(f"blade{i}", bm, M["slat"])
    ang = i * 2 * math.pi / 9
    piv = empty(f"blade_pivot{i}", (AX.x + 0.38 * math.cos(ang), AP_Y + 0.004 * i, AX.z + 0.38 * math.sin(ang)))
    piv.rotation_euler = (0, -ang, 0)
    o.parent = piv
    o.location = (0, 0, 0)
    parent_keep(piv, ap_rot)
    blades.append((o, piv))

# ------------------------------------------------------------- groups
def group(name, objs, loc=None):
    e = empty(name, loc or (0, 0, 0))
    for o in objs:
        parent_keep(o, e)
    return e

S = src
G = {}
G["lens_front"] = group("G_lens_front", [S["Cylinder.016"], S["Sphere"], S["Cylinder.015"]], (AX.x, -1.0, AX.z))
G["lens_rings"] = group("G_lens_rings", [S["Cylinder.013"], S["Cylinder.014"]], (AX.x, 0.0, AX.z))
G["mount"] = group("G_mount", [S["Cylinder.011"], S["Cylinder.012"]], (AX.x, 0.15, AX.z))
for i, e in enumerate(ELEM): G[f"elem{i}"] = group(f"G_elem{i}", [e], e.location.copy())
G["spacers"] = group("G_spacers", SPACERS, (AX.x, -0.5, AX.z))
G["aperture"] = group("G_aperture", [ap_ring, ap_rot], (AX.x, AP_Y, AX.z))
G["chassis"] = group("G_chassis", chassis_parts)
G["shutter"] = group("G_shutter", shutter_parts + [cA, cB], (AX.x, SH_Y, AX.z))
G["sensor"] = group("G_sensor", sensor_parts, (AX.x, SE_Y, AX.z))
G["board"] = group("G_board", board, (0, PB_Y, -0.2))
G["topboard"] = group("G_topboard", TB, (0.2, 0.75, 0.47))
G["battery"] = group("G_battery", BAT, (-1.5, 0.74, -0.38))
top_names = ["Cube.001", "Cube.003", "Cube.005", "Cube.006", "Cube.007", "Plane", "Plane.001", "Cylinder.001", "Cylinder.002",
             "Cylinder.003", "Cylinder.005", "Cylinder.008", "Cylinder.009", "Cylinder.010", "Cylinder.017", "Cylinder.018",
             "Cylinder.019", "Cylinder.020", "Cylinder.021", "Cylinder.022", "Cylinder.026", "Cylinder.027", "Cylinder",
             "Icosphere", "Cylinder.004", "Cylinder.006", "Cylinder.007"]
G["top"] = group("G_top", [S[n] for n in top_names if n in S], (0.0, 0.73, 0.9))
bot_names = ["Cube.002", "Cylinder.029", "Cylinder.030", "Cylinder.031", "Cylinder.032", "Cylinder.034", "Cylinder.035", "Cylinder.036", "Cylinder.037"]
G["bottom"] = group("G_bottom", [S[n] for n in bot_names], (0.0, 0.73, -1.05))
shell_names = ["Cube", "Cylinder.025"] + [n for n in S if n.startswith("Icosphere.")]
G["shell"] = group("G_shell", [S[n] for n in shell_names], (0.0, 0.73, -0.2))

bpy.context.view_layer.update()
# Flex cable sensor -> board, endpoints hooked so it stretches with the explode
cu = bpy.data.curves.new("flex", "CURVE"); cu.dimensions = "3D"
sp = cu.splines.new("NURBS"); sp.points.add(3)
pts = [(AX.x + 0.25, SE_Y + 0.02, AX.z - 0.42), (AX.x + 0.25, SE_Y + 0.05, AX.z - 0.62),
       (AX.x + 0.25, PB_Y - 0.06, AX.z - 0.6), (AX.x + 0.25, PB_Y - 0.03, AX.z - 0.48)]
for i, p_ in enumerate(pts): sp.points[i].co = (*p_, 1)
sp.order_u = 3; sp.use_endpoint_u = True
cu.extrude = 0.12; cu.bevel_depth = 0.0; cu.resolution_u = 24
prof = bpy.data.curves.new("flexprof", "CURVE")
flex = bpy.data.objects.new("flex_cable", cu); COLL.objects.link(flex)
cu.materials.append(M["gold"])
cu.bevel_mode = "ROUND"; cu.bevel_depth = 0.004; cu.extrude = 0.12; cu.twist_mode = "Z_UP"
for gname, idx in (("sensor", [0, 1]), ("board", [2, 3])):
    h = flex.modifiers.new(f"hook_{gname}", "HOOK"); h.object = G[gname]; h.vertex_indices_set(idx)
    h.center = G[gname].location
    h.matrix_inverse = G[gname].matrix_world.inverted()

# ------------------------------------------------------------- explode animation
FR = {"start": 1, "rot_end": 40, "exp_start": 40, "exp_end": 110, "fire": 118, "hold_end": 140, "re_end": 175, "end": 200}
sc.frame_start, sc.frame_end = 1, FR["end"]
sc.render.fps = 24

OFF = {  # (dx, dy, dz), (rx, ry, rz) degrees at full explode
    "lens_front": ((0, -3.6, 0), (0, 0, 0)),
    "lens_rings": ((0, -0.75, 0), (0, 0, 0)),
    "mount": ((0, -0.22, 0), (0, 0, 0)),
    "elem0": ((0, -1.9, 0), (0, 0, 0)), "elem1": ((0, -1.75, 0), (0, 0, 0)), "elem2": ((0, -1.6, 0), (0, 0, 0)),
    "aperture": ((0, -1.3, 0), (0, 0, 0)),
    "spacers": ((0, -1.05, 0), (0, 0, 0)),
    "elem3": ((0, -1.2, 0), (0, 0, 0)), "elem4": ((0, -1.1, 0), (0, 0, 0)), "elem5": ((0, -0.95, 0), (0, 0, 0)),
    "chassis": ((0, 0.1, 0), (0, 0, 0)),
    "shutter": ((0, 0.85, 0), (0, 0, 0)),
    "sensor": ((0, 1.65, 0), (0, 0, 0)),
    "board": ((0, 2.55, 0), (0, 0, 0)),
    "topboard": ((0, 1.7, 0.95), (0, 0, 0)),
    "battery": ((-0.2, 1.7, -0.95), (0, 0, 0)),
    "top": ((0, 1.7, 1.75), (5, 0, 0)),
    "bottom": ((0, 1.7, -1.6), (-4, 0, 0)),
    "shell": ((0, 3.9, 0), (0, 0, 0)),
}

def key_group(g, frame, t):
    d, r = OFF[g]
    e = G[g]
    if not hasattr(e, "_base"):
        pass
    base = BASE[g]
    e.location = base[0] + Vector(d) * t
    e.rotation_euler = tuple(base[1][i] + math.radians(r[i]) * t for i in range(3))
    e.keyframe_insert("location", frame=frame); e.keyframe_insert("rotation_euler", frame=frame)

BASE = {g: (G[g].location.copy(), tuple(G[g].rotation_euler)) for g in G}
for g in G:
    key_group(g, FR["start"], 0); key_group(g, FR["exp_start"], 0)
    key_group(g, FR["exp_end"], 1); key_group(g, FR["hold_end"], 1)
    key_group(g, FR["re_end"], 0); key_group(g, FR["end"], 0)

# Stagger: delay inner/back parts slightly so the explode unfolds front to back
def shift_keys(obj, frames_at, delta):
    if not obj.animation_data or not obj.animation_data.action: return
    for fc in iter_fcurves(obj):
        for kp in fc.keyframe_points:
            if int(round(kp.co.x)) in frames_at:
                kp.co.x += delta; kp.handle_left.x += delta; kp.handle_right.x += delta

def iter_fcurves(obj):
    act = obj.animation_data.action
    try:
        return list(act.fcurves)
    except AttributeError:  # layered actions (Blender 4.4+)
        out = []
        for layer in act.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    out.extend(cb.fcurves)
        return out

stagger = {"top": 6, "bottom": 6, "shell": 2, "board": 8, "sensor": 6, "shutter": 4, "topboard": 10, "battery": 10}
for g, d in stagger.items():
    shift_keys(G[g], {FR["exp_end"]}, d if d < 0 else 0)
    shift_keys(G[g], {FR["exp_start"]}, d)

# Shutter fire: curtain A drops, curtain B follows
cA_z, cB_z = cA.location.z, cB.location.z
for f, za, zb in ((FR["start"], 0, 0), (FR["fire"], 0, 0), (FR["fire"] + 4, -0.86, 0), (FR["fire"] + 9, -0.86, -0.82),
                  (FR["hold_end"], -0.86, -0.82), (FR["hold_end"] + 6, 0, 0)):
    cA.location.z = cA_z + za; cA.keyframe_insert("location", index=2, frame=f)
    cB.location.z = cB_z + zb; cB.keyframe_insert("location", index=2, frame=f)

# Aperture: blades rotate about pivots (closed = small hole)
def ap_key(frame, closed):
    for o, piv in blades:
        o.rotation_euler = (0, math.radians(-38 * closed), 0)
        o.keyframe_insert("rotation_euler", index=1, frame=frame)
ap_key(1, 0.0); ap_key(FR["exp_end"], 0.0); ap_key(FR["fire"] - 4, 1.0); ap_key(FR["fire"] + 12, 0.15)
ap_key(FR["end"] - 22, 0.9); ap_key(FR["end"], 0.0)

# Smooth interpolation everywhere
for o in bpy.data.objects:
    if o.animation_data and o.animation_data.action:
        for fc in iter_fcurves(o):
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"; kp.easing = "AUTO"
                kp.handle_left_type = "AUTO_CLAMPED"; kp.handle_right_type = "AUTO_CLAMPED"

# ------------------------------------------------------------- camera rig
target = empty("cam_target", (0.25, 0.2, -0.1))
rig = empty("cam_rig", (0.25, 0.2, -0.1))
cam_d = bpy.data.cameras.new("HeroCam"); cam = bpy.data.objects.new("HeroCam", cam_d); sc.collection.objects.link(cam)
cam.parent = rig
cam_d.lens = 55; cam_d.sensor_width = 36
cam_d.dof.use_dof = True; cam_d.dof.focus_object = target; cam_d.dof.aperture_fstop = 5.6
trk = cam.constraints.new("TRACK_TO"); trk.target = target; trk.track_axis = "TRACK_NEGATIVE_Z"; trk.up_axis = "UP_Y"
sc.camera = cam

def cam_key(f, az, el, dist, tgt):
    # az: degrees from -Y towards +X (front-right), el: elevation degrees
    a = math.radians(az); e = math.radians(el)
    cam.location = (dist * math.cos(e) * math.sin(a), -dist * math.cos(e) * math.cos(a), dist * math.sin(e))
    cam.keyframe_insert("location", frame=f)
    target.location = tgt; target.keyframe_insert("location", frame=f)

cam_key(1, 22, 10, 11.5, (0.3, 0.4, -0.1))
cam_key(FR["rot_end"], 42, 13, 11.0, (0.3, 0.4, -0.1))
cam_key(FR["exp_end"], 64, 17, 18.8, (0.3, -0.25, 0.1))
cam_key(FR["hold_end"], 71, 14, 18.4, (0.3, -0.25, 0.1))
cam_key(FR["re_end"], 32, 6, 11.0, (0.3, 0.2, -0.1))
cam_key(FR["end"], 2, 0, 3.6, (AX.x, -1.4, AX.z))
for fc in iter_fcurves(cam) + iter_fcurves(target):
    for kp in fc.keyframe_points:
        kp.interpolation = "BEZIER"; kp.handle_left_type = "AUTO_CLAMPED"; kp.handle_right_type = "AUTO_CLAMPED"

# ------------------------------------------------------------- lighting + world
w = bpy.data.worlds.new("void"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0

def area(name, size, power, loc, look=(0.3, 0.4, -0.1), shape="RECTANGLE", sy=None):
    L = bpy.data.lights.new(name, "AREA"); L.energy = power; L.shape = shape; L.size = size
    if sy: L.size_y = sy
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    d = Vector(look) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o

area("key_softbox", 7.0, 2600, (-4.5, -4.0, 7.0), sy=4.0)
area("rim_left", 0.6, 1400, (-7.0, 6.0, 1.5), sy=9.0)
area("rim_right", 0.6, 1100, (8.0, 5.0, 2.0), sy=9.0)
area("top_strip", 0.8, 700, (0.5, 1.0, 8.0), sy=8.0)
area("kicker_front", 3.0, 250, (6.0, -7.0, -1.0), sy=2.0)

def card(name, size, loc, strength):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    bmesh.ops.scale(bm, vec=(size[0], size[1], 1), verts=bm.verts)
    em = bpy.data.materials.new(name + "_m"); em.use_nodes = True
    nt = em.node_tree; nt.nodes.clear()
    o_ = nt.nodes.new("ShaderNodeOutputMaterial"); e_ = nt.nodes.new("ShaderNodeEmission")
    e_.inputs["Strength"].default_value = strength
    nt.links.new(e_.outputs[0], o_.inputs["Surface"])
    o = new_obj(name, bm, em, sc.collection); o.location = loc
    d = Vector((0.3, 0.3, 0.0)) - Vector(loc); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.visible_camera = False; o.visible_shadow = False
    return o

card("refl_card_left", (6, 3), (-7, -2, 3), 1.2)
card("refl_card_right", (4, 6), (7, -3, 2), 0.8)
card("refl_card_top", (10, 4), (0, 0, 9), 1.0)
card("refl_card_front_low", (8, 1.2), (2, -9, -2), 0.6)

# ------------------------------------------------------------- render settings
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = 64
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 8; sc.cycles.transmission_bounces = 8; sc.cycles.glossy_bounces = 4
sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
sc.render.resolution_x = 1920; sc.render.resolution_y = 1080
sc.render.film_transparent = False
try:
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Punchy"
except Exception as e:
    print("look", e)
sc.view_settings.exposure = 0.0
sc.render.image_settings.file_format = "PNG"
sc.render.filepath = "//renders/raw/frame_"

# labels anchors (empties parented to groups) for web overlay
ANCH = {"lens": ("lens_front", (AX.x, -1.2, AX.z + 0.55)), "elements": ("elem1", (AX.x, -1.0, AX.z + 0.37)),
        "aperture": ("aperture", (AX.x, AP_Y, AX.z + 0.42)), "shutter": ("shutter", (AX.x + 0.7, SH_Y, AX.z + 0.6)),
        "sensor": ("sensor", (AX.x - 0.4, SE_Y - 0.03, AX.z + 0.2)), "board": ("board", (-0.9, PB_Y - 0.08, 0.0)),
        "top": ("top", (0.33, 0.72, 1.2)), "battery": ("battery", (-1.55, 0.74, -0.9))}
for k, (g, loc) in ANCH.items():
    a = empty(f"anchor_{k}", loc); parent_keep(a, G[g])

bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True)
print("SAVED", OUT, len(bpy.data.objects), "objects")
