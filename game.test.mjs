import test from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './cases.mjs';
import { readFileSync } from 'node:fs';
import { ru } from './ru.mjs';
import { lessons } from './lessons.mjs';
import { CLASS_SIZE, COST, afterVisit, inDays, judge, makeRound, planVisits, spread } from './game.mjs';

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

const official = /^https:\/\/(www\.)?(nhs\.uk|cdc\.gov|fda\.gov|nccih\.nih\.gov|who\.int)\//;

test('every case is complete and links to an official source', () => {
  for (const c of cases) {
    assert.match(c.source.url, official, c.id);
    assert.ok(c.truth && c.why && c.source.name, c.id);
    if (c.myth === null) continue;
    assert.ok(c.lines[c.myth] && c.trick, c.id);
    assert.equal(c.replies.length, 3, c.id);
    assert.equal(c.replies.filter((r) => r.good).length, 1, c.id);
  }
});

test('every lesson can be finished and links to an official source', () => {
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
  for (const l of lessons) {
    for (const s of [l.source, ...(l.more ?? [])]) assert.match(s.url, official, l.id);
    assert.ok(cases.some((c) => c.id === l.post), l.id);
    for (const a of l.activities) {
      const at = `${l.id}: ${a.ask}`;
      const items = [...(a.steps ?? []), ...(a.decoys ?? []), ...(a.cards ?? []), ...(a.options ?? [])];
      for (const i of items) assert.ok(i.text && i.why, at);
      if (a.kind === 'order') assert.ok(a.steps.length > 1 && a.decoys.length, at);
      else if (a.kind === 'sort') a.bins.forEach((_, b) => assert.ok(a.cards.some((c) => c.bin === b), at));
      else if (a.kind === 'pick') assert.ok(a.options.some((o) => o.good) && a.options.some((o) => !o.good), at);
      else if (a.kind === 'dial') {
        const values = [];
        for (let v = a.min; v <= a.max; v += a.step) values.push(v);
        assert.ok(values.some(a.good) && !a.good(a.start), at);
        for (const v of values) assert.ok(a.text(v) && a.wrong(v), at);
      } else assert.fail(at);
    }
  }
});

test('the sleep dial accepts 8 to 10 hours only', () => {
  const dial = lessons.find((l) => l.id === 'sleep').activities[0];
  assert.deepEqual([45, 60, 180, 195].map(dial.good), [false, true, true, false]);
  assert.equal(dial.text(195), 'In bed at 23:15. That is 7 h 45 min of sleep.');
});

test('every text has a Russian translation with the same placeholders', () => {
  const texts = new Set();
  const collect = (value, key) => {
    if (typeof value === 'string' && !['id', 'kind', 'look', 'post', 'url'].includes(key)) texts.add(value);
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) collect(v, k);
  };
  collect(cases);
  collect(lessons);
  const water = lessons.find((l) => l.id === 'water').activities[0];
  for (const v of [0, 50, 100]) texts.add(water.text(v));
  const sleep = lessons.find((l) => l.id === 'sleep').activities[0];
  for (const v of [0, 300]) texts.add(sleep.wrong(v));
  texts.add(water.wrong(0));
  const code = readFileSync(new URL('./app.mjs', import.meta.url), 'utf8') + readFileSync(new URL('./lessons.mjs', import.meta.url), 'utf8');
  for (const [, text] of code.matchAll(/(?:\bt\(|textContent: |[?:] |(?<!nhs)\()'([A-Z ,{][^']*[a-z][^']*)'/g)) texts.add(text);
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort();
  for (const text of texts) {
    assert.ok(ru[text], `no Russian for: ${text}`);
    assert.deepEqual(holes(ru[text]), holes(text), text);
  }
});

test('posts come back until they are explained', () => {
  assert.deepEqual(planVisits({ right: false, sure: true }), [1, 3, 7]);
  assert.deepEqual(planVisits({ right: false, sure: false }), [1, 3]);
  assert.deepEqual(planVisits({ right: true, sure: false }), [3]);
  assert.deepEqual(planVisits({ right: true, sure: true, badReply: true }), [3]);
  assert.deepEqual(planVisits({ right: true, sure: true, badReply: false }), []);
  const now = new Date(2026, 11, 30, 23, 50);
  assert.equal(inDays(3, now), new Date(2027, 0, 2).getTime());
  assert.deepEqual(afterVisit({ left: [1, 3, 7] }, true, now), { left: [3, 7], due: inDays(3, now) });
  assert.deepEqual(afterVisit({ left: [3, 7] }, false, now), { left: [3, 7], due: inDays(1, now) });
  assert.equal(afterVisit({ left: [7] }, true, now), null);
});
