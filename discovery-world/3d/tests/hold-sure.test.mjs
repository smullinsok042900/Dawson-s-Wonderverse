// "Start over" must never be reached by tapping (src/hold-sure.js), only by a real three-second hold. A pretend clock: `go`
// runs timers and frames in time order; `busy` is a phone too busy to draw or to handle anything meanwhile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeHold, HOLD, FORGET } from '../src/hold-sure.js';
function world() {
  let now = 0, n = 0, asked = 0, done = 0, bar = 0; const q = new Map();
  const add = (f, ms) => { q.set(++n, [now + ms, f]); return n; };
  const go = to => { for (;;) { const e = [...q].filter(([, [t]]) => t <= to).sort((a, b) => a[1][0] - b[1][0])[0]; if (!e) break; q.delete(e[0]); now = Math.max(now, e[1][0]); e[1][1](now); } now = Math.max(now, to); };
  const h = makeHold({ frame: f => add(f, 16), later: add, cancel: i => q.delete(i) });
  const show = () => { asked++; bar = 0; return { bar: f => { bar = f; }, full() { }, off: () => { asked--; } }; };
  const w = { h, go, wait: ms => go(now + ms), busy: ms => { now += ms; }, down: (ts = now, id = 1, alone = true, k = 'wipe') => { w.held = h.down(k, id, ts, alone); }, up: (ts = now, id = 1, inside = true) => { if (h.up(id, ts, inside)) done++; }, click: (k = 'wipe') => h.ask(k, show),
    // a tap as the browser gives it: down, up, and a click unless it was a try at a hold
    tap: (len = 60) => { w.down(); const h = w.held; w.wait(len); w.up(); if (!h) w.click(); }, get now() { return now; }, get asked() { return asked; }, get done() { return done; }, get bar() { return bar; } };
  go(100); return w;
}
test('one tap only asks; a three-second hold then does it, and only when it is let go', () => { const w = world(); w.tap(); assert.deepEqual([w.asked, w.done], [1, 0]); w.wait(500); w.down(); w.wait(HOLD + 60); assert.deepEqual([w.bar, w.done], [1, 0]); w.up(); assert.deepEqual([w.asked, w.done], [0, 1]); });
test('a long first press only asks', () => { const w = world(); w.tap(6000); assert.deepEqual([w.asked, w.done], [1, 0]); });
test('let go at 2.5 s, or just short of 3 s: nothing, and it must be asked again', () => { for (const ms of [2500, 2990]) { const w = world(); w.tap(); w.down(); w.wait(ms); w.up(); assert.deepEqual([w.asked, w.done], [0, 0]); w.down(); w.wait(5000); w.up(); assert.equal(w.done, 0); } });
test('any number of taps, at any speed, never does it', () => { for (const gap of [80, 150, 300, 700, 1100, 2000, 3100, 5000, 7900]) for (const len of [30, 200, 900, 2400]) { const w = world(); for (let i = 0; i < 60; i++) { w.tap(len); w.wait(gap); } assert.equal(w.done, 0, `${gap} ms apart, ${len} ms long`); } });
test('bursts of taps with pauses between them never do it', () => { for (const pause of [1000, 1500, 2500, 4000, 5500, 8500]) { const w = world(); for (let b = 0; b < 20; b++) { for (let i = 0; i < 1 + b % 4; i++) { w.tap(50); w.wait(120); } w.wait(pause); } assert.equal(w.done, 0, 'pause ' + pause); } });
test('a busy phone: the two ends of a quick tap handled seconds apart are not a hold, whatever times the browser gives', () => {
  for (const busy of [1500, 3500, 9000]) { const a = world(); a.tap(); a.down(a.now); const t = a.now; a.busy(busy); a.up(t + 60); assert.equal(a.done, 0, 'finger times'); const b = world(); b.tap(); b.down(); b.busy(busy); b.up(); assert.equal(b.done, 0, 'late times'); const c = world(); c.tap(); c.down(); c.wait(40); c.busy(busy); c.wait(40); c.up(); assert.equal(c.done, 0, 'late times, a frame on either side'); }
});
test('a finger lifted early but handled late, with frames drawn meanwhile, is not a hold', () => { const w = world(); w.tap(); const t = w.now; w.down(); w.wait(4000); w.up(t + 2500); assert.equal(w.done, 0); });
test('a slow phone (3 frames a second) still counts a real hold, only slower', () => { const w = world(); w.tap(); w.down(); for (let i = 0; i < 16; i++) { w.busy(320); w.wait(17); } w.up(); assert.equal(w.done, 1); });
test('a cancelled touch, a scroll, a hidden page: back to the start', () => { const w = world(); w.tap(); w.down(); w.wait(2900); w.h.back(); assert.equal(w.asked, 0); w.wait(2000); w.up(); assert.equal(w.done, 0); });
test('a second finger ends it, and so does one that was already down', () => { const w = world(); w.tap(); w.down(); w.wait(2000); w.down(w.now, 2); w.wait(2000); w.up(w.now, 2); w.up(); assert.deepEqual([w.asked, w.done], [0, 0]); w.tap(); w.down(w.now, 3, false); w.wait(4000); w.up(w.now, 3); assert.equal(w.done, 0); });
test('letting go beside the button, or holding another button: nothing', () => { const w = world(); w.tap(); w.down(); w.wait(4000); w.up(w.now, 1, false); assert.equal(w.done, 0); w.tap(); w.down(w.now, 1, true, 'copy'); w.wait(4000); w.up(); assert.deepEqual([w.asked, w.done], [0, 0]); });
test('eight seconds without a hold: the question goes away; a hold under way is not cut short by it', () => { const w = world(); w.tap(); w.wait(FORGET + 20); assert.equal(w.asked, 0); w.tap(); w.wait(FORGET - 1000); w.down(); w.wait(HOLD + 60); w.up(); assert.equal(w.done, 1); });
test('asking on one button takes the question off the other', () => { const w = world(); w.click('a'); w.click('b'); assert.equal(w.asked, 1); assert.equal(w.h.asking('b'), true); assert.equal(w.h.asking('a'), false); });
