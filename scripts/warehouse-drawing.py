# The building that ends /shopos-website: a tall warehouse in loose coloured lines that draws itself
# from the ground up as the file loads (after littleplains.com), with a van that drives past.
#   python3 scripts/warehouse-drawing.py > public/images/shopos-grid/foot/warehouse.svg
import math, random

random.seed(11)
W, H = 1000, 1120
OCHRE, BROWN, INK = "#c79a35", "#8a7350", "#3a3740"
BLUE, GREEN, RED, YELLOW = "#4d8fd6", "#43a866", "#e2574c", "#eeb02c"

# ---- a real camera: the near corner faces us, the eye is a little above the street
EYE, AIM, ZOOM = (-15.5, -25.0, 4.6), (0.6, 2.6, 9.6), 1290
def norm(v):
    n = math.sqrt(sum(a * a for a in v)); return tuple(a / n for a in v)
def cross(a, b):
    return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
FWD = norm((AIM[0]-EYE[0], AIM[1]-EYE[1], 0)); RIGHT = cross(FWD, (0, 0, 1))
def see(p):
    d = tuple(p[i]-EYE[i] for i in range(3)); z = sum(d[i]*FWD[i] for i in range(3))
    return (W/2 + 8 + ZOOM*sum(d[i]*RIGHT[i] for i in range(3))/z, 905 - ZOOM*(p[2]-0.0)/z + ZOOM*0.0/z)

out = []
GROUND = 912
def stroke(pts, color=OCHRE, w=1.5, wob=0.8, late=0.0, over=0.0, cls=""):
    """One line by hand: through pts, a little off true, starting a little early and ending late."""
    if over and len(pts) == 2:
        (x0, y0), (x1, y1) = pts; n = math.hypot(x1-x0, y1-y0) or 1; e = over*random.random()
        pts = [(x0-(x1-x0)/n*e, y0-(y1-y0)/n*e), (x1+(x1-x0)/n*e, y1+(y1-y0)/n*e)]
    q = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(b[0]-a[0], b[1]-a[1]) / 70))
        q += [(a[0]+(b[0]-a[0])*i/n, a[1]+(b[1]-a[1])*i/n) for i in range(1, n+1)]
    q = [(x+random.gauss(0, wob*.5), y+random.gauss(0, wob*.5)) for x, y in q]
    d = f"M{q[0][0]:.1f} {q[0][1]:.1f}"
    if len(q) == 2: d += f"L{q[1][0]:.1f} {q[1][1]:.1f}"
    else:
        sharp = len(pts) > 2 and wob < 5 and not cls
        if sharp: d += "".join(f"L{x:.1f} {y:.1f}" for x, y in q[1:])
        else:
            for a, b in zip(q[1:-1], q[2:]): d += f"Q{a[0]:.1f} {a[1]:.1f} {(a[0]+b[0])/2:.1f} {(a[1]+b[1])/2:.1f}"
            d += f"L{q[-1][0]:.1f} {q[-1][1]:.1f}"
    up = max(0, GROUND - sum(p[1] for p in pts)/len(pts)) / 880
    t = .1 + up*2.5 + random.random()*.28 + late
    out.append(f'<path d="{d}" pathLength="1" stroke="{color}" stroke-width="{w:.1f}" style="--t:{t:.2f}s"/>')

# ---- the two faces we see: L runs back along y, F along x; u along it, z up
class Face:
    def __init__(s, at, along, length): s.at, s.along, s.length = at, along, length
    def p(s, u, z, out_=0.0):
        nx, ny = (0, -1) if s.along == "x" else (-1, 0)
        x, y = (s.at[0]+u, s.at[1]) if s.along == "x" else (s.at[0], s.at[1]+u)
        return see((x+nx*out_, y+ny*out_, z))
    def line(s, u0, z0, u1, z1, color=OCHRE, o=0.0, **k): stroke([s.p(u0, z0, o), s.p(u1, z1, o)], color, over=k.pop("over", 3), **k)
    def poly(s, pts, color=OCHRE, o=0.0, **k): stroke([s.p(u, z, o) for u, z in pts], color, **k)
    def arch(s, u, z, wd, h, rise, color, **k):
        a = [(u, z), (u, z+h)] + [(u+wd/2-math.cos(math.pi*i/6)*wd/2, z+h+math.sin(math.pi*i/6)*rise) for i in range(1, 6)] + [(u+wd, z+h), (u+wd, z)]
        s.poly(a, color, **k)

