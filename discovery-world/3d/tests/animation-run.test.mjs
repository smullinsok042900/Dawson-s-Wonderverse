// Her own friend's run, with the real animation code (src/creatures.js) and no browser, at 60, 30 and 10 frames a second:
// the foot that is on the ground must move back about as fast as the ground under her (no sliding feet), the run must
// have a little leap between the pushes, nothing may jump between two frames when she starts, stops or jumps in the
// middle of a leap, and at rest she must stand exactly on the ground.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import * as THREE from 'three';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), src = process.env.RUN_SRC || join(root, 'src');
const ctx2d = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'canvas' ? { width: 64, height: 64 } : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' || k === 'createImageData' ? (a, b, w = 1, h = 1) => ({ data: new Uint8ClampedArray(Math.max(4, (w || a) * (h || b) * 4)) }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
const el = () => ({ getContext: () => ctx2d, width: 64, height: 64, style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } });
globalThis.document ??= { createElement: el, body: el(), getElementById: () => null };
const temp = await mkdtemp(join(tmpdir(), 'discovery-anim-run-'));
let makeCreature;
try {
  await build({ entryPoints: { creatures: join(src, 'creatures.js') }, bundle: true, platform: 'node', format: 'esm', outdir: temp, outExtension: { '.js': '.mjs' }, logLevel: 'silent', nodePaths: [join(root, 'node_modules')], plugins: [{ name: 'anim-run', setup(b) {
    b.onResolve({ filter: /^\.\/nature\.js$/ }, () => ({ path: 'normal-maps', namespace: 'ar-test' }));
    b.onLoad({ filter: /^normal-maps$/, namespace: 'ar-test' }, () => ({ contents: 'export const microNormal = () => null; export const plushNormal = () => null;' }));
  } }] });
  ({ makeCreature } = await import(pathToFileURL(join(temp, 'creatures.mjs'))));
} finally { await rm(temp, { recursive: true, force: true }); }

const V = new THREE.Vector3();
// one run: `secs` of running at `speed`, then what the caller asks; one sample per frame
function sim(kind, fps, steps) {
  const c = makeCreature(kind), dt = 1 / fps, out = []; let x = 0, t = 0;
  const B = c.parts.B, footL = B.footL || B.foot0, footR = B.footR || B.foot1;
  for (const [secs, s] of steps) for (let i = 0, n = Math.round(secs * fps); i < n; i++) { t += dt; x += (s.vx || 0) * dt;
    c.update(dt, { vx: 0, vy: 0, grounded: true, seated: false, facing: 1, happy: 0, calm: false, dj: 0, swim: false, rideV: 0, ...s });
    c.root.rotation.y = 0; c.root.updateMatrixWorld(true); // (looked at from the side, facing the way she runs: local z is the way forward)
    const fz = f => f ? f.getWorldPosition(V).z : 0, fy = f => f ? f.getWorldPosition(V).y : 0;
    out.push({ t, dt, x, v: s.vx || 0, bodyY: c.parts.body.position.y, sy: c.parts.body.scale.y, lz: fz(footL), rz: fz(footR), ly: fy(footL), ry: fy(footR), legL: B.legL ? B.legL.rotation.x : 0, armL: B.armL ? B.armL.rotation.z : 0, headY: B.head ? B.head.rotation.y : 0, duty: c.anim.duty ?? .5, fly: c.anim.flyY || 0, whee: c.anim.whee || 0, amp: c.anim.amp, ph: c.anim.phase }); }
  return out;
}
const finite = r => r.every(s => Object.values(s).every(Number.isFinite));

