import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CARD0, PILLARS, snapTarget, stageAt, stops } from './timeline.ts';

const CARDS = 7;
const { last, pillar0, whiteTo } = stops(CARDS);

test('the pillars rest one screen apart, starting a screen after the last card', () => {
  assert.equal(PILLARS, 3);
  assert.equal(pillar0, CARD0 + CARDS);
  assert.equal(pillar0, last + 1);
});

test('a scroll past a pillar is carried on to the next; a nudge settles back', () => {
  assert.equal(snapTarget(pillar0 + 0.4, pillar0, CARDS), pillar0 + 1);
  assert.equal(snapTarget(pillar0 + 0.02, pillar0, CARDS), pillar0);
  assert.equal(snapTarget(pillar0 + 1.5, pillar0 + 1, CARDS), pillar0 + 2);
});

test('the last card carries on to the first pillar, the last pillar to the white', () => {
  assert.equal(snapTarget(last + 0.3, last, CARDS), pillar0);
  const lastPillar = pillar0 + PILLARS - 1;
  assert.equal(snapTarget(lastPillar + 0.3, lastPillar, CARDS), whiteTo);
});

test('on a pillar the section is up and the cards are gone', () => {
  for (let i = 0; i < PILLARS; i++) {
    const st = stageAt(pillar0 + i, CARDS);
    assert.equal(st.pillars, 1);
    assert.equal(st.cards, 0);
    assert.equal(st.pillar, i);
  }
});

test('the pillars are gone on the cards and once the white is up', () => {
  assert.equal(stageAt(last, CARDS).pillars, 0);
  assert.equal(stageAt(whiteTo, CARDS).pillars, 0);
  assert.equal(stageAt(whiteTo, CARDS).white, 1);
});
