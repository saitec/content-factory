/**
 * Draws the elephant film on a canvas: still frames and the walking video, each as a layer with its own
 * place on screen and its own strength, so one can dissolve into the next.
 *
 * Past a layer's left and right edges the plain studio backdrop is stretched out, so the camera can slide
 * sideways, or show a tall video on a wide screen, without showing an edge.
 */

export type Source = HTMLImageElement | HTMLVideoElement;
/** rect is x, y, width, height in CSS pixels; alpha is how strongly the layer shows (0 to 1). */
export type Layer = { src: Source; rect: [number, number, number, number]; alpha: number };

export type Film = {
  resize(w: number, h: number, dpr: number): void;
  /** Layers are drawn in order, the first at the back. */
  draw(layers: Layer[]): void;
};

export const sizeOf = (s: Source): [number, number] =>
  s instanceof HTMLVideoElement ? [s.videoWidth, s.videoHeight] : [s.naturalWidth, s.naturalHeight];

/** The strip at a layer's edge that is stretched to fill the rest of the screen, in source pixels. */
const EDGE = 2;

export function createFilm(canvas: HTMLCanvasElement): Film {
  const g = canvas.getContext("2d", { alpha: false });
  let W = 0;
  let dpr = 1;
  return {
    resize(w, h, d) {
      W = w;
      dpr = d;
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    },
    draw(layers) {
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const { src, rect, alpha } of layers) {
        const [sw, sh] = sizeOf(src);
        if (!sw || alpha <= 0) continue;
        const [x, y, w, h] = rect;
        g.globalAlpha = Math.min(1, alpha);
        g.drawImage(src, x, y, w, h);
        if (x > 0) g.drawImage(src, 0, 0, EDGE, sh, 0, y, x + 1, h);
        if (x + w < W) g.drawImage(src, sw - EDGE, 0, EDGE, sh, x + w - 1, y, W - x - w + 1, h);
      }
      g.globalAlpha = 1;
    },
  };
}
