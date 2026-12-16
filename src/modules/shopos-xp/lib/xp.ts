/**
 * The maths behind the experience, kept apart from Three.js so it can be tested:
 * page scroll → a time along the camera path → which paintings are out, and how
 * the side text fades at the edges of its window. Same model as the reference:
 * progress = scroll ÷ text height, camera time = progress × the length of the path.
 */

export type Vec3 = [number, number, number];

/** Length of the camera path, in the same time units as each painting's `startAt`. */
export const T_END = 42;
/** World units the camera walks per unit of time. */
export const SPEED = 1.25;
/** How far right of the camera, and how deep, it looks: paintings sit centre-right, clear of the text. */
export const LOOK_AHEAD = 2.6;
export const LOOK_DEPTH = 8;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function scrollProgress(scrollY: number, textHeight: number): number {
  if (textHeight <= 0) return 0;
  return clamp01(scrollY / textHeight);
}

/**
 * Scroll → camera time through anchor points (scroll y, time), straight between them, so each
 * stanza of the side text arrives with its painting however long the stanzas are. Anchors are
 * taken in order; one that would run backwards in scroll or in time is skipped.
 */
export function storyTime(y: number, anchors: [number, number][]): number {
  const pts: [number, number][] = [];
  for (const a of anchors) {
    const last = pts[pts.length - 1];
    if (!last || (a[0] > last[0] && a[1] >= last[1])) pts.push(a);
  }
  if (pts.length === 0) return 0;
  if (y <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [y1, t1] = pts[i];
    if (y <= y1) {
      const [y0, t0] = pts[i - 1];
      return t0 + ((y - y0) / (y1 - y0)) * (t1 - t0);
    }
  }
  return pts[pts.length - 1][1];
}

/** How far back the camera stands: a fixed distance on wide screens, further back on narrow ones. */
function standBack(aspect: number): number {
  // Keep ~4.6 world units either side of the centre in view (fov 50 → tan 25° ≈ 0.466).
  return Math.min(16, Math.max(7, 4.6 / (0.466 * aspect)));
}

export function cameraAt(t: number, aspect: number): { pos: Vec3; look: Vec3 } {
  const x = SPEED * t - 1.5;
  const y = 2.1 + 0.12 * Math.sin(t * 0.35);
  const z = standBack(aspect) + 0.5 * Math.sin(t * 0.22);
  return { pos: [x, y, z], look: [x + LOOK_AHEAD, 1.05, z - LOOK_DEPTH] };
}

/** Camera time at which a painting at world x sits in the middle of the view. */
export function centredAt(x: number): number {
  return (x - LOOK_AHEAD + 1.5) / SPEED;
}

export function isShown(t: number, startAt: number, endAt: number): boolean {
  return t >= startAt && t < endAt;
}

/** One layer of the watercolour reveal: 0 before `start`, 1 after `start + length`. */
export function layer(reveal: number, start: number, length: number): number {
  return clamp01((reveal - start) / length);
}

/** Opacity and blur (px) of a line of side text at `y`, in a window from `top` of height `h`. */
export function lineFade(y: number, top: number, h: number, edge: number): { opacity: number; blur: number } {
  const d = Math.min(y - top, top + h - y);
  const f = clamp01(d / edge);
  if (f >= 1) return { opacity: 1, blur: 0 };
  return { opacity: f * f * (3 - 2 * f), blur: Math.round((1 - f) * 80) / 10 };
}

/** 0 while the text is still scrolling; then 0 → 1 over half a screen as the page below arrives. */
export function fogAmount(scrollY: number, textHeight: number, viewportHeight: number): number {
  return clamp01((scrollY - textHeight) / (0.45 * viewportHeight));
}
