// (start-up) The quick sculpting of src/sculpt.js must give exactly the same creature as the plain version, to the last bit.
import test from 'node:test'; import assert from 'node:assert/strict'; import { loadDress } from '../tools/node-dress-kit.mjs'; import { sculptCore as plain } from './sculpt-plain.mjs';
const D = await loadDress(), quick = D.sculptCore;
const numbers = spec => { const bone = new Map(spec.bones.map((b, i) => [b.name, i])), col = c => { const k = new D.THREE.Color(c); return [k.r, k.g, k.b]; };
  return { voxel: spec.voxel, boneCount: spec.bones.length, parts: spec.parts.map(p => ({ ...p, color: p.carve ? [0, 0, 0] : col(p.color), bone: p.carve ? 0 : bone.get(p.bone) ?? 0, box: undefined })), paints: (spec.paints || []).map(p => ({ ...p, color: col(p.color) })) }; };
const same = (name, spec) => test(`sculpting ${name}: the same to the last bit`, () => { const a = plain(numbers(spec)), b = quick(numbers(spec)); assert.ok(a.position.length > 3000);
  for (const k in a) { assert.equal(b[k].length, a[k].length, k); let bad = -1; for (let i = 0; i < a[k].length; i++) if (!Object.is(a[k][i], b[k][i])) { bad = i; break; } assert.equal(bad, -1, `${k} differs at ${bad}`); } });
same('Pip', D.pipSpec({})); same('Zuzu', D.zuzuSpec({})); same('Jelly', D.jellySpec({})); same('Sprout', D.sproutSpec({}));
for (const [k, f] of Object.entries(D.FRIENDS)) if (typeof f.spec === 'function') same(k, f.spec({}));
// shapes that move off the usual paths: a limb of no length, an unknown shape, carvings that touch nothing, a big soft melt
same('odd shapes', { voxel: .05, bones: [{ name: 'a' }, { name: 'b' }], parts: [{ type: 'sphere', c: [0, 1, 0], r: .5, bone: 'a', color: '#ff0000', k: .4 }, { type: 'limb', a: [.3, .4, 0], b: [1.2, .1, .3], ra: .2, rb: .05, bone: 'b', color: '#00ff00', k: .3 }, { type: 'ellipsoid', c: [-1.5, 1, 0], r: [.3, .6, .2], bone: 'a', color: '#0000ff', bare: true },
  { type: 'sphere', c: [.2, 1.3, .3], r: .2, carve: true }, { type: 'limb', a: [5, 5, 5], b: [6, 5, 5], ra: .1, rb: .1, carve: true, k: .1 }] });
