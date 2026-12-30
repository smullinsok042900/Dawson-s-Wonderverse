// The Big Sky Dive on Neptune, run with the real ride code and no browser: the fall and the steering must be the same at
// every frame rate (a slow phone and a fast one), and she must be able to turn round in the air in good time.
// (tests/control-rides.cjs checks the same ride in the browser with the real controls; there the result also depends on
// how many frames pass between the test's own steps, which is what made it fail under load.)
// SKYDIVE_SRC=<a src folder> runs it against another copy of the game's source (for a before / after comparison).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { build } from 'esbuild';
import * as THREE from 'three';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), src = process.env.SKYDIVE_SRC ? resolve(process.env.SKYDIVE_SRC) : join(root, 'src');
const temp = await mkdtemp(join(tmpdir(), 'discovery-skydive-'));
let initSpace, PLACES;
try {
  await build({ entryPoints: [join(src, 'space.js')], bundle: true, platform: 'node', format: 'esm', outfile: join(temp, 'space.mjs'), logLevel: 'silent', nodePaths: [join(root, 'node_modules')], plugins: [{ name: 'skydive', setup(b) {
    b.onResolve({ filter: /^\//, namespace: 'sky-test' }, args => ({ path: args.path, namespace: 'file' }));
    b.onResolve({ filter: /^\.\/nature\.js$/ }, () => ({ path: 'normal-maps', namespace: 'sky-test' }));
    b.onLoad({ filter: /^normal-maps$/, namespace: 'sky-test' }, () => ({ contents: 'export const microNormal = () => null; export const plushNormal = () => null;' }));
    b.onResolve({ filter: /^\.\/stream-work\.js$/ }, () => ({ path: 'stream-work', namespace: 'sky-test' }));
    b.onLoad({ filter: /^stream-work$/, namespace: 'sky-test' }, () => ({ contents: `import { runInSlices as real } from ${JSON.stringify(join(src, 'stream-work.js'))}; export const runInSlices = (iterator, options) => real(iterator, { ...options, budget: 0, schedule: fn => setImmediate(fn) });` }));
  } }] });
  ({ initSpace, PLACES } = await import(pathToFileURL(join(temp, 'space.mjs'))));
} finally { await rm(temp, { recursive: true, force: true }); }

const noop = () => {};
const ctx2d = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => ({ data: new Uint8ClampedArray(a[a.length - 2] * a[a.length - 1] * 4) }) : k === 'measureText' ? () => ({ width: 10 }) : /Gradient|Pattern/.test(String(k)) ? () => ({ addColorStop: noop }) : typeof k === 'string' ? noop : undefined });
globalThis.location ??= { search: '', protocol: 'file:', href: 'file:///index.html' };
const el = () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {}, setAttribute: noop, addEventListener: noop, appendChild: noop, classList: { add: noop, remove: noop, toggle: noop } });
globalThis.document ??= { createElement: el, body: el(), getElementById: () => null };

const stick = { x: 0, y: 0 }, player = { x: 0, y: 0, z: 0, vx: 0, vy: 0, layer: 'earth', grounded: true, facing: 1 };
const G = { taps: [], interact: [], platforms: [], solids: [], rockets: {}, W: {} }, scene = new THREE.Scene();
const space = initSpace(G, { scene, player, compile: async () => {}, Sound: new Proxy({}, { get: () => noop }), camX: () => player.x, camY: () => player.y,
  calm: () => false, toast: noop, discover: noop, burst: noop, flash: noop, snap: noop, light: noop, keysHeld: () => false, stick: () => stick,
  home: () => { player.layer = 'earth'; player.x = player.y = player.z = 0; }, registerRocket: (id, group, window, x, layer, y) => { G.rockets[id] = { group, window, x, layer, y }; } });
G.space = space; G.scene = scene; G.camera = new THREE.PerspectiveCamera(); G.playerBody = new THREE.Group();

let clock = 0; const frame = dt => { clock += dt; space.update(dt, clock); };
await space.goTo(PLACES.findIndex(p => p[0] === 'neptune'));
player.layer = 'space'; player.ride = null;
// walk along the planet until the sky-dive balloon has been built
for (let x = player.x; !G.interact.some(i => i.disc === 'neptuneskydivego2') && x < player.x + 400; x += 1) { const keep = player.x; player.x = x; for (let k = 0; k < 4; k++) { frame(1 / 60); await nextTurn(); } if (!G.interact.some(i => i.disc === 'neptuneskydivego2')) player.x = keep; else break; }
const balloon = G.interact.find(i => i.disc === 'neptuneskydivego2');

