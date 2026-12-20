"use client";

import { useEffect, useRef } from "react";
import { tone } from "../light";

/**
 * Our mark as a living thing. A small fragment shader draws the ShopOS mark as white glass: a
 * rounded bevel that catches light, a highlight, and colour only where the light falls, on the bevel
 * and in the glow round it, turning slowly through the tones in light.ts. It breathes, sheds a drop
 * now and then, reaches toward the pointer, and every so often melts into seven drops that circle
 * and gather back into the mark.
 *
 * One pointer listener and one frame loop serve every orb on the page, and only orbs on screen
 * are drawn. Without WebGL, or before it starts, the plain mark shows (see .sgi-orb::before).
 */

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uLook; uniform float uNear; uniform float uLight; uniform float uZoom; uniform vec3 uA; uniform vec3 uB;
const float TAU = 6.28318530718;
const float R = 0.56;

float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h*h*k*0.25; }
vec3 sat(vec3 c, float k){ return max(mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, k), 0.0); }
float hash(float n){ return fract(sin(n*91.7 + 13.1)*43758.5453); }

// The ShopOS mark, in units of its own radius, y pointing down, measured off the brand vector:
// seven rays of a sun, and a soft-cornered arrow rising into the place of the eighth.
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
// A wedge opening downward from (0, top), its sides at x = y/2.
float wedge(vec2 q, float top){
  vec2 w = vec2(abs(q.x), q.y - top);
  return dot(w, vec2(0.4472, 0.8944)) < 0.0 ? length(w) : dot(w, vec2(0.8944, -0.4472));
}
float markSD(vec2 q){
  float body = 1e5;
  for(int i = 0; i < 8; i++){
    if(i == 2) continue;
    float a = float(i)*TAU/8.0;
    vec2 dir = vec2(cos(a), sin(a));
    float along = dot(q, dir);
    float across = abs(q.x*dir.y - q.y*dir.x);
    body = min(body, max(across - 0.1837, -along - 0.2));
  }
  body = smax(body, length(q) - 1.0, 0.035);
  // The arrow and the gap around it share one centre, so the gap is the arrow grown by its width.
  float w = wedge(q, 0.3208);
  body = smax(body, 0.184 - w, 0.05);
  float arrow = smax(w - 0.077, q.y - 1.213, 0.11);
  arrow = smax(arrow, (q.y - 0.99 - sqrt(q.x*q.x + 0.0016)*0.54)*0.88, 0.07);
  return min(body, arrow);
}

float meltAt(float t){
  float c = mod(t, 16.0);
  return smoothstep(9.0, 10.4, c)*(1.0 - smoothstep(14.0, 15.6, c));
}

float field(vec2 p, float t){
  // As it is brought up close in the world model it opens into its drops.
  float melt = max(meltAt(t), smoothstep(0.12, 0.7, uZoom));
  float breathe = 1.0 + 0.018*sin(t*1.3);
  vec2 c = vec2(0.0, 0.1*R) + uLook*0.035*(1.0 - melt);
  vec2 q = (p - c)/(R*breathe); q.y = -q.y;
  float dm = markSD(q)*R*breathe;

  float dd = 1e5;
  for(int i = 0; i < 7; i++){
    float fi = float(i);
    float a = fi/7.0*TAU + t*0.5 + 0.6*sin(t*0.4 + fi);
    float rad = R*(0.6 + 0.3*sin(t*1.1 + fi*2.4))*(1.0 + 0.55*uZoom);
    float r = R*(0.2 + 0.05*sin(t*1.7 + fi*1.9));
    dd = smin(dd, length(p - vec2(0.0, 0.02) - rad*vec2(cos(a), sin(a))) - r, 0.11);
  }
  float d = mix(dm, dd, melt);

  // A drop leaves one of the upper rays, swings round and is taken back.
  float k = floor(t/4.5), u = fract(t/4.5);
  float sa = floor(hash(k)*5.0)*TAU/8.0 + 0.9*u;
  float lift = sin(3.14159265*u);
  vec2 drop = c + R*(0.9 + 0.32*lift)*vec2(cos(sa), sin(sa));
  d = smin(d, length(p - drop) - R*0.14*sqrt(lift) + 0.3*(1.0 - smoothstep(0.0, 0.15, lift)) + melt, 0.08);

  // And the ink reaches for the pointer when it is near.
  float ll = length(uLook);
  if(ll > 0.001){
    vec2 reach = c + (uLook/ll)*R*(0.95 + 0.22*uNear);
    d = smin(d, length(p - reach) - R*0.17*uNear + 0.3*(1.0 - smoothstep(0.0, 0.15, uNear)), 0.1);
  }
  return d;
}

