'use client';

import { useEffect, useRef } from 'react';

import { useReducedMotion } from '@/lib/motion';

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

/**
 * Thin film on pearl: slow noise sets how thick the film is at each point,
 * and the thickness picks the colour, the way oil or a soap bubble does,
 * laid lightly over near-white so it reads as a sheen, never a fire. It
 * melts into the paper at the bottom.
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
  float film = b*2.4 + uv.x*.35 + uv.y*.5 + t*.015;
  vec3 iri = .5 + .5*cos(6.2832*(film + vec3(0., .33, .67)));
  vec3 pearl = vec3(.988, .984, .976);
  float sheen = smoothstep(.3, .8, b);
  vec3 col = mix(pearl, iri, .1 + .17*sheen);
  col += .04 * smoothstep(.62, .9, b);
  vec3 paper = vec3(.984, .980, .969);
  col = mix(col, paper, smoothstep(.34, 0., uv.y));
  gl_FragColor = vec4(col, 1.);
}`;

/** The hero's iridescent sheen. Under reduced motion it stays still; without WebGL the CSS behind it shows. */
export function Iridescence() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const c = canvas.current;
    const gl = c?.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!c || !gl) return;
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, 'r');
    const uT = gl.getUniformLocation(prog, 't');

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(uR, c.width, c.height);
    };
    const t0 = performance.now();
    const draw = (now: number) => {
      gl.uniform1f(uT, still ? 12 : (now - t0) / 1000 + 12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let raf = 0;
    let on = false;
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (on && !still) raf = requestAnimationFrame(loop);
    });
    const onResize = () => {
      size();
      draw(performance.now());
    };
    size();
    draw(t0);
    c.setAttribute('data-ready', '');
    io.observe(c);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [still]);

  return <canvas ref={canvas} className="sp-iri" aria-hidden="true" />;
}
