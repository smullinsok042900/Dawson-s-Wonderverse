// Creatures and friends that notice her, run with the real animation code and no browser, frame by frame at 60 and at 10
// frames a second: the happy hop when she arrives, the bounces when she taps, the glances when left alone, a planet
// friend's hop, bounce and twirl. Each is checked for what it does AND for smoothness (no jump between two frames).
// (tests/animation-friends.cjs checks the same in the browser with the real controls and a real touch.)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { build } from 'esbuild';
import * as THREE from 'three';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), src = join(root, 'src');
const temp = await mkdtemp(join(tmpdir(), 'discovery-anim-life-'));
let initSpace, PLACES, makeLife, HAPPY, happyHop;
try {
  await build({ entryPoints: { space: join(src, 'space.js'), life: join(src, 'life.js') }, bundle: true, platform: 'node', format: 'esm', outdir: temp, outExtension: { '.js': '.mjs' }, logLevel: 'silent', plugins: [{ name: 'anim-life', setup(b) {
    b.onResolve({ filter: /^\//, namespace: 'al-test' }, args => ({ path: args.path, namespace: 'file' }));
    b.onResolve({ filter: /^\.\/nature\.js$/ }, () => ({ path: 'normal-maps', namespace: 'al-test' }));
    b.onLoad({ filter: /^normal-maps$/, namespace: 'al-test' }, () => ({ contents: 'export const microNormal = () => null; export const plushNormal = () => null;' }));
    b.onResolve({ filter: /^\.\/stream-work\.js$/ }, () => ({ path: 'stream-work', namespace: 'al-test' }));
    b.onLoad({ filter: /^stream-work$/, namespace: 'al-test' }, () => ({ contents: `import { runInSlices as real } from ${JSON.stringify(join(src, 'stream-work.js'))}; export const runInSlices = (iterator, options) => real(iterator, { ...options, budget: 0, schedule: fn => setImmediate(fn) });` }));
  } }] });
  ({ initSpace, PLACES } = await import(pathToFileURL(join(temp, 'space.mjs'))));
  ({ makeLife, HAPPY, happyHop } = await import(pathToFileURL(join(temp, 'life.mjs'))));
} finally { await rm(temp, { recursive: true, force: true }); }

const RATES = [[60, 1 / 60], [10, 1 / 10]];
const wrap = v => { v = (v + Math.PI) % (Math.PI * 2); if (v < 0) v += Math.PI * 2; return v - Math.PI; };
// the fastest change of `key` between two samples, per second
const rate = (r, key, ang) => { let m = 0; for (let i = 1; i < r.length; i++) { const d = ang ? wrap(r[i][key] - r[i - 1][key]) : r[i][key] - r[i - 1][key]; m = Math.max(m, Math.abs(d) / r[i].dt); } return m; };
const finite = r => r.every(s => Object.values(s).every(v => typeof v !== 'number' || Number.isFinite(v)));

test('the tap boing: down, up taller, a smaller wobble, and exactly as it was at the end', async () => {
  const { BOING, BOING_T, boingY } = await import(pathToFileURL(join(src, 'boing.js')));
  let p = 1, lo = 1, hi = 1, tLo = 0; for (let t = 0; t <= BOING_T + .05; t += 1 / 240) { const y = boingY(t, BOING); assert.ok(Math.abs(y - p) * 240 < 5, `a jump at ${t.toFixed(3)} s`); p = y; if (y < lo) { lo = y; tLo = t; } hi = Math.max(hi, y); }
  assert.ok(lo < .87 && hi > 1.06 && tLo < .12, `squash ${lo.toFixed(3)} at ${tLo.toFixed(2)} s, stretch ${hi.toFixed(3)}`);
  assert.equal(boingY(0, BOING), 1); assert.equal(boingY(BOING_T, BOING), 1); assert.equal(boingY(9, BOING), 1); assert.ok(Math.abs(boingY(BOING_T - 1e-4, BOING) - 1) < 1e-3);
});

// ---------------------------------------------------------------- an Earth friend (life.js)
function earthFriend(species = 'bunny') {
  const camera = new THREE.PerspectiveCamera(); camera.position.set(0, 2, 9);
  const life = makeLife({ camera }), rootG = new THREE.Group(), B = {}; for (const n of ['head', 'tail', 'legL', 'legR', 'armL', 'armR']) { B[n] = new THREE.Object3D(); rootG.add(B[n]); }
  const a = life.add({ root: rootG, B, species, home: new THREE.Vector3(0, 0, -2.4), baseY: 0, radius: 0 });
  const P = { x: -12, y: 0, z: 0, vx: 0, facing: 1 }, ctx = { jumped: false, playerStill: 0, trailAt: () => [P.x, P.y, P.z], armBusy: () => false };
  let t = 0; const out = { life, a, P, B, frame(dt) { t += dt; life.update(dt, t, P, ctx); return { dt, lift: a.root.position.y - a.baseY, sy: a.root.scale.y, head: B.head.rotation.y, tilt: B.head.rotation.z, yaw: a.root.rotation.y, happy: a.happy, tapped: a.tapped }; } };
  return out;
}
const calmDown = (f, s) => { f.a.state = 'idle'; f.a.timer = s; f.a.cool = s; };

test('the happy hop is one unbroken movement (its pieces meet with the same height and squash)', () => {
  let p = happyHop(0, .24), py = p.y, ps = p.s, top = 0, lo = 1, hi = 1; assert.equal(py, 0); assert.ok(Math.abs(ps - 1) < 1e-9);
  for (let k = 0; k <= HAPPY + .05; k += 1 / 240) { const h = happyHop(k, .24); assert.ok(Math.abs(h.y - py) * 240 < 3 && Math.abs(h.s - ps) * 240 < 7, `a jump at ${k.toFixed(3)} s`); py = h.y; ps = h.s; top = Math.max(top, h.y); lo = Math.min(lo, h.s); hi = Math.max(hi, h.s); }
  assert.ok(top > .2 && lo < .9 && hi > 1.05, `up ${top.toFixed(2)} m, squash ${lo.toFixed(2)}, stretch ${hi.toFixed(2)}`); assert.equal(py, 0); assert.equal(ps, 1);
});

for (const [fps, dt] of RATES) {
  test(`an Earth friend at ${fps} frames a second: a happy hop when she walks up, once`, () => {
    const f = earthFriend(), r = []; calmDown(f, 99);
    for (let i = 0; i < 4 / dt; i++) { if (f.P.x < -1.4) { f.P.x += 4 * dt; f.P.vx = 4; } else f.P.vx = 0; r.push(f.frame(dt)); }
    const hop = r.filter(s => s.happy > 0), lift = Math.max(...hop.map(s => s.lift)), lo = Math.min(...r.map(s => s.sy)), hi = Math.max(...r.map(s => s.sy));
    assert.ok(finite(r)); assert.ok(hop.length >= 4, `only ${hop.length} frames of hop`);
    assert.ok(lift > .12 && lo < .97 && hi > 1.02, `lift ${lift.toFixed(2)}, squash ${lo.toFixed(3)}, stretch ${hi.toFixed(3)}`);
    assert.ok(rate(r, 'lift') < 4 && rate(r, 'sy') < 9, `not smooth: ${rate(r, 'lift').toFixed(2)} m/s, squash ${rate(r, 'sy').toFixed(2)}/s`);
    const again = []; for (let i = 0; i < 3 / dt; i++) { calmDown(f, 99); again.push(f.frame(dt)); } // she stays: no second hop
    assert.ok(again.every(s => s.happy === 0), 'it hopped again while she stood there');
    assert.ok(Math.abs(again[again.length - 1].lift) < .02 && Math.abs(again[again.length - 1].sy - 1) < .1, 'it did not settle');
  });

  test(`an Earth friend at ${fps} frames a second: a tap bounces it from the ground, with a soft squash, and it settles`, () => {
    for (const secs of [1.6, 1.2]) { const f = earthFriend(), r = []; calmDown(f, 99); f.P.x = -6;
      for (let i = 0; i < 1 / dt; i++) f.frame(dt); const before = f.frame(dt);
      f.life.tap(f.a, secs, 0); for (let i = 0; i < (secs + 1) / dt; i++) { if (f.a.tapped <= 0) calmDown(f, 99); /* (afterwards it just stands: no game of its own during the measurement) */ r.push(f.frame(dt)); }
      const tap = r.filter(s => s.tapped > 0), lift = Math.max(...tap.map(s => s.lift)), lo = Math.min(...tap.map(s => s.sy));
      assert.ok(finite(r)); assert.ok(lift > .25 && lo < .97, `a ${secs} s trick: lift ${lift.toFixed(2)}, squash ${lo.toFixed(3)}`);
      assert.ok(Math.abs(r[0].lift - before.lift) <= 3.3 * dt + .02, `a ${secs} s trick starts with a jump of ${(r[0].lift - before.lift).toFixed(3)} m in one frame`);
      assert.ok(rate(r, 'lift') < 4.2 && rate(r, 'sy') < 9, `a ${secs} s trick is not smooth: ${rate(r, 'lift').toFixed(2)} m/s, squash ${rate(r, 'sy').toFixed(2)}/s`);
      const end = r[r.length - 1]; assert.ok(Math.abs(end.lift) < .02 && Math.abs(end.sy - 1) < .1, 'it did not settle after the tap'); }
  });

  test(`an Earth friend at ${fps} frames a second: left alone it glances about, holds, and never snaps its head`, () => {
    const f = earthFriend(), r = []; f.P.x = -30;
    for (let i = 0; i < 20 / dt; i++) { calmDown(f, 99); r.push(f.frame(dt)); }
    let still = 0, moves = 0, moving = false; for (let i = 1; i < r.length; i++) { const v = Math.abs(r[i].head - r[i - 1].head) / dt; if (v < .15) { still++; moving = false; } else if (!moving && v > .5) { moving = true; moves++; } }
    const range = Math.max(...r.map(s => s.head)) - Math.min(...r.map(s => s.head));
    assert.ok(finite(r)); assert.ok(moves >= 3 && range > .3, `${moves} glances in 20 s, head range ${range.toFixed(2)} rad`);
    assert.ok(still / r.length > .35, `the head holds still only ${(100 * still / r.length).toFixed(0)}% of the time`);
    assert.ok(rate(r, 'head') < 12 && rate(r, 'tilt') < 4, `head turns at up to ${rate(r, 'head').toFixed(1)} rad/s, tilts at ${rate(r, 'tilt').toFixed(1)} rad/s`);
    assert.ok(Math.max(...r.map(s => Math.abs(s.tilt))) < .3, 'the head tilt piles up');
  });
}

// ---------------------------------------------------------------- a planet friend (planet-life.js inside the real planet)
const noop = () => {};
const ctx2d = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => ({ data: new Uint8ClampedArray(a[a.length - 2] * a[a.length - 1] * 4) }) : k === 'measureText' ? () => ({ width: 10 }) : /Gradient|Pattern/.test(String(k)) ? () => ({ addColorStop: noop }) : typeof k === 'string' ? noop : undefined });
globalThis.location ??= { search: '', protocol: 'file:', href: 'file:///index.html' };
const el = () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {}, setAttribute: noop, addEventListener: noop, appendChild: noop, classList: { add: noop, remove: noop, toggle: noop } });
globalThis.document ??= { createElement: el, body: el(), getElementById: () => null };
const player = { x: 0, y: 0, z: 0, vx: 0, vy: 0, layer: 'earth', grounded: true, facing: 1 };
const G = { taps: [], interact: [], platforms: [], solids: [], rockets: {}, W: {} }, scene = new THREE.Scene();
const space = initSpace(G, { scene, player, compile: async () => {}, Sound: new Proxy({}, { get: () => noop }), camX: () => player.x, camY: () => player.y,
  calm: () => false, toast: noop, discover: noop, burst: noop, flash: noop, snap: noop, light: noop, keysHeld: () => false, stick: () => ({ x: 0, y: 0 }),
  home: () => { player.layer = 'earth'; player.x = player.y = player.z = 0; }, registerRocket: (id, group, window, x, layer, y) => { G.rockets[id] = { group, window, x, layer, y }; } });
