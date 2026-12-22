// Dress-up, second slice (speed): worn things that hang from the same bone are drawn as ONE joined mesh (accessories.js
// regroup). Checked on the real characters and accessories, without a browser: fewer drawn meshes, the joined mesh sits
// exactly where the separate things were, moving things (flapping, bobbing, the helmet's glass) stay separate, and taking
// things off puts everything back as before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDress } from '../tools/node-dress-kit.mjs';

const D = await loadDress(), { THREE, ACC } = D;
const drawn = root => { let n = 0; root.updateMatrixWorld(true); root.traverse(o => { if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return; n++; }); return n; };
const boxOf = objs => { const b = new THREE.Box3(); for (const o of objs) { o.updateMatrixWorld(true); b.union(new THREE.Box3().setFromObject(o, true)); } return b; }; // (precise: every vertex)
const KINDS = ['pip', 'zuzu', 'jelly', 'sprout', 'puffle', 'luna', 'bloop', 'zip', 'glimmer', 'pompom', 'bibble', 'cosmo'];

for (const kind of KINDS) test(`${kind}: worn things on one bone are one draw`, () => {
  const P = D.buildCharacter(kind, {}), bare = drawn(P.root), fit = ACC.FIT[kind];
  const outfit = {}; for (const [slot, id] of [['head', 'crown'], ['face', 'sunglasses'], ['neck', 'scarf'], ['back', 'cape']]) if (fit[slot]) outfit[slot] = id;
  ACC.wear(P, kind, outfit);
  const worn = Object.values(P.worn).filter(Boolean), byBone = new Map(); for (const h of worn) byBone.set(h.parent, (byBone.get(h.parent) || 0) + 1);
  const saved = [...byBone.values()].reduce((s, c) => s + (c > 1 ? c - 1 : 0), 0);
  assert.equal(drawn(P.root), bare + worn.length - saved, `${kind}: ${worn.length} things, ${saved} saved by joining`);
  for (const m of P.wornDraw) { const hs = m.userData.joined.map(id => worn.find(h => h.userData.acc === id));
    const a = boxOf([m]), b = boxOf(hs); assert.ok(a.min.distanceTo(b.min) < 1e-4 && a.max.distanceTo(b.max) < 1e-4, `${kind}: the joined mesh sits where its things were`);
    assert.equal(m.material, hs[0].material, 'the same shared material: no new shader'); }
  // everything off: back to the bare character
  ACC.wear(P, kind, {}); assert.equal(drawn(P.root), bare); assert.equal(P.wornDraw.length, 0);
});

test('things that move by themselves are never joined', () => {
  const P = D.buildCharacter('pip', {});
  ACC.wear(P, 'pip', { head: 'helmet', face: 'goggles', neck: 'scarf', back: 'wings' });
  const joined = P.wornDraw.flatMap(m => m.userData.joined);
  assert.ok(!joined.includes('helmet') && !joined.includes('wings'), 'the helmet (glass bubble) and flapping wings stay themselves');
  assert.ok(P.worn.back.visible && P.worn.head.visible);
  ACC.wear(P, 'pip', { head: 'crown', face: 'goggles', neck: 'scarf', back: 'balloon' });
  assert.deepEqual(P.wornDraw.map(m => m.userData.joined.slice().sort()), [['crown', 'goggles']]);
  assert.ok(P.worn.back.visible, 'the bobbing balloon is drawn by itself');
  ACC.wear(P, 'pip', { head: 'crown', face: 'goggles', neck: 'scarf', back: 'balloon' });
  assert.equal(P.wornDraw.length, 1, 'wearing the same again changes nothing');
});
