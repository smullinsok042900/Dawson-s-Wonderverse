// (mobile review) NODE-SIDE TIMING of planet construction: how long each single piece of work (one slice of the planet's
// build generator, one step of a walked-into area, freeing a planet) keeps the main thread, measured without a browser.
// It bundles the real space.js the way tests/space-lifecycle.test.mjs does (no WebGL: no shader compiling, no uploads), so
// it measures the JavaScript side only: geometry building and merging, colouring, populating. Desktop node numbers, NOT
// iPhone numbers; an iPhone 11 is roughly 1.5-3x slower than a desktop core for this kind of work, and phone-check's 4x
// throttle multiplies these by about 4.
// usage: node tools/prof-steps.mjs [planet ...] [--rounds=5] [--budget=8]   (default: every planet, one round; with rounds,
//        the median over rounds of each planet's longest slice, which is steadier on a busy machine. Run it with nice -n 19.)
//        For a before/after comparison run the same file in a checkout of the old commit (git worktree add --detach).
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { build } from 'esbuild';
import * as THREE from 'three';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), budget = +(args.find(a => a.startsWith('--budget=')) || '--budget=8').slice(9), wanted = args.filter(a => !a.startsWith('--'));
const temp = await mkdtemp(join(tmpdir(), 'discovery-prof-steps-'));
let initSpace, PLACES;
globalThis.__profSteps = [];
try {
  await build({ entryPoints: [join(root, 'src/space.js')], bundle: true, platform: 'node', format: 'esm', outfile: join(temp, 'space.mjs'), logLevel: 'silent', plugins: [{ name: 'prof', setup(b) {
    b.onResolve({ filter: /^\//, namespace: 'prof' }, args => ({ path: args.path, namespace: 'file' }));
    b.onResolve({ filter: /^\.\/nature\.js$/ }, () => ({ path: 'normal-maps', namespace: 'prof' }));
    b.onLoad({ filter: /^normal-maps$/, namespace: 'prof' }, () => ({ contents: 'export const microNormal = () => null; export const plushNormal = () => null;' }));
    // every iterator.next() of a sliced build is timed on its own (budget 0: one piece of work per slice)
    b.onResolve({ filter: /^\.\/stream-work\.js$/ }, () => ({ path: 'stream-work', namespace: 'prof' }));
    b.onLoad({ filter: /^stream-work$/, namespace: 'prof' }, () => ({ contents: `import { runInSlices as real } from ${JSON.stringify(join(root, 'src/stream-work.js'))};
      export const runInSlices = (iterator, options) => { const it = { next(v) { const t = performance.now(); try { return iterator.next(v); } finally { globalThis.__profSteps.push(performance.now() - t); } }, return(v) { return iterator.return?.(v); }, [Symbol.iterator]() { return this; } };
        return real(it, { ...options, budget: 0, schedule: fn => setImmediate(fn) }); };` }));
  } }] });
  ({ initSpace, PLACES } = await import(pathToFileURL(join(temp, 'space.mjs'))));
} finally { await rm(temp, { recursive: true, force: true }); }

const noop = () => {};
const ctx2d = new Proxy({}, { get: (t, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'measureText' ? () => ({ width: 10 }) : /Gradient|Pattern/.test(k) ? () => ({ addColorStop: noop }) : typeof k === 'string' && /^[a-z]/.test(k) && !/Style|font|line|global|text|shadow|image/.test(k) ? noop : undefined, set: () => true });
globalThis.location ??= { search: '', protocol: 'file:', href: 'file:///index.html' };
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const player = { x: 0, y: 0, z: 0, vx: 0, vy: 0, layer: 'earth', grounded: true };
const G = { taps: [], interact: [], platforms: [], solids: [], rockets: {}, W: {} };
const scene = new THREE.Scene();
const space = initSpace(G, { scene, player, compile: async () => {}, Sound: new Proxy({}, { get: () => noop }), camX: () => player.x, camY: () => player.y,
  calm: () => false, toast: noop, discover: noop, burst: noop, flash: noop, snap: noop, light: noop, keysHeld: () => false, stick: () => ({ x: 0, y: 0, dx: 0, dy: 0 }),
  home: () => { player.layer = 'earth'; player.x = player.y = player.z = 0; }, registerRocket: (id, group, window, x, layer, y) => { G.rockets[id] = { group, window, x, layer, y }; } });
G.space = space; G.scene = scene; G.camera = new THREE.PerspectiveCamera(); G.playerBody = new THREE.Group(); // (what the planets' animations read from the real game)

const fmt = a => { const s = [...a].sort((x, y) => y - x); return { n: a.length, total: Math.round(a.reduce((x, y) => x + y, 0)), worst: +(s[0] || 0).toFixed(1), next: s.slice(1, 4).map(v => +v.toFixed(1)), over: a.filter(v => v > budget).length }; };
const ids = wanted.length ? wanted.filter(id => PLACES.some(p => p[0] === id)) : PLACES.map(p => p[0]); // (a planet may be named twice: the second run is with warm JIT)
const rounds = +(args.find(a => a.startsWith('--rounds=')) || '--rounds=1').slice(9), summary = {};
const median = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
let worstAll = 0;
for (let r = 0; r < rounds; r++) for (const id of ids) {
  const i = PLACES.findIndex(p => p[0] === id);
  globalThis.__profSteps.length = 0;
  let arrive;
  try {
    await space.goTo(i);
    arrive = fmt(globalThis.__profSteps);
  } catch (e) { console.log(`${id}: build failed in node (${e.message.slice(0, 80)})`); continue; }
  // walk through the planet: every frame's update() runs at most one area step; each call is timed
  const X0 = player.x - 12, frames = [];
  for (let x = X0 + 12; x < X0 + 330; x += 2) {
    player.x = x; player.layer = 'space'; player.ride = null;
    const t = performance.now(); try { space.update(1 / 60, frames.length / 60); } catch (e) { if (process.env.PROF_ERR) console.log("ERR", id, e.stack.split("\n").slice(0, 3).join(" | ")); } frames.push(performance.now() - t);
  }
  for (let k = 0; k < 20; k++) { const t = performance.now(); try { space.update(1 / 60, k); } catch (e) { } frames.push(performance.now() - t); }
  if (process.env.PROF_TOP) console.log(id, 'slowest walking frames [m into the planet, ms]:', JSON.stringify(frames.map((ms, i) => [i * 2, +ms.toFixed(1)]).sort((a, b) => b[1] - a[1]).slice(0, 5))); // (PROF_TOP=1: where they are)
  const walk = fmt(frames);
  const t = performance.now(); space.goHome(); const free = +(performance.now() - t).toFixed(1);
  worstAll = Math.max(worstAll, arrive.worst, walk.worst, free);
  (summary[id] ||= []).push([arrive.worst, walk.worst]);
  if (rounds === 1) console.log(`${id.padEnd(8)} arrive: ${JSON.stringify(arrive)}  walk (one update per 2 m): ${JSON.stringify(walk)}  free: ${free} ms`);
}
if (rounds > 1) for (const [id, v] of Object.entries(summary)) console.log(`${id.padEnd(8)} median of ${v.length} rounds: longest arrival slice ${median(v.map(q => q[0])).toFixed(1)} ms, longest walking frame ${median(v.map(q => q[1])).toFixed(1)} ms`);
console.log(`worst single piece of work: ${worstAll.toFixed(1)} ms (desktop node, JavaScript only; mark: ${budget} ms)`);
process.exit(0);
