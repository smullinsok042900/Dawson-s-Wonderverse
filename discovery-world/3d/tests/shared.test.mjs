// (build 56) The rules of PLAY TOGETHER's shared world, checked without a browser.
import test from 'node:test'; import assert from 'node:assert/strict';
import { LIMITS, isCode, codeFromPics, picsFromCode, petRecipe, petKey, recipeFromKey, paintColour, paintSegment, makePaintBatch, sanitizeObject, sanitizeEvent } from '../src/shared.js';

test('a room code is four animal letters, and turns back into the same pictures', () => {
  assert.equal(isCode('ABCD'), true);
  const pics = [3, 0, 11, 7];
  assert.equal(codeFromPics(pics), 'DANH');
  assert.deepEqual(picsFromCode('DANH'), pics);
  for (const bad of ['', 'ABC', 'ABCDE', 'abcd', 'ABIO', null, 42]) assert.equal(isCode(bad), false);
});

test('a pet recipe is always one the Pet Workshop can build', () => {
  assert.deepEqual(petRecipe({ col: 9, ears: -2, tail: 'x', pat: 1.6 }), { col: 6, ears: 0, tail: 0, pat: 2 });
  const key = petKey({ col: 2, ears: 3, tail: 1, pat: 0 });
  assert.equal(key, '2310');
  assert.deepEqual(recipeFromKey(key), { col: 2, ears: 3, tail: 1, pat: 0 });
  assert.equal(recipeFromKey('9999'), null);
});

test('paint colours from another device are only plain colours, the rainbow hue or the eraser', () => {
  assert.equal(paintColour('#FF4F9A'), '#ff4f9a');
  assert.equal(paintColour('hsl(120,90%,60%)'), 'hsl(120,90%,60%)');
  assert.equal(paintColour('erase'), 'erase');
  assert.equal(paintColour('hello, I am a stranger'), '#ff4f9a');
});

test('a paint line is kept inside the wall, whatever it was sent with', () => {
  assert.deepEqual(paintSegment([0.2, 0.4], { x: 3, y: -1 }, '#ffd23f', 500), { a: [0.2, 0.4], b: [1, 0], c: '#ffd23f', w: 60 });
  assert.equal(paintSegment(null, [0, 0], '#fff', 26), null);
});

test('painting is sent in batches, not one network write per finger move', () => {
  const sent = []; const batch = makePaintBatch(segs => sent.push(segs), { every: 320, max: 25 });
  batch.add({ a: [0, 0], b: [0.1, 0.1], c: '#ff4f9a', w: 26 }, 1000);
  batch.add({ a: [0.1, 0.1], b: [0.2, 0.2], c: '#ff4f9a', w: 26 }, 1100);
  assert.equal(batch.pending(), 2); assert.equal(sent.length, 0);
  batch.add({ a: [0.2, 0.2], b: [0.3, 0.3], c: '#ff4f9a', w: 26 }, 1400); // (a third of a second later)
  assert.equal(sent.length, 1); assert.equal(sent[0].length, 3);
  assert.equal(batch.pending(), 0);
});

test('only the three small shared things are accepted from the database, and never anything else', () => {
  assert.deepEqual(sanitizeObject({ t: 'b', i: 12, v: 3, by: 'x' }), { t: 'b', i: 12, v: 3 });
  assert.deepEqual(sanitizeObject({ t: 'x', by: 'x' }), { t: 'x' });
  assert.deepEqual(sanitizeObject({ t: 's', segs: [{ a: [0, 0], b: [1, 1], c: '#3d9bff', w: 26 }] }), { t: 's', segs: [{ a: [0, 0], b: [1, 1], c: '#3d9bff', w: 26 }] });
  assert.equal(sanitizeObject({ t: 'b', i: 999, v: 1 }), null);            // (off the wall)
  assert.equal(sanitizeObject({ t: 'b', i: 3, v: 200 }), null);            // (not a block)
  assert.equal(sanitizeObject({ t: 's', segs: [] }), null);                // (nothing to draw)
  assert.equal(sanitizeObject({ t: 'chat', text: 'hello' }), null);        // (no chat, ever)
  assert.equal(sanitizeObject('hello'), null);
});

