// GETTING OFF A RIDE (src/getoff.js): every ride can be left with the one 🏁 button, JUMP never ends one, and the picture on
// 🐾 is what 🐾 does. The rules are checked directly; then the real source is read, so a NEW ride without a way off fails here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { AUTO, canGetOff, pawDoes, pawPicture, quitter } from '../src/getoff.js';

test('no ride, a lift and a short slide have no button; a long slide, a whale and a coaster have', () => {
  assert.equal(canGetOff(null), false); assert.equal(canGetOff({ type: 'lift' }), false); assert.equal(canGetOff({ type: 'slide', len: 20 }), false);
  assert.equal(canGetOff({ type: 'slide', len: 120 }), true); assert.equal(canGetOff({ type: 'whale' }), true); assert.equal(canGetOff({ type: 'coaster', C: {} }), true);
  assert.equal(canGetOff({ type: 'coaster', C: {}, skip: true }), false);
  assert.equal(canGetOff({ type: 'rocket', phase: 'in' }), true); assert.equal(canGetOff({ type: 'rocket', phase: 'fly' }), false);
  assert.equal(canGetOff({ type: 'wheel', phase: 'board' }), true); assert.equal(canGetOff({ type: 'wheel', phase: 'off' }), false); assert.equal(canGetOff({ type: 'wheel', phase: 'ride', hurry: true }), false); assert.equal(canGetOff({ type: 'wheel', phase: 'ride' }), true);
});
test('a ride made by a shared helper can be left, once; its 🐾 does not throw her off by surprise', () => {
  const R = quitter({ type: 'icetrail', noExit: true }); assert.equal(canGetOff(R), true); assert.equal(pawDoes(R), 'cheer');
  R.getOff(); assert.equal(R.quit, true); assert.equal(canGetOff(R), false);
  assert.equal(pawDoes(quitter({ type: 'jswing', noExit: false })), 'off');
});
test('the picture on 🐾 is what it does', () => {
  const off = () => { };
  assert.deepEqual([pawPicture({ type: 'kart' }), pawPicture({ type: 'rover', getOff: off, onPaw: () => { }, pawIcon: '🪨' }), pawPicture({ type: 'throne', getOff: off, onPaw: off }), pawPicture({ type: 'lavaraft', onJump: () => { } }), pawPicture({ type: 'x', onPaw: () => { }, pawIcon: () => '🛗' })].map(p => p.icon), ['🏁', '🪨', '🏁', '⬆️', '🛗']);
});
test('every ride in the source that holds her has a way off', () => {
  const dir = new URL('../src/', import.meta.url), bad = [], seen = new Set();
  const OWN = { deep: 'deepspace.js (its own ⏏️ and home buttons)', ocean: 'ocean.js (the boat docks)', bubble: 'bubbles.js (💥 pops it)' };
  for (const f of readdirSync(dir)) { if (!f.endsWith('.js')) continue; const s = readFileSync(new URL(f, dir), 'utf8');
    for (const m of s.matchAll(/\{ type: '(\w+)'[^}\n]*noExit: true/g)) { const type = m[1]; seen.add(type); if (AUTO.has(type) || (OWN[type] && OWN[type].startsWith(f))) continue;
      if (!s.slice(m.index, m.index + 3500).includes('getOff') && !/quitter\(R?\)/.test(s.slice(m.index, m.index + 200))) bad.push(f + ': ' + type); } }
  assert.deepEqual(bad, []); assert.ok(seen.size >= 20, 'rides found: ' + seen.size);
});
test('no ride still uses JUMP as its way off', () => {
  const dir = new URL('../src/', import.meta.url), bad = [];
  for (const f of readdirSync(dir)) { if (!f.endsWith('.js')) continue; const s = readFileSync(new URL(f, dir), 'utf8');
    for (const m of s.matchAll(/onJump = (R\.onPaw = )?\(\) => \{ (if \([^)]*\) )?\{? ?(R\.(off|hop|stop|end|letGo) = |stop\(|leave\(|danceEnd\(|stopAim\()/g)) if (!/wswing/.test(s.slice(m.index - 200, m.index))) bad.push(f + ': ' + m[0]);
    if (/(JUMP|Press JUMP) (to )?(hops? (off|out|down)|lets? go!|stop)/.test(s.replace(/\/\/.*$/gm, ''))) bad.push(f + ': says JUMP gets off'); }
  assert.deepEqual(bad, []);
});
