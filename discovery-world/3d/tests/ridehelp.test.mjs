// The help on the rides must never take over from her (src/ridehelp.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { makePull, makeMemory } from '../src/ridehelp.js';
const at = (q, p) => { if (q.got) return false; p.x = q.x; p.y = q.y; };
const star = (x, y) => ({ x, y, got: false });
test('hands off: no pull at all', () => { const pull = makePull(); const o = pull([star(2, 1)], at, 0, 0, 0, 0, 2); assert.deepEqual([o.x, o.y], [0, 0]); });
test('steering sideways towards a star: her sideways speed stays hers, up and down lean a little, never more than the limit', () => { const pull = makePull({ speed: 1.2 }), o = pull([star(3, 2)], at, 0, 0, 1, 0, .1); assert.ok(o.x === 0 && o.y > 0 && o.y <= 1.2); });
test('it stops the moment she steers the other way', () => { const pull = makePull(), s = [star(3, 2)]; assert.ok(pull(s, at, 0, 0, 1, 0, .1).y > 0); for (const [sx, sy] of [[-1, 0], [0, -1], [-1, -1]]) { const o = pull(s, at, 0, 0, sx, sy, .1); assert.deepEqual([o.x, o.y], [0, 0]); } });
test('just after she lets go it never pulls back against the way she was steering', () => { const pull = makePull(), s = [star(0, -1)]; pull(s, at, 0, 0, 0, 1, .1); assert.equal(pull(s, at, 0, 0, 0, 0, .3).y, 0); const up = makePull(), t = [star(0, 1)]; up(t, at, 0, 0, 0, 1, .1); assert.ok(up(t, at, 0, 0, 0, 0, .3).y > 0); });
test('it soon stops after she lets go', () => { const pull = makePull(), s = [star(3, 2)]; pull(s, at, 0, 0, 1, 0, .1); assert.ok(pull(s, at, 0, 0, 0, 0, .5).x > 0); const o = pull(s, at, 0, 0, 0, 0, 1.2); assert.deepEqual([o.x, o.y], [0, 0]); });
test('caught, far away or behind her: no pull', () => { const pull = makePull({ farX: 6, farY: 4 }); for (const q of [{ ...star(3, 1), got: true }, star(7, 0), star(0, 5), star(-3, 1)]) { const o = pull([q], at, 0, 0, 1, 0, .1); assert.deepEqual([o.x, o.y, o.to], [0, 0, null]); } });
test('on a ride that moves by itself, only what is ahead counts, and hands off is still no pull', () => { const pull = makePull({ dir: -1, farX: 14 }); pull([], at, 0, 0, 0, 1, .1); assert.ok(pull([star(-8, 1)], at, 0, 0, 0, 0, .1).y > 0); assert.equal(pull([star(8, 1)], at, 0, 0, 0, 0, .1).y, 0); const o = makePull({ dir: -1 })([star(-3, 1)], at, 0, 0, 0, 0, 2); assert.equal(o.y, 0); });
test('no wobble: close to the star the pull fades, and a slow phone does not jump past it', () => { for (const dt of [1 / 60, .1]) { const pull = makePull(), s = [star(2, 1.5)]; let x = 0, y = 0; for (let t = 0; t < 6; t += dt) { const o = pull(s, at, x, y, 0, t < 5.5 ? 1 : 0, dt); y += o.y * dt; x += o.x * dt; assert.ok(x <= 2.01 && y <= 1.51); } assert.ok(Math.abs(x - 2) < .05); } });
test('an early press is kept for a moment and used once', () => { const m = makeMemory(.9); assert.equal(m.use(0), false); m.press(1); assert.equal(m.has(1.8), true); assert.equal(m.use(1.8), true); assert.equal(m.use(1.8), false); m.press(3); assert.equal(m.use(4), false); });
