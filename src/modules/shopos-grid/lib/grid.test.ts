import { test } from "node:test";
import assert from "node:assert/strict";

import {
  filterStudios,
  hueRotate,
  mosaic,
  resolveProgress,
  roman,
} from "./grid.ts";

const list = [
  {
    id: "a",
    name: "Herd Unherd",
    category: "brand",
    meta: "Brand · Film",
    line: "Makes the one thing",
  },
  {
    id: "b",
    name: "Content Factory",
    category: "content",
    meta: "Content · Social",
    line: "Turns ideas into posts",
  },
  {
    id: "c",
    name: "Sloosh",
    category: "models",
    meta: "Image · Video",
    line: "Every model in one place",
  },
];

test("the All filter with no search shows every studio, in order", () => {
  assert.deepEqual(
    filterStudios(list, "all", "").map((s) => s.id),
    ["a", "b", "c"],
  );
});

test("a category filter keeps only that category", () => {
  assert.deepEqual(
    filterStudios(list, "content", "").map((s) => s.id),
    ["b"],
  );
});

test("search matches name, meta or line, ignoring case and spaces at the ends", () => {
  assert.deepEqual(
    filterStudios(list, "all", "  SLOO ").map((s) => s.id),
    ["c"],
  );
  assert.deepEqual(
    filterStudios(list, "all", "film").map((s) => s.id),
    ["a"],
  );
  assert.deepEqual(
    filterStudios(list, "all", "posts").map((s) => s.id),
    ["b"],
  );
});

test("search and filter together, and nothing when nothing matches", () => {
  assert.deepEqual(filterStudios(list, "brand", "sloosh"), []);
  assert.deepEqual(filterStudios(list, "all", "zzz"), []);
});

test("a painting resolves as it rises: 0 below the fold, 1 by the upper third, clamped", () => {
  // top of the element relative to the viewport, viewport height 1000
  assert.equal(resolveProgress(1000, 1000), 0);
  assert.equal(resolveProgress(1400, 1000), 0);
  assert.equal(resolveProgress(300, 1000), 1);
  assert.equal(resolveProgress(-500, 1000), 1);
  const mid = resolveProgress(650, 1000);
  assert.ok(mid > 0.3 && mid < 0.7, `mid was ${mid}`);
  assert.equal(resolveProgress(500, 0), 1);
});

test("roman numerals for the six chapters", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(roman), [
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
  ]);
  assert.equal(roman(9), "IX");
  assert.equal(roman(14), "XIV");
});

test("a mosaic is the same for the same seed, sized cols × rows, with only palette colours or gaps", () => {
  const palette = ["#e3c9e8", "#f6c9d4"];
  const a = mosaic(7, 6, 4, palette, 0.5);
  const b = mosaic(7, 6, 4, palette, 0.5);
  assert.deepEqual(a, b);
  assert.equal(a.length, 24);
  for (const c of a) assert.ok(c === null || palette.includes(c));
  assert.notDeepEqual(mosaic(8, 6, 4, palette, 0.5), a);
});

test("mosaic density: 0 is empty, 1 is full", () => {
  assert.ok(mosaic(3, 5, 5, ["#000"], 0).every((c) => c === null));
  assert.ok(mosaic(3, 5, 5, ["#000"], 1).every((c) => c !== null));
});

test("hueRotate leaves a colour alone at 0 and at a full turn", () => {
  assert.equal(hueRotate([242, 128, 31], 0), "#F2801F");
  assert.equal(hueRotate([242, 128, 31], 360), "#F2801F");
});

test("hueRotate turns red to teal at half a turn, as the CSS filter does", () => {
  assert.equal(hueRotate([255, 0, 0], 180), "#006D6D");
});