test('a wave is the only moment a room shares', () => {
  assert.deepEqual(sanitizeEvent({ t: 'wave', by: 'abc', at: 12 }), { t: 'wave', by: 'abc', at: 12 });
  assert.equal(sanitizeEvent({ t: 'say', text: 'hello' }), null);
  assert.equal(sanitizeEvent(null), null);
  assert.equal(LIMITS.remotePets < LIMITS.pets, true);
});

// (helper/mp) every place in the game must fit the database rules the family published (x < 9000, |z| < 100, y < 300)
import { POS, packPos, unpackPos, playerOk } from '../src/shared.js';
test('a position anywhere (Earth, every planet, the dimensions and islands past x = 9000) fits the rules and comes back the same', () => {
  const places = [[-392, 0, 0, ''], [150, 1.2, 3.2, ''], [5012, 0, 0, 'space'], [8600 + 300, 20, -4, 'space'], [9000, 0, 0, 'space'], [12200 + 329, 4, 2, 'space'], [4100, 0, 0, 'room'], [-5400 + 4, 0, 0, 'room'], [-6900 + 30, 1.5, 0, 'room'], [-5000 + 20, 0, 0, 'tunnel'], [-2000, 0, 0, 'room']]; // (and the insides west of -2000: igloo, station, tunnel)
  for (const [x, y, z, l] of places) {
    const p = packPos(x, y, z, l), st = { ...p, f: 1, g: true, r: false, h: false, c: 'pip', k: 0, ps: '', a: '', t: 0 };
    assert.ok(playerOk(st), `fits the rules: ${JSON.stringify(p)}`);
    const u = unpackPos(p); assert.ok(Math.abs(u.x - x) < .02 && u.l === l && Math.abs(u.y - y) < .02 && Math.abs(u.z - z) < .02, JSON.stringify({ x, u }));
  }
  assert.equal(packPos(9100, 0, 0, 'space').l, 'space^');
  assert.equal(packPos(-5400, 0, 0, 'room').l, 'room<');
  const hi = packPos(10, 500, -150, ''); assert.ok(hi.y < POS.yMax && hi.z > POS.zMin && playerOk({ ...hi, t: 0 }));
  assert.deepEqual(unpackPos({ x: 'bad', l: 42 }), { x: 0, y: 0, z: 0, l: '' });
  assert.equal(playerOk({ x: 9500, y: 0, z: 0 }), false); assert.equal(playerOk({ x: 0, y: 0, z: 0, chat: 'hi' }), false);
});

import { SEA } from '../src/shared.js'; import { readFileSync } from 'node:fs';
test('a friend sailing anywhere on the open ocean fits the rules and comes back in the same spot', () => {
  assert.match(readFileSync(new URL('../src/ocean.js', import.meta.url), 'utf8'), new RegExp(`OCEAN = \\{ ox: ${SEA.ox}, oy: 0, oz: ${SEA.oz} \\}`));
  for (const [x, z] of [[60000, 0], [60000 + 1100, 0], [60000 - 700, -800], [60000 + 30, 1100.4]]) {
    const p = packPos(x, .7, z, 'ocean'); assert.ok(playerOk({ ...p, t: 0 }), JSON.stringify(p));
    const u = unpackPos(p); assert.equal(u.l, 'ocean'); assert.ok(Math.abs(u.x - x) < .02 && Math.abs(u.z - z) < .1, JSON.stringify({ x, z, u }));
  }
});

test('a tickle rides in a wave aimed at one friend; nothing else can be put in it', () => {
  assert.deepEqual(sanitizeEvent({ t: 'wave', by: 'u1', to: 'hi:u2', at: 5 }), { t: 'wave', by: 'u1', at: 5, to: 'hi:u2' });
  for (const bad of ['hello there', 'hi:', 'hi:a b', 'hi:' + 'x'.repeat(57), 42]) assert.equal(sanitizeEvent({ t: 'wave', by: 'u1', to: bad }).to, undefined);
});

