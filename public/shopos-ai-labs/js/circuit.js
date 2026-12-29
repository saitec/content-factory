// The black part of the site is the inside of a circuit. Original to ShopOS: the board is laid out below in code, and lit in the shader (no picture, no model).
// uWalk 0: looking straight down on the board, with the logo where the chip would sit and every trace running out from it. 1: down between two boards, flying along the traces. 2: the light ahead opens, and the page turns white.
// The middle is plain black. Towards the edge of the screen the traces come out of it, go softly out of focus, and take on a little colour.
// Light runs along the traces by itself, slowly, and further as you scroll.
import * as THREE from 'three';
const TILE = 4, N = 1024, REACH = .06, LONG = 2.6; // size of the board that repeats, its resolution, how far around a trace is measured, the longest trace

// One board: a chip in the middle, eleven traces a side. Those up and down run straight on to the next chip; those left and right bend and join them.
function layout() {
  const lines = [], pads = [], boxes = [[0, 0, .43, .43, .04]]; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const add = (pts, pad) => { lines.push({ pts, id: .04 + rnd() * .92 }); if (pad) pads.push([...pts.at(-1), lines.length - 1]); };
  for (let k = -5; k <= 5; k++) {
    const a = k * .054, b = k * .142, d = Math.abs(b - a), bend = .56 + Math.abs(k) * .014, stop = [2, 4].includes(Math.abs(k)) ? 1.25 + rnd() * .35 : 0;
    for (const s of [1, -1]) {
      add([[a, s * .44], [a, s * bend], [b, s * (bend + d)], [b, s * (stop || 2)]], stop);
      if (!k) { add([[s * .44, 0], [s * 2, 0]]); continue; }
      const far = 1.7 - Math.abs(k) * .112, way = Math.sign(k), end = Math.abs(k) === 3 ? 1.5 : 2, c = .07; // the outer ones turn first, so none cross
      add([[s * .44, a], [s * bend, a], [s * (bend + d), b], [s * (far - c), b], [s * far, b + way * c], [s * far, way * end]], end < 2);
    }
  }
  for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { // small parts in the corners
    boxes.push([x * 1.8, y * .62, .1, .17, .02], [x * 1.8, y * 1.35, .1, .06, .015], [x * 1.8, y * 1.6, .1, .06, .015]);
    add([[x * 1.8, y * .8], [x * 1.8, y * 1.28]]); add([[x * 1.76, y * .44], [x * 1.76, y * .2]], true); add([[x * 1.84, y * .44], [x * 1.84, y * .3]], true);
  }
  return { lines, pads, boxes };
}
let board = null;
export function boardTexture() { // red: how near a trace. green: how far along it. blue: which one. alpha: chips and parts
  if (board) return board; const px = new Uint8Array(N * N * 4), near = new Float32Array(N * N).fill(REACH), { lines, pads, boxes } = layout(), S = N / TILE, at = (v) => (v + TILE / 2) * S - .5;
  for (let i = 3; i < px.length; i += 4) px[i] = 0;
  const put = (o, d, run, id) => { if (d < near[o]) { near[o] = d; px[o * 4 + 1] = Math.min(255, run / LONG * 255); px[o * 4 + 2] = id * 255; } };
  for (const l of lines) { let run = 0; for (let i = 1; i < l.pts.length; i++) {
    const [x0, y0] = l.pts[i - 1], [x1, y1] = l.pts[i], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 1e-5) continue;
    for (let y = Math.max(0, Math.floor(at(Math.min(y0, y1) - REACH))), Y = Math.min(N - 1, Math.ceil(at(Math.max(y0, y1) + REACH))); y <= Y; y++) for (let x = Math.max(0, Math.floor(at(Math.min(x0, x1) - REACH))), X = Math.min(N - 1, Math.ceil(at(Math.max(x0, x1) + REACH))); x <= X; x++) {
      const u = (x + .5) / S - TILE / 2 - x0, v = (y + .5) / S - TILE / 2 - y0, t = Math.min(1, Math.max(0, (u * dx + v * dy) / (L * L))), d = Math.hypot(u - t * dx, v - t * dy); if (d < REACH) put(y * N + x, d, run + t * L, l.id); }
    run += L; } l.run = run; }
  for (const [cx, cy, i] of pads) for (let y = Math.floor(at(cy - .09)); y <= at(cy + .09); y++) for (let x = Math.floor(at(cx - .09)); x <= at(cx + .09); x++) { // a plated hole at the end
    const r = Math.hypot((x + .5) / S - TILE / 2 - cx, (y + .5) / S - TILE / 2 - cy), o = y * N + x; if (r < .02) near[o] = REACH; if (Math.abs(r - .024) < REACH && r > .008) { if (r < .024) near[o] = REACH; put(o, Math.abs(r - .024), lines[i].run, lines[i].id); } }
  for (const [cx, cy, w, h, r] of boxes) for (let y = Math.max(0, Math.floor(at(cy - h - .05))); y <= Math.min(N - 1, at(cy + h + .05)); y++) for (let x = Math.max(0, Math.floor(at(cx - w - .05))); x <= Math.min(N - 1, at(cx + w + .05)); x++) {
    const u = Math.abs((x + .5) / S - TILE / 2 - cx) - w + r, v = Math.abs((y + .5) / S - TILE / 2 - cy) - h + r, d = Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r, o = (y * N + x) * 4 + 3; px[o] = Math.max(px[o], Math.min(255, Math.max(0, 127.5 - d / .05 * 127.5))); }
  for (let o = 0; o < N * N; o++) px[o * 4] = near[o] / REACH * 255;
  board = new THREE.DataTexture(px, N, N, THREE.RGBAFormat); Object.assign(board, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true }); return board;
}
export const circuit = /* glsl */`uniform float uWalk; uniform sampler2D tBoard;
  const float SHEEN=.3, PULSE=.3, TINT=.34, SOFTEST=.02;                          // brightness of the traces | of the light that runs along them | of the colour at the edge | how far out of focus they are there
  const float WIDE=.0082;
  float satin(vec2 uv){
    vec2 p=(uv-.5)*vec2(uAspect,1.); p-=texture2D(tFluid,uv).xy*uLook.z*.6; p*=mix(1.5,1.,smoothstep(.45,1.2,uAspect));
    float edge=smoothstep(.42,1.12,length((uv-.5)*vec2(1.95,1.75))), sharp=1.-edge; // 0: the black middle, behind the words and the pictures. 1: the edge of the screen
    float up=smoothstep(0.,1.,uWalk), rise=clamp(uWalk-1.,0.,1.), go=uAt.y;
    float pitch=mix(-1.5,-.05,up), roll=sin(uTime*.05)*.03*up+rise*.35, yaw=(uAt.x-3.1)*1.2+sin(uTime*.07)*.04;
    p=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*p;
    vec3 o=vec3(0.,mix(1.62,.62,up),mix(.1,-go*.75,up)-uTime*.02*up), d=normalize(vec3(p*1.12,-1.));
    d.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*d.yz; d.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*d.xz;
    float roof=o.y+mix(1.6,.62,up), side=d.y<0.?0.:1.; float t=(d.y<0.?-o.y:roof-o.y)/(abs(d.y)<1e-4?1e-4*sign(d.y+1e-6):d.y); vec3 q=o+d*t; vec2 b=q.xz+side*vec2(2.,1.); // the board above is the same one, moved along
    float fade=exp(-max(t-1.6,0.)*.34); if(t>16.) fade=0.;
    vec2 st=b/4.+.5; vec4 m=texture2D(tBoard,st); const float e=.006; vec2 grad=vec2(texture2D(tBoard,st+vec2(e/4.,0.)).r-m.r,texture2D(tBoard,st+vec2(0.,e/4.)).r-m.r)*.06/e;
    vec2 body=vec2(texture2D(tBoard,st+vec2(e/4.,0.)).a-m.a,texture2D(tBoard,st+vec2(0.,e/4.)).a-m.a);
    float foot=t*.0016/max(abs(d.y),.12), dist=m.r*.06, crisp=smoothstep(WIDE+.0016+foot,WIDE-.0016-foot*.4,dist), wide=WIDE*.55+SOFTEST*edge+foot, line=mix(crisp,exp(-dist*dist/(wide*wide)),smoothstep(0.,.25,edge)), thin=clamp(WIDE*2./(foot+WIDE),0.,1.)*mix(1.,.62,edge);
    vec2 sun=normalize(vec2(-.6,-.8)); float shoulder=smoothstep(.0025,WIDE,dist)*line, lit=max(dot(grad,sun),0.)*shoulder, shade=smoothstep(.03,WIDE,dist)*(1.-line)*max(-dot(grad,sun),0.);
    float pool=.55+.45*sin(b.x*.9+b.y*.6+uTime*.12)*sin(b.y*.7-b.x*.4-uTime*.09);     // a slow, wide light over the black, like satin
    float s=.016+.018*pool; s-=shade*.018*sharp; s+=line*thin*(.05+.055*pool)+lit*.34*sharp; float chip=smoothstep(.5-.04,.5+.04,m.a); s=mix(s,.03+.02*pool,chip); s+=max(dot(body,-sun),0.)*1.1*thin*sharp;
    float id=m.b, run=m.g*2.6, speed=.10+.10*fract(id*7.3), head=fract(uTime*speed+go*.22+id*13.7)*4.2-.2, back=head-run, tail=exp(-max(back,0.)*5.)*smoothstep(-.03,.0,back), on=step(.42,fract(id*31.7));
    float ends=smoothstep(.0,.12,run)*smoothstep(4.,3.4,head+.6), halo=exp(-dist*dist*2600.)*.22; vec3 warm=vec3(1.,.74,.38), hue=fract(id*17.1)<.62?warm:fract(id*17.1)<.76?vec3(1.,.36,.12):fract(id*17.1)<.9?vec3(.32,.5,1.):vec3(.8,.88,1.);
    float light=tail*ends*on*(1.-chip);
    vec2 cc=uv-.5; float r=length(cc*vec2(uAspect,1.)), calm=mix(uLook.w,1.,smoothstep(.12,.62,length(cc*vec2(1.1,1.)))), open=smoothstep(.74,1.,rise);
    gLight=(hue*light*(line*thin*.75+halo)+vec3(1.)*light*line*thin*.3*smoothstep(.1,0.,back))*fade*edge*PULSE*uLook.x*4.;
    vec3 tint=mix(mix(vec3(1.,.42,.1),vec3(1.,.72,.3),uv.y),mix(vec3(.95,.3,.16),vec3(.26,.44,1.),uv.y),smoothstep(.15,.85,uv.x)); // the colours of the chip: amber, orange, red, blue
    gLight+=tint*(line*thin*(.5+.5*pool)+.05)*edge*edge*fade*(1.-chip*.6)*TINT*uLook.x*2.*(1.-open);
    float ahead=(exp(-r*r*26.)*.035*up+exp(-r*r*mix(60.,7.,open))*.2*open)*(.9+.1*sin(uTime*.6));     // the light you are flying towards
    return s*fade*edge*uLook.x*5.*SHEEN+ahead; }`;