G.space = space; G.scene = scene; G.camera = new THREE.PerspectiveCamera(); G.playerBody = new THREE.Group();
let clock = 0; const frame = dt => { clock += dt; space.update(dt, clock); };
await space.goTo(PLACES.findIndex(p => p[0] === 'moon')); player.layer = 'space'; player.ride = null;
const friends = () => { const out = []; scene.traverse(o => { if (o.userData.life && !o.userData.life.gone) out.push(o.userData.life); }); return out; };
{ const x0 = player.x; for (let x = x0; x < x0 + 120 && friends().length < 1; x += 1) { player.x = x; for (let k = 0; k < 4; k++) { frame(1 / 60); await nextTurn(); } } }
{ const x0 = player.x; for (let x = x0; x < x0 + 200 && !(friends().some(c => c.sp.move === 'bounce' && !c.sp.pet) && friends().some(c => c.sp.move !== 'bounce' && !c.sp.pet)); x += 1) { player.x = x; for (let k = 0; k < 4; k++) { frame(1 / 60); await nextTurn(); } } }
const pal = friends().find(c => !c.sp.pet && c.sp.move !== 'bounce' && c.sp.move !== 'none'), bouncer = friends().find(c => !c.sp.pet && c.sp.move === 'bounce');
console.log('  planet friends found: ' + friends().map(c => c.kind + ' (' + c.sp.move + ')').join(', '));
const sample = (c, dt) => { const g = c.g, body = g.userData.body; return { dt, lift: body.position.y, sy: body.scale.y, yaw: g.rotation.y, hap: c.hap || 0, act: c.act || 0, twirl: c.twirl || 0 }; };
// it stands still at its place (no wandering during a measurement), facing the front
const park = c => { c.tx = c.x; c.tz = c.z; c.rest = 99; c.run = 0; c.lead = null; c.copy = 0; };

