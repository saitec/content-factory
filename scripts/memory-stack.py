# The film behind Memory on /shopos-website: plates of glass dropping into a stack (after legora.com).
#   blender -b --factory-startup -P scripts/memory-stack.py -- <out>/ 1920 1080 40 all <font>
# <font> is Instrument Sans as a file (next/font keeps one in .next). Frames are numbered from 0, which
# is the empty floor: each frame is divided by it (never above 1) and tinted to (233, 233, 237),
# which browsers show as the panel's grey, #ebebef, so the ground is one flat colour, then encoded at
# 30 a second with every frame a keyframe (ffmpeg -g 1), because the page scrubs it. The phone film
# is the middle square. Names here match content.memory.layers; frames match Memory.tsx.
import bpy, sys, math, os, json
from mathutils import Vector
out,w,h,samples,fr=sys.argv[sys.argv.index("--")+1:][:5]; w=int(w);h=int(h);samples=int(samples)
FONT=sys.argv[-1]; MARK=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../public/images/shopos-grid/flat/shopos.svg")
L=20; PLATES=["Your brand","Brand language","Brand context","Everything made"]
TILES=["Films","Ads","Posts","Stores","Photos","Calls","Emails","Launches","Campaigns"]
TILE0=L*len(PLATES); COVER0=TILE0+L+4; END=COVER0+L+16
bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete()
sc=bpy.context.scene; sc.render.engine="CYCLES"; cy=sc.cycles
p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="METAL"; p.get_devices()
for d in p.devices: d.use=(d.type=="METAL")
cy.device="GPU"; cy.samples=samples; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=True; cy.denoiser="OPENIMAGEDENOISE"
cy.max_bounces=16; cy.transmission_bounces=14; cy.glossy_bounces=6; cy.diffuse_bounces=4; cy.transparent_max_bounces=14; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=6
sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100; sc.render.use_persistent_data=True
sc.render.image_settings.file_format="PNG"; sc.view_settings.view_transform="Standard"; sc.view_settings.look="None"
def mat(name,color=(1,1,1),rough=.1,trans=0,ior=1.3,spec=.5,alpha=1):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value=(*color,1); b.inputs["Roughness"].default_value=rough; b.inputs["Transmission Weight"].default_value=trans; b.inputs["IOR"].default_value=ior
    return m,b
glass,gb=mat("glass",(.93,.94,.95),.1,1,1.34); tileg,tb=mat("tile",(.98,.98,.985),.13,1,1.36); cover,cb=mat("cover",(.985,.985,.99),.17,1,1.18)
# the shine: a thin clear coat over the frosted glass, so each top and edge catches a crisp highlight
for b_,w_ in ((gb,.14),(tb,.14),(cb,.17)): b_.inputs["Coat Weight"].default_value=w_; b_.inputs["Coat Roughness"].default_value=.03; b_.inputs["Coat IOR"].default_value=1.5
ink,_=mat("ink",(.012,.012,.015),.5); floor,_=mat("floor",(.94,.94,.945),.9)
# light passes through the glass to the floor instead of going black
for m in (glass,tileg,cover):
    nt=m.node_tree; o=next(n for n in nt.nodes if n.type=="OUTPUT_MATERIAL"); b=next(n for n in nt.nodes if n.type=="BSDF_PRINCIPLED")
    mix=nt.nodes.new("ShaderNodeMixShader"); tr=nt.nodes.new("ShaderNodeBsdfTransparent"); lp=nt.nodes.new("ShaderNodeLightPath"); tr.inputs[0].default_value=(.86,.87,.89,1) if m is glass else (.95,.95,.96,1)
    nt.links.new(lp.outputs["Is Shadow Ray"],mix.inputs[0]); nt.links.new(b.outputs[0],mix.inputs[1]); nt.links.new(tr.outputs[0],mix.inputs[2]); nt.links.new(mix.outputs[0],o.inputs[0])