import { FX_IDS, fxText, fxFrom } from '../src/shared.js';
test('a shared moment is one known attraction id and a place; nothing else gets through', () => {
  for (const id of FX_IDS) { const t = fxText(id, 5123.46); assert.ok(t.length < 60); assert.deepEqual(fxFrom(t), { id, x: 5123.5 }); assert.deepEqual(sanitizeEvent({ t: 'wave', by: 'u', to: t, at: 1 }), { t: 'wave', by: 'u', at: 1, to: t, fx: id, x: 5123.5 }); }
  assert.equal(fxText('fireworks', 1), null); assert.equal(fxText('volcano', NaN), null);
  for (const bad of ['fx:chat:1', 'fx:volcano:hello', 'fx:volcano:1e9', 'fx:volcano:123456', 'fx:volcano', 'xfx:volcano:1']) { assert.equal(fxFrom(bad), null, bad); assert.equal(sanitizeEvent({ t: 'wave', to: bad }).fx, undefined, bad); }
});

// (Play Together look) a newer game in a room whose database still has OLDER rules: what those rules refuse is dropped,
// the look (`d`) first and alone, so the friend still sees the outfit; a refusal that is not about a field drops nothing.
import { writeState, stripState } from '../src/shared.js';
test('older database rules: the look is dropped first, the outfit only if the rules refuse it too, nothing for other refusals', async () => {
  const rules = known => st => Object.keys(st).every(k => known.includes(k) || st[k] == null) ? Promise.resolve(st) : Promise.reject(new Error('PERMISSION_DENIED'));
  const base = ['x', 'y', 'z', 't', 'f', 'g', 'r', 'h', 'l', 'c', 'k', 'ps'], st = { x: 1, y: 0, z: 0, c: 'pip', a: 'crown...', b: null, dk: null, d: 'ff6fae.stars' };
  // today's published rules (with `a`, `b` and `dk`, before the look): only the look is left out
  let f = {}; assert.deepEqual(await writeState(f, rules([...base, 'a', 'b', 'dk']), st), { x: 1, y: 0, z: 0, c: 'pip', a: 'crown...', b: null, dk: null }); assert.deepEqual(f, { noD: true });
  assert.deepEqual(await writeState(f, rules([...base, 'a', 'b', 'dk']), st), stripState(f, st), 'remembered: the next sends go through at once');
  // the new rules: everything is sent
  f = {}; assert.deepEqual(await writeState(f, rules([...base, 'a', 'b', 'dk', 'd']), st), st); assert.deepEqual(f, {});
  // rules older than build 101: neither the look nor the outfit
  f = {}; assert.deepEqual(await writeState(f, rules(base), st), { x: 1, y: 0, z: 0, c: 'pip' }); assert.ok(f.noD && f.noA);
  // a refusal that is not about a field (off line, signed out): nothing is switched off
  f = {}; await assert.rejects(writeState(f, () => Promise.reject(new Error('offline')), st)); assert.deepEqual(f, { noD: false, noA: false });
  // no look chosen: nothing to drop
  f = {}; const plain = { ...st, d: null }; assert.deepEqual(await writeState(f, rules([...base, 'a', 'b', 'dk']), plain), plain); assert.deepEqual(f, {});
});

test('a high five rides in the wave the rules accept ("h5:<id>"), and nothing else does', async () => {
  const { sanitizeEvent } = await import('../src/shared.js');
  const e = sanitizeEvent({ t: 'wave', to: 'h5:abc-12', by: 'x', at: 1 }); assert.ok(e && e.h5 && e.to === 'h5:abc-12');
  assert.ok(!sanitizeEvent({ t: 'wave', to: 'h5:<b>' }).h5); assert.ok(!sanitizeEvent({ t: 'wave', to: 'hi:abc' }).h5);
});
