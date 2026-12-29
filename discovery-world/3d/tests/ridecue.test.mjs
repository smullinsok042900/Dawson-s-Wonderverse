// WHAT TO TOUCH NOW on a ride (src/ridecue.js): every ride that needs a button has a cue, it comes and goes at the right
// moments, and the voice says one thing at a time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CUES, cueOf, cueShows, firstThing, FIRST, AGAIN } from '../src/ridecue.js';
import { AUTO } from '../src/getoff.js';
test('a cue comes after a moment, goes when she uses it, comes back when she does nothing', () => {
  const c = cueOf({ type: 'hotair' }); assert.equal(c.btn, 'up');
  assert.equal(cueShows(c, { idle: 0, used: false }), false); assert.equal(cueShows(c, { idle: FIRST + .1, used: false }), true);
  assert.equal(cueShows(c, { idle: FIRST + .1, used: true }), false); assert.equal(cueShows(c, { idle: AGAIN + .1, used: true }), true);
});
test('a moment that matters glows at once, and only then', () => {
  let near = false; const R = { type: 'lavaraft', cue: () => near ? 'jump' : null };
  assert.equal(cueOf(R), null); near = true; assert.equal(cueOf(R).btn, 'jump'); assert.equal(cueShows(cueOf(R), { idle: 0, used: true }), true);
  assert.equal(cueOf(null), null); assert.equal(cueOf({ type: 'carousel' }), null);
});
test('the voice: a line with several controls keeps only what the ride is; a line with one control is left alone', () => {
  assert.equal(firstThing('🚜 Vroom! You are driving the tractor! ◀ ▶ to drive. Scoop up the four pumpkins! Tap the flag to hop off.'), 'Vroom! You are driving the tractor! Scoop up the four pumpkins!'.replace('Vroom', '🚜 Vroom'));
  assert.equal(firstThing('🪂 So high! Press JUMP to dive!'), '🪂 So high! Press JUMP to dive!');
});
test('every steered ride in the source has a cue (or says why not)', () => {
  const dir = new URL('../src/', import.meta.url), none = new Set(['deep', 'ocean', 'bubble', 'throne', 'upride', 'snowdance', 'mdisc', 'suntower']), bad = [];
  // (deep/ocean: slice E; bubble, throne, upride, mdisc, suntower: nothing needs pressing; snowdance: the big arrow in the world is the cue)
  for (const f of readdirSync(dir)) { if (!f.endsWith('.js')) continue; const s = readFileSync(new URL(f, dir), 'utf8');
    for (const m of s.matchAll(/(?:\{ type: '(\w+)'[^}\n]*(?:noExit|stick): true|(?:ride|rideTo|sunRide)\(k, '(\w+)')/g)) { const type = m[1] || m[2]; if (!AUTO.has(type) && !none.has(type) && !(type in CUES)) bad.push(f + ': ' + type); } }
  assert.deepEqual(bad, []);
});
test('a ride listed as saying the moment itself really does', () => {
  const all = readdirSync(new URL('../src/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join('\n');
  for (const [type, c] of Object.entries(CUES)) if (c === null && type !== 'coaster' && !(type === 'bungee')) assert.match(all.slice(all.indexOf(`'${type}'`)), /\.cue = \(\) =>/, type);
});
