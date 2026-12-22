// Dress-up, second slice: CLOTHES (src/dress-clothes.js and accessories.js wearClothes), checked on the real characters
// without a browser: what fits whom, painted clothes never touch her face, every top and pair of shoes really shows,
// skirts hang round her own middle on the right bone, and saved choices are cleaned (old saves: no clothes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDress } from '../tools/node-dress-kit.mjs';

const D = await loadDress(), { THREE, ACC, CL } = D;
const KINDS = ['pip', 'zuzu', 'jelly', 'sprout', 'puffle', 'luna', 'bloop', 'zip', 'glimmer', 'pompom', 'bibble', 'cosmo'];
const drawn = root => { let n = 0; root.updateMatrixWorld(true); root.traverse(o => { if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return; n++; }); return n; };

test('the clothes list: unique ids, known places, each with a picture', () => {
  const ids = CL.CLOTHES.map(q => q[0]); assert.equal(ids.length, new Set(ids).size);
  for (const [id, slot, pic, how] of CL.CLOTHES) { assert.ok(CL.CLOTHES_SLOTS.includes(slot), id); assert.ok(pic && pic.length <= 4, id); assert.ok(slot === 'skirt' ? typeof how === 'string' : Array.isArray(how), id); assert.ok(id.length < 12, id); }
  for (const s of CL.CLOTHES_SLOTS) assert.ok(CL.CLOTHES.filter(q => q[1] === s).length >= 2, s);
});

test('saved clothes are cleaned: unknown things or things in the wrong place are dropped', () => {
  assert.equal(CL.cleanClothes(undefined), null); assert.equal(CL.cleanClothes('dress'), null); assert.equal(CL.cleanClothes({}), null);
  assert.deepEqual(CL.cleanClothes({ top: 'dress', feet: 'boots', skirt: 'tutu', hat: 'crown' }), { top: 'dress', skirt: 'tutu', feet: 'boots' });
  assert.equal(CL.cleanClothes({ top: 'boots', feet: 'nothing' }), null);
  assert.equal(CL.clothesLook(ACC.FIT.pip, { skirt: 'tutu' }), null, 'a skirt is a shape, not paint');
});

for (const kind of KINDS) test(`${kind}: clothes that fit, never on her face`, () => {
  const P = D.buildCharacter(kind, {}), M = ACC.measureOf(P, kind), fit = ACC.FIT[kind];
  const a = P.mesh.geometry.attributes, names = P.mesh.skeleton.bones.map(b => b.name), n = a.position.count;
  const geo = { position: a.position.array, normal: a.normal.array, color: a.color.array, skinIndex: a.skinIndex.array, skinWeight: a.skinWeight.array };
  const lim = CL.limOf(fit), faceY = fit.face.p[1], out = new Float32Array(a.color.array.length);
  const fits = CL.CLOTHES.filter(q => ACC.clothesFits(M, q[0])).map(q => q[0]);
  assert.ok(fits.length >= 2, `${kind}: something to wear (${fits})`);
  for (const id of fits) { const it = CL.clothesItem(id); if (it[1] === 'skirt') continue;
    out.set(geo.color); CL.paintClothes(out, geo, names, lim, [it[3]]);
    let changed = 0, onFace = 0; const headI = lim.headBone ? names.indexOf(lim.headBone) : -1;
    for (let i = 0; i < n; i++) { const d = Math.abs(out[i * 3] - geo.color[i * 3]) + Math.abs(out[i * 3 + 1] - geo.color[i * 3 + 1]) + Math.abs(out[i * 3 + 2] - geo.color[i * 3 + 2]); if (d < .03) continue; changed++;
      const y = geo.position[i * 3 + 1], z = geo.position[i * 3 + 2]; let headW = 0; for (let k = 0; k < 4; k++) if (geo.skinIndex[i * 4 + k] === headI) headW += geo.skinWeight[i * 4 + k];
      if (it[1] === 'top' && (y > M.yTop + .04 || (y > faceY - .12 * (fit.face.s || 1) && z > 0 && Math.abs(geo.position[i * 3]) < .3)) || headW > .8) onFace++; }
    assert.ok(changed > 40, `${kind} ${id}: it shows (${changed} points)`);
    assert.equal(onFace, 0, `${kind} ${id}: nothing painted on her face`); }
  // the skirt: on the bone her middle follows, round her middle, one draw (joined with whatever else hangs there)
  if (fits.includes('skirt')) {
    const bare = drawn(P.root); ACC.wearClothes(P, kind, { skirt: 'skirt' }); const s = P.worn.skirt;
    assert.ok(s && s.parent === P.mesh.skeleton.bones[M.ringBone], `${kind}: the skirt hangs from her middle's bone`);
    assert.equal(drawn(P.root), bare + 1);
    const box = new THREE.Box3().setFromObject(s, true), size = box.getSize(new THREE.Vector3());
    assert.ok(size.x > M.rx * 2 && size.x < M.rx * 2 * 1.6 + .1, `${kind}: as wide as her middle, a little flared (${size.x.toFixed(2)} vs ${(M.rx * 2).toFixed(2)})`);
    assert.ok(box.max.y < faceY, `${kind}: below her face`);
    ACC.wearClothes(P, kind, { skirt: 'tutu' }); assert.equal(P.worn.skirt.userData.acc, 'tutu');
    ACC.wear(P, kind, fit.neck ? { neck: 'scarf' } : { back: 'cape' });
    ACC.wearClothes(P, kind, null); assert.ok(!P.worn.skirt, 'taken off'); assert.ok(drawn(P.root) <= bare + 1);
  }
});