test('a planet friend lives on the Moon', () => { assert.ok(pal, 'no planet friend found'); });

for (const [fps, dt] of RATES) {
  test(`a planet friend at ${fps} frames a second: a happy hop when she walks up`, () => {
    const c = pal, r = []; player.y = c.g.position.y; player.x = c.x - 14; park(c); for (let i = 0; i < 2 / dt; i++) { park(c); frame(dt); }
    for (let i = 0; i < 5 / dt; i++) { park(c); if (player.x < c.x - 2.5) player.x += 4 * dt; frame(dt); r.push(sample(c, dt)); }
    const hop = r.filter(s => s.hap > 0), base = r[0].lift, lift = Math.max(...hop.map(s => s.lift)) - base, lo = Math.min(...hop.map(s => s.sy));
    assert.ok(finite(r)); assert.ok(hop.length >= 4 && lift > .15 && lo < .97, `frames ${hop.length}, lift ${lift.toFixed(2)}, squash ${lo.toFixed(3)}`);
    assert.ok(rate(r, 'lift') < 5 && rate(r, 'yaw', true) < 25, `not smooth: ${rate(r, 'lift').toFixed(2)} m/s, turning ${rate(r, 'yaw', true).toFixed(1)} rad/s`);
  });

  test(`a planet friend at ${fps} frames a second: a tap bounces it from the ground, and any twirl ends facing the way it began`, () => {
    const c = pal, r = []; player.y = c.g.position.y; player.x = c.x - 2.5; park(c); for (let i = 0; i < 3 / dt; i++) { park(c); frame(dt); }
    const before = sample(c, dt); let fn = null; c.g.traverse(o => { if (!fn && o.userData.tap) fn = o.userData.tap; }); assert.ok(fn, 'the friend can be tapped'); fn();
    for (let i = 0; i < 5 / dt; i++) { park(c); frame(dt); r.push(sample(c, dt)); if (i > 3 && !(c.act > 0) && !(c.twirl > 0) && !(c.spin > 0) && !(c.hap > 0)) { for (let k = 0; k < .6 / dt; k++) { park(c); frame(dt); r.push(sample(c, dt)); } break; } }
    assert.ok(finite(r)); const lift = Math.max(...r.map(s => s.lift)) - before.lift;
    assert.ok(r.some(s => s.act > 0 || s.twirl > 0), 'the tap did nothing'); assert.ok(lift > .15, `lift ${lift.toFixed(2)}`);
    assert.ok(Math.abs(r[0].lift - before.lift) <= 3.3 * dt + .03, `the bounce starts with a jump of ${(r[0].lift - before.lift).toFixed(3)} m in one frame`);
    assert.ok(rate(r, 'lift') < 5.5, `the bounce is not smooth: ${rate(r, 'lift').toFixed(2)} m/s`);
    assert.ok(rate(r, 'yaw', true) < 40, `turning at up to ${rate(r, 'yaw', true).toFixed(1)} rad/s`);
    const iEnd = r.findIndex((s, i) => i > 0 && s.twirl <= 0 && r[i - 1].twirl > 0); if (iEnd > 0) assert.ok(Math.abs(wrap(r[iEnd].yaw - r[iEnd - 1].yaw)) < .5, `the twirl snaps back by ${Math.abs(wrap(r[iEnd].yaw - r[iEnd - 1].yaw)).toFixed(2)} rad at its end`);
  });
}

