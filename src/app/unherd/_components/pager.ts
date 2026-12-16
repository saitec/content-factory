import { smooth } from "./smooth";

/** How long one step takes, and how it moves: away gently, home gently. */
const TURN_MS = 1150;
const easing = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * One scroll, one step. Inside `el` (a tall section whose `pin` stays on screen while it is scrolled) a turn
 * of the wheel, a swipe or an arrow key glides the page to the next of `points`, each given as a share of
 * the section's scroll, 0 to 1. Past the first or last point the page scrolls on as usual.
 *
 * `el` carries data-lenis-prevent, so the smooth scroll leaves the wheel inside it to this.
 */
export function createPager(el: HTMLElement, pin: HTMLElement, points: number[]) {
  const html = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const range = () => Math.max(1, el.offsetHeight - window.innerHeight);
  const top = () => el.getBoundingClientRect().top + window.scrollY;
  const at = () => (window.scrollY - top()) / range();
  const held = () => html.classList.contains("un-menu") || html.classList.contains("un-loading");

  let busyUntil = 0;
  const go = (y: number) => {
    busyUntil = performance.now() + TURN_MS + 60;
    if (smooth.lenis) smooth.lenis.scrollTo(y, { duration: TURN_MS / 1000, easing, lock: true });
    else window.scrollTo({ top: y, behavior: reduce ? "instant" : "smooth" });
  };

  /** Moves one step. False when there is no step that way, so the page may scroll on. */
  const step = (dir: 1 | -1) => {
    const p = at();
    let n = -1;
    if (dir > 0) n = points.findIndex((v) => v > p + 0.01);
    else for (let i = points.length - 1; i >= 0 && n < 0; i--) if (points[i] < p - 0.01) n = i;
    if (n < 0) return false;
    go(top() + points[n] * range());
    return true;
  };

  // The wheel. A gesture is everything up to a pause; it moves one step however long its tail runs on.
  let lastT = 0;
  let lastD = 0;
  let sum = 0;
  let used = false;
  let letGo = false;
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return;
    const now = performance.now();
    const d = e.deltaY;
    const pause = now - lastT > 160;
    // A fresh push inside the tail of the last one, or a mouse wheel that keeps turning.
    const push = Math.abs(d) > Math.abs(lastD) * 1.5 + 12 || (Math.abs(d) >= 50 && Math.abs(d) === Math.abs(lastD));
    if (pause || (push && used && now >= busyUntil)) {
      sum = 0;
      used = false;
      letGo = false;
    }
    lastT = now;
    lastD = d;
    if (letGo && !held()) return;
    e.preventDefault();
    if (held() || used || now < busyUntil) return;
    sum += d;
    if (Math.abs(sum) < 12) return;
    used = true;
    letGo = !step(sum > 0 ? 1 : -1);
  };

  const onKey = (e: KeyboardEvent) => {
    if (held() || e.metaKey || e.ctrlKey || e.altKey) return;
    if ((e.target as HTMLElement).closest?.("input, textarea, select, button, a, [contenteditable]")) return;
    const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
    const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
    if (!down && !up) return;
    const p = at();
    if (p < -0.01 || p > 1.01) return;
    if (performance.now() < busyUntil) return void e.preventDefault();
    if (step(down ? 1 : -1)) e.preventDefault();
  };

  // Touch. The pinned screen does not scroll under a finger (touch-action: none in the stylesheet): a swipe
  // moves one step, and a swipe past the last step carries on to whatever follows the section.
  let x0 = 0;
  let y0 = 0;
  const onStart = (e: TouchEvent) => {
    x0 = e.touches[0].clientX;
    y0 = e.touches[0].clientY;
  };
  const onEnd = (e: TouchEvent) => {
    const dx = x0 - e.changedTouches[0].clientX;
    const dy = y0 - e.changedTouches[0].clientY;
    if (held() || Math.abs(dy) < 36 || Math.abs(dy) < Math.abs(dx) || performance.now() < busyUntil) return;
    if (!step(dy > 0 ? 1 : -1) && dy > 0) go(top() + el.offsetHeight);
  };

  el.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  pin.addEventListener("touchstart", onStart, { passive: true });
  pin.addEventListener("touchend", onEnd, { passive: true });
  return () => {
    el.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    pin.removeEventListener("touchstart", onStart);
    pin.removeEventListener("touchend", onEnd);
  };
}
