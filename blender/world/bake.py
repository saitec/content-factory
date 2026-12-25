"""Builds the hall, bakes its light and writes what the page loads.

  python3 blender/world/bake.py [quick] [resume] [uv] [light] [probes] [export]     (needs: pip install bpy pyoidn pillow scipy)

Three light groups are baked apart so the page can mix any hour of the day:
  sky   daylight through the roof and windows, plus the sun's bounce (the sun itself is live, with real shadows)
  lamp  every practical light: high-bays, tubes, the machines' glow, the wall
"""
import math
import os
import sys
import time

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../.."))
sys.path.insert(0, HERE)
import scene as S  # noqa: E402
from geo import GLOW, LAMP, SKY, TUBE  # noqa: E402

CACHE = os.environ.get("WORLD_CACHE", "/tmp/world")
os.makedirs(CACHE, exist_ok=True)
ARGS = set(sys.argv[1:])
QUICK = "quick" in ARGS
ALL = not (ARGS - {"quick", "resume"})
SPP = 24 if QUICK else 96
SIZE = {"floor": (4096, 864), "near": (2048, 2048), "shell": (2048, 2048)}
SUN = np.array([-0.38, -0.46, -0.80])  # the way sunlight travels
SUN /= np.linalg.norm(SUN)
# where reflections are captured (Blender axes)
PROBES = [(3.0, -3.2, 1.9), (12.0, -3.4, 1.9), (22.0, -4.2, 2.1), (34.0, -3.2, 1.9), (46.5, -3.4, 2.0), (56.5, -4.0, 2.0), (68.0, -3.4, 1.9), (76.0, -3.2, 2.0)]


def log(*a):
    print(f"[{time.strftime('%H:%M:%S')}]", *a, flush=True)


def to_object(name, geo, mats):
    v, n, c, w, m, f = geo.arrays()
    kind = np.round(m[:, 2] * 16).astype(int)
    keep = kind[f[:, 0]] != SKY  # windows are open to the sky while baking
    f = f[keep]
    a = v[f]
    f = f[np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-9]
    # Weld by place, so charts run over chamfers; everything else stays per corner.
    _, first, inv = np.unique(np.round(v, 4), axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    fw = inv[f]
    ok = (fw[:, 0] != fw[:, 1]) & (fw[:, 1] != fw[:, 2]) & (fw[:, 0] != fw[:, 2])
    f, fw = f[ok], fw[ok]
    _, once = np.unique(np.sort(fw, 1), axis=0, return_index=True)
    once.sort()
    f, fw = f[once], fw[once]
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(first))
    me.vertices.foreach_set("co", v[first].astype(np.float32).ravel())
    me.loops.add(len(f) * 3)
    me.loops.foreach_set("vertex_index", fw.astype(np.int32).ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, len(f) * 3, 3, dtype=np.int32))
    k = kind[f[:, 0]]
    slot = np.select([k == LAMP, k == TUBE, k == GLOW], [1, 2, 3], 0)
    me.polygons.foreach_set("material_index", slot.astype(np.int32))
    me.update()
    me.validate(clean_customdata=False)
    assert len(me.polygons) == len(f), "mesh lost faces"
    fl = f.ravel()
    at = me.attributes.new("col", "FLOAT_COLOR", "CORNER")
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    at.data.foreach_set("color", np.c_[lin[fl], np.ones(len(fl))].astype(np.float32).ravel())
    at = me.attributes.new("mat", "FLOAT_COLOR", "CORNER")
    at.data.foreach_set("color", m[fl].astype(np.float32).ravel())
    me.shade_smooth()
    me.normals_split_custom_set(n[fl].astype(np.float32))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    for mt in mats:
        me.materials.append(mt)
    return ob, f


