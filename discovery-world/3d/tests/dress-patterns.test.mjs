// Dress-up expansion: patterns on her character's colour (src/dress-patterns.js), checked on the REAL sculpted bodies of
// all twelve playable friends, without a browser: every pattern changes only body-coloured parts, the second-colour
// patterns really show on every friend that has the parts for them, and saved choices are cleaned safely.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import * as THREE from 'three';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const temp = await mkdtemp(join(tmpdir(), 'dress-patterns-'));
let M;
try {
  await build({ stdin: { contents: `export { pipSpec, zuzuSpec, jellySpec, sproutSpec, FRIENDS } from './src/characters.js'; import './src/new-friends.js'; import './src/new-friends-2.js'; export { sculptCore } from './src/sculpt.js'; export * from './src/dress-patterns.js';`, resolveDir: root, loader: 'js' },
    bundle: true, platform: 'node', format: 'esm', outfile: join(temp, 'b.mjs'), logLevel: 'silent',
    plugins: [{ name: 'stub', setup(b) { // (only the scene-side helpers are replaced: the bodies are sculpted by the real code)
      b.onResolve({ filter: /^\.\/(nature|fur|creatures|accessories)\.js$/ }, a => ({ path: a.path, namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, a => ({ resolveDir: root, contents: a.path.includes('nature') ? 'export const plushNormal=()=>null, microNormal=()=>null;' : a.path.includes('fur') ? 'export const addFur=()=>[];' : a.path.includes('creatures') ? 'export const CREATURES={};' : 'export const FIT={};' }));
    } }] });
  M = await import(pathToFileURL(join(temp, 'b.mjs')));
} finally { await rm(temp, { recursive: true, force: true }); }

// the same preparation as sculpt.js (colours to linear RGB, bone names to numbers)
const prepare = spec => { const bi = new Map(spec.bones.map((b, i) => [b.name, i])), col = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
  return { voxel: spec.voxel, boneCount: spec.bones.length, parts: spec.parts.map(p => ({ ...p, color: p.carve ? [0, 0, 0] : col(p.color), bone: p.carve ? 0 : (bi.get(p.bone) ?? 0), box: undefined })), paints: (spec.paints || []).map(p => ({ ...p, color: col(p.color) })) }; };
const BODY = { pip: '#f2c2ff', zuzu: '#ffd84a', jelly: '#7ef0c8', sprout: '#a3e88f' };
const kinds = () => [...Object.keys(BODY), ...Object.keys(M.FRIENDS)];
const specOf = (k, body) => (M.FRIENDS[k] ? M.FRIENDS[k].spec(body) : M[k + 'Spec'](body));
const bodyOf = k => BODY[k] || M.FRIENDS[k].body;
const sculpted = new Map();
const sculptOf = k => { if (!sculpted.has(k)) { const spec = specOf(k, bodyOf(k)); sculpted.set(k, { spec, r: M.sculptCore(prepare(spec)) }); } return sculpted.get(k); };

test('saved pattern choices are cleaned: unknown or broken ones become plain colour', () => {
  assert.equal(M.cleanPattern(undefined), null); assert.equal(M.cleanPattern('spots'), null); assert.equal(M.cleanPattern({ p: 'plaid' }), null);
  assert.deepEqual(M.cleanPattern({ p: 'spots', c: '#FF00AA' }), { p: 'spots', c: '#ff00aa' });
  assert.deepEqual(M.cleanPattern({ p: 'rainbow', c: 'red' }), { p: 'rainbow', c: '#ffffff' });
  assert.equal(M.PATTERN_IDS.length, new Set(M.PATTERN_IDS).size);
});

test('no pattern leaves the colours exactly as they were', () => {
  const { r, spec } = sculptOf('pip'), out = new Float32Array(r.color.length);
  M.paintPattern(out, r, spec.bones.map(b => b.name), bodyOf('pip'), null, '#000000');
  assert.deepEqual(Array.from(out), Array.from(r.color));
});

for (const k of ['pip', 'zuzu', 'jelly', 'sprout', 'puffle', 'luna', 'bloop', 'zip', 'glimmer', 'pompom', 'bibble', 'cosmo']) {
  test(`patterns on ${k}: visible, and only on her body colour`, () => {
    assert.ok(kinds().includes(k), k + ' is a playable friend');
    const { r, spec } = sculptOf(k), names = spec.bones.map(b => b.name), n = r.color.length / 3, out = new Float32Array(r.color.length);
    const body = new THREE.Color(bodyOf(k)), bs = [body.r, body.g, body.b].map(Math.sqrt);
    const near = i => Math.hypot(...[0, 1, 2].map(j => Math.sqrt(r.color[i * 3 + j]) - bs[j])) < .2;
    const bodyVerts = [...Array(n).keys()].filter(near).length;
    assert.ok(bodyVerts > n * .3, `${k}: most of the body is her colour (${bodyVerts}/${n})`);
    const res = {};
    for (const p of M.PATTERN_IDS) {
      M.paintPattern(out, r, names, bodyOf(k), p, '#203040');
      let changed = 0, wrong = 0;
      for (let i = 0; i < n; i++) { const d = Math.abs(out[i * 3] - r.color[i * 3]) + Math.abs(out[i * 3 + 1] - r.color[i * 3 + 1]) + Math.abs(out[i * 3 + 2] - r.color[i * 3 + 2]); if (d > .02) { changed++; if (!near(i)) wrong++; } }
      res[p] = Math.round(changed / bodyVerts * 100);
      assert.equal(wrong, 0, `${k} ${p}: only body-coloured parts change`);
      const min = p === 'tips' || p === 'paws' ? 0 : p === 'sparkles' ? 3 : 8;
      assert.ok(changed / bodyVerts * 100 >= min, `${k} ${p}: the pattern shows (${res[p]}% of her colour)`);
      if (p !== 'rainbow' && p !== 'fade') assert.ok(changed / bodyVerts < .85, `${k} ${p}: her own colour still shows`);
    }
    // the second colour on the ends: every friend has ears, antennae, a tail or a curl, or hands and feet
    assert.ok(res.tips + res.paws > 3, `${k}: tips or paws show (${res.tips}% / ${res.paws}%)`);
  });
}

test('the patterned body shares the shape, skin and triangles of the body and only has its own colours', () => {
  const { r, spec } = sculptOf('sprout'), g = new THREE.BufferGeometry();
  for (const [k, a, s] of [['position', r.position, 3], ['normal', r.normal, 3], ['color', r.color, 3], ['skinIndex', r.skinIndex, 4], ['skinWeight', r.skinWeight, 4], ['uv', r.uv, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, s));
  g.setIndex(new THREE.BufferAttribute(r.index, 1));
  const names = spec.bones.map(b => b.name), a = M.patternedGeometry(g, names, bodyOf('sprout'), 'spots', '#ff00ff');
  assert.notEqual(a, g); assert.equal(a.attributes.position, g.attributes.position); assert.equal(a.attributes.skinIndex, g.attributes.skinIndex); assert.equal(a.index, g.index);
  assert.notEqual(a.attributes.color, g.attributes.color); assert.ok(a.userData.shared, 'never freed with one creature');
  const v = a.attributes.color.version, b = M.patternedGeometry(g, names, bodyOf('sprout'), 'stripes', '#ff00ff');
  assert.equal(b, a, 'one patterned copy per body, recoloured in place'); assert.ok(a.attributes.color.version > v);
  const v2 = a.attributes.color.version; M.patternedGeometry(g, names, bodyOf('sprout'), 'stripes', '#ff00ff'); assert.equal(a.attributes.color.version, v2, 'the same choice is not repainted');
  assert.equal(M.patternedGeometry(g, names, bodyOf('sprout'), null, '#ff00ff'), g, 'no pattern: the plain body');
});
