import { test } from 'node:test';
import assert from 'node:assert/strict';

import { cameraAt, fogAmount, isShown, layer, lineFade, scrollProgress, T_END } from './xp.ts';

test('scroll progress is scroll over the text height, clamped', () => {
  assert.equal(scrollProgress(0, 2000), 0);
  assert.equal(scrollProgress(1000, 2000), 0.5);
  assert.equal(scrollProgress(2000, 2000), 1);
  assert.equal(scrollProgress(-50, 2000), 0);
  assert.equal(scrollProgress(5000, 2000), 1);
  assert.equal(scrollProgress(10, 0), 0);
});

test('the camera walks right along the path and always looks ahead and to the right of itself', () => {
  const a = cameraAt(0, 1.6);
  const b = cameraAt(T_END, 1.6);
  assert.ok(b.pos[0] > a.pos[0] + 30, 'it travels past all six scenes');
  for (const t of [0, 7, 21, T_END]) {
    const c = cameraAt(t, 1.6);
    assert.ok(c.look[0] > c.pos[0], 'looks right of itself');
    assert.ok(c.look[2] < c.pos[2], 'looks into the scene');
  }
});

test('a phone stands further back, so the same scene still fits its narrow screen', () => {
  assert.ok(cameraAt(5, 0.46).pos[2] > cameraAt(5, 1.6).pos[2]);
});

test('a painting shows from its start time until the camera has walked past it', () => {
  assert.equal(isShown(0.9, 1, 9), false);
  assert.equal(isShown(1, 1, 9), true);
  assert.equal(isShown(8.99, 1, 9), true);
  assert.equal(isShown(9, 1, 9), false);
});

test('a reveal layer runs 0 → 1 between its start and its start plus its length', () => {
  assert.equal(layer(0, 1, 2), 0);
  assert.equal(layer(2, 1, 2), 0.5);
  assert.equal(layer(3, 1, 2), 1);
  assert.equal(layer(15, 1, 2), 1);
});

test('lines read clearly mid-window and blur away at its top and bottom edges', () => {
  const mid = lineFade(216, 0, 432, 72);
  assert.deepEqual(mid, { opacity: 1, blur: 0 });
  const top = lineFade(0, 0, 432, 72);
  assert.equal(top.opacity, 0);
  assert.ok(top.blur > 4);
  const half = lineFade(36, 0, 432, 72);
  assert.ok(half.opacity > 0.2 && half.opacity < 0.8);
  assert.equal(lineFade(500, 0, 432, 72).opacity, 0);
  assert.equal(lineFade(-80, 0, 432, 72).opacity, 0);
});

test('the scene fogs over once the text has run out, across most of a screen', () => {
  assert.equal(fogAmount(1000, 2000, 900), 0);
  assert.equal(fogAmount(2000, 2000, 900), 0);
  assert.ok(fogAmount(2300, 2000, 900) > 0.3);
  assert.equal(fogAmount(2900, 2000, 900), 1);
});