def slab(sx,sy,sz,r,e,m,seg=10):
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    up=[x for x in bm.edges if abs(x.verts[0].co.z-x.verts[1].co.z)>1e-4]
    bmesh.ops.bevel(bm,geom=up,offset=r,segments=seg,affect="EDGES",profile=.5)
    rim=[x for x in bm.edges if abs(x.verts[0].co.z-x.verts[1].co.z)<1e-4 and any(abs(f.normal.z)<.5 for f in x.link_faces) and any(abs(f.normal.z)>.5 for f in x.link_faces)]
    bmesh.ops.bevel(bm,geom=rim,offset=e,segments=4,affect="EDGES",profile=.5)
    me=bpy.data.meshes.new("slab"); bm.to_mesh(me); bm.free(); me.materials.append(m)
    for f in me.polygons: f.use_smooth=True
    ob=bpy.data.objects.new("slab",me); sc.collection.objects.link(ob); wn=ob.modifiers.new("n","WEIGHTED_NORMAL"); wn.keep_sharp=True
    return ob
try: font=bpy.data.fonts.load(FONT)
except Exception as ex: print("FONT",ex); font=None
def words(t,size,z,parent,off=.0035):
    c=bpy.data.curves.new(t,"FONT"); c.body=t; c.size=size; c.align_x="CENTER"; c.align_y="CENTER"; c.extrude=.002; c.offset=off; c.space_character=1.03
    if font: c.font=font
    im=ink.copy(); c.materials.append(im); o=bpy.data.objects.new(t,c); sc.collection.objects.link(o); o.parent=parent; o.location=(0,0,z); o['m']=im.name; return o
T=.15; GAP=.14; S=4.0
plates=[]
for n in PLATES:
    s=slab(S,S,T,.2,.035,glass); words(n,.42,T/2+.004,s); plates.append(s)
step=T+GAP; topz=T/2+.02+(len(PLATES)-1)*step
tiles=[]; g=1.23
for i,n in enumerate(TILES):
    s=slab(1.14,1.14,.2,.2,.07,tileg); words(n,.235,.104,s,.0026); cx,cyy=i%3,i//3; s["x"]=(cx-1)*g; s["y"]=(1-cyy)*g; s["o"]=(cx+ (2-cyy))*1.0+((i*7)%5)*.35; tiles.append(s)
tilez=topz+T/2+.14+.1
# the cover: a clear block with a hollow under it
Hc=tilez+.1+.42; cov=slab(S+.36,S+.36,Hc,.34,.12,cover,14); inner=slab(S+.16,S+.16,Hc,.26,.05,cover,14); inner.location.z=-.16; inner.hide_render=True
bo=cov.modifiers.new("b","BOOLEAN"); bo.operation="DIFFERENCE"; bo.object=inner; bo.solver="EXACT"; inner.parent=cov
bpy.ops.import_curve.svg(filepath=MARK); cur=[o for o in bpy.context.selected_objects] or [o for o in sc.objects if o.type=="CURVE" and o.name.startswith(("Curve","path"))]
cur=[o for o in sc.objects if o.type=="CURVE"]
logo=bpy.data.objects.new("logo",None); sc.collection.objects.link(logo)
bpy.context.view_layer.update(); pts=[o.matrix_world@Vector(c) for o in cur for c in o.bound_box]
mn=Vector((min(q.x for q in pts),min(q.y for q in pts),0)); mx=Vector((max(q.x for q in pts),max(q.y for q in pts),0)); mid=(mn+mx)/2; k=.62/(mx.y-mn.y)
for o in cur:
    o.data.materials.clear(); o.data.materials.append(ink); o.data.dimensions="2D"; o.data.fill_mode="BOTH"; o.data.extrude=.002/k
    o.parent=logo; o.location=o.location-mid
logo.scale=(k,k,k); logo.parent=cov; logo.location=(-1.02,0,Hc/2+.004); m=words("Memory",.62,Hc/2+.004,cov,.006); m.data.align_x="LEFT"; m.location.x=-.58
fl=bpy.data.meshes.new("f"); R=60; fl.from_pydata([(-R,-R,0),(R,-R,0),(R,R,0),(-R,R,0)],[],[(0,1,2,3)]); fl.materials.append(floor); sc.collection.objects.link(bpy.data.objects.new("f",fl))
wd=bpy.data.worlds.new("w"); sc.world=wd; wd.use_nodes=True; bg=next(n for n in wd.node_tree.nodes if n.type=="BACKGROUND"); bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.62
def area(loc,size,power,tgt=(0,0,1)):
    l=bpy.data.lights.new("a","AREA"); l.size=size; l.energy=power; o=bpy.data.objects.new("a",l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); return l