for (const kind of ['pip', 'sprout']) for (const fps of [60, 30]) {
  test(`${kind} at a full run, ${fps} fps: the foot on the ground does not slide, and there is a leap in every step`, () => {
    const r = sim(kind, fps, [[3, { vx: 5.8 }]]).filter(s => s.t > 1); assert.ok(finite(r));
    // the foot that is lower is the one on the ground; how fast does it move over the ground? (her speed + its own speed back)
    let slide = 0, ground = 0, n = 0, air = 0, top = 0;
    for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i]; top = Math.max(top, b.fly); if (b.fly > .01) { air++; continue; }
      const left = Math.min(a.ly, b.ly) <= Math.min(a.ry, b.ry), back = left ? b.lz - a.lz : b.rz - a.rz; // (z forward: a foot pushing moves to smaller z)
      slide += Math.abs(b.v * b.dt + back); ground += b.v * b.dt; n++; }
    const share = slide / ground;
    if (process.env.RUN_SAY) console.log(kind, fps, 'slide', share.toFixed(2), 'air', (air / r.length).toFixed(2), 'top', top.toFixed(3));
    assert.ok(n > 5, 'some frames on the ground: ' + n); assert.ok(share < .4, `the feet slide over ${(100 * share).toFixed(0)}% of the ground covered while they touch it`);
    assert.ok(air / r.length > .3 && top > .04 && top <= .111, `in the air ${(100 * air / r.length).toFixed(0)}% of the time, ${top.toFixed(3)} m high`);
  });
}
for (const fps of [60, 30, 10]) {
  test(`pip at ${fps} fps: starting, stopping and jumping out of a leap never moves her body in one jump, and she ends on the ground`, () => {
    const r = sim('pip', fps, [[.5, {}], [1.03, { vx: 5.8 }], [.6, { vx: 5.8, vy: 9, grounded: false }], [.3, { vx: 5.8 }], [1.5, {}]]); assert.ok(finite(r));
    let worst = 0; for (let i = 1; i < r.length; i++) worst = Math.max(worst, Math.abs(r[i].bodyY - r[i - 1].bodyY) / r[i].dt);
    assert.ok(worst < (fps === 10 ? 2.2 : 3.2), `the body moves up or down at ${worst.toFixed(2)} m/s at most`);
    const e = r[r.length - 1]; assert.ok(Math.abs(e.bodyY) < .004 && Math.abs(e.sy - 1) < .02 && e.amp === 0 && Math.abs(e.legL) < .02, `at rest: ${e.bodyY.toFixed(4)} ${e.sy.toFixed(3)} ${e.legL.toFixed(3)}`);
  });
}
test('a slow walk keeps even steps (no leap), and a trot has only small, short leaps', () => {
  const r = sim('pip', 60, [[3, { vx: .3 }]]).filter(s => s.t > 1); assert.ok(r.every(s => s.fly < .004), 'no leap at 0.3 m/s'); assert.ok(r.every(s => s.duty > .45), 'even steps');
  const q = sim('pip', 60, [[3, { vx: 1.5 }]]).filter(s => s.t > 1), top = Math.max(...q.map(s => s.fly)); let run = 0, longest = 0; for (const s of q) { run = s.fly > .002 ? run + s.dt : 0; longest = Math.max(longest, run); }
  assert.ok(top < .06 && longest < .2, `a trot leaps ${top.toFixed(3)} m for ${longest.toFixed(2)} s at most`);
});
test('gentle movement (calm) keeps the leap small', () => {
  const r = sim('pip', 60, [[3, { vx: 5.8, calm: true }]]); assert.ok(Math.max(...r.map(s => s.fly)) < .05);
});

for (const fps of [60, 10]) test(`on a ride at ${fps} fps she is not a statue: she looks about, and on a drop her arms go up and come down again, smoothly`, () => {
  const seat = { seated: true, thrill: true, rideV: 4, y: 5 }; let y = 5;
  const c = [[6, seat]]; const r = sim('pip', fps, c); assert.ok(finite(r));
  const heads = r.filter(s => s.t > 1).map(s => s.headY); assert.ok(Math.max(...heads) - Math.min(...heads) > .25, 'her head turns to look about: ' + (Math.max(...heads) - Math.min(...heads)).toFixed(2));
  assert.ok(r.every(s => s.whee < .01), 'no arms up on a slow, level ride');
  // a drop: the seat falls 6 m/s for 1.2 s, then levels out
  const cr = makeCreature('pip'), dt = 1 / fps, out = []; let top = 0, worst = 0, prev = null;
  for (let i = 0, n = Math.round(5 * fps); i < n; i++) { const t = i * dt, drop = t > 1 && t < 2.2; if (drop) y -= 6 * dt; cr.update(dt, { vx: 0, vy: 0, grounded: true, seated: true, thrill: true, rideV: drop ? 9 : 4, y, facing: 1 }); const a = cr.parts.B.armL.rotation.z; if (prev != null) worst = Math.max(worst, Math.abs(a - prev) / dt); prev = a; top = Math.max(top, a); out.push(a); }
  assert.ok(top > 1.2, 'arms up on the drop: ' + top.toFixed(2)); assert.ok(out[out.length - 1] < .45, 'and down again after: ' + out[out.length - 1].toFixed(2));
  assert.ok(worst < (fps === 10 ? 12 : 14), 'the arms swing, they do not jump: ' + worst.toFixed(1) + ' rad/s');
  const calmC = makeCreature('pip'); let topC = 0; y = 5; for (let i = 0; i < 3 * fps; i++) { y -= 6 * dt; calmC.update(dt, { grounded: true, seated: true, thrill: true, calm: true, rideV: 12, y, facing: 1 }); topC = Math.max(topC, calmC.parts.B.armL.rotation.z); }
  assert.ok(topC < .6, 'with gentle movement on, the arms stay down: ' + topC.toFixed(2));
});
if (process.env.RUN_DUMP) { const r = sim(process.env.RUN_DUMP, 60, [[2, { vx: +(process.env.RUN_V || 5.8) }]]).slice(-34); for (const s of r) console.log(s.t.toFixed(3), 'fly', s.fly.toFixed(3), 'duty', s.duty.toFixed(2), 'L z', s.lz.toFixed(3), 'y', s.ly.toFixed(3), 'R z', s.rz.toFixed(3), 'y', s.ry.toFixed(3), 'leg', s.legL.toFixed(2), 'bodyY', s.bodyY.toFixed(3)); }