for (const [fps, dt] of RATES) {
  test(`a bouncing planet friend at ${fps} frames a second: a tap makes it leap high from where it is, and it lands before its little bounce goes on`, () => {
    const c = bouncer; assert.ok(c, 'no bouncing friend found'); const r = []; player.y = c.g.position.y; player.vy = 0; player.x = c.x - 2.5; for (let i = 0; i < 3 / dt; i++) { park(c); frame(dt); }
    let prev = sample(c, dt), fn = null; c.g.traverse(o => { if (!fn && o.userData.tap) fn = o.userData.tap; }); fn();
    for (let i = 0; i < 6 / dt; i++) { park(c); frame(dt); const s = sample(c, dt); s.step = Math.abs(s.lift - prev.lift); r.push(s); prev = s; }
    const top = Math.max(...r.map(s => s.lift)), lo = Math.min(...r.map(s => s.sy)), worst = Math.max(...r.map(s => s.step)), end = Math.max(...r.slice(-Math.round(1 / dt)).map(s => s.lift));
    assert.ok(finite(r)); assert.ok(top > 1.2, `the big bounce reaches only ${top.toFixed(2)} m`); assert.ok(fps < 30 || lo < .9, `no squash on landing (${lo.toFixed(3)})`);
    // the fastest honest movement: the big leap's take-off (11.5 m/s) plus the tap's own little bounces (3.1 m/s)
    assert.ok(worst <= 14.6 * dt + .02, `it moved ${worst.toFixed(3)} m in one frame of ${(dt * 1000).toFixed(0)} ms`);
    assert.ok(end < .4, `it did not come back to its little bounce (${end.toFixed(2)} m)`);
  });
}
