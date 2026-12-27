import test from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './cases.mjs';
import { CLASS_SIZE, COST, judge, makeRound, spread } from './game.mjs';

test('a round has 4 myths and 2 true posts, no repeats', () => {
  for (let i = 0; i < 50; i++) {
    const round = makeRound(cases);
    assert.equal(new Set(round.map((c) => c.id)).size, 6);
    assert.equal(round.filter((c) => c.myth === null).length, 2);
  }
});

test('judging myths and true posts', () => {
  const myth = { myth: 1 };
  const truth = { myth: null };
  assert.deepEqual(judge(myth, 1), { right: true, cost: 0 });
  assert.equal(judge(myth, 0).cost, COST.wrongLine);
  assert.equal(judge(myth, null).cost, COST.sharedMyth);
  assert.equal(judge(truth, null).right, true);
  assert.equal(judge(truth, 0).right, false);
});

test('the spread never passes the class size', () => {
  assert.equal(spread(CLASS_SIZE - 1, 8), CLASS_SIZE);
});

test('every case is complete and links to an official source', () => {
  const official = /^https:\/\/(www\.)?(nhs\.uk|cdc\.gov|fda\.gov|nccih\.nih\.gov|who\.int)\//;
  for (const c of cases) {
    assert.match(c.source.url, official, c.id);
    assert.ok(c.truth && c.why && c.source.name, c.id);
    if (c.myth === null) continue;
    assert.ok(c.lines[c.myth] && c.trick, c.id);
    assert.equal(c.replies.length, 3, c.id);
    assert.equal(c.replies.filter((r) => r.good).length, 1, c.id);
  }
});