def materials():
    out = []
    for name in ("uber", "lamp", "tube", "glow"):
        mt = bpy.data.materials.new(name)
        mt.use_nodes = True
        nt = mt.node_tree
        nt.nodes.clear()
        o = nt.nodes.new("ShaderNodeOutputMaterial")
        img = nt.nodes.new("ShaderNodeTexImage")
        img.name = "BAKE"
        nt.nodes.active = img
        if name == "uber":
            p = nt.nodes.new("ShaderNodeBsdfPrincipled")
            a = nt.nodes.new("ShaderNodeAttribute")
            a.attribute_name = "col"
            b = nt.nodes.new("ShaderNodeAttribute")
            b.attribute_name = "mat"
            s = nt.nodes.new("ShaderNodeSeparateColor")
            nt.links.new(a.outputs["Color"], p.inputs["Base Color"])
            nt.links.new(b.outputs["Color"], s.inputs[0])
            nt.links.new(s.outputs[0], p.inputs["Roughness"])
            nt.links.new(s.outputs[1], p.inputs["Metallic"])
            nt.links.new(p.outputs[0], o.inputs[0])
        else:
            e = nt.nodes.new("ShaderNodeEmission")
            e.name = "E"
            e.inputs[0].default_value = {"lamp": (1, 0.72, 0.42, 1), "tube": (0.75, 0.9, 1, 1), "glow": (0.72, 1, 0.02, 1)}[name]
            nt.links.new(e.outputs[0], o.inputs[0])
        out.append(mt)
    return out


class Lights:
    def __init__(self, mats):
        sc = bpy.context.scene
        self.mats = mats
        w = bpy.data.worlds.new("w")
        sc.world = w
        w.use_nodes = True
        self.bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
        self.bg.inputs[0].default_value = (0.62, 0.8, 1.0, 1)
        sd = bpy.data.lights.new("sun", "SUN")
        sd.angle = math.radians(1.2)
        sd.color = (1, 0.86, 0.66)
        self.sun = bpy.data.objects.new("sun", sd)
        from mathutils import Vector
        self.sun.rotation_euler = Vector(SUN).to_track_quat("-Z", "Y").to_euler()
        sc.collection.objects.link(self.sun)
        self.lamps = []
        for x, y, z in S.LAMPS:
            d = bpy.data.lights.new("l", "SPOT")
            d.spot_size, d.spot_blend, d.shadow_soft_size = math.radians(118), 0.55, 0.28
            d.color = (1, 0.7, 0.4)
            o = bpy.data.objects.new("l", d)
            o.location = (x, y, z - 0.02)
            sc.collection.objects.link(o)
            self.lamps.append((d, 1500))
        for p, t in S.KEYS:
            d = bpy.data.lights.new("k", "SPOT")
            d.spot_size, d.spot_blend, d.shadow_soft_size, d.color = math.radians(50), 0.7, 0.14, (1, 0.82, 0.6)
            o = bpy.data.objects.new("k", d)
            v = Vector(t) - Vector(p)
            o.location, o.rotation_euler = Vector(p) + v.normalized() * 0.05, v.to_track_quat("-Z", "Y").to_euler()
            sc.collection.objects.link(o)
            self.lamps.append((d, 1900))
        d = bpy.data.lights.new("wall", "AREA")
        d.shape, d.size, d.size_y, d.color = "RECTANGLE", 14, 6.4, (1, 0.93, 0.9)
        o = bpy.data.objects.new("wall", d)
        o.location, o.rotation_euler = (83.85, 0, 4.6), (0, math.radians(90), math.radians(180))
        o.rotation_euler = Vector((-1, 0, 0)).to_track_quat("-Z", "Y").to_euler()
        sc.collection.objects.link(o)
        self.lamps.append((d, 1500))

    def use(self, sky=0.0, sun=0.0, lamp=0.0):
        self.bg.inputs[1].default_value = sky * 3.2
        self.sun.data.energy = sun * 16
        for d, e in self.lamps:
            d.energy = lamp * e
        for mt, e in zip(self.mats[1:], (14, 9, 7)):
            mt.node_tree.nodes["E"].inputs[1].default_value = lamp * e


