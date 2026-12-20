"use client";

import { useEffect, useRef } from "react";

/** The tree's shade: three sets of leaves one above another, drawn by scripts/leaf-shadow.py. */
const LEAVES = "/images/shopos-grid/leaves.webp";
/** How tall the light is drawn, then blown up: all of it is soft. */
const TALL = 430;

const FRAG = `
precision highp float;
uniform vec2 r;
uniform float t;
uniform float wind;
uniform float late;
uniform sampler2D tree;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// The shade of one set. p is in screen heights from the middle; each set swings on its own beat, the
// nearer ones further, and its leaves tremble a little on top.
float shade(vec2 p,float k,float far){
  vec2 q=p;
  q+=far*(.5+wind)*vec2(sin(t*.52+k*2.1+p.y*2.2),cos(t*.41+k*1.3+p.x*1.9));
  q+=.0035*(.6+wind*2.)*vec2(sin(t*1.5+p.y*13.+k*4.),sin(t*1.8+p.x*11.+k*2.));
  q+=late*vec2(.05,-.035)*(.6+k*.3);
  // Held to the height of the screen, or to its width when that is the longer way.
  float fit=max(1.,r.x/r.y/1.7778)*1.14;
  q=q/fit/vec2(1.7778,1.)+vec2(mix(.36,.5,smoothstep(.6,1.4,r.x/r.y)),.5);
  q=clamp(q,vec2(.002),vec2(.998));
  return texture2D(tree,vec2(q.x,(q.y+k)/3.)).r;
}
void main(){
  vec2 p=vec2((gl_FragCoord.x-r.x*.5)/r.y,.5-gl_FragCoord.y/r.y);
  float lit=(1.-shade(p,0.,.014))*(1.-shade(p,1.,.019))*(1.-shade(p,2.,.026));
  lit=mix(lit,smoothstep(0.,1.,lit),.6);
  vec3 sun=mix(vec3(1.),vec3(1.,.985,.94),late);
  vec3 dark=mix(vec3(.855,.84,.815),vec3(.875,.83,.765),late);
  gl_FragColor=vec4(mix(dark,sun,lit)+(h(gl_FragCoord.xy)-.5)/200.,1.);
}`;

function light(canvas: HTMLCanvasElement, tree: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, tree);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const [R, T, WIND, LATE] = ["r", "t", "wind", "late"].map((n) => gl.getUniformLocation(prog, n));
  /** Draws the light at a moment: `time` in seconds, `wind` 0 to 1, `sun` 0 early to 1 late. */
  return (time: number, wind: number, sun: number) => {
    const w = Math.max(1, Math.round((TALL * canvas.clientWidth) / Math.max(1, canvas.clientHeight)));
    if (canvas.width !== w || canvas.height !== TALL) {
      canvas.width = w;
      canvas.height = TALL;
    }
    gl.viewport(0, 0, w, TALL);
    gl.uniform2f(R, w, TALL);
    gl.uniform1f(T, time);
    gl.uniform1f(WIND, wind);
    gl.uniform1f(LATE, sun);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/**
 * Sunshine on the wall behind the hero: the soft shade of a tree moving in a light wind, over the
 * whole screen and laid over whatever colour it is (after Dia's site; the tree is our own). When
 * `late` turns on a gust goes through it and the sun moves on and warms. Someone who asked for less
 * motion sees it still.
 */
export function Sunshine({ late }: { late: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef(late);
  const nudge = useRef(() => {});

  useEffect(() => {
    if (want.current === late) return;
    want.current = late;
    nudge.current();
  }, [late]);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tree = new Image();
    let end = () => {};
    const start = () => {
      const draw = light(c, tree);
      if (!draw) return;
      let raf = 0;
      let then = 0;
      let time = 8;
      let wind = 0;
      let sun = want.current ? 1 : 0;
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        // Thirty a second is plenty for something this slow.
        if (now - then < 30) return;
        const dt = Math.min(0.1, (now - then) / 1000);
        then = now;
        wind *= Math.exp(-dt * 0.9);
        sun += ((want.current ? 1 : 0) - sun) * (1 - Math.exp(-dt * 2.2));
        // The wind hurries the leaves along as well as throwing them wider.
        time += dt * (1 + wind * 1.4);
        draw(time, wind, sun);
      };
      const still = () => draw(time, 0, want.current ? 1 : 0);
      nudge.current = () => {
        wind = 1;
        if (calm) still();
      };
      still();
      c.dataset.on = "";
      if (calm) {
        window.addEventListener("resize", still);
        end = () => window.removeEventListener("resize", still);
        return;
      }
      const io = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        then = performance.now();
        if (e.isIntersecting) raf = requestAnimationFrame(tick);
      });
      io.observe(c);
      end = () => {
        io.disconnect();
        cancelAnimationFrame(raf);
      };
    };
    tree.onload = start;
    tree.src = LEAVES;
    return () => {
      tree.onload = null;
      end();
    };
  }, []);

  return <canvas ref={canvas} className="sgb-sun" aria-hidden />;
}
