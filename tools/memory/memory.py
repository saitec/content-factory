"""
The memory on /shopos-squares, the things around it, and the shop it opens on: every piece on its own, on nothing, all from one angle, so
the page can stack and place them itself (where.ts holds the same angle).

  Blender -b --factory-startup -P memory.py -- <folder> [names, or all] [samples]

pack.py turns the pictures into what the page loads.
"""
import math, os, random, sys
import bpy
from mathutils import Matrix, Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[sys.argv.index("--") + 1:]
OUT, WANT = ARGS[0], (ARGS[1] if len(ARGS) > 1 else "all")
SAMPLES = int(ARGS[2]) if len(ARGS) > 2 else 96
PER_UNIT = 260  # pixels
LEAN = math.atan(1 / math.sqrt(2))  # the camera looks down on a corner: every edge runs at 30 degrees

WHITE, BLACK = "#f7f7f5", "#141414"
GREY = "#62626e"  # the things' dark parts: they are seen on black
STAND, SAY, WORKED, IDEA = "#ff5a00", "#ff86bb", "#0fae62", "#2a4bff"

scene = bpy.context.scene


def linear(code):
    c = [int(code[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v < 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c] + [1]


def skin(colour, rough=0.32):
    name = f"{colour}{rough}"
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    p = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = linear(colour)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = 0.25
    p.inputs["Coat Roughness"].default_value = 0.15
    return mat


def dress(o, colour, bevel=0.0, smooth=True):
    o.data.materials.append(skin(colour))
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 4, "ANGLE"
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
        o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o


def box(size, at, colour, bevel=0.03, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=[math.radians(a) for a in turn])
    o = bpy.context.object
    o.data.transform(Matrix.Diagonal((*size, 1)))
    return dress(o, colour, bevel)


def rod(r, h, at, colour, turn=(0, 0, 0), bevel=0.01, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=r, radius2=r if r2 is None else r2, depth=h, location=at, rotation=[math.radians(a) for a in turn])
    return dress(bpy.context.object, colour, bevel)


def ball(r, at, colour):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=at)
    return dress(bpy.context.object, colour)


def ring(r, thick, at, colour, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=thick, major_segments=64, minor_segments=24, location=at, rotation=[math.radians(a) for a in turn])
    return dress(bpy.context.object, colour)


def spin(profile, colour, where=Matrix(), n=96):
    """Turns (radius, height) points round the upright axis."""
    verts = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in profile for i in range(n)]
    faces = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(profile) - 1) for i in range(n)]
    return solid(verts, faces, colour, where)


def solid(verts, faces, colour, where=Matrix(), bevel=0.0):
    m = bpy.data.meshes.new("m")
    m.from_pydata(verts, [], faces)
    m.update()
    o = bpy.data.objects.new("o", m)
    scene.collection.objects.link(o)
    o.matrix_world = where
    return dress(o, colour, bevel)


def plate(outline, thick, colour, where=Matrix(), bevel=0.02):
    """A flat shape standing up, facing the reader: (across, up) points, anticlockwise."""
    n = len(outline)
    verts = [(x, -thick / 2, z) for x, z in outline] + [(x, thick / 2, z) for x, z in outline]
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)]
    return solid(verts, faces, colour, where, bevel)


