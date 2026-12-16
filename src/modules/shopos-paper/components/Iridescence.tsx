'use client';

import { useEffect, useRef } from 'react';

import { useReducedMotion } from '@/lib/motion';

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

/**
 * A soft blue sky with white clouds drifting across it, a faint pearly
 * sheen where the clouds are thickest, melting into the white paper at the
 * bottom of the screen.
 */
const FRAG = `precision mediump float;
uniform vec2 r; uniform float t;
float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 q){ float a = .5, s = 0.; for (int k = 0; k < 4; k++){ s += a*n(q); q *= 2.03; a *= .5; } return s; }
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  vec2 q = uv * vec2(r.x / r.y, 1.) * 1.3;
  float a = fbm(q + vec2(t*.025, -t*.018));
  float b = fbm(q*1.6 + a*1.8 + vec2(-t*.03, t*.02));
  // Sky: a deeper blue up top, paler towards the horizon.
  vec3 top = vec3(.36, .58, .93), low = vec3(.78, .87, .98);
  vec3 col = mix(low, top, smoothstep(.15, 1., uv.y));
  // Clouds: soft white where the noise is thick.
  float cloud = smoothstep(.42, .78, b + .12*a);
  col = mix(col, vec3(1.), cloud*.92);
  // A faint pearl at the clouds' edges.
  float film = b*2.4 + uv.x*.35 + t*.015;
  col += .03 * cloud * (1. - cloud) * 4. * vec3(.5 + .5*cos(6.2832*(film + vec3(0., .33, .67))));
  // Into the paper at the bottom.
  col = mix(col, vec3(1.), smoothstep(.36, 0., uv.y));
  gl_FragColor = vec4(col, 1.);
}`;

/**
 * The hero's sky. It fades away as the hero scrolls off, so the paper
 * below is white. Under reduced motion it stays still; without WebGL the
 * CSS sky behind it shows.
 */
export function Iridescence() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const c = canvas.current;
    const gl = c?.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!c || !gl) return;

    let raf = 0;
    let on = false;
    let gpu: { prog: WebGLProgram; shaders: WebGLShader[]; buf: WebGLBuffer; uR: WebGLUniformLocation | null; uT: WebGLUniformLocation | null } | null =
      null;
    const t0 = performance.now();

    const release = () => {
      if (!gpu) return;
      gpu.shaders.forEach((sh) => gl.deleteShader(sh));
      gl.deleteProgram(gpu.prog);
      gl.deleteBuffer(gpu.buf);
      gpu = null;
    };
    // Everything the GPU holds, built again after a lost context comes back.
    const setup = () => {
      if (gl.isContextLost()) return false;
      const make = (type: number, src: string) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      };
      const vs = make(gl.VERTEX_SHADER, VERT);
      const fs = make(gl.FRAGMENT_SHADER, FRAG);
      const prog = gl.createProgram();
      const buf = gl.createBuffer();
      if (!vs || !fs || !prog || !buf) return false;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gpu = { prog, shaders: [vs, fs], buf, uR: null, uT: null };
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        release();
        return false;
      }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gpu.uR = gl.getUniformLocation(prog, 'r');
      gpu.uT = gl.getUniformLocation(prog, 't');
      return true;
    };
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      if (!gpu) return;
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(gpu.uR, c.width, c.height);
    };
    const draw = (now: number) => {
      if (!gpu) return;
      gl.uniform1f(gpu.uT, still ? 12 : (now - t0) / 1000 + 12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (on && !still && gpu) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!setup()) return;
      size();
      draw(performance.now());
      c.setAttribute('data-ready', '');
      run();
    };
    // A lost context shows the CSS pearl behind until it is given back.
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      gpu = null;
      c.removeAttribute('data-ready');
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      run();
    });
    const onResize = () => {
      size();
      draw(performance.now());
    };

    // The sky fades as the hero scrolls away; the hero's own CSS sky goes with it.
    const hero = c.parentElement;
    const fade = () => {
      const h = hero?.offsetHeight || window.innerHeight;
      const k = Math.min(Math.max(window.scrollY / (h * 0.85), 0), 1);
      hero?.style.setProperty('--sky', (1 - k).toFixed(3));
    };

    start();
    fade();
    window.addEventListener('scroll', fade, { passive: true });
    io.observe(c);
    window.addEventListener('resize', onResize);
    c.addEventListener('webglcontextlost', onLost);
    c.addEventListener('webglcontextrestored', start);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', fade);
      c.removeEventListener('webglcontextlost', onLost);
      c.removeEventListener('webglcontextrestored', start);
      release();
    };
  }, [still]);

  return <canvas ref={canvas} className="sp-iri" aria-hidden="true" />;
}
