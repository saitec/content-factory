import { test } from 'node:test';
import assert from 'node:assert/strict';

import { progress, wipeRadius } from './scroll.ts';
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
