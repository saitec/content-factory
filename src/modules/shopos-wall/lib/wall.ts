/**
 * The arithmetic of the wall: how far down the pinned section the reader is,
 * where that puts the camera, and how much of each painting is painted.
 * World units are wall-heights: the painted band runs from y = -0.5 to 0.5.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** 0 → 1 as the section's top travels from the viewport top to (height − viewport) above it. */
export function wallProgress(sectionTop: number, sectionHeight: number, viewportHeight: number): number {
  const travel = sectionHeight - viewportHeight;
  if (travel <= 0) return 0;
  return clamp01(-sectionTop / travel);
}

/** Camera centre so the view never leaves the wall: [w/2, length − w/2]. */
export function cameraX(progress: number, length: number, viewWidth: number): number {
  const half = viewWidth / 2;
  return half + clamp01(progress) * (length - viewWidth);
}

/**
 * How much of the wall the camera shows. Landscape screens see one wall-height;
 * portrait screens see a strip 0.92 wide, so a painting fills the phone, with
 * extra rock above and below for the words.
 */
export function viewSize(width: number, height: number): { w: number; h: number } {
  const aspect = width / height;
  if (aspect >= 1) return { w: aspect, h: 1 };
  const w = 0.92;
  return { w, h: w / aspect };
}

/** Paint begins when a painting's centre is 0.9 views right of the camera and is done at the middle. */
export function paintTarget(camX: number, viewWidth: number, itemX: number): number {
  const start = itemX - 0.9 * viewWidth;
  return clamp01((camX - start) / (itemX - start));
}

/** Paint climbs toward its target at a steady 1.6s per painting, like a sampler's even steps, and never runs backwards. */
export function paintToward(current: number, target: number, dt: number): number {
  if (target <= current) return current;
  return Math.min(target, current + dt / 1.6);
}

/** The step a sampler is on, for the little "step 18 / 30" counter. */
export function sampleStep(paint: number, steps: number): number {
  return Math.floor(clamp01(paint) * steps + 1e-9);
}
