/*
 * The pencil notes on the wall. Units are squares of the page; every note is drawn here and kept as a picture:
 * open index.html of this folder over http, and save each (public/images/shopos-squares/wall/<name>.webp).
 * Each is drawn three times, side by side: shown in turn, the lines move the way they do in a drawn film.
 * The words are written by hand (hand.webp and hand.json, made by hand.py); only those in there can be said.
 */
const Q = 160; // pixels a square
const GREY = "#2c2c2c";
const RED = "#f0430a";
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const off = (by) => (rnd() - 0.5) * 2 * by;

/** A line by hand through the points: smooth between them, never quite straight, pressed harder in the middle. */
function line(c, points, { w = 0.03, colour = GREY, shake = 0.012, close = false } = {}) {
  const p = points.map(([x, y]) => [x + off(shake), y + off(shake)]);
  if (close) p.push(p[0], p[1]);
  const at = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  const dots = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const n = Math.max(4, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) * Q * 1.2));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      dots.push([0, 1].map((j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3)));
    }
  }
  const phase = rnd() * 9;
  c.fillStyle = colour;
  dots.forEach(([x, y], i) => {
    const t = i / dots.length;
    const press = 0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)) + 0.1 * Math.sin(i * 0.05 + phase);
    const wave = 0.004 * Math.sin(i * 0.031 + phase);
    c.globalAlpha = 0.5;
    c.beginPath();
    c.arc((x + wave) * Q, (y + wave) * Q, (w * Q * press) / 2, 0, 7);
    c.fill();
  });
  c.globalAlpha = 1;
}
const arrow = (c, points, o = {}) => {
  line(c, points, o);
  const [x, y] = points.at(-1);
  const [a, b] = points.at(-2);
  const turn = Math.atan2(y - b, x - a);
  const head = o.head ?? 0.24;
  for (const s of [-0.5, 0.55]) line(c, [[x - head * Math.cos(turn + s), y - head * Math.sin(turn + s)], [x, y]], o);
};
const ring = (c, x, y, rx, ry, o = {}, from = -2.2, turns = 1.12) =>
  line(c, Array.from({ length: 15 }, (_, i) => { const t = from + (i / 14) * Math.PI * 2 * turns; const r = 1 + 0.07 * (i / 14); return [x + rx * r * Math.cos(t), y + ry * r * Math.sin(t)]; }), { shake: 0.025, ...o });
const box = (c, x, y, w, h, o) => { line(c, [[x - 0.03, y], [x + w / 2, y + 0.01], [x + w + 0.04, y]], o); line(c, [[x + w, y - 0.03], [x + w, y + h + 0.03]], o); line(c, [[x + w + 0.03, y + h], [x + w / 2, y + h], [x - 0.03, y + h]], o); line(c, [[x, y + h + 0.03], [x, y - 0.04]], o); };
const hatch = (c, x, y, w, h, n, o = {}) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; line(c, [[x + w * t - 0.1, y + h], [x + w * t + 0.1, y]], { w: 0.022, shake: 0.03, ...o }); } };
const tick = (c, x, y, s = 0.3, o = { colour: RED, w: 0.045 }) => line(c, [[x, y], [x + s * 0.35, y + s * 0.4], [x + s, y - s * 0.6]], o);
const cross = (c, x, y, s = 0.26, o = {}) => { line(c, [[x, y], [x + s, y + s]], o); line(c, [[x + s, y - 0.02], [x, y + s]], o); };
/** The sheet the words are on, and where on it each is: [x, y, width, height, the line it stands on]. */
const hand = {};
const ready = (async () => {
  hand.at = await (await fetch("hand.json")).json();
  hand.sheet = Object.assign(new Image(), { src: "hand.webp" });
  await hand.sheet.decode();
})();
/** `size` 1 is a square high for what an ordinary font calls its size. */
const say = (c, text, x, y, { size = 0.62, turn = 0, colour = GREY } = {}) => {
  const [left, top, w, h, base] = hand.at[text];
  const scale = (size * Q) / 118;
  const ink = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const d = ink.getContext("2d");
  // A little heavier than the pen was, as it is made smaller
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) d.drawImage(hand.sheet, left, top, w, h, dx, dy, w, h);
  d.globalCompositeOperation = "source-in";
  d.fillStyle = colour;
  d.fillRect(0, 0, w, h);
  c.save();
  c.translate((x + off(0.008)) * Q, (y + off(0.008)) * Q);
  c.rotate(((turn + off(0.5)) * Math.PI) / 180);
  c.drawImage(ink, 0, -base * scale, w * scale, h * scale);
  c.restore();
};
const strike = (c, x, y, w, o = {}) => line(c, [[x, y], [x + w * 0.4, y - 0.04], [x + w, y + 0.03]], o);

