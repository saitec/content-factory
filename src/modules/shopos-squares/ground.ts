/** Which way the view is turned, in degrees, and the point of the paper it looks at, in squares. */
export interface Look {
  turn: number;
  tip: number;
  roll: number;
  x: number;
  y: number;
  /** How far behind that point the paper lies, and how much nearer (above 1) the view has come. */
  behind: number;
  near: number;
}

const RAD = Math.PI / 180;
/** This many squares are drawn each way from where the view looks. */
const REACH = 32;
/** As the page's own (--dot, --rule and --paper). */
const DOT = 1.7;
const GAP = 4.9;

/** Which point of the paper lies `sx` and `sy` squares off the middle of the view, and how much nearer than the middle. */
export function paperAt(look: Look, eye: number, sx: number, sy: number): [number, number, number] {
  const [sinY, cosY] = [Math.sin(-look.turn * RAD), Math.cos(-look.turn * RAD)];
  const [sinX, cosX] = [Math.sin(-look.tip * RAD), Math.cos(-look.tip * RAD)];
  const [sinZ, cosZ] = [Math.sin(-look.roll * RAD), Math.cos(-look.roll * RAD)];
  // Where a point is seen, `a` and `b` squares from the one looked at, times its distance: one linear equation each way
  const across = [cosY, 0, -look.behind * sinY];
  const deep = [-sinY, 0, -look.behind * cosY];
  const down = [-deep[0] * sinX, cosX, -deep[2] * sinX];
  const depth = [deep[0] * cosX, sinX, deep[2] * cosX + eye - eye / look.near];
  const [p, q] = [
    [0, 1, 2].map((i) => (across[i] * cosZ - down[i] * sinZ) * eye + sx * depth[i]),
    [0, 1, 2].map((i) => (across[i] * sinZ + down[i] * cosZ) * eye + sy * depth[i]),
  ];
  const [r, s] = [sx * eye - p[2], sy * eye - q[2]];
  const all = p[0] * q[1] - p[1] * q[0];
  const [a, b] = [(r * q[1] - p[1] * s) / all, (p[0] * s - r * q[0]) / all];
  return [look.x + a, look.y + b, a * depth[0] + b * depth[1] + depth[2]];
}

/**
 * The page's grid, drawn as a sheet of paper in space: lines, and a dot on every corner with a little room round it.
 * Seen from straight in front at its own size it is the same as the page's. `eye` is how far away the view is, in squares;
 * `x` and `y` are where on the canvas it looks, and `square` the size of a square there.
 */
export function drawGround(pen: CanvasRenderingContext2D, look: Look, eye: number, x: number, y: number, square: number) {
  const { width, height } = pen.canvas;
  const ratio = pen.getTransform().a;
  const [wide, high] = [width / ratio, height / ratio];
  const [sinY, cosY] = [Math.sin(-look.turn * RAD), Math.cos(-look.turn * RAD)];
  const [sinX, cosX] = [Math.sin(-look.tip * RAD), Math.cos(-look.tip * RAD)];
  const [sinZ, cosZ] = [Math.sin(-look.roll * RAD), Math.cos(-look.roll * RAD)];
  const back = eye - eye / look.near;
  /** Towards the eye, for a point of the paper: it is behind the eye from `eye` on. */
  const depth = (u: number, v: number) => (v - look.y) * sinX + (-look.behind * cosY - (u - look.x) * sinY) * cosX + back;
  const seen = (u: number, v: number): [number, number, number] => {
    const [a, b] = [u - look.x, v - look.y];
    const across = a * cosY - look.behind * sinY;
    const in_ = -a * sinY - look.behind * cosY;
    const down = b * cosX - in_ * sinX;
    const size = eye / (eye - depth(u, v));
    return [x + (across * cosZ - down * sinZ) * size * square, y + (across * sinZ + down * cosZ) * size * square, size];
  };

  pen.clearRect(0, 0, wide, high);
  pen.beginPath();
  const line = (from: readonly [number, number], to: readonly [number, number]) => {
    // Only as much of it as is in front of the eye
    const [near, far] = [depth(...from), depth(...to)];
    const most = eye * 0.9;
    if (near > most && far > most) return;
    const cut = (most - near) / (far - near);
    const point = (t: number): [number, number] => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    const [ax, ay] = seen(...point(near > most ? cut : 0));
    const [bx, by] = seen(...point(far > most ? cut : 1));
    pen.moveTo(ax, ay);
    pen.lineTo(bx, by);
  };
  const [left, top] = [Math.round(look.x) - REACH, Math.round(look.y) - REACH];
  const [right, bottom] = [left + 2 * REACH, top + 2 * REACH];
  for (let u = left; u <= right; u++) line([u, top], [u, bottom]);
  for (let v = top; v <= bottom; v++) line([left, v], [right, v]);
  pen.lineWidth = 1;
  pen.strokeStyle = "rgb(0 0 0 / 0.075)";
  pen.stroke();

  const dots: [number, number, number][] = [];
  for (let u = left; u <= right; u++)
    for (let v = top; v <= bottom; v++) {
      if (depth(u, v) > eye * 0.9) continue;
      const dot = seen(u, v);
      if (dot[0] > -9 && dot[0] < wide + 9 && dot[1] > -9 && dot[1] < high + 9 && dot[2] > 0.3) dots.push(dot);
    }
  const rounds = (size: number) => {
    pen.beginPath();
    for (const [dx, dy, near] of dots) {
      pen.moveTo(dx + size * near, dy);
      pen.arc(dx, dy, size * near, 0, 7);
    }
    pen.fill();
  };
  pen.globalCompositeOperation = "destination-out";
  pen.fillStyle = "#000";
  rounds(GAP);
  pen.globalCompositeOperation = "source-over";
  pen.fillStyle = "rgb(0 0 0 / 0.34)";
  rounds(DOT);
}
