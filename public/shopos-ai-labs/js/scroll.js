// One scroll = one step. Used on a company page: up from its top goes back to the list. A step counts once per gesture, so the glide of a trackpad cannot skip a screen.
// at(): where the gesture started, or null when nothing should happen. go(dir, from): dir 1 = forward, -1 = back.
export function steps(at, go) {
  let last = 0, sum = 0, from = null;
  addEventListener('wheel', (e) => {
    if (e.ctrlKey) return; if (e.timeStamp - last > 180) { sum = 0; from = at(); } last = e.timeStamp; sum += e.deltaY * (e.deltaMode ? 30 : 1);
    if (from && Math.abs(sum) > 30) { const f = from; from = null; go(Math.sign(sum), f); }
  }, { passive: true });
  let y = 0, t = null; addEventListener('touchstart', (e) => { y = e.touches[0].clientY; t = e.touches.length === 1 ? at() : null; }, { passive: true });
  addEventListener('touchend', (e) => { const d = y - e.changedTouches[0].clientY; if (t && Math.abs(d) > 45) go(Math.sign(d), t); t = null; });
  addEventListener('keydown', (e) => { const d = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d || e.repeat || (e.key === ' ' && e.target.closest?.('button,a'))) return; const f = at(); if (f) go(d, f); });
}
