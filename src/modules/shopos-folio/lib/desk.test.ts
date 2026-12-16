import { test } from 'node:test';
import assert from 'node:assert/strict';

import { bengaluruTime, organized, scatter } from './desk.ts';

test('Bengaluru time reads as 24-hour IST', () => {
  // 02:19 UTC is 07:49 in Bengaluru.
  assert.equal(bengaluruTime(new Date('2026-12-16T02:19:00Z')), '07:49');
  assert.equal(bengaluruTime(new Date('2026-12-16T18:45:00Z')), '00:15');
});

test('a scatter keeps every stamp on the page, tilted, and is the same for the same seed', () => {
  const a = scatter(7, 6);
  assert.equal(a.length, 6);
  for (const s of a) {
    assert.ok(s.x >= 2 && s.x <= 70, `x=${s.x}`);
    assert.ok(s.y >= 2 && s.y <= 62, `y=${s.y}`);
    assert.ok(Math.abs(s.r) <= 14, `r=${s.r}`);
  }
  assert.deepEqual(scatter(7, 6), a);
  assert.notDeepEqual(scatter(8, 6), a);
});

test('organized lays stamps in rows of three, straight', () => {
  const o = organized(6);
  assert.equal(o.length, 6);
  assert.deepEqual(o.map((s) => s.r), [0, 0, 0, 0, 0, 0]);
  assert.equal(o[0].y, o[2].y);
  assert.ok(o[3].y > o[0].y);
  assert.equal(o[0].x, o[3].x);
});
