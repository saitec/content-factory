import { test } from 'node:test';
import assert from 'node:assert/strict';

import { storyRest } from './storyScroll.ts';

// Six paragraphs, the first resting 1.6 screens in (ENTER 0.8 + HOLD 0.8).
const FIRST = 1.6;
const N = 6;

test('a scroll that stops between two paragraphs settles on one of them', () => {
  assert.equal(storyRest(FIRST + 0.4, FIRST, FIRST, N), FIRST + 1);
  assert.equal(storyRest(FIRST + 0.03, FIRST, FIRST, N), FIRST);
  assert.equal(storyRest(FIRST + 2.6, FIRST + 3, FIRST, N), FIRST + 2);
});

test('it rests on a paragraph it has stopped on', () => {
  assert.equal(storyRest(FIRST + 2, FIRST + 1, FIRST, N), FIRST + 2);
});

test('before the words and past the last paragraph it is left alone', () => {
  assert.equal(storyRest(0.5, 0.5, FIRST, N), null);
  assert.equal(storyRest(FIRST + N - 1 + 0.5, FIRST + N - 1, FIRST, N), null);
});

import { wordsOf } from './storyScroll.ts';

test('a paragraph splits into its words, numbered through the key words', () => {
  const w = wordsOf({ before: 'So ShopOS ', key: 'acquires agencies', after: ', and more.' });
  assert.equal(w.count, 6);
  assert.deepEqual(
    w.key.filter((t) => t.index !== null).map((t) => [t.text, t.index]),
    [['acquires', 2], ['agencies', 3]]
  );
  assert.equal(w.before.map((t) => t.text).join('') + w.key.map((t) => t.text).join('') + w.after.map((t) => t.text).join(''), 'So ShopOS acquires agencies, and more.');
});
