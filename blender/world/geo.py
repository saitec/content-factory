"""Small geometry kit: every primitive carries colour, surface numbers and edge wear per corner."""
import math
import re

import numpy as np

# kinds, read by the page's shader and by the Cycles material
PAINT, CONCRETE, METAL, SKY, LAMP, GLOW, RUBBER, GLOSS, BELT, FLOORPAINT, TUBE, CARD, WOOD, GALV, DECAL = range(15)


def srgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) / 255 for i in (0, 2, 4))


class Mat:
    def __init__(self, col, rough=0.5, metal=0.0, kind=PAINT, extra=0.0):
        self.col = srgb(col) if isinstance(col, str) else col
        self.rough, self.metal, self.kind, self.extra = rough, metal, kind, extra


def rot(ax=0, ay=0, az=0):
    cx, sx, cy, sy, cz, sz = math.cos(ax), math.sin(ax), math.cos(ay), math.sin(ay), math.cos(az), math.sin(az)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Z @ Y @ X


class Geo:
    """Triangles with shared vertices. Columns: position, normal, colour, wear, (rough, metal, kind, extra)."""

    def __init__(self):
        self.v, self.n, self.c, self.w, self.m, self.f = [], [], [], [], [], []
        self.count = 0
        self.uv = []  # only decals carry their own
        self.stack = [(np.eye(3), np.zeros(3))]

    # -- transforms
    def push(self, R=None, t=(0, 0, 0)):
        R0, t0 = self.stack[-1]
        R = np.eye(3) if R is None else R
        self.stack.append((R0 @ R, R0 @ np.array(t, float) + t0))
        return self

    def pop(self):
        self.stack.pop()

    def add(self, v, n, f, mat, wear=None, jitter=0.0):
        v, n, f = np.asarray(v, float), np.asarray(n, float), np.asarray(f, int).reshape(-1, 3)
        R, t = self.stack[-1]
        v = v @ R.T + t
        n = n @ R.T
        n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        k = len(v)
        # Make winding agree with the normals.
        fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
        flip = np.einsum("ij,ij->i", fn, n[f].sum(1)) < 0
        f = f.copy()
        f[flip] = f[flip][:, ::-1]
        self.v.append(v), self.n.append(n), self.f.append(f + self.count)
        self.c.append(np.tile(mat.col, (k, 1)))
        self.w.append(np.zeros(k) if wear is None else np.asarray(wear, float))
        self.m.append(np.tile([mat.rough, mat.metal, mat.kind / 16, mat.extra], (k, 1)))
        self.count += k

    def arrays(self):
        return (np.concatenate(self.v), np.concatenate(self.n), np.concatenate(self.c), np.concatenate(self.w), np.concatenate(self.m), np.concatenate(self.f))

    def decal(self, c, w, cell, h=None, az=0.0, glow=0.0, flat=False):
        """A printed label facing the viewer (or lying on the floor), cut from textures.py's sheet."""
        x, y, cw, ch = cell
        h = h or w * ch / cw
        R = rot(az=az) if flat else rot(ax=math.pi / 2, az=0) if not az else rot(az=az) @ rot(ax=math.pi / 2)
        self.push(R, c)
        self.add([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(0, 0, 1)] * 4, [(0, 1, 2), (0, 2, 3)], Mat("#ffffff", 0.45, 0, DECAL, glow))
        self.pop()
        q = 2.0 / 2048
        u0, u1, v0, v1 = x / 2048 + q, (x + cw) / 2048 - q, 1 - (y + ch) / 2048 + q, 1 - y / 2048 - q
        self.uv += [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]

    # -- primitives
    def box(self, c, s, mat, b=0.012, R=None, skip=""):
        """Chamfered box: flat faces, chamfers that shade round and carry wear. skip: faces to leave out, e.g. '-z'."""
        h = np.array(s, float) / 2
        b = min(b, h.min() * 0.49)
        V, N, W, F = [], [], [], []
        face = {}
        for ax in range(3):
            for sg in (-1, 1):
                name = "-+"[sg > 0] + "xyz"[ax]
                u, w = [i for i in range(3) if i != ax]
                i0 = len(V)
                for a, d in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    p = np.zeros(3)
                    p[ax], p[u], p[w] = sg * h[ax], a * (h[u] - b), d * (h[w] - b)
                    nn = np.zeros(3)
                    nn[ax] = sg
                    V.append(p), N.append(nn), W.append(0)
                if name not in skip.split():
                    F += [(i0, i0 + 1, i0 + 2), (i0, i0 + 2, i0 + 3)]
                face[(ax, sg)] = i0
        if b > 0.0005:
            def corner(ax, sg, signs):
                p = np.array([signs[i] * (h[i] - b) for i in range(3)])
                p[ax] = sg * h[ax]
                nn = np.zeros(3)
                nn[ax] = sg
                return p, nn
            for a1 in range(3):
                for a2 in range(a1 + 1, 3):
                    a3 = 3 - a1 - a2
                    for s1 in (-1, 1):
                        for s2 in (-1, 1):
                            if ("-+"[s1 > 0] + "xyz"[a1]) in skip.split() or ("-+"[s2 > 0] + "xyz"[a2]) in skip.split():
                                continue
                            i0 = len(V)
                            for ax, sg, e in ((a1, s1, -1), (a1, s1, 1), (a2, s2, 1), (a2, s2, -1)):
                                sig = [0, 0, 0]
                                sig[a1], sig[a2], sig[a3] = s1, s2, e
                                p, nn = corner(ax, sg, sig)
                                V.append(p), N.append(nn), W.append(1)
                            F += [(i0, i0 + 1, i0 + 2), (i0, i0 + 2, i0 + 3)]
            if not skip:
                for sx in (-1, 1):
                    for sy in (-1, 1):
                        for sz in (-1, 1):
                            i0 = len(V)
                            for ax, sg in ((0, sx), (1, sy), (2, sz)):
                                p, nn = corner(ax, sg, (sx, sy, sz))
                                V.append(p), N.append(nn), W.append(1)
                            F.append((i0, i0 + 1, i0 + 2))
        self.push(R, c)
        self.add(V, N, F, mat, W)
        self.pop()

    def rbox(self, c, s, r, mat, axis=2, b=0.02, seg=5, R=None):
        """Box whose outline (seen down `axis`) has round corners of radius r, with chamfered rims."""
        a, d = [i for i in range(3) if i != axis]
        pts = rounded_rect(s[a], s[d], r, seg)
        P = np.eye(3)[[a, d, axis]].T  # outline x, y, depth -> model axes
        if np.linalg.det(P) < 0:
            pts = pts[::-1]
        self.push(R, c)
        self.push(P)
        self.prism(pts, -s[axis] / 2, s[axis] / 2, mat, b=b)
        self.pop()
        self.pop()

    def prism(self, pts, z0, z1, mat, b=0.0, smooth=True, caps=True, cap_mat=None):
        """Extrude a closed convex-ish outline from z0 to z1."""
        pts = np.asarray(pts, float)
        k = len(pts)
        nx = np.roll(pts, -1, 0) - pts
        en = np.stack([nx[:, 1], -nx[:, 0]], 1)
        en /= np.maximum(np.linalg.norm(en, axis=1, keepdims=True), 1e-9)
        area = 0.5 * np.sum(pts[:, 0] * np.roll(pts[:, 1], -1) - pts[:, 1] * np.roll(pts[:, 0], -1))
        if area < 0:
            en = -en
        vn = en + np.roll(en, 1, 0)
        vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-9)
        inner = pts - vn * b
        rings = [(pts, z0 + b), (pts, z1 - b)]
        V, N, F, W = [], [], [], []
        def strip(p0, za, n0, p1, zb, n1, wear):
            i0 = len(V)
            for i in range(k + 1):
                j = i % k
                V.append((*p0[j], za)), N.append(n0[j]), W.append(wear)
                V.append((*p1[j], zb)), N.append(n1[j]), W.append(wear)
            for i in range(k):
                a = i0 + 2 * i
                F.extend([(a, a + 1, a + 2), (a + 1, a + 3, a + 2)])
        side = np.c_[vn, np.zeros(k)]
        if smooth:
            strip(*rings[0], side, *rings[1], side, 0)
        else:
            for i in range(k):
                j = (i + 1) % k
                i0 = len(V)
                for p, z in ((pts[i], z0 + b), (pts[j], z0 + b), (pts[j], z1 - b), (pts[i], z1 - b)):
                    V.append((*p, z)), N.append((*en[i], 0)), W.append(0)
                F.extend([(i0, i0 + 1, i0 + 2), (i0, i0 + 2, i0 + 3)])
        up, dn = np.tile([0, 0, 1.0], (k, 1)), np.tile([0, 0, -1.0], (k, 1))
        if b > 0:
            strip(pts, z1 - b, side, inner, z1, up, 1)
            strip(pts, z0 + b, side, inner, z0, dn, 1)
        self.add(V, N, F, mat, W)
        if caps:
            for z, nn in ((z1, up), (z0, dn)):
                c = inner.mean(0)
                VV = [(*c, z)] + [(*p, z) for p in inner]
                self.add(VV, [nn[0]] * (k + 1), [(0, i + 1, (i + 1) % k + 1) for i in range(k)], cap_mat or mat)

    def cyl(self, p0, p1, r, mat, seg=20, b=0.01, r1=None, caps=True):
        p0, p1 = np.array(p0, float), np.array(p1, float)
        d = p1 - p0
        L = np.linalg.norm(d)
        z = d / L
        x = np.cross([0, 0, 1.0] if abs(z[2]) < 0.9 else [1.0, 0, 0], z)
        x /= np.linalg.norm(x)
        R = np.stack([x, np.cross(z, x), z], 1)
        r1 = r if r1 is None else r1
        self.push(R, p0)
        if caps:
            self.lathe([(0, 0), (r - b, 0), (r, b), (r1, L - b), (r1 - b, L), (0, L)], mat, seg, wear=[0, 1, 1, 1, 1, 0])
        else:
            self.lathe([(r, 0), (r1, L)], mat, seg)
        self.pop()

    def lathe(self, prof, mat, seg=32, wear=None, smooth=False):
        """Spin (radius, height) points round z. Sharp between segments unless smooth."""
        prof = np.array(prof, float)
        k = len(prof)
        d = np.diff(prof, axis=0)
        sn = np.stack([d[:, 1], -d[:, 0]], 1)
        sn /= np.maximum(np.linalg.norm(sn, axis=1, keepdims=True), 1e-9)
        a = np.linspace(0, 2 * math.pi, seg + 1)
        ca, sa = np.cos(a), np.sin(a)
        if smooth:
            vn = np.zeros((k, 2))
            vn[:-1] += sn
            vn[1:] += sn
        for i in range(k - 1):
            if np.allclose(prof[i], prof[i + 1]):
                continue
            n0, n1 = (vn[i], vn[i + 1]) if smooth else (sn[i], sn[i])
            V = np.concatenate([np.stack([prof[j, 0] * ca, prof[j, 0] * sa, np.full(seg + 1, prof[j, 1])], 1) for j in (i, i + 1)])
            N = np.concatenate([np.stack([n[0] * ca, n[0] * sa, np.full(seg + 1, n[1])], 1) for n in (n0, n1)])
            q = np.arange(seg)
            F = np.concatenate([np.stack([q, q + 1, q + seg + 1], 1), np.stack([q + 1, q + seg + 2, q + seg + 1], 1)])
            if prof[i, 0] < 1e-6:
                F = F[seg:]
            elif prof[i + 1, 0] < 1e-6:
                F = F[:seg]
            W = None if wear is None else np.r_[np.full(seg + 1, wear[i] * wear[i + 1]), np.full(seg + 1, wear[i] * wear[i + 1])]
            self.add(V, N, F, mat, W)

    def pipe(self, pts, r, mat, seg=12, bend=None, flange=None):
        """A pipe through the points, with rounded elbows."""
        pts = [np.array(p, float) for p in pts]
        bend = bend or r * 2.2
        path = [pts[0]]
        for a, b, c in zip(pts, pts[1:], pts[2:]):
            u, v = (a - b) / np.linalg.norm(a - b), (c - b) / np.linalg.norm(c - b)
            for t in np.linspace(0, 1, 6):
                p0, p2 = b + u * bend, b + v * bend
                path.append((1 - t) ** 2 * p0 + 2 * t * (1 - t) * b + t * t * p2)
        path.append(pts[-1])
        P = np.array(path)
        T = np.gradient(P, axis=0)
        T /= np.linalg.norm(T, axis=1, keepdims=True)
        x = np.cross(T[0], [0.31, 0.2, 0.93])
        a = np.linspace(0, 2 * math.pi, seg + 1)
        V, N = [], []
        for p, t in zip(P, T):
            x = x - t * np.dot(x, t)
            x /= np.linalg.norm(x)
            y = np.cross(t, x)
            n = np.cos(a)[:, None] * x + np.sin(a)[:, None] * y
            V.append(p + r * n), N.append(n)
        F = []
        for i in range(len(P) - 1):
            for j in range(seg):
                q = i * (seg + 1) + j
                F += [(q, q + 1, q + seg + 1), (q + 1, q + seg + 2, q + seg + 1)]
        self.add(np.concatenate(V), np.concatenate(N), F, mat)
        if flange:
            for p, q in ((pts[0], pts[1]), (pts[-1], pts[-2])):
                d = (q - p) / np.linalg.norm(q - p)
                self.cyl(p, p + d * 0.05, r * 1.45, flange, seg=seg, b=0.006)

    def ibeam(self, p0, p1, h, w, mat, tw=0.02, tf=0.03, up=(0, 0, 1)):
        p0, p1 = np.array(p0, float), np.array(p1, float)
        d = p1 - p0
        L = np.linalg.norm(d)
        x = d / L
        up = np.array(up, float)
        y = np.cross(up, x)
        y /= np.linalg.norm(y)
        R = np.stack([x, y, np.cross(x, y)], 1)
        self.push(R, (p0 + p1) / 2)
        self.box((0, 0, h / 2 - tf / 2), (L, w, tf), mat, b=0.004)
        self.box((0, 0, -h / 2 + tf / 2), (L, w, tf), mat, b=0.004)
        self.box((0, 0, 0), (L, tw, h - 2 * tf), mat, b=0)
        self.pop()

    def mesh2d(self, V, F, depth, mat):
        """A filled flat shape (from a font) at z=0..depth. F are triangles; outline edges get sides."""
        V, F = np.asarray(V, float), np.asarray(F, int)
        k = len(V)
        self.add(np.c_[V, np.full(k, depth)], np.tile([0, 0, 1.0], (k, 1)), F, mat)
        if depth > 1e-4:
            from collections import Counter
            e = Counter()
            for t in F:
                for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                    e[(min(a, b), max(a, b))] += 1
            tri = {}
            for t in F:
                for a, b, c in ((t[0], t[1], t[2]), (t[1], t[2], t[0]), (t[2], t[0], t[1])):
                    tri[(min(a, b), max(a, b))] = c
            VV, NN, FF = [], [], []
            for (a, b), n in e.items():
                if n != 1:
                    continue
                d = V[b] - V[a]
                m = np.array([d[1], -d[0]])
                m /= max(np.linalg.norm(m), 1e-9)
                if np.dot(m, V[tri[(a, b)]] - V[a]) > 0:
                    m = -m
                i0 = len(VV)
                VV += [(*V[a], 0), (*V[b], 0), (*V[b], depth), (*V[a], depth)]
                NN += [(*m, 0)] * 4
                FF += [(i0, i0 + 1, i0 + 2), (i0, i0 + 2, i0 + 3)]
            self.add(VV, NN, FF, mat, np.zeros(len(VV)))


