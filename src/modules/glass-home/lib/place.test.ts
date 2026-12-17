import { test } from 'node:test';
import assert from 'node:assert/strict';

import { placePiece } from './place.ts';

// The Warehouse folder: left of the text, 0.31 screens tall, 1300×972.
const folder = { aspect: 1300 / 972, x: -0.69, y: -0.14, h: 0.31, phone: [-0.22, -0.6] as [number, number] };
const GAP = 16;

/** Half the piece's width as drawn, and its inner edge's distance from the middle. */
function edges(p: ReturnType<typeof placePiece>, vh: number) {
  const half = (folder.h * vh * folder.aspect * p.s) / 2;
  return { inner: Math.abs(p.x) - half, outer: Math.abs(p.x) + half };
}

test('on a wide screen it sits beside the text, full size, where it was put', () => {
  const p = placePiece(folder, 1440, 900, 290, false);
  assert.equal(p.s, 1);
  assert.ok(Math.abs(p.x - -0.69 * 720) < 12);
  assert.equal(p.y, -0.14 * 450);
});

test('on a narrower desktop it shrinks to the room beside the text, never over it', () => {
  for (const [vw, vh, hw] of [
    [1200, 900, 242],
    [1024, 768, 207],
  ]) {
    const p = placePiece(folder, vw, vh, hw, false);
    const e = edges(p, vh);
    assert.ok(e.inner >= hw + GAP - 0.5, `${vw}x${vh}: inner ${e.inner} over the text ${hw}`);
    assert.ok(e.outer <= vw / 2, `${vw}x${vh}: off the screen`);
    assert.ok(p.x < 0, 'stays on its side');
  }
});

test('with too little room beside the text it goes above or below it, as on a phone', () => {
  const p = placePiece(folder, 768, 1024, 175, false);
  assert.equal(p.x, -0.22 * 384);
  assert.equal(p.y, -0.6 * 512);
  assert.equal(p.s, 0.62);
});

test('on a phone it takes its phone place', () => {
  const p = placePiece(folder, 375, 812, 161, true);
  assert.equal(p.x, -0.22 * 187.5);
  assert.equal(p.s, 0.62);
});