void main(){
  float m = min(uRes.x, uRes.y);
  vec2 p = (2.0*gl_FragCoord.xy - uRes)/m;
  float t = uTime;
  float sd = field(p, t);
  vec2 g = vec2(field(p + vec2(0.014, 0.0), t), field(p + vec2(0.0, 0.014), t)) - sd;
  g /= max(length(g), 1e-5);
  float aa = 2.5/m;
  float inside = smoothstep(aa, -aa, sd);

  // The glass: how deep we are in the shape gives a rounded bevel, and the bevel gives a normal.
  float h = clamp(-sd/(R*0.15), 0.0, 1.0);
  float z = sqrt(max(0.0, 1.0 - (1.0 - h)*(1.0 - h)));
  vec3 N = normalize(vec3(g*sqrt(max(0.0, 1.0 - z*z)), z + 1e-4));
  float fres = pow(1.0 - z, 2.2);
  float cloud = 0.5 + 0.5*sin(p.x*2.6 + p.y*1.9 + t*0.35 + 2.0*sin(p.y*2.2 - t*0.21));
  float ang = atan(p.y, p.x);
  vec3 A = sat(uA, 1.6), B = sat(uB, 1.6);

  // White glass. Colour is only light, caught on the bevel and turning slowly.
  vec3 glass = mix(vec3(0.78, 0.78, 0.82), vec3(0.975, 0.975, 0.985), z) + (0.01 + 0.03*cloud)*z;
  vec3 irid = mix(A, B, 0.5 + 0.5*sin(ang + fres*3.0 + cloud*1.6 + t*0.3));
  glass = mix(glass, irid*mix(irid, vec3(1.0), uLight), fres*0.62);
  float spec = pow(max(dot(reflect(-normalize(vec3(-0.5, 0.6, 0.75)), N), vec3(0.0, 0.0, 1.0)), 0.0), 28.0);
  glass += spec*0.6;

  // And the light it throws round itself: close and deep on paper, wide and soft in the dark.
  vec3 lit = mix(A, B, 0.5 + 0.5*sin(ang + t*0.35));
  lit = mix(lit*lit, lit, uLight);
  float fade = smoothstep(1.0, 0.72, length(p));
  float glow = exp(-max(sd, 0.0)*mix(mix(11.0, 6.5, uLight), 2.6, uZoom))*(mix(0.8, 0.6, uLight) + 0.3*uZoom)*(0.85 + 0.15*sin(t*0.9))*fade;

  float alpha = inside + (1.0 - inside)*glow;
  vec3 v = inside*glass + (1.0 - inside)*glow*lit;
  gl_FragColor = vec4(clamp(v, 0.0, alpha), alpha);
}`;

type Live = {
  el: HTMLElement;
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  uRes: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uLook: WebGLUniformLocation | null;
  uNear: WebGLUniformLocation | null;
  uZoom: WebGLUniformLocation | null;
  uLight: WebGLUniformLocation | null;
  uA: WebGLUniformLocation | null;
  uB: WebGLUniformLocation | null;
  seen: boolean;
  light: number;
  lx: number;
  ly: number;
  near: number;
};

const orbs = new Set<Live>();
const MAX = 720;
let bound = false;
let px = -1e5;
let py = -1e5;
let raf = 0;
let still = false;
let watcher: IntersectionObserver | null = null;

function draw(o: Live, now: number) {
  const r = o.el.getBoundingClientRect();
  if (!r.width) return;
  const side = Math.min(MAX, Math.round(r.width * 1.5 * Math.min(devicePixelRatio || 1, 2)));
  if (o.canvas.width !== side) {
    o.canvas.width = o.canvas.height = side;
    o.gl.viewport(0, 0, side, side);
  }
  const dx = px - (r.left + r.width / 2);
  const dy = py - (r.top + r.height / 2);
  const far = Math.hypot(dx, dy) || 1;
  const pull = Math.min(1, far / (r.width * 2.2));
  const near = Math.max(0, 1 - far / (r.width * 2.6));
  o.lx += ((dx / far) * pull - o.lx) * 0.08;
  o.ly += ((-dy / far) * pull - o.ly) * 0.08;
  o.near += (near - o.near) * 0.08;
  const gl = o.gl;
  gl.uniform2f(o.uRes, side, side);
  gl.uniform1f(o.uTime, still ? 2 : now / 1000);
  gl.uniform2f(o.uLook, still ? 0 : o.lx, still ? 0 : o.ly);
  gl.uniform1f(o.uNear, still ? 0 : o.near);
  gl.uniform1f(o.uZoom, Math.max(0, Math.min(1, (r.width - 280) / 640)));
  gl.uniform1f(o.uLight, o.light);
  gl.uniform3fv(o.uA, tone(still ? 2 : now / 1000));
  gl.uniform3fv(o.uB, tone(still ? 2 : now / 1000, 2.5));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function frame(now: number) {
  raf = 0;
  let any = false;
  for (const o of orbs) {
    if (!o.seen) continue;
    any = true;
    draw(o, now);
  }
  if (any && !still && !document.hidden) raf = requestAnimationFrame(frame);
}

function wake() {
  if (!raf) raf = requestAnimationFrame(frame);
}

function bind() {
  if (bound) return;
  bound = true;
  still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.addEventListener(
    "pointermove",
    (e) => {
      px = e.clientX;
      py = e.clientY;
    },
    { passive: true },
  );
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("resize", wake, { passive: true });
  watcher = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        for (const o of orbs) {
          if (o.el !== e.target) continue;
          o.seen = e.isIntersecting;
          // White ink where the words round it are white.
          const rgb = getComputedStyle(o.el).color.match(/[\d.]+/g);
          o.light = rgb && +rgb[0] + +rgb[1] + +rgb[2] > 384 ? 1 : 0;
        }
      }
      wake();
    },
    { rootMargin: "120px" },
  );
}

function start(el: HTMLElement, canvas: HTMLCanvasElement): Live | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  return { el, canvas, gl, uRes: u("uRes"), uTime: u("uTime"), uLook: u("uLook"), uNear: u("uNear"), uZoom: u("uZoom"), uLight: u("uLight"), uA: u("uA"), uB: u("uB"), seen: false, light: 0, lx: 0, ly: 0, near: 0 };
}

export function Orb({ className = "", label }: { className?: string; label?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const o = start(el, cv);
    if (!o) return;
    bind();
    orbs.add(o);
    el.dataset.live = "";
    watcher?.observe(el);
    const lost = (e: Event) => {
      e.preventDefault();
      orbs.delete(o);
      delete el.dataset.live;
    };
    cv.addEventListener("webglcontextlost", lost);
    return () => {
      cv.removeEventListener("webglcontextlost", lost);
      watcher?.unobserve(el);
      orbs.delete(o);
      delete el.dataset.live;
    };
  }, []);
  return (
    <span ref={ref} className={`sgi-orb ${className}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <canvas ref={canvas} />
    </span>
  );
}