test('Zuzu the star (nearly all face) gets shoes for her points but no tops or skirts; a jelly or a cloud gets no shoes', () => {
  const M = k => ACC.measureOf(D.buildCharacter(k, {}), k);
  assert.ok(!ACC.clothesFits(M('zuzu'), 'tshirt') && !ACC.clothesFits(M('zuzu'), 'tutu') && ACC.clothesFits(M('zuzu'), 'boots'));
  assert.ok(!ACC.clothesFits(M('puffle'), 'sneakers') && !ACC.clothesFits(M('bloop'), 'sneakers'));
  assert.ok(ACC.clothesFits(M('pip'), 'dress') && ACC.clothesFits(M('pip'), 'sneakers') && ACC.clothesFits(M('pip'), 'tutu'));
});

test('clothes and a pattern together are painted into the one patterned body (no new mesh)', () => {
  const look = CL.clothesLook(ACC.FIT.pip, { top: 'dress', feet: 'sneakers' });
  const P = D.buildCharacter('pip', { pattern: 'spots', pat2: '#ffffff', clothes: look }), P0 = D.buildCharacter('pip', {});
  assert.equal(drawn(P.root), drawn(P0.root));
  assert.equal(P.mesh.geometry.attributes.position, P0.mesh.geometry.attributes.position, 'the shape is shared');
  assert.match(P.mesh.geometry.userData.patKey, /^spots.*~dress\.sneakers\.$/);
});

test('eye colours: every friend can take another iris colour, with the same eyes and the same draws', () => {
  for (const kind of KINDS) {
    const A = D.buildCharacter(kind, {}), B = D.buildCharacter(kind, { eye: ACC.EYE_COLOURS[10] });
    const iris = P => P.eyes.map(e => e.userData.gaze.children[0].material);
    assert.equal(A.eyes.length, B.eyes.length, kind); assert.equal(drawn(A.root), drawn(B.root), kind);
    assert.ok(iris(B).every(m => m === iris(B)[0]) && iris(B)[0] !== iris(A)[0], `${kind}: the chosen colour is used for both eyes`);
    assert.equal(iris(B)[0].type, iris(A)[0].type, 'the same kind of material: no new shader');
  }
  assert.equal(new Set(ACC.EYE_COLOURS).size, ACC.EYE_COLOURS.length);
});
