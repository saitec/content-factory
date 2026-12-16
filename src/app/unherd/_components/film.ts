/**
 * Draws the elephant film on a WebGL canvas, and swaps the red studio for another world.
 *
 * Two neighbouring frames are blended so the film stays smooth between them. Past the frame's left and
 * right edges the plain backdrop is stretched out, so the camera can slide sideways without showing an edge.
 *
 * In the black and white worlds the backdrop is replaced. A matte for each frame (white = elephant) says
 * where the backdrop is; where a frame has no matte yet, the backdrop is found by its colour instead. The
 * red light the studio throws on the elephant is taken off, and the new backdrop keeps the old one's soft
 * shading so the figure still stands on a floor.
 */

export type World = { keyed: number; color: [number, number, number]; floor: number };
export type Shot = { img: HTMLImageElement; matte: HTMLImageElement | null };

export const WORLDS = {
  red: { keyed: 0, color: [0.6, 0.1, 0.11], floor: 1 },
  black: { keyed: 1, color: [0.1, 0.095, 0.1], floor: 0.4 },
  white: { keyed: 1, color: [0.955, 0.94, 0.925], floor: 0.8 },
} satisfies Record<string, World>;

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D fa, fb, ma, mb;
uniform float blend, keyed, floorV, hasA, hasB;
uniform vec2 res;
uniform vec4 rect;
uniform vec3 world;

vec3 film(vec2 uv) { return mix(texture2D(fa, uv).rgb, texture2D(fb, uv).rgb, blend); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec2 uv = clamp((px - rect.xy) / rect.zw, 0.0, 1.0);
  vec3 c = film(uv);
  if (keyed > 0.001) {
    float r = max(c.r, 0.001);
    float mx = max(c.g, c.b);
    // 1 for reds and neutrals, 0 for the jacket's pink, which must stay pink.
    float hue = 1.0 - smoothstep(0.10, 0.24, (c.b - c.g) / r);
    float own = 1.0 - smoothstep(0.48, 0.70, (c.r - mx) / r) * hue;
    float a = mix(mix(own, texture2D(ma, uv).r, hasA), mix(own, texture2D(mb, uv).r, hasB), blend);
    vec3 clean = vec3(min(c.r, mix(c.r, mx * 1.12 + 0.01, hue)), c.g, c.b);
    vec2 o = vec2(0.012, 0.02);
    float s = (c.r + film(uv + o).r + film(uv - o).r + film(uv + vec2(o.x, -o.y)).r + film(uv + vec2(-o.x, o.y)).r) / 5.0;
    float shade = pow(clamp(s / 0.55, 0.0, 1.0), 0.5);
    c = mix(c, mix(world * mix(floorV, 1.0, shade), clean, a), keyed);
  }
  gl_FragColor = vec4(c, 1.0);
}`;

export type Film = {
  resize(w: number, h: number, dpr: number): void;
  /** rect is where the frame sits on the canvas, in CSS pixels: x, y, width, height. */
  draw(a: Shot | null, b: Shot | null, blend: number, rect: [number, number, number, number], world: World): void;
  dispose(): void;
};

const KEEP = 28;

function glFilm(canvas: HTMLCanvasElement, gl: WebGLRenderingContext): Film {
  let dpr = 1;
  let prog: WebGLProgram | null = null;
  let u: Record<string, WebGLUniformLocation | null> = {};
  let textures = new Map<HTMLImageElement, { tex: WebGLTexture; used: number }>();
  let clock = 0;
  let lost = false;

  const setup = () => {
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    u = {};
    for (const n of ["fa", "fb", "ma", "mb", "blend", "keyed", "floorV", "hasA", "hasB", "res", "rect", "world"]) u[n] = gl.getUniformLocation(prog, n);
    ["fa", "fb", "ma", "mb"].forEach((n, i) => gl.uniform1i(u[n], i));
    textures = new Map();
  };

  const texture = (img: HTMLImageElement) => {
    let t = textures.get(img);
    if (!t) {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      t = { tex, used: ++clock };
      textures.set(img, t);
      if (textures.size > KEEP) {
        const [oldest] = [...textures].sort((p, q) => p[1].used - q[1].used)[0];
        gl.deleteTexture(textures.get(oldest)!.tex);
        textures.delete(oldest);
      }
    }
    t.used = ++clock;
    return t.tex;
  };

  const bind = (unit: number, img: HTMLImageElement | null | undefined) => {
    if (!img) return 0;
    const tex = texture(img);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    return 1;
  };

  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  const onBack = () => {
    lost = false;
    setup();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onBack);
  setup();

  return {
    resize(w, h, d) {
      dpr = d;
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(a, b, blend, rect, world) {
      if (lost || !a) return;
      const second = b ?? a;
      // Each bind may make a texture, which leaves it bound to the active unit, so bind all four last.
      texture(a.img);
      texture(second.img);
      if (a.matte) texture(a.matte);
      if (second.matte) texture(second.matte);
      bind(0, a.img);
      bind(1, second.img);
      gl.uniform1f(u.hasA, bind(2, a.matte));
      gl.uniform1f(u.hasB, bind(3, second.matte));
      gl.uniform1f(u.blend, b ? blend : 0);
      gl.uniform1f(u.keyed, world.keyed);
      gl.uniform1f(u.floorV, world.floor);
      gl.uniform3f(u.world, world.color[0], world.color[1], world.color[2]);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform4f(u.rect, rect[0] * dpr, rect[1] * dpr, rect[2] * dpr, rect[3] * dpr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onBack);
      for (const t of textures.values()) gl.deleteTexture(t.tex);
      textures.clear();
    },
  };
}

/** Without WebGL the film still plays, in the red world only. */
function plainFilm(canvas: HTMLCanvasElement): Film {
  const g = canvas.getContext("2d", { alpha: false });
  let dpr = 1;
  return {
    resize(w, h, d) {
      dpr = d;
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    },
    draw(a, b, blend, rect) {
      if (!g || !a) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "#1a0405";
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.globalAlpha = 1;
      g.drawImage(a.img, rect[0], rect[1], rect[2], rect[3]);
      if (b) {
        g.globalAlpha = blend;
        g.drawImage(b.img, rect[0], rect[1], rect[2], rect[3]);
      }
    },
    dispose() {},
  };
}

export function createFilm(canvas: HTMLCanvasElement): Film {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  return gl ? glFilm(canvas, gl) : plainFilm(canvas);
}
