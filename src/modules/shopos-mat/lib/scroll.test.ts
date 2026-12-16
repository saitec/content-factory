import { test } from 'node:test';
import assert from 'node:assert/strict';

import { litIndex, studioAt, studioTarget } from './scroll.ts';

test('the lit paragraph is the one nearest the middle, if any is close enough', () => {
  assert.equal(litIndex([100, 420, 900], 450, 200), 1);
  assert.equal(litIndex([100, 900], 450, 200), -1);
  assert.equal(litIndex([], 450, 200), -1);
});

test('scrolling a pinned studios section moves through the studios in order', () => {
  // A 3000px section on a 900px screen, six studios: 2100px of travel, 350px each.
  assert.equal(studioAt(100, 3000, 900, 6), 0);
  assert.equal(studioAt(-10, 3000, 900, 6), 0);
  assert.equal(studioAt(-400, 3000, 900, 6), 1);
  assert.equal(studioAt(-2099, 3000, 900, 6), 5);
  assert.equal(studioAt(-5000, 3000, 900, 6), 5);
});

test('a folder scrolls the page to the middle of its studio’s stretch', () => {
  const y = studioTarget(1000, 3000, 900, 6, 2);
  // Studio 2 owns 700–1050px of travel; its middle is 875.
  assert.equal(y, 1875);
  assert.equal(studioAt(1000 - y, 3000, 900, 6), 2);
});
