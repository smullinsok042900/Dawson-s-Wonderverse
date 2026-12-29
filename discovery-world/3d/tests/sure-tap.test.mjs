// "Start over" must never be reached by a child's fast fingers (src/sure-tap.js). A pretend clock: `at` runs the timers in
// time order, and `stall` is a phone too busy to do anything, with the taps handled late and the drawn frame later still.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSure } from '../src/sure-tap.js';
function world() {
  let now = 0, id = 0, asked = 0, done = 0; const q = new Map();
  const add = (f, ms) => { q.set(++id, [now + ms, f]); return id; };
  const go = to => { for (;;) { const n = [...q].filter(([, [t]]) => t <= to).sort((a, b) => a[1][0] - b[1][0])[0]; if (!n) break; q.delete(n[0]); now = Math.max(now, n[1][0]); n[1][1](); } now = Math.max(now, to); };
  const tap = makeSure({ frame: f => add(f, 16), later: add, cancel: i => q.delete(i) });
  return { go, tap: (ts = now) => { if (tap(ts, () => { asked++; return () => { asked = 0; }; })) done++; }, busy: ms => { now += ms; }, get asked() { return asked; }, get done() { return done; } };
}
test('one tap only asks; a second, calm tap does it', () => { const w = world(); w.go(100); w.tap(); assert.deepEqual([w.asked, w.done], [1, 0]); w.go(1600); w.tap(); assert.equal(w.done, 1); });
test('a fast double tap only asks', () => { const w = world(); w.go(100); w.tap(); w.go(260); w.tap(); w.go(400); assert.deepEqual([w.asked, w.done], [1, 0]); });
test('tapping away at it for ten seconds never does it, at any speed under a second', () => { for (const gap of [80, 150, 300, 450, 700, 950]) { const w = world(); for (let t = 100; t < 10000; t += gap) { w.go(t); w.tap(); } assert.equal(w.done, 0, gap + ' ms'); } });
test('a phone busy between the two touches of a double tap: still only asked, whatever time the browser gives the late tap', () => {
  for (const busy of [500, 1100, 2500, 4000]) { const a = world(); a.go(100); a.tap(100); a.busy(busy); a.tap(260); a.go(9000); assert.equal(a.done, 0); const b = world(); b.go(100); b.tap(); b.busy(busy); b.tap(); assert.equal(b.done, 0, 'late time stamps, busy ' + busy); }
});
test('after five quiet seconds the question goes away, and the next tap asks again', () => { const w = world(); w.go(100); w.tap(); w.go(5300); assert.equal(w.asked, 0); w.tap(); assert.deepEqual([w.asked, w.done], [1, 0]); });