// one dive at a fixed frame time: up in the balloon, JUMP, then `steer(gameTime, y)` gives the joystick each frame
function dive(dt, steer, until) {
  Object.assign(player, { ride: null, x: balloon.x, y: 0, z: 0, vx: 0, vy: 0, grounded: true }); stick.x = stick.y = 0; balloon.run();
  assert.ok(player.ride, 'the balloon takes her up');
  for (let i = 0; i < 20000 && G.skyDive.ph !== 'ready'; i++) frame(1 / 60);
  assert.equal(G.skyDive.ph, 'ready'); const x0 = player.x; player.ride.onJump(); frame(1 / 60); assert.equal(G.skyDive.ph, 'fall');
  const out = { x0, path: [] }; let t = 0;
  for (let i = 0; i < 100000 && player.ride && G.skyDive.ph === 'fall'; i++) { stick.x = steer(t, player.y); frame(dt); t += dt; out.path.push([t, player.x - x0, player.y]); if (until(t, player.y)) break; }
  stick.x = 0; const R = player.ride; if (R) { R.open = true; for (let i = 0; i < 200000 && player.ride === R; i++) frame(1 / 30); } // (parachute, and down to the ground)
  return out;
}
const RATES = [[60, 1 / 60], [30, 1 / 30], [20, 1 / 20], [10, 1 / 10]];

test('the sky-dive balloon is built on Neptune', () => { assert.ok(balloon, 'no sky-dive balloon found'); });

test('sky dive: the same fall and the same steering at 60, 30, 20 and 10 frames a second', () => {
  // ◀ for 1.5 s, then ▶ for 1.5 s (all whole frames at every rate): where is she after 1.5 s and after 3 s?
  const at = RATES.map(([fps, dt]) => { const d = dive(dt, t => (t < 1.5 - 1e-9 ? -1 : 1), t => t >= 3 - 1e-9); const p = (T) => d.path.find(q => q[0] >= T - 1e-9); return { fps, a: p(1.5), b: p(3) }; });
  const info = at.map(r => `${r.fps} fps: x ${r.a[1].toFixed(2)} m then ${r.b[1].toFixed(2)} m, height ${r.b[2].toFixed(2)} m`).join('; ');
  console.log('  ' + info);
  for (const r of at) { assert.ok(Math.abs(r.a[1] - at[0].a[1]) < .1 && Math.abs(r.b[1] - at[0].b[1]) < .1, 'sideways path differs with the frame rate: ' + info); assert.ok(Math.abs(r.b[2] - at[0].b[2]) < .15, 'the fall differs with the frame rate: ' + info); }
});

test('sky dive: she can turn round in the air (◀ down to 50 m, then ▶ down to 35 m moves her well over 2 m back)', () => {
  const moved = RATES.map(([fps, dt]) => { let xa = null; const d = dive(dt, (t, y) => (y >= 50 ? -1 : 1), (t, y) => y < 35); for (const q of d.path) if (xa === null && q[2] < 50) xa = q[1]; return { fps, m: d.path[d.path.length - 1][1] - xa }; });
  const info = moved.map(r => `${r.fps} fps: ${r.m.toFixed(2)} m`).join('; '); console.log('  ' + info);
  for (const r of moved) assert.ok(r.m > 3.5, 'she turns round too slowly: ' + info);
});

test('sky dive: wind gusts still push her, the parachute opens, and steering under it lands her on the target', () => {
  for (const [fps, dt] of [[60, 1 / 60], [10, 1 / 10]]) {
    Object.assign(player, { ride: null, x: balloon.x, y: 0, z: 0, vx: 0, vy: 0, grounded: true }); stick.x = stick.y = 0; balloon.run();
    for (let i = 0; i < 20000 && G.skyDive.ph !== 'ready'; i++) frame(1 / 60);
    const R = player.ride, tx = G.skyDive.tx; R.onJump(); let chute = false, rests = 0;
    for (let i = 0; i < 200000 && player.ride === R; i++) { const ph = G.skyDive.ph; if (ph === 'rest') { rests++; R.onJump(); } if (ph === 'chute') chute = true; stick.x = player.x > tx + .5 ? -1 : player.x < tx - .5 ? 1 : 0; frame(dt); }
    const last = G.skyDiveLast;
    assert.equal(player.ride, null, `${fps} fps: she lands`); assert.ok(chute, `${fps} fps: the parachute opened`); assert.ok(player.y < .2, `${fps} fps: on the ground`);
    assert.ok((last.gusts || 0) >= 1, `${fps} fps: at least one gust (${last.gusts})`); assert.ok(Math.abs(player.x - tx) < 3.5 && last.bull, `${fps} fps: on the target (${(player.x - tx).toFixed(2)} m off)`);
  }
});
