"use client";

import { useEffect } from "react";

import { useReducedMotion } from "@/lib/motion";

/** How many cells the soft sheet has, and how far outside the picture it may bulge, in shares of its size. */
const [COLS, ROWS] = [20, 14];
const SPILL = 0.16;
const NODES = (COLS + 1) * (ROWS + 1);
const STEP = 1 / 120;

const VERTEX = `
attribute vec2 aAt; attribute vec2 aUv; attribute float aLight;
varying vec2 vUv; varying float vLight;
void main() { vUv = aUv; vLight = aLight; gl_Position = vec4(aAt, 0.0, 1.0); }`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D uPicture;
varying vec2 vUv; varying float vLight;
void main() { vec4 c = texture2D(uPicture, vUv); gl_FragColor = vec4(c.rgb * vLight, c.a); }`;

type Media = HTMLImageElement | HTMLVideoElement;
const isFilm = (el: Media): el is HTMLVideoElement => el instanceof HTMLVideoElement;
const ready = (el: Media) => (isFilm(el) ? el.readyState >= 2 : el.complete && el.naturalWidth > 0);

/** The part of the file that object-fit: cover shows, as [left, top, width, height] in shares. */
function crop(el: Media, w: number, h: number) {
  const [fw, fh] = isFilm(el) ? [el.videoWidth, el.videoHeight] : [el.naturalWidth, el.naturalHeight];
  const scale = Math.max(w / fw, h / fh);
  const [cw, ch] = [w / scale / fw, h / scale / fh];
  const [px, py] = getComputedStyle(el).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
  return [(1 - cw) * px, (1 - ch) * py, cw, ch];
}

/**
 * One soft sheet for the whole page. While the pointer is on a picture, the sheet lies over it and shows the same
 * thing, on a net of springs: it bulges round the pointer, drags after it, and wobbles back when let go.
 */
class Sheet {
  private readonly canvas = document.createElement("canvas");
  private readonly gl: WebGLRenderingContext | null;
  /** Without WebGL: a plain canvas, and a copy of the picture to cut its cells from. */
  private flat: CanvasRenderingContext2D | null = null;
  private readonly copy = document.createElement("canvas");
  private readonly at = new Float32Array(NODES * 2);
  private readonly speed = new Float32Array(NODES * 2);
  private readonly points = new Float32Array(NODES * 5);
  private host: HTMLElement | null = null;
  private media: Media | null = null;
  private size = { w: 1, h: 1 };
  private pointer = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };
  private raf = 0;
  private last = 0;
  private spare = 0;
  private drawn = false;

  constructor() {
    this.canvas.setAttribute("aria-hidden", "true");
    Object.assign(this.canvas.style, {
      position: "absolute", left: `${-SPILL * 100}%`, top: `${-SPILL * 100}%`,
      width: `${100 + SPILL * 200}%`, height: `${100 + SPILL * 200}%`, maxWidth: "none", pointerEvents: "none",
    });
    const gl = (this.gl = this.canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true }));
    if (!gl) {
      this.flat = this.canvas.getContext("2d");
      return;
    }
    const program = gl.createProgram()!;
    for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    const faces: number[] = [];
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const a = j * (COLS + 1) + i;
        faces.push(a, a + 1, a + COLS + 1, a + 1, a + COLS + 2, a + COLS + 1);
      }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, this.points.byteLength, gl.DYNAMIC_DRAW);
    [["aAt", 2, 0], ["aUv", 2, 8], ["aLight", 1, 16]].forEach(([name, count, from]) => {
      const slot = gl.getAttribLocation(program, name as string);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, count as number, gl.FLOAT, false, 20, from as number);
    });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }

  /** Lays the sheet over a picture, if it has anything to show yet. */
  take(host: HTMLElement, x: number, y: number) {
    if (this.gl ? this.gl.isContextLost() : !this.flat) return;
    if (host !== this.host) {
      const media = host.querySelector<Media>("img, video");
      if (!media || !ready(media)) return;
      this.release();
      this.host = host;
      this.media = media;
      this.size = { w: host.clientWidth, h: host.clientHeight };
      const sharp = Math.min(2, window.devicePixelRatio) * (1 + 2 * SPILL);
      this.canvas.width = Math.round(this.size.w * sharp);
      this.canvas.height = Math.round(this.size.h * sharp);
      this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height);
      [this.copy.width, this.copy.height] = [Math.round(this.size.w), Math.round(this.size.h)];
      this.at.fill(0);
      this.speed.fill(0);
      this.drawn = false;
      if (!isFilm(media)) this.upload();
      host.append(this.canvas);
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
      this.pointer = { x, y, vx: 0, vy: 0, on: 1 };
    }
    this.pointer.on = 1;
    this.move(x, y);
  }

  move(x: number, y: number) {
    const p = this.pointer;
    p.vx += (x - p.x) * 0.5;
    p.vy += (y - p.y) * 0.5;
    p.x = x;
    p.y = y;
  }

  /** The pointer has gone: let it wobble back. */
  leave() {
    this.pointer.on = 0;
  }

  release() {
    cancelAnimationFrame(this.raf);
    this.canvas.remove();
    this.media?.style.removeProperty("opacity");
    this.host = this.media = null;
  }

  dispose() {
    this.release();
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }

  /** Takes the picture as it is now: a film changes with every frame. */
  private upload() {
    const { gl, copy } = this;
    const media = this.media!;
    if (gl) return gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, media);
    const [x, y, w, h] = crop(media, this.size.w, this.size.h);
    const [fw, fh] = isFilm(media) ? [media.videoWidth, media.videoHeight] : [media.naturalWidth, media.naturalHeight];
    const ink = copy.getContext("2d")!;
    ink.clearRect(0, 0, copy.width, copy.height);
    ink.drawImage(media, x * fw, y * fh, w * fw, h * fh, 0, 0, copy.width, copy.height);
  }

  /** Every cell of the net as a small leaning copy of its piece of the picture. */
  private drawFlat(ink: CanvasRenderingContext2D) {
    const { copy, at, size: { w, h } } = this;
    const sharp = this.canvas.width / (w * (1 + 2 * SPILL));
    const [cw, ch] = [copy.width / COLS, copy.height / ROWS];
    const spot = (i: number, j: number) => {
      const n = (j * (COLS + 1) + i) * 2;
      return [((i / COLS) * w + at[n] + SPILL * w) * sharp, ((j / ROWS) * h + at[n + 1] + SPILL * h) * sharp];
    };
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const [[x, y], [rx, ry], [dx, dy]] = [spot(i, j), spot(i + 1, j), spot(i, j + 1)];
        ink.setTransform((rx - x) / cw, (ry - y) / cw, (dx - x) / ch, (dy - y) / ch, x, y);
        // A little over the edge, so that no seam shows.
        const [ow, oh] = [i < COLS - 1 ? 1 : 0, j < ROWS - 1 ? 1 : 0];
        ink.drawImage(copy, i * cw, j * ch, cw + ow, ch + oh, 0, 0, cw + ow, ch + oh);
      }
  }

  private step() {
    const { at, speed, pointer: p, size: { w, h } } = this;
    const reach = 0.34 * Math.min(w, h) + 40;
    const [dx, dy] = [Math.max(-60, Math.min(60, p.vx)), Math.max(-60, Math.min(60, p.vy))];
    p.vx *= 0.93;
    p.vy *= 0.93;
    for (let j = 0; j <= ROWS; j++)
      for (let i = 0; i <= COLS; i++) {
        const n = (j * (COLS + 1) + i) * 2;
        const [rx, ry] = [(i / COLS) * w - p.x, (j / ROWS) * h - p.y];
        const near = Math.exp(-(rx * rx + ry * ry) / (reach * reach)) * p.on;
        // Pushed out from under the pointer, and pulled along by it.
        const want = [near * (rx * 0.24 + dx * 0.9), near * (ry * 0.24 + dy * 0.9)];
        for (const axis of [0, 1]) {
          const k = n + axis;
          const here = at[k];
          const left = i ? at[k - 2] : here;
          const right = i < COLS ? at[k + 2] : here;
          const over = j ? at[k - (COLS + 1) * 2] : here;
          const under = j < ROWS ? at[k + (COLS + 1) * 2] : here;
          speed[k] += ((want[axis] - here) * 210 + (left + right + over + under - 4 * here) * 900 - speed[k] * 7.5) * STEP;
        }
      }
    for (let k = 0; k < at.length; k++) at[k] += speed[k] * STEP;
  }

  private readonly frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const { gl, flat } = this;
    this.spare += Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    for (; this.spare >= STEP; this.spare -= STEP) this.step();

    const { w, h } = this.size;
    const media = this.media!;
    if (isFilm(media) && ready(media)) this.upload();
    const [cx, cy, cw, ch] = crop(media, w, h);
    const [fullW, fullH] = [w * (1 + 2 * SPILL), h * (1 + 2 * SPILL)];
    let busy = this.pointer.on;
    for (let j = 0; j <= ROWS; j++)
      for (let i = 0; i <= COLS; i++) {
        const n = j * (COLS + 1) + i;
        const [ox, oy] = [this.at[n * 2], this.at[n * 2 + 1]];
        busy = Math.max(busy, Math.abs(ox) / 0.3, Math.abs(oy) / 0.3, Math.abs(this.speed[n * 2]) / 6, Math.abs(this.speed[n * 2 + 1]) / 6);
        const [x, y] = [(i / COLS) * w + ox + SPILL * w, (j / ROWS) * h + oy + SPILL * h];
        this.points.set([(x / fullW) * 2 - 1, 1 - (y / fullH) * 2, cx + (i / COLS) * cw, cy + (j / ROWS) * ch, 1 - (ox + oy) * 0.0032], n * 5);
      }
    if (gl) {
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.points);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, COLS * ROWS * 6, gl.UNSIGNED_SHORT, 0);
    } else if (flat) this.drawFlat(flat);
    if (!this.drawn) {
      // Only now is there something to see in its place.
      media.style.opacity = "0";
      this.drawn = true;
    }
    if (busy < 1) this.release();
  };
}

/** Makes every [data-squish] picture soft to the touch. */
export function useSquish() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    let sheet: Sheet | undefined;
    let poke = 0;
    let moved = false;
    const touch = (e: PointerEvent, host: HTMLElement) => {
      const box = host.getBoundingClientRect();
      sheet ??= new Sheet();
      sheet.take(host, e.clientX - box.left, e.clientY - box.top);
    };
    const hostOf = (e: PointerEvent) => (e.target instanceof Element ? e.target.closest<HTMLElement>("[data-squish]") : null);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      moved = true;
      const host = hostOf(e);
      if (host) touch(e, host);
      else sheet?.leave();
    };
    const over = (e: PointerEvent) => {
      // The page scrolling under a pointer at rest.
      if (e.pointerType === "mouse" && moved && !hostOf(e)) sheet?.leave();
    };
    const down = (e: PointerEvent) => {
      const host = hostOf(e);
      if (e.pointerType === "mouse" || !host) return;
      touch(e, host);
      window.clearTimeout(poke);
      poke = window.setTimeout(() => sheet?.leave(), 220);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    window.addEventListener("pointerdown", down);
    return () => {
      window.clearTimeout(poke);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      sheet?.dispose();
    };
  }, [reduced]);
}
