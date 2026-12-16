"use client";

import { useEffect, useRef, useState } from "react";

import { resolveProgress } from "../lib/grid";

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

/**
 * Below the fold the painting is a two-colour ordered dither, cobalt on cream, in
 * big pixels. As it rises the pixels shrink to the screen's own, then the colour
 * comes through until it is the painting itself.
 */
const FRAG = `
precision mediump float;
uniform sampler2D u_img;
uniform vec2 u_res;
uniform float u_p;
uniform float u_dpr;
float b2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float b4(vec2 a) { return b2(0.5 * a) * 0.25 + b2(a); }
float b8(vec2 a) { return b4(0.5 * a) * 0.25 + b2(a); }
void main() {
  float cell = mix(7.0 * u_dpr, 1.0, smoothstep(0.0, 0.8, u_p));
  vec2 grid = floor(gl_FragCoord.xy / cell);
  vec2 uv = (grid * cell + 0.5 * cell) / u_res;
  vec3 c = texture2D(u_img, uv).rgb;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  vec3 cobalt = vec3(0.125, 0.255, 0.831);
  vec3 cream = vec3(0.957, 0.949, 0.957);
  vec3 duo = (l * 1.08 > b8(grid)) ? cream : cobalt;
  vec3 real = texture2D(u_img, gl_FragCoord.xy / u_res).rgb;
  gl_FragColor = vec4(mix(duo, real, smoothstep(0.4, 1.0, u_p)), 1.0);
}
`;

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

/** A painting that turns from blue dither to colour as it scrolls up the screen. Falls back to the plain image. */
export function DitherImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    const c = canvas.current;
    if (!el || !c) return;
    const gl = c.getContext("webgl", {
      antialias: false,
      premultipliedAlpha: false,
    });
    const vs = gl && shader(gl, gl.VERTEX_SHADER, VERT);
    const fs = gl && shader(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl?.createProgram();
    if (!gl || !vs || !fs || !prog) {
      setPlain(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uP = gl.getUniformLocation(prog, "u_p");
    const uDpr = gl.getUniformLocation(prog, "u_dpr");

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let ready = false;
    let p = -1;
    let raf = 0;
    let dpr = 1;

    const draw = () => {
      if (!ready) return;
      gl.uniform2f(uRes, c.width, c.height);
      gl.uniform1f(uP, p);
      gl.uniform1f(uDpr, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = el.getBoundingClientRect();
      c.width = Math.max(1, Math.round(r.width * dpr));
      c.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, c.width, c.height);
      draw();
    };
    const tick = () => {
      raf = 0;
      const next = reduce
        ? 1
        : resolveProgress(el.getBoundingClientRect().top, window.innerHeight);
      if (next !== p) {
        p = next;
        draw();
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      ready = true;
      el.dataset.ready = "";
      resize();
      tick();
    };
    img.onerror = () => setPlain(true);
    img.src = src;

    // Only follow the scroll while the painting is near the screen.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          window.addEventListener("scroll", onScroll, { passive: true });
          onScroll();
        } else window.removeEventListener("scroll", onScroll);
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(el);
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      // Keep the context: in development the effect runs twice on the same canvas.
      img.onload = null;
      img.onerror = null;
    };
  }, [src]);

  return (
    <div ref={wrap} className={`sg-dither ${className ?? ""}`}>
      {plain ? (
        // eslint-disable-next-line @next/next/no-img-element -- the fallback when WebGL is not there
        <img src={src} alt={alt} />
      ) : (
        <canvas ref={canvas} role="img" aria-label={alt} />
      )}
    </div>
  );
}
