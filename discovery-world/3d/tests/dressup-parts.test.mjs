// tests/dressup.cjs runs in parts side by side (tests/dressup-parts.json): together they must cover every friend exactly once,
// and the rest once, so splitting the run never drops a check.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('./dressup.cjs', import.meta.url), 'utf8'), parts = JSON.parse(readFileSync(new URL('./dressup-parts.json', import.meta.url), 'utf8')).parts;
const KINDS = JSON.parse(/const KINDS = (\[[^\]]*\])/.exec(src)[1].replace(/'/g, '"'));
test('the parts of the dress-up run cover every friend once, and the rest once', () => {
  const friends = parts.flatMap(p => (p.FRIENDS || '').split(',').filter(Boolean));
  assert.deepEqual([...friends].sort(), [...KINDS].sort(), 'every friend, once');
  assert.equal(parts.filter(p => p.PART === 'rest').length, 1, 'the rest, once');
  for (const p of parts) assert.ok(Object.keys(p).every(k => k === 'FRIENDS' || k === 'PART'), JSON.stringify(p));
  for (const k of ['pip', 'cosmo']) assert.ok(KINDS.includes(k)); // (the rest dresses these two itself when their part ran elsewhere)
});