def window(f, u, z, w, h, arched, rich):
    r = w*.28 if arched else .03
    f.arch(u, z, w, h, r, INK, w=1.35, wob=.5)
    f.line(u-.06, z-.05, u+w+.06, z-.05, OCHRE, w=1.8, over=1)
    f.line(u+w/2, z, u+w/2, z+h+r*.9, INK, w=1, wob=.4, over=0)
    for k in ((.36, .7) if rich else (.5,)): f.line(u, z+h*k, u+w, z+h*k, INK, w=.95, wob=.4, over=0)
    if arched: f.arch(u-.09, z+h, w+.18, .02, r+.1, OCHRE, w=1.3, wob=.5)

def tier(x0, y0, wx, wy, z0, floors, fh, nx, ny, top):
    """One block of the building: its edges, courses, piers, windows and a bracketed cornice."""
    F, L = Face((x0, y0), "x", wx), Face((x0, y0), "y", wy); z1 = z0 + floors*fh
    F.line(0, z0, 0, z1, BROWN, w=2.1); F.line(wx, z0, wx, z1, BROWN, w=1.8); L.line(wy, z0, wy, z1, BROWN, w=1.8)
    for f, n in ((F, nx), (L, ny)):
        bay = f.length/n
        for i in range(1, n):
            f.line(i*bay-.07, z0, i*bay-.07, z1-.25, w=1.1); f.line(i*bay+.07, z0, i*bay+.07, z1-.25, w=1.1)
        for k in range(floors):
            z = z0 + k*fh
            if k: f.line(0, z, f.length, z, w=1.2)
            for i in range(n):
                for j in (0, 1): window(f, i*bay+bay*(.13+.41*j), z+fh*.2, bay*.33, fh*.5, k == floors-1 or k % 4 == 3, bay > 2)
            for _ in range(n*2):   # a few bricks, never all of them
                u, zz = random.uniform(.1, f.length-.5), z+random.uniform(.06, .14)*fh
                f.line(u, zz, u+random.uniform(.16, .34), zz, BROWN, w=.9, wob=.3, over=0)
        f.line(0, z1-.28, f.length, z1-.28, w=1.3)
        for o, zz, c, w in ((.16, z1, OCHRE, 1.5), (.34, z1+.2, top, 2.4), (.34, z1+.34, top, 2.0)):
            f.line(-o, zz, f.length+o*.4, zz, c, o=o, w=w)
        m = int(f.length/.32)
        for i in range(m+1): f.line(i*f.length/m, z1-.22, i*f.length/m, z1+.02, o=.12, w=1.1, wob=.3, over=0)
    stroke([F.p(wx+.14, z1+.34, .34), F.p(wx+.14, z1, .16)], top, 1.6); stroke([L.p(wy+.14, z1+.34, .34), L.p(wy+.14, z1, .16)], top, 1.6)
    return z1 + .34

GX, GY = 7.4, 6.0
G = 2.15
F, L = Face((0, 0), "x", GX), Face((0, 0), "y", GY)
# the street level: shop fronts, a loading bay with its shutter, a door, awnings
for f in (F, L):
    f.line(0, 0, f.length, 0, BROWN, w=2); f.line(0, .28, f.length, .28, w=1.2)
    for dz, w in ((0, 2), (.16, 1.3)): f.line(-.06, G-.16+dz, f.length+.04, G-.16+dz, o=.08, w=w)
F.line(0, 0, 0, G, BROWN, w=2.2); F.line(GX, 0, GX, G, BROWN, w=1.9); L.line(GY, 0, GY, G, BROWN, w=1.9)
F.poly([(2.5, .05), (2.5, 1.62), (4.9, 1.62), (4.9, .05)], INK, w=1.8)
for i in range(9): F.line(2.55, .2+i*.16, 4.85, .2+i*.16, INK, w=.95, wob=.4, over=0)
F.poly([(2.3, 1.82), (5.1, 1.82)], RED, o=0, w=2); F.poly([(2.3, 1.5), (5.1, 1.5)], RED, o=.75, w=2)
for i in range(11):
    u = 2.3+i*.28; stroke([F.p(u, 1.82), F.p(u, 1.5, .75), F.p(u, 1.37, .75)], RED, 1.4, .4)