def rounded(w, h, r, x=0, z=0, n=10):
    out = []
    for cx, cz, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        out += [(x + cx + r * math.cos(math.radians(a + 90 * i / n)), z + cz + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
    return out


def mark(size, where, colour):
    """The ShopOS mark, printed on whatever it lies against."""
    bpy.ops.mesh.primitive_plane_add(size=size)
    o = bpy.context.object
    o.matrix_world = where
    o.visible_shadow = False
    mat = skin(colour, 0.4).copy()
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    art = nodes.new("ShaderNodeTexImage")
    art.image = bpy.data.images.load(os.path.join(HERE, "mark.png"), check_existing=True)
    art.image.colorspace_settings.name = "Non-Color"
    links.new(art.outputs["Color"], next(n for n in nodes if n.type == "BSDF_PRINCIPLED").inputs["Alpha"])
    o.data.materials.append(mat)


def tilt(x=0, y=0, z=0, at=(0, 0, 0)):
    return Matrix.Translation(at) @ Matrix.Rotation(math.radians(z), 4, "Z") @ Matrix.Rotation(math.radians(y), 4, "Y") @ Matrix.Rotation(math.radians(x), 4, "X")


# ---- the memory: square layers, printed with the same square dots as the square the reader came in by

SIDE, THICK, STUD = 2.0, 0.27, 0.035


def layer(colour, seed):
    box((SIDE, SIDE, THICK), (0, 0, THICK / 2), colour, 0.05)
    n, step = 21, 1.8 / 21
    dark = skin(BLACK, 0.4)
    bpy.ops.mesh.primitive_cube_add(size=1)
    one = bpy.context.object
    b = one.modifiers.new("b", "BEVEL")
    b.width, b.segments = 0.08, 2
    bpy.ops.object.modifier_apply(modifier="b")
    m = one.data
    bpy.data.objects.remove(one)
    m.materials.append(dark)

    def dot(x, y, z, w, up):
        o = bpy.data.objects.new("dot", m)
        scene.collection.objects.link(o)
        size = {"z": (w, w, STUD), "y": (w, STUD, w), "x": (STUD, w, w)}[up]
        o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Diagonal((*size, 1))

    def ink(x, y):
        v = noise.noise(Vector((x * 1.25 + seed * 7.3, y * 1.25 - seed * 3.1, seed))) * 1.5 + 0.42
        return max(0.0, min(1.0, v)) ** 0.8 * step * 0.98

    for i in range(n):
        for j in range(n):
            x, y = (i - (n - 1) / 2) * step, (j - (n - 1) / 2) * step
            w = ink(x, y)
            if w > 0.012:
                dot(x, y, THICK, w, "z")
    for i in range(n):  # and over the two sides that show
        a = (i - (n - 1) / 2) * step
        for z in (THICK * 0.33, THICK * 0.67):
            for up, at in (("y", (a, -SIDE / 2, z)), ("x", (SIDE / 2, a, z))):
                w = ink(at[0] + z, at[1] - z)
                if w > 0.012:
                    dot(*at, w, up)


def top():
    box((SIDE, SIDE, THICK), (0, 0, THICK / 2), WHITE, 0.05)
    mark(1.35, Matrix.Translation((0, 0, THICK + 0.002)) @ Matrix.Rotation(math.radians(45), 4, "Z"), BLACK)


def base():
    box((2.7, 2.7, 0.12), (0, 0, 0.06), WHITE, 0.04)
    box((2.2, 2.2, 0.03), (0, 0, 0.125), BLACK, 0.01)


# ---- the things around it, each about one unit tall, facing the reader's left

def positioning():
    r, z = 0.33, 0.78
    a0 = math.radians(-38)
    drop = [(0, 0.06), (0.012, 0.07)] + [(r * math.cos(a0 + (math.pi / 2 - a0) * i / 24), z + r * math.sin(a0 + (math.pi / 2 - a0) * i / 24)) for i in range(25)]
    drop[-1] = (0, z + r)
    spin(drop, STAND)
    rod(0.15, 0.08, (0.21, -0.21, z), WHITE, (90, 0, 45))
    rod(0.3, 0.06, (0, 0, 0.03), GREY)


def voice():
    # A loudhailer on its handle, calling out to the reader's left.
    call = Matrix.Translation((0.02, 0.1, 0.72)) @ Vector((-0.25, -1, 0.22)).to_track_quat("Z", "Y").to_matrix().to_4x4()
    spin([(0, -0.46), (0.11, -0.46), (0.14, -0.43), (0.14, -0.2), (0.18, -0.02), (0.28, 0.2), (0.43, 0.35), (0.46, 0.37), (0.46, 0.41), (0.43, 0.42)], STAND, call)
    spin([(0.43, 0.42), (0.39, 0.33), (0.21, 0.1), (0.1, 0.02), (0, 0.02)], WHITE, call)
    ball(0.1, call @ Vector((0, 0, 0.12)), GREY)
    box((0.12, 0.16, 0.6), (0.06, 0.26, 0.32), GREY, 0.04, (-6, 0, -14))
    rod(0.27, 0.06, (0.06, 0.28, 0.03), WHITE)


def decisions():
    rod(0.05, 1.2, (0, 0, 0.6), GREY)
    rod(0.24, 0.06, (0, 0, 0.03), WHITE)
    ball(0.075, (0, 0, 1.22), GREY)
    arrow = [(-0.42, -0.13), (0.28, -0.13), (0.46, 0), (0.28, 0.13), (-0.42, 0.13)]
    plate([(x + 0.06, z) for x, z in arrow], 0.09, STAND, tilt(z=8, at=(0, -0.05, 0.98)))
    plate([(-x - 0.06, z) for x, z in reversed(arrow)], 0.09, WHITE, tilt(z=-14, at=(0, -0.05, 0.64)))


def interviews():
    lean = tilt(x=0, y=14, z=-20, at=(-0.1, 0, 0.1))
    spin([(0, 0), (0.085, 0), (0.1, 0.02), (0.14, 0.52), (0.14, 0.56), (0, 0.56)], GREY, lean)
    spin([(0, 0.55), (0.235, 0.55), (0.25, 0.57), (0.25, 0.65), (0.235, 0.67), (0, 0.67)], WHITE, lean)
    ball(0.285, lean @ Vector((0, 0, 0.85)), SAY)
    for i in range(5):  # the wire of its head
        o = ring(0.286, 0.012, (0, 0, 0), GREY)
        o.matrix_world = lean @ Matrix.Translation((0, 0, 0.85)) @ Matrix.Rotation(math.radians(36 * i), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X")
    o = ring(0.286, 0.02, (0, 0, 0), GREY)
    o.matrix_world = lean @ Matrix.Translation((0, 0, 0.85))
    rod(0.32, 0.06, (-0.08, 0, 0.03), WHITE)


def feedback():
    body = rounded(1.0, 0.66, 0.2, 0, 0.74)
    plate(body, 0.24, SAY, bevel=0.05)
    plate([(-0.3, 0.44), (-0.3, 0.12), (0.02, 0.44)], 0.22, SAY, bevel=0.03)
    for x in (-0.26, 0, 0.26):
        ball(0.075, (x, -0.13, 0.74), WHITE)


def category():
    for z in (0.05, 0.55):
        box((1.0, 0.36, 0.06), (0, 0, z), WHITE, 0.015)
    for x in (-0.48, 0.48):
        box((0.05, 0.36, 1.06), (x, 0, 0.53), WHITE, 0.015)
    bottle = [(0, 0), (0.09, 0), (0.1, 0.02), (0.1, 0.2), (0.04, 0.27), (0.04, 0.33), (0, 0.33)]
    for i, x in enumerate((-0.3, -0.04, 0.24)):
        spin(bottle, (SAY, GREY, SAY)[i], Matrix.Translation((x, -0.03, 0.08)))
    box((0.22, 0.22, 0.3), (-0.28, -0.02, 0.73), GREY, 0.02)
    box((0.22, 0.22, 0.22), (0.0, -0.02, 0.69), SAY, 0.02)
    box((0.2, 0.22, 0.36), (0.28, -0.02, 0.76), SAY, 0.02)


def ads():
    for x in (-0.3, 0.3):
        rod(0.04, 0.6, (x, 0.02, 0.3), GREY)
    box((1.16, 0.12, 0.72), (0, 0, 0.86), WHITE, 0.02)
    box((1.06, 0.03, 0.62), (0, -0.06, 0.86), WORKED, 0.008)
    mark(0.5, tilt(x=90, at=(0, -0.078, 0.86)), WHITE)
    for x in (-0.3, 0.3):
        box((0.16, 0.05, 0.05), (x, -0.16, 1.26), GREY, 0.012)
        box((0.025, 0.18, 0.025), (x, -0.08, 1.25), GREY, 0.005)


def store(paint=WORKED, dark=GREY):
    box((1.0, 0.66, 0.78), (0, 0.05, 0.39), WHITE, 0.02)
    box((1.06, 0.72, 0.07), (0, 0.05, 0.8), paint, 0.02)
    box((0.26, 0.03, 0.46), (0.28, -0.285, 0.25), dark, 0.01)
    box((0.44, 0.03, 0.3), (-0.2, -0.285, 0.33), dark, 0.01)
    box((0.03, 0.4, 0.3), (0.5, 0.05, 0.36), dark, 0.01)
    n = 7
    for i in range(n):
        w = 1.06 / n
        box((w * 0.985, 0.36, 0.045), (-0.53 + w * (i + 0.5), -0.4, 0.66), paint if i % 2 == 0 else WHITE, 0.012, (28, 0, 0))


def sales():
    for i, (h, c) in enumerate(((0.34, WHITE), (0.58, GREY), (0.98, WORKED))):
        box((0.27, 0.3, h), (-0.33 + 0.33 * i, 0, 0.06 + h / 2), c, 0.025)
    box((1.1, 0.46, 0.06), (0, 0, 0.03), WHITE, 0.02)


def films():
    box((1.0, 0.12, 0.62), (0, 0, 0.33), IDEA, 0.025)
    for z in (0.24, 0.38):
        box((0.8, 0.02, 0.025), (0, -0.065, z), WHITE, 0.004)
    for lift, at in ((0, (0, 0, 0.72)), (-17, (0.02, 0, 0.93))):
        box((1.0, 0.13, 0.15), at, GREY, 0.015, (0, lift, 0))
        w = tilt(y=lift, at=at)
        for i in range(4):
            x = -0.36 + 0.24 * i
            plate([(x - 0.08, -0.07), (x + 0.02, -0.07), (x + 0.09, 0.07), (x - 0.01, 0.07)], 0.138, WHITE, w, 0)


def posts():
    lean = tilt(x=-8, at=(0, 0.05, 0.64))
    plate(rounded(0.62, 1.16, 0.11), 0.09, GREY, lean, 0.02)
    plate(rounded(0.54, 1.08, 0.075), 0.02, IDEA, lean @ Matrix.Translation((0, -0.045, 0)), 0)
    heart = []
    for i in range(48):
        t = 2 * math.pi * i / 48
        heart.append((0.0118 * 16 * math.sin(t) ** 3, 0.0118 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) + 0.03))
    plate(heart[::-1], 0.07, WHITE, lean @ Matrix.Translation((0, -0.07, 0.04)), 0.015)
    box((0.5, 0.36, 0.06), (0, 0.07, 0.03), WHITE, 0.02)


def catalogs():
    z = 0
    for cover, turn, thick in ((GREY, 6, 0.17), (WHITE, -9, 0.14), (IDEA, 4, 0.2)):
        for h, at in ((0.025, z + 0.0125), (0.025, z + thick - 0.0125)):
            box((0.8, 1.0, h), (0, 0, at), cover, 0.008, (0, 0, turn))
        box((0.04, 1.0, thick), Matrix.Rotation(math.radians(turn), 3, "Z") @ Vector((-0.38, 0, z + thick / 2)), cover, 0.012, (0, 0, turn))
        box((0.75, 0.95, thick - 0.05), (0, 0, z + thick / 2), WHITE, 0.004, (0, 0, turn))
        z += thick
    mark(0.5, Matrix.Translation((0, 0, z + 0.002)) @ Matrix.Rotation(math.radians(49), 4, "Z"), WHITE)


def glow(colour, power):
    mat = skin(colour, 0.5).copy()
    p = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Emission Color"].default_value = linear(colour)
    p.inputs["Emission Strength"].default_value = power
    return mat


def shop():
    """A small shop with two rockets on its back, off up and to the right: what the page opens on."""
    store(STAND, BLACK)
    mark(0.62, Matrix.Translation((0, 0.05, 0.837)) @ Matrix.Rotation(math.radians(-45), 4, "Z"), WHITE)
    turned = Matrix.Rotation(math.radians(90), 4, "Z")
    for o in list(bpy.data.objects):
        o.matrix_world = Matrix.Translation((0, 0, 0.2)) @ turned @ o.matrix_world
    box((0.8, 1.16, 0.09), (0, 0, 0.17), BLACK, 0.03)
    for y in (-0.34, 0.36):
        for x in (-0.4, 0.4):
            rod(0.17, 0.12, (x, y, 0.17), BLACK, (0, 90, 0), 0.03)
            rod(0.08, 0.14, (x, y, 0.17), WHITE, (0, 90, 0), 0.02)
    for x in (-0.21, 0.21):
        back = Matrix.Translation((x, -0.55, 0.56)) @ Matrix.Rotation(math.radians(90), 4, "X")  # its own up is the page's back
        spin([(0, -0.02), (0.17, -0.02), (0.185, 0.0), (0.185, 0.62), (0.17, 0.64), (0, 0.64)], WHITE, back)
        for z in (0.1, 0.46):
            spin([(0.186, z), (0.198, z + 0.01), (0.198, z + 0.08), (0.186, z + 0.09)], IDEA, back)
        spin([(0.08, 0.62), (0.11, 0.66), (0.17, 0.82), (0.15, 0.82), (0.09, 0.68), (0, 0.68)], BLACK, back)
        for colour, power, wide, long in ((STAND, 0.9, 0.15, 0.95), (SAY, 1.1, 0.1, 0.66), (WHITE, 1.6, 0.055, 0.42)):
            shape = [(wide * max(0.0, math.sin(math.pi * min(1, 0.32 + 0.68 * t))) ** 0.8, 0.72 + long * t) for t in [i / 24 for i in range(25)]]
            o = spin([(0, 0.7)] + shape, colour, back)
            o.data.materials.clear()
            o.data.materials.append(glow(colour, power))
            o.visible_shadow = False
    for o in list(bpy.data.objects):  # nose up
        o.matrix_world = Matrix.Translation((0, -0.4, 0)) @ Matrix.Rotation(math.radians(13), 4, "X") @ Matrix.Translation((0, 0.4, 0)) @ o.matrix_world
    rng = random.Random(4)
    for i in range(15):  # and what it leaves behind
        t = i / 14
        ball(0.07 + 0.17 * math.sin(math.pi * (0.25 + 0.7 * t)) * rng.uniform(0.75, 1.1), (rng.uniform(-0.34, 0.34) * (0.6 + t), -2.12 - 0.75 * t, 0.1 + rng.uniform(0, 0.16)), WHITE)


def whole():
    """All of it stacked: the last thing met on the way in."""
    up = 0.14
    for build in [base] + LAYERS:
        before = set(bpy.data.objects)
        build()
        if build is base:
            continue
        for o in set(bpy.data.objects) - before:
            o.matrix_world = Matrix.Translation((0, 0, up)) @ o.matrix_world
        up += THICK + STUD / 2


LAYERS = [lambda: layer(STAND, 1), lambda: layer(SAY, 2), lambda: layer(WORKED, 3), lambda: layer(IDEA, 4), top]
THINGS = [positioning, voice, decisions, interviews, feedback, category, ads, store, sales, films, posts, catalogs]
# name: (what to build, how many units wide its picture is, the height at its picture's middle, whether it throws a shadow)
PIECES = {
    "base": (base, 5.4, 0.0, False),
    **{f"layer-{i}": (b, 3.3, 0.0, False) for i, b in enumerate(LAYERS)},
    **{f.__name__: (f, 2.4, 0.5, False) for f in THINGS},
    "whole": (whole, 4.2, 0.6, False),
    "shop": (shop, 4.6, 0.35, True),
}


def shoot(name):
    build, wide, middle, grounded = PIECES[name]
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    build()
    if grounded:
        bpy.ops.mesh.primitive_plane_add(size=40)
        bpy.context.object.is_shadow_catcher = True
    turn = math.radians(45)
    away = Vector((math.sin(turn) * math.cos(LEAN), -math.cos(turn) * math.cos(LEAN), math.sin(LEAN)))
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
    cam.data.type, cam.data.ortho_scale = "ORTHO", wide
    aim = Vector((0, -0.95, middle)) if name == "shop" else Vector((0, 0, middle))
    cam.matrix_world = Matrix.Translation(aim + 12 * away) @ away.to_track_quat("Z", "Y").to_matrix().to_4x4()
    scene.collection.objects.link(cam)
    scene.camera = cam
    sun = bpy.data.lights.new("s", "SUN")
    sun.energy, sun.angle = 2.6, 0.35
    o = bpy.data.objects.new("s", sun)
    o.matrix_world = Vector((-0.42, -0.58, 1.8)).to_track_quat("Z", "Y").to_matrix().to_4x4()
    scene.collection.objects.link(o)
    panel = bpy.data.lights.new("p", "AREA")
    panel.energy, panel.size = 130, 3
    o = bpy.data.objects.new("p", panel)
    at = Vector((4.5, -0.5, 3.2))
    o.matrix_world = Matrix.Translation(at) @ at.to_track_quat("Z", "Y").to_matrix().to_4x4()
    scene.collection.objects.link(o)
    r = scene.render
    r.resolution_x = r.resolution_y = round(wide * PER_UNIT)
    r.filepath = os.path.join(OUT, name + ".png")
    bpy.ops.render.render(write_still=True)


def main():
    s = scene
    s.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    try:
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        s.cycles.device = "GPU"
    except TypeError:
        pass
    s.cycles.samples, s.cycles.use_denoising = SAMPLES, True
    s.render.film_transparent = True
    s.render.image_settings.file_format, s.render.image_settings.color_mode = "PNG", "RGBA"
    s.view_settings.view_transform = "Khronos PBR Neutral"
    s.view_settings.exposure = -0.35
    s.world = bpy.data.worlds.new("w")
    s.world.use_nodes = True
    back = next(n for n in s.world.node_tree.nodes if n.type == "BACKGROUND")
    back.inputs["Color"].default_value, back.inputs["Strength"].default_value = (1, 1, 1, 1), 0.75
    for name in PIECES if WANT == "all" else WANT.split(","):
        shoot(name)


main()