const NOTES = {
  real: [6, 2, (c) => {
    arrow(c, [[1.5, 1.45], [0.95, 1.4], [0.55, 1.05], [0.42, 0.4]]); say(c, "nobody built this", 1.65, 1.5, { turn: -3 });
    line(c, [[1.7, 1.72], [3.0, 1.62], [4.3, 1.58]], { colour: RED, w: 0.035 });
  }],
  five: [5, 4, (c) => {
    box(c, 0.35, 1.45, 0.95, 1.15); hatch(c, 0.45, 1.6, 0.75, 0.85, 6);
    arrow(c, [[1.5, 2.0], [1.85, 1.95], [2.25, 2.0]]);
    [[2.55, 0.5], [3.6, 0.45], [2.5, 1.65], [3.55, 1.7], [3.05, 2.85]].forEach(([x, y], i) => { box(c, x, y, 0.8, 0.95, { w: 0.028 }); if (i % 2) hatch(c, x + 0.08, y + 0.4, 0.64, 0.48, 5); else ring(c, x + 0.4, y + 0.45, 0.17, 0.17, { w: 0.022 }); });
    line(c, [[0.8, 2.85], [0.78, 3.2]]); say(c, "5", 4.3, 3.5, { colour: RED, size: 0.8 }); ring(c, 4.45, 3.28, 0.33, 0.36, { colour: RED, w: 0.035 });
  }],
  takes: [3, 4, (c) => {
    ["take 1", "take 2", "take 3", "take 4"].forEach((t, i) => { say(c, t, 0.3, 0.75 + i * 0.85, { turn: off(2) }); if (i < 3) strike(c, 0.2, 0.62 + i * 0.85, 1.65); else tick(c, 2.05, 3.15, 0.5); });
  }],
  seven: [5, 5, (c) => {
    line(c, [[0.5, 0.5], [0.52, 2.2], [0.5, 4.3]]); line(c, [[0.35, 4.2], [2.3, 4.18], [4.6, 4.2]]);
    [0.35, 0.5, 0.8, 1.35, 2.45].forEach((h, i) => { const x = 0.85 + i * 0.7; box(c, x, 4.18 - h, 0.45, h, { w: 0.026 }); hatch(c, x + 0.06, 4.2 - h, 0.33, h - 0.06, 3); });
    arrow(c, [[0.8, 3.45], [2.0, 3.0], [3.0, 2.1], [3.75, 1.2]], { colour: RED, w: 0.045 });
    say(c, "7x", 1.42, 1.6, { size: 1.1 }); ring(c, 1.85, 1.28, 0.85, 0.62, { w: 0.035 });
  }],
  cold: [4, 5, (c) => {
    say(c, "cold", 0.35, 0.85, { size: 0.55 }); say(c, "colder", 0.35, 1.7, { size: 0.7 }); say(c, "even colder", 0.35, 2.75, { size: 0.82 });
    strike(c, 0.3, 0.7, 0.95); strike(c, 0.3, 1.5, 1.5);
    line(c, [[0.4, 2.98], [1.8, 2.9], [3.3, 2.94]], { colour: RED, w: 0.04 });
    for (let i = 0; i < 3; i++) line(c, [[1.9 + 0.62 * Math.cos((i * Math.PI) / 3 + 0.3), 4.05 + 0.62 * Math.sin((i * Math.PI) / 3 + 0.3)], [1.9 - 0.62 * Math.cos((i * Math.PI) / 3 + 0.3), 4.05 - 0.62 * Math.sin((i * Math.PI) / 3 + 0.3)]]);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.3; const p = [1.9 + 0.38 * Math.cos(a), 4.05 + 0.38 * Math.sin(a)]; for (const s of [-0.6, 0.6]) line(c, [p, [p[0] + 0.2 * Math.cos(a + s), p[1] + 0.2 * Math.sin(a + s)]], { w: 0.024 }); }
  }],
  clock: [4, 4, (c) => {
    ring(c, 1.75, 1.75, 1.25, 1.25, { w: 0.036 }); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; line(c, [[1.78 + 1.0 * Math.cos(a), 1.78 + 1.0 * Math.sin(a)], [1.78 + 1.14 * Math.cos(a), 1.78 + 1.14 * Math.sin(a)]], { w: 0.024, shake: 0.006 }); }
    line(c, [[1.78, 1.8], [1.76, 1.0]], { w: 0.04 }); line(c, [[1.77, 1.8], [2.35, 2.1]], { w: 0.04 });
    say(c, "24 h. go!", 1.35, 3.75, { size: 0.68, colour: RED, turn: -4 });
  }],
  hmm: [3, 2, (c) => { say(c, "hmm", 0.55, 1.1, { size: 1, turn: -5 }); line(c, [[0.6, 1.45], [1.4, 1.36], [2.3, 1.3]], { colour: RED, w: 0.05 }); }],
  loud: [3, 3, (c) => { arrow(c, [[1.5, 0.95], [1.1, 0.6], [0.3, 0.6]]); say(c, "too loud?", 0.55, 1.5, { turn: -4 }); say(c, "no.", 0.95, 2.4, { colour: RED, size: 0.8 }); line(c, [[0.9, 2.57], [1.65, 2.51]], { colour: RED, w: 0.04 }); }],
  smiled: [4, 2, (c) => { say(c, "it smiled. keep it", 0.3, 1.25, { size: 0.55, turn: -2 }); tick(c, 3.3, 1.5, 0.42); }],
  sunday: [4, 2, (c) => { say(c, "go on sunday", 0.35, 1.45, { turn: -3 }); arrow(c, [[2.6, 0.95], [2.95, 0.65], [3.05, 0.2]]); line(c, [[1.35, 1.6], [2.0, 1.55], [2.75, 1.52]], { colour: RED, w: 0.04 }); }],
  shouty: [4, 2, (c) => { say(c, "too shouty", 0.65, 1.3, { colour: RED, turn: -4 }); arrow(c, [[1.4, 0.8], [1.0, 0.4], [0.3, 0.35]], { colour: RED }); }],
  more: [4, 2, (c) => { say(c, "more of these", 0.3, 1.45, { turn: -3 }); arrow(c, [[0.8, 0.95], [0.6, 0.6], [0.7, 0.2]]); }],
  finals: [4, 3, (c) => { say(c, "final", 0.3, 0.75, { turn: -2 }); say(c, "final 2", 0.35, 1.55, { turn: 1 }); say(c, "final FINAL", 0.3, 2.45, { size: 0.72, turn: -2 }); strike(c, 0.25, 0.6, 0.95); strike(c, 0.3, 1.38, 1.35); line(c, [[0.35, 2.66], [1.6, 2.6], [2.9, 2.55]], { colour: RED, w: 0.04 }); }],
  hi: [2, 2, (c) => { line(c, [[0.55, 1.15], [0.12, 1.42], [0.62, 1.4], [1.1, 1.52], [1.65, 1.3], [1.8, 0.85], [1.5, 0.45], [1.0, 0.36], [0.55, 0.55], [0.42, 0.9], [0.55, 1.15]], { w: 0.045 }); say(c, "hi.", 0.8, 1.13, { size: 0.68, colour: RED }); }],
  // The roll-up, a line of it at a time
  roll1: [5, 1.6, (c) => { say(c, "we acquire", 0.25, 1.05, { size: 1.05, turn: -2 }); }],
  roll2: [6.6, 1.6, (c) => { say(c, "great companies,", 0.2, 1.0, { size: 1.05, turn: -1 }); }],
  roll3: [5, 1.6, (c) => { say(c, "accelerate", 0.25, 1.05, { size: 1.05, turn: -2 }); }],
  roll4: [5, 1.6, (c) => { say(c, "and scale.", 0.25, 1.0, { size: 1.05, turn: -1 }); line(c, [[0.35, 1.38], [1.8, 1.27], [3.6, 1.2]], { colour: RED, w: 0.05 }); }],
  // For agencies: one more joins the ring round the lab; and two that work side by side
  join: [5, 3, (c) => {
    ring(c, 1.85, 1.5, 0.48, 0.46, { colour: RED, w: 0.05 });
    for (const a of [2.1, 3.14, 4.2, 5.2, 1.05]) { const [x, y] = [1.85 + 1.32 * Math.cos(a), 1.5 + 1.08 * Math.sin(a)]; ring(c, x, y, 0.23, 0.22, { w: 0.034 }); line(c, [[1.85 + 0.58 * Math.cos(a), 1.5 + 0.55 * Math.sin(a)], [1.85 + 1.0 * Math.cos(a), 1.5 + 0.8 * Math.sin(a)]], { w: 0.028 }); }
    ring(c, 4.5, 1.5, 0.27, 0.26, { colour: RED, w: 0.045 }); arrow(c, [[4.1, 1.42], [3.6, 1.36], [2.65, 1.5]], { w: 0.038 });
  }],
  beside: [5, 3, (c) => {
    ring(c, 1.0, 1.5, 0.48, 0.46, { colour: RED, w: 0.05 }); ring(c, 3.9, 1.5, 0.85, 0.82, { w: 0.045 });
    arrow(c, [[1.6, 1.2], [2.2, 0.98], [2.88, 1.15]], { w: 0.038 }); arrow(c, [[2.88, 1.85], [2.25, 2.05], [1.62, 1.82]], { w: 0.038 });
    for (const [x, h] of [[3.5, 0.25], [3.8, 0.45], [4.1, 0.75]]) { box(c, x, 1.9 - h, 0.2, h, { w: 0.03 }); }
  }],
  // On the memory's cards
  who: [4, 1.5, (c) => { say(c, "who are we?", 0.3, 0.8, { turn: -3 }); arrow(c, [[2.95, 0.75], [3.25, 0.95], [3.2, 1.35]]); }],
  voice: [4, 1.7, (c) => { line(c, [[0.62, 0.3], [0.45, 0.8], [0.75, 1.25], [1.7, 1.4], [2.7, 1.35], [3.35, 1.1], [3.45, 0.65], [3.0, 0.32]], { w: 0.03 }); line(c, [[0.62, 0.3], [0.75, 0.08], [0.95, 0.27], [1.9, 0.22], [3.0, 0.32]], { w: 0.03 }); say(c, "your voice", 0.95, 0.97, { colour: RED, turn: -2 }); }],
  blue: [4.6, 1.6, (c) => { box(c, 0.3, 0.4, 0.7, 0.7, { w: 0.03 }); hatch(c, 0.36, 0.46, 0.58, 0.58, 6); line(c, [[0.15, 0.25], [1.15, 1.25]], { colour: RED, w: 0.05 }); line(c, [[1.12, 0.22], [0.18, 1.28]], { colour: RED, w: 0.05 }); say(c, "not our blue", 1.45, 1.0, { size: 0.55, turn: -2 }); }],
  works: [4, 1.5, (c) => { say(c, "this works", 0.2, 0.75, { turn: -4, colour: RED }); tick(c, 3.05, 0.5, 0.5); arrow(c, [[1.0, 0.95], [0.95, 1.15], [1.1, 1.4]], { colour: RED }); }],
  doesnt: [4, 1.5, (c) => { say(c, "this doesn't", 0.35, 0.8, { turn: 2 }); arrow(c, [[1.9, 1.05], [1.95, 1.2], [1.8, 1.44]]); }],
  round: [3.4, 4.4, (c) => { ring(c, 1.7, 2.2, 1.55, 2.05, { colour: RED, w: 0.05 }, -1.8, 1.05); }],
  cross: [2.4, 2.4, (c) => { line(c, [[0.25, 0.3], [1.2, 1.15], [2.15, 2.1]], { w: 0.06 }); line(c, [[2.1, 0.25], [1.2, 1.2], [0.3, 2.15]], { w: 0.06 }); }],
  friend: [3.4, 2.4, (c) => { say(c, "watched twice", 0.15, 0.8, { size: 0.48, turn: -3 }); say(c, "sent to a friend", 0.1, 1.6, { size: 0.44, turn: -3 }); arrow(c, [[2.2, 1.85], [2.7, 2.0], [3.2, 1.8]]); }],
  past: [3.6, 2.4, (c) => { say(c, "they scroll past", 0.2, 0.75, { size: 0.46, turn: 2 }); say(c, "why though?", 0.6, 1.6, { size: 0.5, colour: RED, turn: 1 }); arrow(c, [[0.8, 1.05], [0.45, 1.2], [0.15, 1.05]]); }],
  best: [3.6, 2, (c) => { arrow(c, [[1.1, 0.75], [0.7, 0.55], [0.2, 0.7]], { colour: RED }); say(c, "this one!", 0.6, 1.35, { colour: RED, turn: -3 }); }],
  // Beside the last folder: the lab and the studios, and what goes round between them
  loop: [3.6, 1.9, (c) => {
    ring(c, 0.72, 0.98, 0.56, 0.54, { colour: RED, w: 0.045 }); say(c, "think", 0.36, 1.08, { size: 0.36 });
    ring(c, 2.88, 0.98, 0.56, 0.54, { w: 0.042 }, -1.2, 1.05); say(c, "do", 2.66, 1.12, { size: 0.46 });
    arrow(c, [[1.24, 0.5], [1.78, 0.28], [2.34, 0.5]], { w: 0.038 }); arrow(c, [[2.34, 1.46], [1.8, 1.68], [1.26, 1.46]], { colour: RED, w: 0.038 });
  }],
  // The small ones round the name on the opening: what gets drawn on the wall in a marketing meeting
  circles: [2, 2, (c) => { ring(c, 1, 1.02, 0.86, 0.86, { w: 0.045 }, -1.4, 1.06); ring(c, 1, 0.92, 0.58, 0.56, { w: 0.042 }, -2, 1.06); ring(c, 1, 0.8, 0.31, 0.27, { w: 0.045, colour: RED }, -1.7, 1.08); say(c, "why", 0.79, 0.88, { size: 0.32, colour: RED }); say(c, "how", 0.81, 1.35, { size: 0.31 }); say(c, "what", 0.77, 1.74, { size: 0.31 }); }],
  steps: [2, 2, (c) => { say(c, "look", 0.1, 0.5, { size: 0.42 }); arrow(c, [[0.62, 0.55], [0.8, 0.62], [0.88, 0.76]], { w: 0.036, head: 0.14 }); say(c, "think", 0.58, 1.12, { size: 0.42 }); arrow(c, [[1.2, 1.18], [1.36, 1.26], [1.43, 1.4]], { w: 0.036, head: 0.14 }); say(c, "do", 1.28, 1.8, { size: 0.5, colour: RED }); line(c, [[1.24, 1.9], [1.7, 1.86]], { colour: RED, w: 0.042 }); }],
};