area((-8,-6,11),6,1150); area((-7,7,9),7,230); area((8,6,5),4,200)
# a long thin lamp opposite the camera, which the tops mirror as one bright streak across them
def strip(az_,el_,d,lx,ly,power):
    l=bpy.data.lights.new("s","AREA"); l.shape="RECTANGLE"; l.size=lx; l.size_y=ly; l.energy=power; o=bpy.data.objects.new("s",l); sc.collection.objects.link(o)
    a_=math.radians(az_); e_=math.radians(el_); t_=Vector((0,0,1.3)); o.location=t_+d*Vector((math.cos(a_)*math.cos(e_),math.sin(a_)*math.cos(e_),math.sin(e_))); o.rotation_euler=(t_-o.location).to_track_quat("-Z","Y").to_euler(); o.rotation_euler.rotate_axis("Z",math.radians(90)); return l
strip(128,37,16,.7,11,200); glow=bpy.data.lights.new("g","POINT"); glow.energy=0; glow.shadow_soft_size=1.2; go=bpy.data.objects.new("g",glow); sc.collection.objects.link(go); go.location=(0,0,tilez/2)
cam=bpy.data.cameras.new("c"); cam.type="PERSP"; cam.lens=120; co=bpy.data.objects.new("c",cam); sc.collection.objects.link(co); sc.camera=co
az=math.radians(-45); el=math.radians(35); dist=37; t=Vector((0,0,1.3)); co.location=t+dist*Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el))); co.rotation_euler=(t-co.location).to_track_quat("-Z","Y").to_euler()
def cl(x): return max(0,min(1,x))
def land(x): x=cl(x); return 1-(1-x)**3.2
def fade(o,a):
    b=next(n for n in bpy.data.materials[o['m']].node_tree.nodes if n.type=="BSDF_PRINCIPLED"); b.inputs["Alpha"].default_value=a
def pose(f):
    for i,s in enumerate(plates):
        u=(f-i*L)/(L*.82); s.location=(0,0,T/2+.02+i*step+(1-land(u))*5.4); s.hide_render=u<=0
        nxt=cl((f-(i+1)*L-L*.18)/(L*.4)); last=i==len(plates)-1
        for c in s.children: c.hide_render=u<=0 or (last and nxt>=1); fade(c,1-nxt*(1 if last else .82))
    for s in tiles:
        u=(f-TILE0-s["o"]*1.5)/(L*.72); a=1-land(u); s.location=(s["x"]*(1+a*.35),s["y"]*(1+a*.35),tilez+a*5.2); s.rotation_euler=(a*.25,-a*.2,0); s.hide_render=u<=0
        for c in s.children: c.hide_render=u<=0
    u=(f-COVER0)/(L*.95); a=1-land(u); cov.location=(0,0,Hc/2+.01+a*6.2); hid=u<=0; cov.hide_render=hid
    for c in [*cov.children_recursive]:
        if c is not inner: c.hide_render=hid
    v=(f-COVER0-L*.8)/18; glow.energy=420*math.sin(math.pi*cl(v))+ (150*cl(v*1.5))
print("META",json.dumps(dict(L=L,TILE0=TILE0,COVER0=COVER0,END=END)))
fs=([0,60,80,104,END]+[f for k in (8,4,2,1) for f in range(0,END+1,k)]) if fr=="all" else [int(x) for x in fr.split(",")]
import time
for f in fs:
    q=f"{out}{f:04d}.png"
    if os.path.exists(q): continue
    pose(f); sc.render.filepath=q; t0=time.time(); bpy.ops.render.render(write_still=True); print("FRAME",f,round(time.time()-t0,1),flush=True)
