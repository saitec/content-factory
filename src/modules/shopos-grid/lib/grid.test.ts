import { test } from "node:test";
import assert from "node:assert/strict";

import { easedTime, filterStudios } from "./grid.ts";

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

test("easedTime: when an eased move has covered a share of its distance", () => {
  // A straight line takes as much time as distance.
  assert.ok(Math.abs(easedTime(0, 0, 1, 1, 0.3) - 0.3) < 0.005);
  // The loader's ease-in-out is symmetric: half the distance at half the time, a slow start.
  assert.ok(Math.abs(easedTime(0.65, 0, 0.35, 1, 0.5) - 0.5) < 0.005);
  assert.ok(easedTime(0.65, 0, 0.35, 1, 0.1) > 0.2);
  // It only ever moves forward, and stays inside the move.
  let last = 0;
  for (let p = 0; p <= 1.001; p += 0.1) {
    const t = easedTime(0.65, 0, 0.35, 1, p);
    assert.ok(t >= last);
    last = t;
  }
  assert.equal(easedTime(0.65, 0, 0.35, 1, -1), 0);
  assert.equal(easedTime(0.65, 0, 0.35, 1, 2), 1);
});
