import { test } from 'node:test';
import assert from 'node:assert/strict';

import { progress, wipeRadius, WIPE_FROM, WIPE_TO } from './scroll.ts';
import { content } from '../content.ts';

test('progress runs 0 to 1 through a sticky section', () => {
  // A section 3 screens tall scrolls 2 screens while its stage is stuck.
  assert.equal(progress(100, 2700, 900), 0);
  assert.equal(progress(-900, 2700, 900), 0.5);
  assert.equal(progress(-5000, 2700, 900), 1);
});

test('the wipe starts closed and ends past the far corner', () => {
  assert.equal(wipeRadius(0.05, 1440, 900), 0);
  assert.ok(wipeRadius(0.8, 1440, 900) >= Math.hypot(1440, 900));
  assert.ok(wipeRadius(1, 375, 812) >= Math.hypot(375, 812));
  const mid = wipeRadius(0.35, 1440, 900);
  assert.ok(mid > 0 && mid < Math.hypot(1440, 900));
});

test('the studios are the six companies, in order, without Jammie or the Warehouse', () => {
  assert.deepEqual(
    content.studios.map((s) => s.id),
    ['herdunherd', 'content-factory', 'crafeed', '4lunches', 'ktlg', 'sloosh']
  );
});

import { writeProgress } from './scroll.ts';

test('a paragraph writes itself in as it rises from low on the screen to above the middle', () => {
  // A 300px paragraph on a 900px screen.
  assert.equal(writeProgress(900, 300, 900), 0);
  assert.equal(writeProgress(0, 300, 900), 1);
  const mid = writeProgress(450, 300, 900);
  assert.ok(mid > 0.2 && mid < 0.8);
  assert.ok(writeProgress(400, 300, 900) > writeProgress(500, 300, 900));
});

import { starPoints, STAR_WAIST } from './scroll.ts';

test('the wipe star alternates tips and waists around its centre, and turns', () => {
  const pts = starPoints(100, 50, 40, 8, 0);
  assert.equal(pts.length, 16);
  const d = ([x, y]: [number, number]) => Math.hypot(x - 100, y - 50);
  // Its waist sits at the radius it was given, so that radius is what it covers.
  assert.ok(Math.abs(d(pts[1]) - 40) < 1e-6);
  assert.ok(Math.abs(d(pts[0]) - 40 / STAR_WAIST) < 1e-6);
  // The first tip points straight up until it turns.
  assert.ok(Math.abs(pts[0][0] - 100) < 1e-6 && pts[0][1] < 50);
  const turned = starPoints(100, 50, 40, 8, 0.25);
  assert.ok(Math.abs(turned[0][0] - 100) > 1);
});

test('the wipe starts small and lingers there before it takes the screen', () => {
  const full = Math.hypot(1440, 900);
  // A third of the way through, the star is still only a small thing.
  const third = wipeRadius(WIPE_FROM + (WIPE_TO - WIPE_FROM) / 3, 1440, 900);
  assert.ok(third > 0 && third < full * 0.12, `third=${third}`);
});
