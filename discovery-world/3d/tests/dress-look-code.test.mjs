// Play Together: friends see her LOOK (colour, pattern and its second colour, eye colour, clothes). It travels in a field
// of its own, `d` (accessories.js lookCode / lookFrom), that older games never read. Checked here without a browser: the
// code is short and survives the trip, anything unknown or broken is dropped piece by piece, it passes the database rules
// (firebase-rules.json, shared.js playerOk), and a friend in the same shape and colour in another look never repaints hers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadDress } from '../tools/node-dress-kit.mjs';
import { playerOk } from '../src/shared.js';

const D = await loadDress(), { ACC, CL } = D;
const RULES = JSON.parse(readFileSync(new URL('../firebase-rules.json', import.meta.url), 'utf8')).rules.dw3.rooms.$code.players.$uid;
const ruleD = RULES.d['.validate'], ruleRe = new RegExp(/matches\(\/(.*)\/\)/.exec(ruleD)[1]);
const rulesOk = v => typeof v === 'string' && v.length < 60 && ruleRe.test(v); // what the published rule says, read from the file
const longest = list => list.reduce((a, b) => (b.length > a.length ? b : a), '');

test('a whole look survives the trip, exactly', () => {
  const look = { body: '#FF6FAE', pattern: { p: 'stars', c: '#ffffff' }, eye: '#2f6fff', clothes: { top: 'dress', skirt: 'tutu', feet: 'sneakers' } };
  const code = ACC.lookCode(look);
  assert.equal(code, 'ff6fae.stars.ffffff.2f6fff.dress.tutu.sneakers');
  assert.deepEqual(ACC.lookFrom(code), { body: '#ff6fae', pattern: { p: 'stars', c: '#ffffff' }, eye: '#2f6fff', clothes: { top: 'dress', skirt: 'tutu', feet: 'sneakers' } });
  // parts of a look: only what she chose
  assert.equal(ACC.lookCode({ eye: '#ff6fae' }), '...ff6fae');
  assert.deepEqual(ACC.lookFrom('...ff6fae'), { body: undefined, pattern: null, eye: '#ff6fae', clothes: null });
  assert.equal(ACC.lookCode({ clothes: { feet: 'boots' } }), '......boots');
  assert.deepEqual(ACC.lookFrom('......boots').clothes, { feet: 'boots' });
  assert.equal(ACC.lookCode({ body: '#a3e88f' }), 'a3e88f');
  // nothing chosen: nothing sent (an older save, or a friend in their own colours)
  assert.equal(ACC.lookCode({}), ''); assert.equal(ACC.lookCode(null), '');
  assert.equal(ACC.lookCode(ACC.savedLook({}, 'pip')), ''); assert.equal(ACC.lookFrom(''), null);
});

test('the longest possible look still fits the field (under 60 letters)', () => {
  const pat = longest(D.PATTERN_IDS), top = longest(CL.CLOTHES.filter(q => q[1] === 'top').map(q => q[0])),
    skirt = longest(CL.CLOTHES.filter(q => q[1] === 'skirt').map(q => q[0])), feet = longest(CL.CLOTHES.filter(q => q[1] === 'feet').map(q => q[0]));
  const code = ACC.lookCode({ body: '#123456', pattern: { p: pat, c: '#abcdef' }, eye: ACC.EYE_COLOURS[0], clothes: { top, skirt, feet } });
  assert.equal(code.split('.').length, 7, code); assert.ok(code.length < 60, `${code.length} letters: ${code}`);
  assert.ok(rulesOk(code) && playerOk({ x: 0, y: 0, z: 0, t: 0, d: code }), code);
  // every pattern, eye colour and piece of clothing on its own, too
  for (const p of D.PATTERN_IDS) assert.ok(rulesOk(ACC.lookCode({ pattern: { p, c: '#ffffff' } })), p);
  for (const e of ACC.EYE_COLOURS) assert.ok(rulesOk(ACC.lookCode({ eye: e })), e);
  for (const [id, slot] of CL.CLOTHES) { const c = ACC.lookCode({ clothes: { [slot]: id } }); assert.ok(rulesOk(c), id); assert.deepEqual(ACC.lookFrom(c).clothes, { [slot]: id }); }
});

