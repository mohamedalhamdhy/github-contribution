import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makePlan, timestamp, parseDate } from '../src/plan.ts';

test('18 inclusive days, deterministic counts within bounds', () => {
  const plan = makePlan('2026-11-18', '2026-12-05', 5, 29, 'hmd-nov-dec-2026');
  assert.equal(plan.length, 18);
  assert.equal(plan[0].date, '2026-11-18');
  assert.equal(plan.at(-1)?.date, '2026-12-05');
  assert.ok(plan.every(day => day.count >= 5 && day.count <= 29));
  assert.deepEqual(plan, makePlan('2026-11-18', '2026-12-05', 5, 29, 'hmd-nov-dec-2026'));
});
test('rejects invalid dates and bounds', () => {
  assert.throws(() => parseDate('2026-02-30'));
  assert.throws(() => makePlan('2026-12-05', '2026-11-18', 5, 29, 'seed'));
  assert.throws(() => makePlan('2026-11-18', '2026-12-05', 5, 31, 'seed'));
});
test('timestamps remain chronological with explicit Dubai offset', () => {
  assert.equal(timestamp('2026-12-05', 0, 1), '2026-12-05T09:00:00+04:00');
  assert.equal(timestamp('2026-12-05', 28, 29), '2026-12-05T18:00:00+04:00');
  assert.ok(Date.parse(timestamp('2026-12-05', 1, 29)) > Date.parse(timestamp('2026-12-05', 0, 29)));
});
