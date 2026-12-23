// (mobile review) The areas of a big planet that are made as she walks: made in small steps, freed completely when she
// flies away (even halfway through), and never shown half-made. Real planet construction, without WebGL.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import * as THREE from 'three';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const temp = await mkdtemp(join(tmpdir(), 'discovery-space-areas-'));
let initSpace;
try {
  await build({ entryPoints: [join(root, 'src/space.js')], bundle: true, platform: 'node', format: 'esm', outfile: join(temp, 'space.mjs'), logLevel: 'silent', plugins: [{ name: 'native-space-areas', setup(b) {
    b.onResolve({ filter: /^\//, namespace: 'space-test' }, args => ({ path: args.path, namespace: 'file' }));
    b.onResolve({ filter: /^\.\/nature\.js$/ }, () => ({ path: 'normal-maps', namespace: 'space-test' }));
    b.onLoad({ filter: /^normal-maps$/, namespace: 'space-test' }, () => ({ contents: 'export const microNormal = () => null; export const plushNormal = () => null;' }));
    b.onResolve({ filter: /^\.\/stream-work\.js$/ }, () => ({ path: 'stream-work', namespace: 'space-test' }));
    b.onLoad({ filter: /^stream-work$/, namespace: 'space-test' }, () => ({ contents: `import { runInSlices as real } from ${JSON.stringify(join(root, 'src/stream-work.js'))}; export const runInSlices = (iterator, options) => real(iterator, { ...options, budget: 0, schedule: fn => setImmediate(fn) });` }));
  } }] });
  ({ initSpace } = await import(pathToFileURL(join(temp, 'space.mjs'))));
} finally { await rm(temp, { recursive: true, force: true }); }

const noop = () => {};
globalThis.document = { createElement: () => ({ getContext: () => ({
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: noop,
  createRadialGradient: () => ({ addColorStop: noop }), createLinearGradient: () => ({ addColorStop: noop }), fillRect: noop, beginPath: noop, arc: noop, fill: noop, moveTo: noop, lineTo: noop, stroke: noop, closePath: noop, save: noop, restore: noop, translate: noop, rotate: noop, scale: noop, ellipse: noop, fillText: noop, rect: noop, clip: noop, quadraticCurveTo: noop, bezierCurveTo: noop, drawImage: noop, roundRect: noop, measureText: () => ({ width: 10 }),
}) }) };
function fixture(extra = {}) {
  const player = { x: 0, y: 0, z: 0, vx: 0, vy: 0, layer: 'earth', grounded: true };
  const G = { taps: [], interact: [], platforms: [], solids: [], rockets: {}, W: {} };
  const scene = new THREE.Scene();
  const space = initSpace(G, {
    scene, player, compile: async () => {}, Sound: new Proxy({}, { get: () => noop }), camX: () => player.x, camY: () => player.y,
    calm: () => false, toast: noop, discover: noop, burst: noop, flash: noop, snap: noop, light: noop, keysHeld: () => false, stick: () => ({ x: 0, y: 0, dx: 0, dy: 0 }),
    home: () => { player.layer = 'earth'; player.x = player.y = player.z = 0; },
    registerRocket: (id, group, window, x, layer, y) => { G.rockets[id] = { group, window, x, layer, y }; }, ...extra,
  });
  return { space, player, G, scene };
}
const areaOf = o => { for (let a = o; a; a = a.parent) if (/^space:\w+:\d$/.test(a.name)) return a; return null; };
const update = (f, n = 1) => { for (let i = 0; i < n; i++) { f.player.layer = 'space'; f.player.ride = null; f.space.update(1 / 60, i / 60); } };

test('flying away while an area is still being made frees that area too', async () => {
  const f = fixture();
  await f.space.goTo(1); // Mercury: area 2 is the mirror maze (taps, a mirror picture of its own)
  const X = f.player.x - 12; f.player.x = X + 110 - 60; // inside the 70 m trigger of area 2, not in it yet
  const taps0 = f.G.taps.length;
  let sub = null;
  for (let i = 0; i < 40 && !sub; i++) { update(f); sub = f.G.taps.slice(taps0).map(areaOf).find(Boolean) || null; }
  assert.ok(sub, 'the area made its first pieces');
  assert.equal(sub.parent, null, 'the area is not shown before it is complete');
  const disposed = new Set(), geos = new Set(); sub.traverse(o => { if (o.geometry && !o.geometry.userData.shared) geos.add(o.geometry); });
  for (const g of geos) g.addEventListener('dispose', () => disposed.add(g));
  f.space.goHome();
  assert.equal(f.G.taps.filter(t => areaOf(t) === sub).length, 0, 'no tap keeps the half-made area alive');
  assert.equal(f.G.taps.length, 0); assert.equal(f.G.interact.length, 0); assert.equal(f.G.platforms.length, 0);
  assert.ok(geos.size > 0); assert.equal(disposed.size, geos.size, 'every shape of the half-made area is freed');
});

test('walking near an area makes it in steps and shows it only when complete', async () => {
  const f = fixture();
  await f.space.goTo(3); // Mars
  const X = f.player.x - 12, group = f.space.groups.mars; f.player.x = X + 110 - 60;
  let steps = 0; while (!group.getObjectByName('space:mars:1') && steps < 60) { update(f); steps++; }
  assert.ok(group.getObjectByName('space:mars:1'), 'the area is attached');
  assert.ok(steps >= 3, 'it was made over several frames');
  f.space.goHome();
});

test('arriving inside an area that is not made yet finishes it at once', async () => {
  const f = fixture();
  await f.space.goTo(3);
  const X = f.player.x - 12, group = f.space.groups.mars; f.player.x = X + 110 - 60; update(f); // the area has begun
  f.player.x = X + 110 + 20; update(f); // a ride or a jump carried her into it
  assert.ok(group.getObjectByName('space:mars:1'), 'the area is complete on the frame she is in it');
  f.space.goHome();
});

test('a planet and each walked-into area send their shapes to the graphics chip in pieces before they are shown', async () => {
  const log = [];
  const f = fixture({ uploadSlices: (g, host) => [0, 1, 2].map(n => () => log.push({ name: g.name, n, host: host ? host.name : null, shown: g.visible && !!g.parent && (!host || g.parent === host) })) });
  await f.space.goTo(3); // Mars
  const planet = log.filter(e => e.name === 'space:mars');
  assert.deepEqual(planet.map(e => e.n), [0, 1, 2], 'every piece of the planet before arrival resolves');
  assert.ok(planet.every(e => !e.shown), 'the planet is not shown while its pieces go up');
  const X = f.player.x - 12, group = f.space.groups.mars; f.player.x = X + 110 - 60;
  let attachedAt = -1; for (let i = 0; i < 60 && attachedAt < 0; i++) { update(f); if (group.getObjectByName('space:mars:1')) attachedAt = log.length; }
  const area = log.filter(e => e.name === 'space:mars:1');
  assert.deepEqual(area.map(e => e.n), [0, 1, 2]); assert.ok(area.every(e => e.host === 'space:mars' && !e.shown), 'pieces go up before the area is shown, hung on its planet only for the moment');
  f.space.goHome();
});

test('an area finished at once skips the upload pieces (its first drawing uploads it anyway)', async () => {
  const log = [];
  const f = fixture({ uploadSlices: (g, host) => [0, 1, 2].map(n => () => log.push(g.name + ':' + n)) });
  await f.space.goTo(3); log.length = 0;
  const X = f.player.x - 12, group = f.space.groups.mars; f.player.x = X + 110 - 60;
  for (let i = 0; i < 60 && !log.length && !group.getObjectByName('space:mars:1'); i++) update(f); // up to the first piece
  f.player.x = X + 110 + 20; update(f);
  assert.ok(group.getObjectByName('space:mars:1'), 'the area is complete on the frame she is in it');
  assert.ok(log.length <= 1, 'the remaining pieces were not run: ' + log.join(','));
  f.space.goHome();
});
