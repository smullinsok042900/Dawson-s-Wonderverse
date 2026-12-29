import test from 'node:test'; import assert from 'node:assert/strict';
import { validSave, tooOld, dayKey, foundIn, makeSaveCopies, MAX_COPY } from '../src/save-copies.js';
const save = (n = 1) => JSON.stringify({ v: 1, disc: Array.from({ length: n }, (_, i) => 'd' + i), bits: [] });
test('only a real save of this game counts as a copy', () => {
  assert.equal(validSave(save()), save());
  for (const bad of [null, '', '{broken', '[]', '1', '{}', '{"v":2,"disc":[],"bits":[]}', '{"v":1}', 'x'.repeat(MAX_COPY + 1)]) assert.equal(validSave(bad), null);
});
test('the last seven days and the newest five "before" copies are kept', () => {
  const days = Array.from({ length: 9 }, (_, i) => `2026-01-0${i + 1}`), before = [900, 1000, 1100, 1200, 1300, 1400].map((n, i) => `${i % 2 ? 'erased' : 'replaced'}-${n}`);
  assert.deepEqual(tooOld([...before, ...days].reverse()).sort(), ['2026-01-01', '2026-01-02', 'replaced-900'].sort());
  assert.deepEqual(tooOld(days.slice(0, 7)), []);
});
test('a day is the family\'s own day, and the count is what she found', () => { assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05'); assert.equal(foundIn(save(3)), 3); assert.equal(foundIn('x'), 0); });
test('a blocked storage never throws and never says a copy was kept', async () => {
  for (const idb of [null, { open() { throw new Error('blocked'); } }]) { const c = makeSaveCopies({ idb }); assert.equal(await c.keepToday(save()), false); assert.equal(await c.keepBefore('erased', save()), false); assert.deepEqual(await c.list(), []); assert.equal(await c.get('x'), null); }
});
