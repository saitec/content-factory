# The film behind Memory on /shopos-website: six stitched felt cushions dropping into a stack, each
# with its name sewn on it, then a black felt cover with OS on it that comes down over them all. The
# look is the hero's patches: woolly felt, soft round edges, a line of stitches just inside them.
#   blender -b --factory-startup -P scripts/memory-stack.py -- <out>/ 1920 1080 40 all <font>
# <font> is Fredoka as a file (next/font keeps one in .next). Frames are numbered from 0, which
# is the empty floor: each frame is divided by it (never above 1) and tinted to (233, 233, 237),
# which browsers show as the panel's grey, #ebebef, so the ground is one flat colour, then encoded at
# 30 a second with every frame a keyframe (ffmpeg -g 1), because the page scrubs it. The phone film
# is the middle square. Names here match content.memory.layers; frames match Memory.tsx.
import bpy, bmesh, sys, math, os, json, time
import numpy as np
from mathutils import Vector
out,w,h,samples,fr=sys.argv[sys.argv.index("--")+1:][:5]; w=int(w);h=int(h);samples=int(samples)
FONT=sys.argv[-1]; MARK=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../public/brand/shopos-wordmark-ink.svg")
L=18  # frames from one layer to the next
def rgb(x): return tuple(((int(x[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5))
CREAM=rgb("#fbf3e4"); BLACK=rgb("#17161a")
# each layer: its name, its felt, and the thread it is stitched with
LAYERS=[("Your brand","#e4332f","#a5161a"),("Brand language","#2f6bea","#143f9f"),("Brand context","#18a957","#0a6b34"),
        ("Everything made","#ff6a1f","#b83f06"),("Benchmarks","#7d5cf0","#4a2bb5"),("Evals","#f2579b","#b0266a")]
COVER0=L*len(LAYERS)+2; END=COVER0+L+20
rng=np.random.default_rng(7)

bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete()
sc=bpy.context.scene; sc.render.engine="CYCLES"; cy=sc.cycles
p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="METAL"; p.get_devices()
for d in p.devices: d.use=(d.type=="METAL")
cy.device="GPU"; cy.samples=samples; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=True; cy.denoiser="OPENIMAGEDENOISE"; cy.denoising_prefilter="ACCURATE"
cy.max_bounces=5; cy.diffuse_bounces=3; cy.glossy_bounces=2; cy.sample_clamp_indirect=6; cy.caustics_reflective=False; cy.caustics_refractive=False
sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100; sc.render.use_persistent_data=True
sc.render.image_settings.file_format="PNG"; sc.view_settings.view_transform="Standard"; sc.view_settings.look="None"

# --- felt ---------------------------------------------------------------------------------------
# A square of matted wool: thousands of short curled fibres laid over each other, the same at its edges.
def wool(n=2048,count=52000,steps=70):
    a=np.zeros((n,n),np.float32); t=np.linspace(0,1,steps)[None]
    x=rng.random((count,1))*n; y=rng.random((count,1))*n; th=rng.random((count,1))*6.283; bend=rng.normal(0,1.5,(count,1)); ln=rng.uniform(40,120,(count,1)); v=rng.uniform(.35,1,(count,1))
    ang=th+bend*t; dx=np.cumsum(np.cos(ang),1)*ln/steps; dy=np.cumsum(np.sin(ang),1)*ln/steps
    X=(x+dx); Y=(y+dy); V=np.broadcast_to(v*np.sin(np.pi*t)**.5,X.shape)
    for ox,oy,k in ((0,0,1),(1,0,.6),(0,1,.6),(1,1,.35)): np.maximum.at(a,((Y+oy).astype(int)%n,(X+ox).astype(int)%n),V*k)
    b=(a*2+np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))/6
    f=np.fft.rfft2(b); ky=np.fft.fftfreq(n)[:,None]; kx=np.fft.rfftfreq(n)[None]; soft=np.fft.irfft2(f*np.exp(-((kx**2+ky**2)*(26**2)*20)),s=(n,n))
    return np.clip(.46+(b-soft)*1.05+(soft-soft.mean())*2.2,0,1)
px=wool(); im=bpy.data.images.new("wool",2048,2048,float_buffer=True,is_data=True); im.pixels.foreach_set(np.dstack([px,px,px,np.ones_like(px)]).astype(np.float32).ravel()); im.pack()
def pr(m): return next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
def felt(name,color,size=2.9,bump=1,depth=.03,deep=.58,pale=1.55):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=pr(m); N=nt.nodes.new; K=nt.links.new
    co=N("ShaderNodeTexCoord"); mp=N("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(1/size,)*3; tx=N("ShaderNodeTexImage"); tx.image=im; tx.projection="BOX"; tx.projection_blend=.35
    K(co.outputs["Object"],mp.inputs[0]); K(mp.outputs[0],tx.inputs[0])
    mix=N("ShaderNodeMix"); mix.data_type="RGBA"; ci=[i for i in mix.inputs if i.type=="RGBA"]; co_=[o for o in mix.outputs if o.type=="RGBA"][0]
    ci[0].default_value=(*[c*deep for c in color],1); ci[1].default_value=(*[min(1,c*pale+.03) for c in color],1)
    K(tx.outputs[0],mix.inputs[0]); K(co_,b.inputs["Base Color"])
    bp=N("ShaderNodeBump"); bp.inputs["Strength"].default_value=bump; bp.inputs["Distance"].default_value=depth; K(tx.outputs[0],bp.inputs["Height"]); K(bp.outputs[0],b.inputs["Normal"])
    b.inputs["Roughness"].default_value=.95; b.inputs["Specular IOR Level"].default_value=.12
    b.inputs["Sheen Weight"].default_value=.35; b.inputs["Sheen Roughness"].default_value=.45; b.inputs["Sheen Tint"].default_value=(*[min(1,c*.6+.4) for c in color],1)
    return m
def plain(name,color,rough=.7,sheen=.3):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=pr(m); b.inputs["Base Color"].default_value=(*color,1); b.inputs["Roughness"].default_value=rough; b.inputs["Specular IOR Level"].default_value=.3; b.inputs["Sheen Weight"].default_value=sheen; return m

# --- shapes -------------------------------------------------------------------------------------
def mesh(name,v,f,m):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.materials.append(m); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.update()
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
S=2.3; T=.46; SEAM=.27  # a cushion's radius, its thickness, and how far in its stitches run
def cushion(m,r=S,t=T,seg=256):
    # from the middle of the top, over the seam and the round edge, to the middle of the underside
    e=t/2; pts=[]
    for x in np.linspace(0,r-SEAM-.07,26)[1:]: pts.append((x,e-.022*(x/r)**6+.012*math.cos(x/r*3)))
    for a in np.linspace(-1,1,13): pts.append((r-SEAM+a*.07,e-.022+.004-.042*(math.cos(a*math.pi)+1)/2))
    q=2.15; ax=.225
    for a in np.linspace(math.pi/2,-math.pi/2,30): pts.append((r-ax+ax*abs(math.cos(a))**(2/q),(e-.012)*math.copysign(abs(math.sin(a))**(2/q),math.sin(a))))
    pts.append((r*.5,-e+.01)); v=[(0,0,e+.012)]; f=[]; n=len(pts); A=np.linspace(0,2*math.pi,seg,endpoint=False)
    wob=1+.0035*np.sin(A*3+rng.random()*6)+.002*np.sin(A*7+rng.random()*6)
    for x,z in pts: v+=[(x*c*k,x*s*k,z) for c,s,k in zip(np.cos(A),np.sin(A),wob)]
    for j in range(seg): f.append((0,1+j,1+(j+1)%seg))
    for i in range(n-1):
        for j in range(seg): a,b=1+i*seg+j,1+i*seg+(j+1)%seg; f.append((a,a+seg,b+seg,b))
    v.append((0,0,-e+.01)); last=len(v)-1
    for j in range(seg): f.append((1+(n-1)*seg+(j+1)%seg,1+(n-1)*seg+j,last))
    return mesh("cushion",v,f,m)
# stitches: short fat threads, each dipping into the felt at both ends
def stitches(path,closed,size,gap,thick,m,z,parent):
    P=np.array(path,float); P=np.vstack([P,P[:1]]) if closed else P; seg=np.linalg.norm(np.diff(P,axis=0),axis=1); s=np.r_[0,np.cumsum(seg)]; tot=s[-1]
    n=max(1,round(tot/(size+gap))); v=[]; f=[]; R=8; K=9
    at=lambda q:np.array([np.interp(q%tot if closed else min(q,tot),s,P[:,0]),np.interp(q%tot if closed else min(q,tot),s,P[:,1])])
    for i in range(n):
        a0=i*tot/n; base=len(v)
        for k in range(K):
            u=k/(K-1); q=a0+u*size; c=at(q); d=at(q+.004)-at(q-.004 if q>.004 or closed else 0); d/=np.linalg.norm(d)+1e-9; nrm=np.array([-d[1],d[0]])
            rad=thick*(1-.0-(abs(2*u-1))**5*.75); lift=z+thick*.75*math.sin(math.pi*u)**.6-thick*.3
            for g in range(R): t=2*math.pi*g/R; pt=c+nrm*rad*math.cos(t); v.append((pt[0],pt[1],lift+rad*.85*math.sin(t)))
        for k in range(K-1):
            for g in range(R): a=base+k*R+g; b=base+k*R+(g+1)%R; f.append((a,b,b+R,a+R))
        f.append(tuple(base+g for g in reversed(range(R)))); f.append(tuple(base+(K-1)*R+g for g in range(R)))
    o=mesh("stitches",v,f,m); o.parent=parent; return o
# loose wool standing off a shape, so its outline is soft and not cut with a knife
def fuzz(o,color,count,ln=.036,rad=.0014):
    me=o.data; me.calc_loop_triangles(); tri=np.array([t.vertices[:] for t in me.loop_triangles]); V=np.array([v.co[:] for v in me.vertices]); a,b,c=V[tri[:,0]],V[tri[:,1]],V[tri[:,2]]
    nr=np.cross(b-a,c-a); ar=np.linalg.norm(nr,axis=1); nr/=ar[:,None]+1e-12; up=nr[:,2]>-.5; pr_=ar*up; pick=rng.choice(len(tri),count,p=pr_/pr_.sum()); u=rng.random((count,1)); w_=rng.random((count,1)); sw=u+w_>1; u=np.where(sw,1-u,u); w_=np.where(sw,1-w_,w_)
    base=a[pick]+(b-a)[pick]*u+(c-a)[pick]*w_; N_=nr[pick]; d=rng.normal(size=(count,3)); d-=N_*(d*N_).sum(1)[:,None]; d/=np.linalg.norm(d,axis=1)[:,None]; l=ln*rng.uniform(.4,1.3,(count,1)); lift=rng.uniform(.15,.7,(count,1)); e=rng.normal(size=(count,3))*.35
    K=5; P=np.stack([base+(d+e*s)*l*s+N_*l*lift*math.sin(s*2.4)-N_*.004 for s in np.linspace(0,1,K)],1)
    hc=bpy.data.hair_curves.new("fuzz"); hc.add_curves([K]*count); hc.attributes["position"].data.foreach_set("vector",P.reshape(-1).astype(np.float32))
    ra=hc.attributes.get("radius") or hc.attributes.new("radius","FLOAT","POINT"); ra.data.foreach_set("value",np.tile(np.linspace(1,.35,K)*rad,count).astype(np.float32))
    m=plain("fuzz",[min(1,c_*1.08+.015) for c_ in color],.9,0); hc.materials.append(m); h_=bpy.data.objects.new("fuzz",hc); sc.collection.objects.link(h_); h_.parent=o; return h_
font=bpy.data.fonts.load(FONT)
def paths(curve,inset):  # the outline of a flat shape, drawn in by `inset`, as closed lines
    c=curve.copy(); c.data=curve.data.copy(); sc.collection.objects.link(c); c.data.fill_mode="NONE"
    bpy.context.view_layer.update(); me=c.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V=np.array([v.co[:2] for v in me.vertices]); nb={}
    for e in me.edges: a,b=e.vertices; nb.setdefault(a,[]).append(b); nb.setdefault(b,[]).append(a)
    seen=set(); loops=[]
    for a in nb:
        if a in seen: continue
        line=[a]; seen.add(a)
        while nx:=[x for x in nb[line[-1]] if x not in seen]: line.append(nx[0]); seen.add(nx[0])
        q=V[line+line[:1]]; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; u=np.linspace(0,d[-1],max(12,int(d[-1]/.008)),endpoint=False); loops.append(np.c_[np.interp(u,d,q[:,0]),np.interp(u,d,q[:,1])])
    bpy.data.objects.remove(c); full=np.vstack(loops)
    def inside(pt): return sum(int((((l[:,1]>pt[1])!=(np.roll(l[:,1],-1)>pt[1]))&(pt[0]<(np.roll(l[:,0],-1)-l[:,0])*(pt[1]-l[:,1])/(np.roll(l[:,1],-1)-l[:,1]+1e-12)+l[:,0])).sum()) for l in loops)%2==1
    res=[]
    for l in loops:
        t=np.roll(l,-1,0)-np.roll(l,1,0); t/=np.linalg.norm(t,axis=1)[:,None]+1e-12; n_=np.c_[-t[:,1],t[:,0]]
        if sum(inside(l[k_]+n_[k_]*.01) for k_ in range(0,len(l),max(1,len(l)//9)))<5: n_=-n_
        q=l+n_*inset; far=np.sqrt(((q[:,None]-full[None])**2).sum(2)).min(1); q=q[far>inset*.965]  # past a corner the line would cross itself
        if len(q)>20: res.append(q)
    return res
TURN=math.radians(34)  # how the names lie: nearly level on the screen
def puffed(c,m,voxel,soft,grow=0):  # a flat shape with thickness, melted into a soft pillow of itself
    bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(c.evaluated_get(bpy.context.evaluated_depsgraph_get())); o=bpy.data.objects.new(c.name,me); sc.collection.objects.link(o); bpy.data.objects.remove(c)
    b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-4); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free()
    r=o.modifiers.new("r","REMESH"); r.mode="VOXEL"; r.voxel_size=voxel; r.use_smooth_shade=True; q=o.modifiers.new("s","SMOOTH"); q.factor=.5; q.iterations=soft; g=o.modifiers.new("g","DISPLACE"); g.strength=grow; g.mid_level=0
    bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me; me.materials.clear(); me.materials.append(m); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); return o
def sewn(t,z,parent,m,wide=3.15,tall=.74):  # a name, in thick raised felt letters, a word to a line
    c=bpy.data.curves.new(t,"FONT"); c.body=t.replace(" ","\n"); c.align_x="CENTER"; c.align_y="CENTER"; c.font=font; c.space_character=1.12; c.space_line=.86; c.resolution_u=12
    o=bpy.data.objects.new(t,c); sc.collection.objects.link(o); c.size=tall; bpy.context.view_layer.update(); c.size=tall*min(1,wide/o.dimensions.x); c.offset=c.size*.042; c.extrude=.06
    o=puffed(o,m,.01,9,.004); o.parent=parent; o.location=(0,0,z); return o

cream=felt("cream",CREAM,1.5,.8,.012,.56,.84); pads=[]
for i,(n,col,thread) in enumerate(LAYERS):
    o=cushion(felt(n,rgb(col))); o["turn"]=TURN+math.radians([-2,3,-3.5,2,-1.5,3][i]); th=plain("thread",rgb(thread),.6,.05)
    ring=[(math.cos(a)*(S-SEAM),math.sin(a)*(S-SEAM)) for a in np.linspace(0,2*math.pi,400,endpoint=False)]
    stitches(ring,True,.125,.075,.026,th,T/2-.03,o); fuzz(o,rgb(col),42000)
    sewn(n,T/2+.035,o,cream); pads.append(o)
# the last one: a black felt cover that comes down over the whole stack, and on it OS, its S from our
# wordmark and an O drawn to go with it, in puffed cream felt
STEP=T*.96; DEEP=STEP*len(LAYERS)+T*.04+.16; WIDE=S+.2  # the cover's height and radius; the cushions press into each other a little
def lid(m,r=WIDE,hgt=DEEP,seg=320):
    pts=[]  # its shape from the middle of the top, over the seam and the soft edge, down the wall, round the hem and back up inside
    for x in np.linspace(0,r-SEAM-.1,24)[1:]: pts.append((x,hgt+.05*math.cos(x/r*1.5)-.0035))
    e=pts[-1][1]
    for a in np.linspace(-1,1,13): pts.append((r-SEAM-.03+a*.07,e-.012-.042*(math.cos(a*math.pi)+1)/2))
    b=.2
    for a in np.linspace(math.pi/2,0,18): pts.append((r-b+b*math.cos(a),e-.02-b+b*math.sin(a)))
    top_=pts[-1][1]
    for q in np.linspace(0,1,40)[1:]: pts.append((r+.035*math.sin(q*math.pi)-.02*math.exp(-((q-.87)/.02)**2),top_+(.07-top_)*q))
    for a in np.linspace(0,-math.pi,10)[1:]: pts.append((r-.05+.05*math.cos(a),.07+.06*math.sin(a)))
    pts+=[(r-.1,hgt-.12),(r*.5,hgt-.1)]
    A=np.linspace(0,2*math.pi,seg,endpoint=False); v=[(0,0,hgt+.05)]; f=[]; n=len(pts)
    for x,z in pts:
        w_=(1-z/hgt)*(x>r*.9); k_=1+w_*(.005*np.sin(A*5+1)+.004*np.sin(A*9+z*2)+.0025*np.sin(A*17+3)); v+=[(x*c*g,x*s_*g,z) for c,s_,g in zip(np.cos(A),np.sin(A),k_)]
    for j in range(seg): f.append((0,1+j,1+(j+1)%seg))
    for i in range(n-1):
        for j in range(seg): a,b_=1+i*seg+j,1+i*seg+(j+1)%seg; f.append((a,a+seg,b_+seg,b_))
    v.append((0,0,hgt-.1)); last=len(v)-1
    for j in range(seg): f.append((1+(n-1)*seg+(j+1)%seg,1+(n-1)*seg+j,last))
    return mesh("lid",v,f,m),e
top,flat=lid(felt("black",BLACK,2.9,1,.03,.7,2.6)); top["turn"]=TURN; fuzz(top,rgb("#2c2a31"),90000)
bt=plain("bt",rgb("#77737f"),.6,.05); circle=lambda r:[(math.cos(a)*r,math.sin(a)*r) for a in np.linspace(0,2*math.pi,500,endpoint=False)]
stitches(circle(WIDE-SEAM-.03),True,.125,.075,.026,bt,flat-.045,top)
hem=.07+(flat-.22-.07)*.13; stitches(circle(WIDE-.004),True,.125,.075,.026,bt,hem,top)
before=set(sc.objects); bpy.ops.import_curve.svg(filepath=MARK); cur=[o for o in sc.objects if o not in before and o.type=="CURVE"]; bpy.context.view_layer.update()
ess=max(cur,key=lambda o:max((o.matrix_world@Vector(c)).x for c in o.bound_box))
for o in cur:
    if o is not ess: bpy.data.objects.remove(o)
from mathutils import Matrix
box=[ess.matrix_world@Vector(c) for c in ess.bound_box]; x0,x1=min(q.x for q in box),max(q.x for q in box); y0,y1=min(q.y for q in box),max(q.y for q in box)
TALL=1.75; k=TALL/(y1-y0); sw=(x1-x0)*k; ow=TALL*1.02; gap=TALL*.085; left=-(ow+gap+sw)/2
ess.data.transform(Matrix.Translation((left+ow+gap+sw/2,0,0))@Matrix.Scale(k,4)@Matrix.Translation((-(x0+x1)/2,-(y0+y1)/2,0))@ess.matrix_world); ess.matrix_world=Matrix.Identity(4)
for sp in ess.data.splines:  # scaling a curve scales its points' radius as well
    for q in [*sp.bezier_points,*sp.points]: q.radius=1
oh=bpy.data.curves.new("O","CURVE"); bar=TALL*.245
for hw,hh in ((ow/2,TALL/2),(ow/2-bar,TALL/2-bar*.84)):
    sp=oh.splines.new("POLY"); sp.points.add(179); sp.use_cyclic_u=True
    for i_,q in enumerate(sp.points): a=2*math.pi*i_/180; q.co=(left+ow/2+hw*math.copysign(abs(math.cos(a))**.94,math.cos(a)),hh*math.copysign(abs(math.sin(a))**.94,math.sin(a)),0,1)
oh=bpy.data.objects.new("O",oh); sc.collection.objects.link(oh); DP=.13; white=felt("white",CREAM,1.5,.8,.012,.48,.74); lt=plain("lt",rgb("#b9a67f"),.6,.05)
for o in (oh,ess):
    d=o.data; d.materials.clear(); d.dimensions="2D"; d.fill_mode="BOTH"; d.resolution_u=20; d.bevel_depth=0; d.offset=0
    for line in paths(o,.095): stitches(line,True,.085,.055,.0155,lt,flat+.04+2*DP+.002,top)
    d.extrude=DP; w_=puffed(o,white,.018,12,.012); w_.parent=top; w_.location=(0,0,flat+.04+DP)
floor=plain("floor",(.94,.94,.945),.95,0); R=60; mesh("floor",[(-R,-R,0),(R,-R,0),(R,R,0),(-R,R,0)],[(0,1,2,3)],floor)

# --- light and camera ---------------------------------------------------------------------------
wd=bpy.data.worlds.new("w"); sc.world=wd; wd.use_nodes=True; bg=next(n for n in wd.node_tree.nodes if n.type=="BACKGROUND"); bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.66
def area(loc,size,power,tgt=(0,0,1)):
    l=bpy.data.lights.new("a","AREA"); l.size=size; l.energy=power; o=bpy.data.objects.new("a",l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat("-Z","Y").to_euler()
area((-7,-4,15),5,4300); area((6,9,9),6,420)
cam=bpy.data.cameras.new("c"); cam.type="PERSP"; cam.lens=120; co=bpy.data.objects.new("c",cam); sc.collection.objects.link(co); sc.camera=co
az=math.radians(-45); el=math.radians(37); dist=43; t=Vector((0,0,1.62)); co.location=t+dist*Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el))); co.rotation_euler=(t-co.location).to_track_quat("-Z","Y").to_euler()

# --- the fall -----------------------------------------------------------------------------------
def cl(x): return max(0,min(1,x))
def land(x): x=cl(x); return 1-(1-x)**2.6
START=[i*L for i in range(len(pads))]+[COVER0]; FALL=L*.62; DOWN=L*1.05
LIE=[(0,0),(.07,-.04),(-.06,-.05),(.05,.07),(-.07,.03),(.06,-.02)]  # stacked by hand, so not quite straight
def give(f,i):  # how squashed cushion i is: it gives as it lands, and again as each one lands on it
    s=0
    for j in range(i,len(pads)):
        x=(f-START[j]-FALL*.86)/7
        if x>0: s+=(.17 if j==i else .09/(j-i))*math.exp(-2.1*x)*math.sin(min(x*3.2,9.4))
    return s
def pose(f):
    z=0
    for i,o in enumerate(pads):
        u=(f-START[i])/FALL; g=give(f,i) if u>0 else 0; sz=1-g; a=1-land(u); rest=z+T*.5*sz
        o.location=(*LIE[i],rest+a*6.6); o.scale=(1+g*.22,1+g*.22,sz); o.rotation_euler=(a*.16*(-1)**i,a*.12,o["turn"]-a*.5*(-1)**i); z+=STEP*sz
        for c in [o,*o.children_recursive]: c.hide_render=u<=0
    u=(f-COVER0)/DOWN; a=1-land(u); x=(f-COVER0-DOWN*.86)/7; g=.05*math.exp(-2.1*x)*math.sin(min(x*3.2,9.4)) if x>0 else 0
    top.location=(0,0,a*8.2); top.scale=(1+g*.2,1+g*.2,1-g); top.rotation_euler=(0,0,top["turn"]-a*.5)  # straight down, or the stack would show through
    for c in [top,*top.children_recursive]: c.hide_render=u<=0
print("META",json.dumps(dict(L=L,COVER0=COVER0,END=END,START=START)))
fs=range(END+1) if fr=="all" else [int(x) for x in fr.split(",")]
for f in fs:
    q=f"{out}{f:04d}.png"
    if os.path.exists(q): continue
    pose(f); sc.render.filepath=q; t0=time.time(); bpy.ops.render.render(write_still=True); print("FRAME",f,round(time.time()-t0,1),flush=True)
