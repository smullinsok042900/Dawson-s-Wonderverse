// (dress-up surprises on the planets) the gift boxes' things, without a browser: each is a real thing on a shelf, found only
// in its own place's box, with its own picture; what she already had is not locked; the codes friends see stay short; each
// fits the friends it should, and the box itself is one small merged shape. (The page: tests/dress-gifts.cjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDress } from '../tools/node-dress-kit.mjs';
import { GIFTS, GIFT_ON, giftModel } from '../src/dress-gifts.js';
import * as K from '../src/spacekit.js';

const D = await loadDress(), { ACC, CL } = D;
const KINDS = ['pip', 'zuzu', 'jelly', 'sprout', 'puffle', 'luna', 'bloop', 'zip', 'glimmer', 'pompom', 'bibble', 'cosmo'];
const isItem = id => ACC.ITEMS.some(q => q[0] === id), isClothes = id => !!CL.clothesItem(id);

test('each gift box holds one new thing: real, on a shelf, its own picture, found only there', () => {
  const items = Object.values(GIFTS).map(g => g.item), shelved = ACC.CATS.flatMap(c => c[2]), pics = [...ACC.ITEMS.map(q => q[2]), ...CL.CLOTHES.map(q => q[2])];
  assert.equal(new Set(items).size, items.length, 'one thing per box');
  assert.ok(items.length >= 4);
  for (const [pl, g] of Object.entries(GIFTS)) {
    assert.ok(isItem(g.item) || isClothes(g.item), g.item);
    if (isItem(g.item)) assert.ok(shelved.includes(g.item), `${g.item} is on a shelf`);
    const pic = isItem(g.item) ? ACC.ITEMS.find(q => q[0] === g.item)[2] : CL.clothesItem(g.item)[2];
    assert.equal(pics.filter(p => p === pic).length, 1, `${g.item}: its own picture`);
    assert.equal(ACC.FOUND_ON[g.item], pl, `${g.item} is found ${g.where}`); assert.equal(GIFT_ON[g.item], pl);
    assert.match(ACC.whereOf(g.item), /^(on|in) /);
    assert.ok(g.item.length < 12 && /^[a-z]+$/.test(g.item), 'a short id of letters');
    assert.ok(g.dx > 10 && g.z < -1 && g.z > -3, `${pl}: beside the path, after the landing`);
  }
  // nothing she already had becomes a surprise: the only things locked are the old planet finds and the new boxes' things
  assert.deepEqual(Object.keys(ACC.FOUND_ON).sort(), [...Object.values(ACC.FOUND), ...items].sort());
});

test("the codes friends see stay inside the published rules (her things worn, and her look's shoes)", () => {
  const longest = ACC.SLOTS.map(([s]) => ACC.ITEMS.filter(q => q[1] === s).reduce((a, q) => (q[0].length > a.length ? q[0] : a), ''));
  const code = ACC.outfitCode(Object.fromEntries(ACC.SLOTS.map(([s], i) => [s, longest[i]])));
  assert.ok(code.length < 60, code);
  for (const g of Object.values(GIFTS)) if (isClothes(g.item)) { const feet = CL.CLOTHES.filter(q => q[1] === CL.clothesItem(g.item)[1]).map(q => q[0]);
    assert.ok(g.item.length <= Math.max(...feet.filter(f => f !== g.item).map(f => f.length)), `${g.item}: no longer than the longest already there, so the look code does not grow`); }
  for (const g of Object.values(GIFTS)) if (isItem(g.item)) { const slot = ACC.ITEMS.find(q => q[0] === g.item)[1]; assert.deepEqual(ACC.outfitFrom(ACC.outfitCode({ [slot]: g.item })), { [slot]: g.item }); }
});

test('each new thing goes on every friend that its place on the body fits, on a bone', () => {
  for (const g of Object.values(GIFTS)) { if (!isItem(g.item)) continue; const slot = ACC.ITEMS.find(q => q[0] === g.item)[1]; let on = 0;
    for (const kind of KINDS) { if (!ACC.fits(kind, g.item)) continue; const P = D.buildCharacter(kind, {}); ACC.wear(P, kind, { [slot]: g.item }); const m = P.worn[slot];
      assert.ok(m && m.userData.acc === g.item, `${kind} wears the ${g.item}`); assert.ok(m.parent && m.parent.isBone, `${kind}: on a bone`); on++; }
    const peer = ACC.ITEMS.find(q => q[1] === slot && q[0] !== g.item)[0]; assert.ok(on >= 1 && on === KINDS.filter(k => ACC.fits(k, peer)).length, `${g.item} fits every friend a ${peer} fits (${on})`); }
  for (const g of Object.values(GIFTS)) if (isClothes(g.item)) assert.ok(ACC.clothesFits(ACC.measureOf(D.buildCharacter('pip', {}), 'pip'), g.item), `Pip can wear the ${g.item}`);
});

test('the gift box is one merged shape, about 1.7 m wide and 2 m high, standing on the ground', () => {
  const b = giftModel(K, '#b58cff', '#ffd23f'), m = b.mesh(K.shinyMat()); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
  assert.ok(m.isMesh && !m.children.length, 'one mesh');
  assert.ok(bb.min.y > -.05 && bb.max.y < 2.3 && bb.max.x - bb.min.x > 1.5 && bb.max.x - bb.min.x < 2, JSON.stringify(bb));
  assert.ok(m.geometry.attributes.position.count < 4000, 'small: ' + m.geometry.attributes.position.count);
});
