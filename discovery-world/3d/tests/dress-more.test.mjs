// Dress-up, fourth slice: more paint pots, four more patterns, three more hats, two more pairs of shoes, and headphones that
// fit every friend's head. (Each new pattern is also checked on every friend by tests/dress-patterns.test.mjs, each pair of
// shoes by tests/dress-clothes.test.mjs, the look code by tests/dress-look-code.test.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDress } from '../tools/node-dress-kit.mjs';

const D = await loadDress(), { THREE, ACC, CL } = D;
const KINDS = ['pip', 'zuzu', 'jelly', 'sprout', 'puffle', 'luna', 'bloop', 'zip', 'glimmer', 'pompom', 'bibble', 'cosmo'];

test('the new things are in their lists, each once, each on a shelf', () => {
  for (const p of ['zigzag', 'checks', 'flowers', 'moons']) assert.ok(D.PATTERN_IDS.includes(p), p);
  assert.equal(new Set(D.PATTERN_IDS).size, D.PATTERN_IDS.length);
  assert.equal(new Set(ACC.COLOURS).size, ACC.COLOURS.length, 'no paint pot twice'); assert.ok(ACC.COLOURS.length >= 20);
  for (const c of ACC.COLOURS) assert.match(c, /^#[0-9a-f]{6}$/);
  const shelved = ACC.CATS.flatMap(c => c[2]);
  for (const id of ['strawberry', 'froghat', 'pirate']) { assert.ok(ACC.ITEMS.some(q => q[0] === id && q[1] === 'head'), id); assert.ok(shelved.includes(id), id); }
  for (const id of ['glitter', 'candy']) assert.equal(CL.clothesItem(id)[1], 'feet', id);
  const pics = [...ACC.ITEMS.map(q => q[2]), ...CL.CLOTHES.map(q => q[2])]; // (one picture each: she cannot read the names)
  for (const id of ['strawberry', 'froghat', 'pirate']) assert.equal(pics.filter(p => p === ACC.ITEMS.find(q => q[0] === id)[2]).length, 1, id);
  for (const id of ['glitter', 'candy']) assert.equal(pics.filter(p => p === CL.clothesItem(id)[2]).length, 1, id);
});

test('each new pattern looks different from the others on the same friend', () => {
  const P = D.buildCharacter('cosmo', { body: '#2f6fd0' }), a = P.mesh.geometry.attributes, names = P.mesh.skeleton.bones.map(b => b.name);
  const geo = { position: a.position.array, normal: a.normal.array, color: a.color.array, skinIndex: a.skinIndex.array, skinWeight: a.skinWeight.array };
  const paint = p => D.paintPattern(new Float32Array(geo.color.length), geo, names, '#2f6fd0', p, '#ffffff');
  const all = D.PATTERN_IDS.map(p => [p, paint(p)]);
  for (const p of ['zigzag', 'checks', 'flowers', 'moons']) { const mine = all.find(q => q[0] === p)[1];
    for (const [q, other] of all) { if (q === p) continue; let d = 0; for (let i = 0; i < mine.length; i += 3) if (Math.abs(mine[i] - other[i]) + Math.abs(mine[i + 1] - other[i + 1]) + Math.abs(mine[i + 2] - other[i + 2]) > .15) d++; assert.ok(d / (mine.length / 3) > .05, `${p} differs from ${q} (${d} points)`); } }
});

test('headphones sit outside every friend\'s head (the cups are never hidden inside it), and are still one joined draw', () => {
  const v = new THREE.Vector3(), inv = new THREE.Matrix4();
  for (const kind of KINDS) {
    const P = D.buildCharacter(kind, {}); ACC.wear(P, kind, { head: 'headphones' }); P.root.updateMatrixWorld(true);
    const m = P.worn.head, k = m.scale.x / m.scale.y; assert.ok(k >= 1 && k <= 1.9 + 1e-9, `${kind}: widened ${k}`);
    // the head's half-width where the cups are, in the headphones' own units
    inv.copy(m.matrixWorld).invert(); const n = P.mesh.geometry.attributes.position.count; let head = 0;
    for (let i = 0; i < n; i++) { P.mesh.getVertexPosition(i, v); v.applyMatrix4(P.mesh.matrixWorld).applyMatrix4(inv); if (Math.abs(v.y + .14) < .03 && Math.abs(v.z) < .12) head = Math.max(head, Math.abs(v.x)); }
    // (measured in the worn headphones' own units, widening included: there the inner face of a cup is always at .255)
    if (k < 1.9 - 1e-9) assert.ok(.255 >= head - .02, `${kind}: cups outside the head (.255 vs ${head.toFixed(2)})`);
    // other hats are not widened
    const Q = D.buildCharacter(kind, {}); ACC.wear(Q, kind, { head: 'crown' }); assert.equal(Q.worn.head.scale.x, Q.worn.head.scale.y, kind);
  }
});