for u in (.45, 5.55):
    F.arch(u, .34, 1.35, 1.02, .24, INK, w=1.6); F.line(u+.67, .34, u+.67, 1.55, INK, w=1.1); F.line(u, 1.02, u+1.35, 1.02, INK, w=1.1)
    F.arch(u-.1, 1.36, 1.55, .02, .34, OCHRE, w=1.3)
for i in range(3):
    u = .4+i*1.9; L.arch(u, .34, 1.2, 1.02, .24, INK, w=1.5); L.line(u+.6, .34, u+.6, 1.55, INK, w=1.1); L.line(u, 1.02, u+1.2, 1.02, INK, w=1.1); L.arch(u-.1, 1.36, 1.4, .02, .34, OCHRE, w=1.3)
z = tier(0, 0, GX, GY, G, 6, 1.5, 4, 3, BLUE)
z2 = tier(.75, .75, GX-1.5, GY-1.5, z, 3, 1.42, 3, 2, BLUE)

# ---- on the top: the name in lights, and a water tower on legs behind it
R = Face((.95, 1.0), "x", GX-1.9)
LET = {"S": [[(1,.86),(.75,1),(.25,1),(0,.84),(0,.66),(.25,.53),(.75,.47),(1,.34),(1,.16),(.75,0),(.25,0),(0,.14)]],
       "H": [[(0,0),(0,1)],[(1,0),(1,1)],[(0,.5),(1,.5)]], "P": [[(0,0),(0,1),(.7,1),(1,.86),(1,.62),(.7,.48),(0,.48)]],
       "O": [[(.5,1),(.14,.88),(0,.5),(.14,.12),(.5,0),(.86,.12),(1,.5),(.86,.88),(.5,1)]]}
u, lw, lh, base = .05, .62, 1.12, z2+.42
for ch in "SHOPOS":
    for part in LET[ch]:
        for dx, dz in ((0, 0), (.075, .05)): R.poly([(u+a*lw+dx, base+b*lh+dz) for a, b in part], RED, w=2.3 if not dx else 1.4, wob=.4)
    R.line(u+.12, z2, u+.12, base, BROWN, w=1.2); R.line(u+.5, z2, u+.5, base, BROWN, w=1.2); R.line(u+.12, z2, u+.5, base, BROWN, w=.9)
    u += .91
R.line(-.1, base-.04, u-.1, base-.04, BROWN, w=1.7)
tx, ty, tz, r = 5.0, 3.9, z2+2.3, .9
def ring(zz, rr, n=22, a0=0, a1=2*math.pi): return [see((tx+math.cos(a0+(a1-a0)*i/n)*rr, ty+math.sin(a0+(a1-a0)*i/n)*rr, zz)) for i in range(n+1)]
for a in (math.atan2(RIGHT[1], RIGHT[0]) + k for k in (0, math.pi/2, math.pi)):   # its legs, braced
    stroke([see((tx+math.cos(a)*r*.8, ty+math.sin(a)*r*.8, z2)), see((tx+math.cos(a)*r*.8, ty+math.sin(a)*r*.8, tz))], BROWN, 1.5)
for a, b in ((0, 1), (1, 0)):
    k = math.atan2(RIGHT[1], RIGHT[0]); stroke([see((tx+math.cos(k)*r*.8*(1-2*a), ty+math.sin(k)*r*.8*(1-2*a), z2+.1)), see((tx+math.cos(k)*r*.8*(1-2*b), ty+math.sin(k)*r*.8*(1-2*b), tz-.1))], BROWN, 1.1)
