// A round domed hall, original to ShopOS and worked out ray by ray in the shader (no picture, no model).
// uWalk 0: standing in the hall, arches all round. 1: looking up into the coffered dome. 2: risen to the opening at its top, where the page turns white.
export const rotunda = /* glsl */`uniform float uWalk;
  const float DIM_HALL=1.5, DIM_DOME=.95, SOFT=.035;                                    // brightness of the hall and of the ceiling: kept only just visible
  const float R=6., SPRING=4.3, WALL=.95, EYE_TOP=1.15;                       // hall radius, height where the dome starts, wall thickness, opening at the top
  float ball(vec3 o,vec3 d,float r){ float b=dot(o,d), c=dot(o,o)-r*r; return -b+sqrt(max(b*b-c,0.)); }
  float tube(vec3 o,vec3 d,float r){ float a=dot(d.xz,d.xz)+1e-6, b=dot(o.xz,d.xz), c=dot(o.xz,o.xz)-r*r; return (-b+sqrt(max(b*b-a*c,0.)))/a; }
  float arch(vec3 q,float w){ float a=(fract(atan(q.x,-q.z)/6.28318*12.+.5)-.5)*3.1416, y=q.y-2.35; float d=y>0.?length(vec2(a,y*.92)):abs(a); return smoothstep(w,-w,d-.86); } // 1 inside an opening
  float edge(float x,float a,float b){ return smoothstep(a,b,x); }
  float satin(vec2 uv){
    vec2 p=(uv-.5)*vec2(uAspect,1.); p-=texture2D(tFluid,uv).xy*uLook.z*.6;
    float up=smoothstep(0.,1.,uWalk), rise=clamp(uWalk-1.,0.,1.);
    float roll=rise*1.1+up*.12; p=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*p;
    vec3 o=vec3(0.,1.55+up*.5+rise*rise*6.4,mix(4.5,mix(1.3,0.,rise),up)); float pitch=mix(.13,mix(1.36,1.57,rise),up), yaw=(uAt.x-3.1)*1.2+sin(uTime*.07)*.035*(1.-up);
    vec3 d=normalize(vec3(p.x*1.12,p.y*1.12,-1.)); d.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*d.yz; d.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*d.xz;
    float s=0., t, breathe=1.+.06*sin(uTime*.4); vec3 pool=vec3(-.5,0.,-2.2);
    float tf=d.y<0.?-o.y/d.y:1e5, tw=tube(o,d,R); vec3 w=o+d*tw;
    if(tf<tw){ vec3 q=o+d*tf; t=tf; float r=length(q.xz-pool.xz);
      s=.2*exp(-r*r*.42)*breathe+.012; float a=(fract(atan(q.x,-q.z)/6.28318*12.+.5)-.5)*3.1416;
      s+=.1*smoothstep(2.6,R,length(q.xz))*exp(-a*a*1.9);                      // light spilling in through the arches
      s*=1.-.35*smoothstep(.02,.0,abs(length(q.xz)-4.6)-.01); }
    else if(w.y<SPRING){ t=tw; float px=SOFT*2.+t*.0022, in1=arch(w,px);
      float wall=.028+.05*exp(-w.y*.9)+.02*smoothstep(3.6,4.3,w.y); wall+=.05*smoothstep(.05,.0,abs(w.y-4.02)); // a thin moulding under the dome
      vec3 h=o+d*tube(o,d,R+WALL); float past=h.y>0.?arch(vec3(h.x*R/(R+WALL),h.y,h.z*R/(R+WALL)),px):1.;
      float sky=.3*breathe*mix(.8,.4,clamp(h.y/3.2,0.,1.)); float side=.035+.07*exp(-max(h.y,0.)*.7);
      if(h.y<0.){ vec3 g=o+d*tf; sky=.26*breathe*smoothstep(R,R+1.4,length(g.xz))+.1; }
      s=mix(wall,mix(side,sky,past),in1); }
    else { vec3 c=o-vec3(0.,SPRING,0.); t=ball(c,d,R); vec3 q=c+d*t; float r=length(q.xz), el=asin(clamp(q.y/R,0.,1.)); // el: 0 at the wall, 1.57 at the top
      float v=el/1.38*6., u=atan(q.x,-q.z)/6.28318*24.; vec2 g=vec2(fract(u)-.5,fract(v)-.5); float m=max(abs(g.x),abs(g.y)), k=t*.0022/(R*.23)+SOFT;
      float one=edge(m,.39+k,.39-k), two=edge(m,.27+k,.27-k), low=smoothstep(.0,.9,-g.y/(m+1e-4)), lit=.35+.65*smoothstep(-1.,1.,dot(normalize(q.xz+1e-4),vec2(.55,-.83)));
      s=.05+.05*el; s=mix(s,.02+.17*low*lit,one); s=mix(s,.014+.022*lit,edge(m,.33+k,.33-k)); s=mix(s,.02+.13*low*lit,two); s=mix(s,.01+.02*lit,edge(m,.22+k,.22-k)); // two sunken steps; light from the top catches their lower ledges
      if(v>6.) s=.05+.06*lit; if(v<.0) s=.04;
      float e=t*.003+SOFT*2.; s=mix(s,.2*lit+.06,edge(r,EYE_TOP+.13+e,EYE_TOP+.13-e)); s=mix(s,.3*breathe,edge(r,EYE_TOP+e,EYE_TOP-e)); }
    vec3 ax=normalize(vec3(-.5,-10.,-2.2)-vec3(0.,0.,0.)), top=vec3(0.,SPRING+R,0.), nx=cross(d,ax); float gap=abs(dot(top-o,nx))/max(length(nx),1e-3); s+=.035*exp(-gap*gap*.8)*(1.-up)*breathe; // the shaft of light from the top
    vec2 cc=uv-.5; float calm=mix(uLook.w+.15,1.,smoothstep(.12,.7,length(cc*vec2(1.1,1.)))); return s*calm*uLook.x*mix(DIM_HALL,DIM_DOME,up); }`;