// Beside a company's logo on the opening, on either side of it: its sector, and an arrow to the logo
const SECTORS = { crafeed: ["performance", "marketing"], katalog: ["commerce &", "conversion"], "voice-agents": ["consumer", "intelligence"], sloosh: ["creative", "generation"] };
for (const [id, words] of Object.entries(SECTORS))
  for (const side of ["right", "left"]) {
    const x = (at) => (side === "right" ? at : 3 - at);
    NOTES[`sector-${id}-${side}`] = [3, 2, (c) => {
      words.forEach((word, i) => { const size = 0.44; const wide = (hand.at[word][2] * size) / 118; say(c, word, side === "right" ? 0.72 : 2.28 - wide, 0.72 + i * 0.52, { size, turn: -2 }); });
      arrow(c, [[x(1.5), 1.48], [x(0.98), 1.62], [x(0.5), 1.52], [x(0.14), 1.2]], { colour: RED, w: 0.034, head: 0.19 });
    }];
  }

/** The tooth of the paper: the pencil only reaches the top of it. */
function grain(c, w, h) {
  const image = c.getImageData(0, 0, w, h);
  const fine = Float32Array.from({ length: w * h }, () => rnd());
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const near = (fine[i] * 2 + fine[y * w + ((x + 1) % w)] + fine[((y + 1) % h) * w + x] + fine[((y + 1) % h) * w + ((x + 1) % w)]) / 5;
    image.data[i * 4 + 3] *= Math.max(0, Math.min(1, (near - 0.18) * 3.1)) * 0.86;
  }
  c.putImageData(image, 0, 0);
}
const FRAMES = 3;
async function draw(name) {
  const [w, h, make] = NOTES[name];
  await ready;
  const strip = Object.assign(document.createElement("canvas"), { width: w * Q * FRAMES, height: h * Q });
  for (let frame = 0; frame < FRAMES; frame++) {
    seed = ([...name].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7) + frame * 7919) % 2147483646 + 1;
    const canvas = Object.assign(document.createElement("canvas"), { width: w * Q, height: h * Q });
    const c = canvas.getContext("2d", { willReadFrequently: true });
    make(c);
    grain(c, canvas.width, canvas.height);
    strip.getContext("2d").drawImage(canvas, frame * w * Q, 0);
  }
  return strip;
}
