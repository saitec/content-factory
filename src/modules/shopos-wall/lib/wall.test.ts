import { test } from 'node:test';
import assert from 'node:assert/strict';

import { cameraX, paintToward, paintTarget, sampleStep, viewSize, wallProgress } from './wall.ts';

test('wall progress runs 0 → 1 while the pinned section scrolls past, and clamps outside', () => {
  // Section 5000 tall in a 1000 viewport: 4000 of travel.
  assert.equal(wallProgress(0, 5000, 1000), 0);
  assert.equal(wallProgress(-2000, 5000, 1000), 0.5);
  assert.equal(wallProgress(-4000, 5000, 1000), 1);
  assert.equal(wallProgress(300, 5000, 1000), 0);
  assert.equal(wallProgress(-9000, 5000, 1000), 1);
  // A section no taller than the screen cannot travel.
  assert.equal(wallProgress(-10, 900, 1000), 0);
});

test('the camera starts with the wall’s left edge on screen and stops with its right edge on screen', () => {
  assert.equal(cameraX(0, 20, 1.6), 0.8);
  assert.equal(cameraX(1, 20, 1.6), 19.2);
  assert.ok(Math.abs(cameraX(0.5, 20, 1.6) - 10) < 1e-9);
});

test('landscape shows one wall-height; portrait shows a painting-wide strip and a taller wall', () => {
  assert.deepEqual(viewSize(1600, 1000), { w: 1.6, h: 1 });
  const p = viewSize(390, 844);
  assert.ok(Math.abs(p.w - 0.92) < 1e-9);
  assert.ok(Math.abs(p.h - 0.92 * (844 / 390)) < 1e-9);
});

test('a painting starts painting as it enters the view and is done by the time it reaches the middle', () => {
  const w = 1.6;
  // Still off the right edge.
  assert.equal(paintTarget(0, w, 2), 0);
  // At the middle of the view.
  assert.equal(paintTarget(2, w, 2), 1);
  // Halfway in.
  const mid = paintTarget(2 - 0.45 * w, w, 2);
  assert.ok(mid > 0.3 && mid < 0.7, `mid=${mid}`);
  // Long past.
  assert.equal(paintTarget(9, w, 2), 1);
});

test('paint climbs at a steady rate, finishes in 1.6s, stops at its target and never runs backwards', () => {
  assert.ok(Math.abs(paintToward(0, 1, 0.4) - 0.25) < 1e-9);
  assert.ok(Math.abs(paintToward(0.5, 1, 0.4) - 0.75) < 1e-9);
  assert.equal(paintToward(0, 0.3, 1), 0.3);
  assert.equal(paintToward(0.8, 0.2, 1 / 60), 0.8);
  let p = 0;
  for (let i = 0; i < 96; i++) p = paintToward(p, 1, 1 / 60);
  assert.ok(Math.abs(p - 1) < 1e-9, `p=${p}`);
});

test('the sampler counter steps from 0 to 30 in whole steps', () => {
  assert.equal(sampleStep(0, 30), 0);
  assert.equal(sampleStep(0.5, 30), 15);
  assert.equal(sampleStep(0.99, 30), 29);
  assert.equal(sampleStep(1, 30), 30);
});