side = [math.atan2(RIGHT[1], RIGHT[0]) + k for k in (0, math.pi)]; near = side[1]
for zz in (0, .55, 1.1, 1.62): stroke(ring(tz+zz, r, 12, near, near+math.pi), OCHRE if zz % 1.62 else BROWN, 1.6, .5, cls="c")
for k in range(9):
    a = near + math.pi*k/8; stroke([see((tx+math.cos(a)*r, ty+math.sin(a)*r, tz)), see((tx+math.cos(a)*r, ty+math.sin(a)*r, tz+1.62))], BROWN if k in (0, 8) else OCHRE, 1.7 if k in (0, 8) else 1, .4)
tip = see((tx, ty, tz+2.45))
for a in (near, near+math.pi): stroke([see((tx+math.cos(a)*r*1.08, ty+math.sin(a)*r*1.08, tz+1.6)), tip], BLUE, 2.1)
stroke(ring(tz+1.6, r*1.08, 12, near, near+math.pi), BLUE, 1.8, .5, cls="c"); stroke([tip, (tip[0], tip[1]-20)], BLUE, 1.8)

# ---- the street: a kerb, two trees, birds, and the van
stroke([(262, 914), (480, 918), (700, 921), (960, 915)], BROWN, 1.9, 1.6, cls="c"); stroke([(310, 958), (600, 965), (930, 958)], OCHRE, 1.2, 1.8, cls="c")
def tree(x, y, s):
    stroke([(x-5*s, y), (x-3*s, y-74*s)], BROWN, 1.8); stroke([(x+5*s, y), (x+4*s, y-70*s)], BROWN, 1.8); stroke([(x, y-52*s), (x-20*s, y-88*s)], BROWN, 1.4); stroke([(x+3*s, y-56*s), (x+22*s, y-92*s)], BROWN, 1.4)
    for k in range(3):
        c = []; n = 15; rr = (50-k*13)*s
        for i in range(n*4+1):
            a = 2*math.pi*i/(n*4); bump = 1+.13*abs(math.sin(a*n/2)); c.append((x+k*5*s-4*s+math.cos(a)*rr*bump, y-118*s+k*6*s+math.sin(a)*rr*1.12*bump))
        stroke(c if not k else c[4+k*7:34+k*6], GREEN, 1.9 if not k else 1.4, .5, cls="c")
tree(332, 914, 1.02); tree(894, 914, .84)
for x, y, s in ((318, 262, 1), (372, 226, .7), (884, 338, .85)):
    stroke([(x-17*s, y-4*s), (x-8*s, y-11*s), (x, y), (x+9*s, y-12*s), (x+19*s, y-5*s)], BLUE, 1.9, .3, cls="c", late=.4)

van = f'''<g class="van"><g class="jog" fill="#fff" stroke="{YELLOW}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
<path d="M4 64 3 14Q4 4 14 4L104 3Q112 3 116 9L133 34 157 40Q164 42 164 50L165 64Q165 68 160 68L10 69Q4 69 4 64Z"/><path fill="none" d="M97 4 98 68M105 11 112 11 126 34 105 35ZM14 22 84 21M3 52 20 52M150 52 164 51"/>
<g stroke="{INK}"><circle cx="36" cy="69" r="12"/><circle cx="134" cy="69" r="12"/><circle cx="36" cy="69" r="4"/><circle cx="134" cy="69" r="4"/></g></g></g>'''
print(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="240 60 740 950" fill="none" stroke-linecap="round" stroke-linejoin="round"><style>
path[pathLength]{{stroke-dasharray:1 2;stroke-dashoffset:1;opacity:0;animation:d .85s cubic-bezier(.4,0,.3,1) var(--t) forwards}}
@keyframes d{{1%{{opacity:1}}to{{opacity:1;stroke-dashoffset:0}}}}
.van{{animation:v 15s linear 3.4s infinite both}}@keyframes v{{0%{{transform:translate(50px,872px)}}62%,to{{transform:translate(1000px,872px)}}}}
.jog{{animation:j .34s ease-in-out infinite alternate}}@keyframes j{{to{{transform:translateY(-1.6px)}}}}
@media (prefers-reduced-motion:reduce){{path[pathLength]{{animation:none;opacity:1;stroke-dashoffset:0}}.van{{animation:none;transform:translate(770px,872px)}}.jog{{animation:none}}}}
</style>{"".join(out)}{van}</svg>''')