def denoise(rgb, lightmap=True):
    import pyoidn as o
    h, w, _ = rgb.shape
    dev = o.Device()
    dev.commit()
    buf = np.ascontiguousarray(rgb, np.float32).copy()
    out = np.zeros_like(buf)
    fl = o.Filter(dev, o.OIDN_FILTER_TYPE_RT_LIGHTMAP if lightmap else o.OIDN_FILTER_TYPE_RT)
    fl.set_image(o.OIDN_IMAGE_COLOR, buf, o.OIDN_FORMAT_FLOAT3, w, h)
    fl.set_image(o.OIDN_IMAGE_OUTPUT, out, o.OIDN_FORMAT_FLOAT3, w, h)
    if not lightmap:
        fl.set_bool("hdr", True)
    fl.commit()
    fl.execute()
    return out


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "CPU"
    cy.samples = SPP
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 6, 5, 2
    cy.sample_clamp_indirect = 8
    cy.caustics_reflective = cy.caustics_refractive = False
    cy.use_adaptive_sampling = False
    font = f"{HERE}/rubik-black.ttf"
    geos = dict(zip(("floor", "near", "shell"), S.build(font)))
    mats = materials()
    obs = {}
    for k, g in geos.items():
        obs[k] = to_object(k, g, mats)
    log("built", {k: len(o[1]) for k, o in obs.items()})

    # ---- charts
    uvf = f"{CACHE}/uv.npz"
    if ALL or "uv" in ARGS or not os.path.exists(uvf):
        for k, (ob, f) in obs.items():
            me = ob.data
            me.uv_layers.new(name="lm")
            if k == "floor":
                co = np.empty(len(me.vertices) * 3, np.float32)
                me.vertices.foreach_get("co", co)
                vi = np.empty(len(me.loops), np.int32)
                me.loops.foreach_get("vertex_index", vi)
                p = co.reshape(-1, 3)[vi]
                uv = np.c_[(p[:, 0] - S.X0) / (S.X1 - S.X0), (p[:, 1] - S.Y0) / (S.Y1 - S.Y0)]
                me.uv_layers[0].data.foreach_set("uv", uv.astype(np.float32).ravel())
            else:
                bpy.ops.object.select_all(action="DESELECT")
                ob.select_set(True)
                bpy.context.view_layer.objects.active = ob
                bpy.ops.object.mode_set(mode="EDIT")
                bpy.ops.mesh.select_all(action="SELECT")
                bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0.0, area_weight=0.0, correct_aspect=False)
                bpy.ops.uv.select_all(action="SELECT")
                bpy.ops.uv.average_islands_scale()
                bpy.ops.uv.pack_islands(rotate=True, margin_method="FRACTION", margin=1.6 / 2048, shape_method="AABB")
                bpy.ops.object.mode_set(mode="OBJECT")
            log("charts", k)
        np.savez(uvf, **{k: _uv(o[0]) for k, o in obs.items()})
    uvs = np.load(uvf)
    for k, (ob, f) in obs.items():
        me = ob.data
        if not me.uv_layers:
            me.uv_layers.new(name="lm")
        me.uv_layers[0].data.foreach_set("uv", uvs[k].astype(np.float32).ravel())

    lights = Lights(mats)
    sc.render.image_settings.file_format = "OPEN_EXR"
    sc.render.image_settings.color_depth = "32"

    # ---- light maps
    if ALL or "light" in ARGS:
        sc.render.bake.margin = 6
        sc.render.bake.use_pass_color = False
        for group, on, direct in (("sky", dict(sky=1), True), ("sun", dict(sun=1), False), ("lamp", dict(lamp=1), True)):
            lights.use(**on)
            for k, (ob, f) in obs.items():
                if "resume" in ARGS and os.path.exists(f"{CACHE}/{group}_{k}.npy"):
                    continue
                w, h = SIZE[k]
                if QUICK:
                    w, h = w // 4, h // 4
                img = bpy.data.images.new(f"{group}_{k}", w, h, float_buffer=True, alpha=False)
                img.colorspace_settings.name = "Non-Color"
                for mt in mats:
                    mt.node_tree.nodes["BAKE"].image = img
                bpy.ops.object.select_all(action="DESELECT")
                ob.select_set(True)
                bpy.context.view_layer.objects.active = ob
                sc.render.bake.use_pass_direct, sc.render.bake.use_pass_indirect = direct, True
                t = time.time()
                bpy.ops.object.bake(type="DIFFUSE")
                px = np.empty(w * h * 4, np.float32)
                img.pixels.foreach_get(px)
                px = px.reshape(h, w, 4)[:, :, :3]
                np.save(f"{CACHE}/{group}_{k}.npy", denoise(np.nan_to_num(px)))
                bpy.data.images.remove(img)
                log("baked", group, k, f"{time.time() - t:.0f}s", "mean", px.mean().round(3), "p99", np.percentile(px, 99).round(2))

    # ---- reflection probes, and a beauty check
    if ALL or "probes" in ARGS:
        cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
        sc.collection.objects.link(cam)
        sc.camera = cam
        cam.data.type = "PANO"
        try:
            cam.data.panorama_type = "EQUIRECTANGULAR"
        except AttributeError:
            cam.data.cycles.panorama_type = "EQUIRECTANGULAR"
        cam.rotation_euler = (math.pi / 2, 0, 0)  # centre of the picture looks along +y
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 512, 256, 100
        cy.samples = 48 if QUICK else 192
        for group, on in (("day", dict(sky=1, sun=1)), ("night", dict(lamp=1))):
            lights.use(**on)
            for i, p in enumerate(PROBES):
                if "resume" in ARGS and os.path.exists(f"{CACHE}/probe_{group}_{i}.npy"):
                    continue
                cam.location = p
                np.save(f"{CACHE}/probe_{group}_{i}.npy", denoise(_render(sc), False))
            log("probes", group)
    if "beauty" in ARGS:
        cam = bpy.data.objects.new("c2", bpy.data.cameras.new("c2"))
        sc.collection.objects.link(cam)
        sc.camera = cam
        from mathutils import Vector
        sc.render.resolution_x, sc.render.resolution_y = 960, 540
        cy.samples = 40
        cam.data.lens = 24
        for i, (p, t, on) in enumerate((((2, -5.2, 1.7), (24, 0.5, 2.3), dict(sky=1, sun=1)), ((16.5, -6.5, 2.0), (23, 0, 2.2), dict(lamp=1)), ((48, -6.2, 2.2), (58, 0, 2), dict(sky=1, sun=1)), ((70.5, -5.4, 2.0), (84, 0.3, 3.2), dict(lamp=1)))):
            lights.use(**on)
            cam.location = p
            cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
            im = denoise(_render(sc), False)
            _png(im, f"{CACHE}/beauty_{i}.png")
        log("beauty")

    if ALL or "export" in ARGS:
        import export
        export.run(geos, obs, uvs, S.movers(font), CACHE, ROOT, PROBES)


def _uv(ob):
    a = np.empty(len(ob.data.loops) * 2, np.float32)
    ob.data.uv_layers[0].data.foreach_get("uv", a)
    return a.reshape(-1, 2)


def _render(sc):
    sc.render.filepath = f"{CACHE}/tmp.exr"
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(f"{CACHE}/tmp.exr")
    w, h = im.size
    px = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(px)
    bpy.data.images.remove(im)
    return px.reshape(h, w, 4)[:, :, :3].copy()  # bottom row first


def _png(a, path, exposure=0.35):
    from PIL import Image
    a = a[::-1] * exposure
    a = (a * (2.51 * a + 0.03)) / (a * (2.43 * a + 0.59) + 0.14)
    Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(path)


main()