test('anything broken or unknown is dropped, piece by piece (a newer game, or a bad record)', () => {
  for (const bad of [null, 42, {}, 'ABC', 'ff6fae.stars.#fff', 'x'.repeat(60), '<b>.stars', 'ff6fae stars']) assert.equal(ACC.lookFrom(bad), null, String(bad));
  // an unknown pattern, eye colour or piece of clothing (from a newer game): the rest still shows
  assert.deepEqual(ACC.lookFrom('ff6fae.zigzag.ffffff.123456.dress.cape.rocketboots'), { body: '#ff6fae', pattern: null, eye: undefined, clothes: { top: 'dress' } });
  // something in the wrong place is not worn
  assert.equal(ACC.lookFrom('....boots..dress'), null);
  // a pattern without its second colour gets the white one; a body colour that is not a colour is left out
  assert.deepEqual(ACC.lookFrom('fff.spots').pattern, { p: 'spots', c: '#ffffff' }); assert.equal(ACC.lookFrom('fff.spots').body, undefined);
  // parts a newer game adds at the end are ignored
  assert.deepEqual(ACC.lookFrom('ff6fae.stars.ffffff.2f6fff.dress.tutu.sneakers.cape.wand'), ACC.lookFrom('ff6fae.stars.ffffff.2f6fff.dress.tutu.sneakers'));
  // and the database refuses what is not a look at all
  for (const bad of ['FF6FAE', 'a#b', 'x'.repeat(60), 'a b']) { assert.equal(rulesOk(bad), false, bad); assert.equal(playerOk({ x: 0, y: 0, z: 0, t: 0, d: bad }), false, bad); }
  assert.ok(playerOk({ x: 0, y: 0, z: 0, t: 0, d: null }), 'no look: fine');
});

test('the database rules: `d` is a short text of colours and ids, and nothing else changed', () => {
  assert.match(ruleD, /isString\(\)/); assert.match(ruleD, /length < 60/);
  assert.equal(RULES.$other['.validate'], false, 'still nothing unknown');
  for (const k of ['a', 'dk', 'ps']) assert.match(RULES[k]['.validate'], /length < 60/, k);
});

test('the outfit code is unchanged: an older game reads it exactly as before', () => {
  const o = { head: 'crown', face: 'sunglasses', back: 'wings' }, code = ACC.outfitCode(o);
  assert.equal(code, 'crown.sunglasses..wings'); assert.deepEqual(ACC.outfitFrom(code), o); assert.ok(code.length < 60);
});

test('a friend dressed from her look looks like her; a friend of the same shape and colour in another look never repaints her', () => {
  const kind = 'pip', mine = { body: '#ff6fae', pattern: { p: 'stars', c: '#ffffff' }, eye: '#2f6fff', clothes: { top: 'dress', feet: 'sneakers' } };
  const me = D.buildCharacter(kind, ACC.lookStyle(kind, mine));
  const before = Float32Array.from(me.mesh.geometry.attributes.color.array);
  // her friend in the room sends her look; it arrives, and the friend is built the same way, as their own copy
  const sameLook = ACC.lookFrom(ACC.lookCode(mine)), friend = D.buildCharacter(kind, ACC.lookStyle(kind, sameLook, 'f0'));
  assert.notEqual(friend.mesh.geometry, me.mesh.geometry, 'their own painted body');
  assert.deepEqual(Array.from(friend.mesh.geometry.attributes.color.array), Array.from(before), 'painted exactly like hers');
  assert.equal(friend.mesh.geometry.attributes.position, me.mesh.geometry.attributes.position, 'the shape itself is shared (no new memory for it)');
  // another friend, same shape and colour, other pattern and clothes
  const other = D.buildCharacter(kind, ACC.lookStyle(kind, ACC.lookFrom('ff6fae.spots.ffd23f..overalls'), 'f1'));
  assert.notDeepEqual(Array.from(other.mesh.geometry.attributes.color.array), Array.from(before));
  assert.deepEqual(Array.from(me.mesh.geometry.attributes.color.array), Array.from(before), 'hers is untouched');
  assert.deepEqual(Array.from(friend.mesh.geometry.attributes.color.array), Array.from(before), 'the first friend is untouched');
  // the friend's eyes are the colour she chose
  const iris = P => P.eyes.map(e => e.userData.gaze.children[0].material), blue = iris(D.buildCharacter(kind, { eye: '#2f6fff' }))[0];
  assert.ok(iris(friend).every(m => m === blue) && iris(D.buildCharacter(kind, {}))[0] !== blue, 'her eye colour');
  // a friend with no look (an older game sends none) is built exactly as before
  const plain = D.buildCharacter(kind, ACC.lookStyle(kind, ACC.lookFrom(undefined), 'f2')), base = D.buildCharacter(kind, {});
  assert.equal(plain.mesh.geometry, base.mesh.geometry);
});