def rounded_rect(w, h, r, seg=5):
    pts = []
    r = min(r, w / 2 - 1e-4, h / 2 - 1e-4)
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for t in np.linspace(0, 90, seg + 1):
            a = math.radians(a0 + t)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return np.array(pts)


def text_mesh(text, size, font_path, fat=0.0):
    """Triangles of a line of text, centred, in the xy plane."""
    import bpy
    font = bpy.data.fonts.load(font_path, check_existing=True)
    cu = bpy.data.curves.new("t", "FONT")
    cu.body, cu.font, cu.size, cu.align_x, cu.align_y, cu.resolution_u = text, font, size, "CENTER", "CENTER", 3
    cu.offset = fat * size  # heavier than the font comes
    return _curve_mesh(cu)


def _curve_mesh(cu):
    import bpy
    ob = bpy.data.objects.new("tmp", cu)
    bpy.context.scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    me = ob.evaluated_get(dg).to_mesh()
    me.calc_loop_triangles()
    V = np.array([v.co[:2] for v in me.vertices])
    F = np.array([t.vertices[:] for t in me.loop_triangles])
    bpy.data.objects.remove(ob)
    # weld
    key = np.round(V, 5)
    u, inv = np.unique(key, axis=0, return_inverse=True)
    F = inv.reshape(-1)[F]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    return u, F
