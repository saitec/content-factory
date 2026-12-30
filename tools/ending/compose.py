import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D='tools/ending/'
P=Image.open('public/images/shopos-squares/escalator.webp').convert('RGB'); W,H=P.size
A=np.asarray(P).astype(float)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
blur=lambda m,r:np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
Y,X=np.mgrid[0:H,0:W]
# the cloud: what differs from the sky at its sides, row by row
side=np.concatenate([A[:,380:560],A[:,1760:1940]],1).mean(1); side=np.stack([np.convolve(np.pad(side[:,c],20,'edge'),np.ones(41)/41,'valid') for c in range(3)],1)
d=A-side[:,None,:]; cloud=sm(d[...,0]-0.55*d[...,2],7,34)*sm(X,620,740)*sm(-X,-1720,-1600)*sm(Y,360,400)*sm(-Y,-690,-640)
cloud=blur(cloud,1.5)
# the escalator, traced
def poly(pts,r=1.2):
    im=Image.new('L',(W*2,H*2));ImageDraw.Draw(im).polygon([(x*2.012,y*2.012) for x,y in pts],fill=255);return blur(np.asarray(im.resize((W,H),Image.LANCZOS))/255,r)
stairs=poly([(1108,590),(1130,600),(1140,652),(1252,652),(1262,600),(1284,590),(1330,908),(1352,911),(1364,935),(1369,1075),(1378,1076),(1380,1100),(1392,1104),(1394,1166),(1420,1200),(985,1190),(997,1160),(997,1108),(1018,1095),(1020,935),(1030,913),(1056,908),(1075,790)])
# grass standing in front of the feet: single blades, bright against what is behind
lum=A.mean(2); local=np.asarray(Image.fromarray(lum.astype('uint8')).filter(ImageFilter.GaussianBlur(14))).astype(float)
blades=sm(lum-local,2,16)
def word(name,x,base,cap,right=False):
    im=Image.open(D+name+'.png').getchannel('A');im=im.crop(im.getbbox())
    # by the height of its letters, without a comma's tail
    k=cap/CAP;im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    m=Image.new('L',(W,H));m.paste(im,(round(x-(im.width if right else 0)),round(base-cap-im.height*0.0)));return np.asarray(m)/255
t=Image.open(D+'tech.png').getchannel('A');b=t.getbbox();CAP=b[3]-b[1]
def scene(sky,field):
    out=A.copy()
    s=np.maximum.reduce([word(*w) for w in sky])
    # a little of the sky's own colour in the letters, more towards their feet, as things far off have
    haze=np.clip((Y-120)/420,0,1)*0.10
    white=np.array([255,252,247.])*(1-haze[...,None])+side[:,None,:]*haze[...,None]
    a=(s*(1-cloud)*(1-stairs))[...,None]*0.985
    out=out*(1-a)+white*a
    if field:
        f=np.maximum.reduce([word(*w) for w in field]);base=field[0][2];cap=field[0][3]
        # the low sun is on the right: a long soft shadow over the grass to the left, and a dark foot
        sh=np.zeros((H,W));g=np.asarray(f)
        for k in range(0,46):
            q=k/45; yy=base+q*62
            row=int(base-1-q*cap*0.98)
            if row>=0: 
                src=np.roll(g[row],-int(q*210)); y0=int(yy); sh[y0:y0+3]=np.maximum(sh[y0:y0+3],src*(1-0.45*q))
        sh=blur(sh,5)*(1-stairs)
        out*= (1-0.52*sh)[...,None]
        foot=sm(Y,base-26,base+2)                        # grass climbs over the feet
        hide=np.clip(foot*(0.25+1.2*blades),0,1)
        a=(f*(1-stairs)*(1-hide))[...,None]
        light=(0.93+0.07*np.clip((X-300)/1800,0,1))*(1-0.10*sm(Y,base-cap*0.55,base))
        w=np.array([255,250,240.])*light[...,None]
        # the escalator's own shadow falls on the letters at its left
        near=blur(np.roll(stairs,-34,1)*(1-stairs),14); w=w*(1-0.42*near)[...,None]
        out=out*(1-a)+w*a
    rng=np.random.default_rng(3); return np.clip(out,0,255)
def up(img,extra):
    # more sky on top: its own colour carried on, a little deeper, with the same grain
    top=img[4:40].mean(0); top=np.stack([np.convolve(np.pad(top[:,c],150,'edge'),np.ones(301)/301,'valid') for c in range(3)],1)
    g=(img[4:40].mean(0)-img[60:96].mean(0)).mean(0)/56
    rows=np.arange(extra,0,-1)[:,None,None]; sky=top[None]+g[None,None]*rows
    grain=np.random.default_rng(1).normal(0,1.1,sky.shape[:2])[...,None]
    return np.concatenate([np.clip(sky+grain,0,255),img],0)
# Run from the root of the repo. The words are the page's own font, set in a browser at 400px.
if __name__=='__main__':
    wide=scene([('ideas',128,430,247)],[('techn',1066,1150,196,True),('ology',1338,1150,196)])
    Image.fromarray(up(wide,251).astype('uint8')).save(D+'wide.png')
    tall=scene([('ideas',863,300,77),('tech',863,418,69)],None)[:, 765:765+871]
    Image.fromarray(up(tall,0).astype('uint8')).resize((1080,1920),Image.LANCZOS).save(D+'tall.png')
    for n,k in (('wide',.5),('tall',.45)): im=Image.open(D+n+'.png');im.resize((round(im.width*k),round(im.height*k))).save(D+n+'-s.jpg',quality=90)
    for n in 'ideas tech techn ology'.split(): i=Image.open(D+n+'.png').getchannel('A').getbbox();print(n,i,CAP)
