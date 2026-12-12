/**
 * The film's last frame as a 3D still: each pixel is pushed by a depth map (film/depth.png: the pink
 * sheep and the big sheep at the edges near, the flock falling away behind, the grass nearest at the
 * bottom), so the picture turns with the pointer and dollies in with the scroll like a real scene.
 *
 * It draws with the same cover-and-zoom-around-the-focus maths as the film canvas, so swapping one for
 * the other at the last frame shows no jump.
 */

const VERT = /* glsl */ `
  attribute vec2 a;
  varying vec2 vUv;
  void main() {
    vUv = a * 0.5 + 0.5;
    gl_Position = vec4(a, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uImg;
  uniform sampler2D uDepth;
  uniform vec2 uRes;
  uniform vec2 uSize;
  uniform vec2 uFocus;
  uniform float uZoom;
  uniform vec2 uLook;
  uniform float uDolly;
  varying vec2 vUv;
  void main() {
    // Screen to picture, as the 2D canvas covers and zooms around the focus.
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
    float s1 = max(uRes.x / uSize.x, uRes.y / uSize.y);
    vec2 f = (uRes - uSize * s1) * 0.5 + uFocus * uSize * s1;
    vec2 uv = (px - (f - uFocus * uSize * s1 * uZoom)) / (uSize * s1 * uZoom);
    // Two passes: find the depth here, then look it up again where the push lands.
    vec2 q = uv;
    for (int i = 0; i < 2; i++) {
      float d = texture2D(uDepth, q).r;
      vec2 push = -uLook * (d - 0.42) * vec2(0.022, 0.014);
      // Near things come toward us faster than far ones as the scroll dollies in.
      vec2 dolly = (uv - uFocus) * (-uDolly * d * 0.07);
      q = uv + push + dolly;
    }
    gl_FragColor = vec4(texture2D(uImg, clamp(q, 0.001, 0.999)).rgb, 1.0);
  }
`;

export type DepthStill = {
  resize: (w: number, h: number, dpr: number) => void;
  render: (o: { zoom: number; look: [number, number]; dolly: number }) => void;
  dispose: () => void;
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.src = src;
    img.decode().then(() => resolve(img), reject);
  });

export async function createDepthStill(
  canvas: HTMLCanvasElement,
  src: string,
  depthSrc: string,
  focus: { x: number; y: number },
): Promise<DepthStill | null> {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return null;
  const [img, depth] = await Promise.all([loadImage(src), loadImage(depthSrc)]).catch(() => [null, null]);
  if (!img || !depth) return null;

  const shader = (type: number, code: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    return sh;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  const texture = (unit: number, source: HTMLImageElement) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    return t;
  };
  const tImg = texture(0, img);
  const tDepth = texture(1, depth);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform1i(u("uImg"), 0);
  gl.uniform1i(u("uDepth"), 1);
  gl.uniform2f(u("uSize"), img.naturalWidth, img.naturalHeight);
  gl.uniform2f(u("uFocus"), focus.x, focus.y);
  const uRes = u("uRes");
  const uZoom = u("uZoom");
  const uLook = u("uLook");
  const uDolly = u("uDolly");

  return {
    resize(w, h, dpr) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, w, h);
    },
    render({ zoom, look, dolly }) {
      gl.uniform1f(uZoom, zoom);
      gl.uniform2f(uLook, look[0], look[1]);
      gl.uniform1f(uDolly, dolly);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.deleteTexture(tImg);
      gl.deleteTexture(tDepth);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}
