// ===================================================================
// expansion-next.js (helper/expand): NEW ACTIVITIES for the places that had little to do (the whole-game review: "long
// empty stretches ... and the plain islands: fill them with things to do"). Each one is a simple, joyful action with its
// own sounds, sparkles and one spoken fact; it can be played again and again; nothing to lose, no timer, no reading.
//
// SPEED (iPhone 11/12): every activity draws in at most ONE extra draw call. Its still parts go into the area's own batch
// (already drawn), and everything that moves is ONE "movers" mesh: all its moving pieces merged into a single geometry in
// the shared flat glow paint (glowMat, light baked into the colours from each face's direction, like Neptune's Diamond
// Rain), each piece moved by rewriting its own corners only while something moves. A hidden piece is folded to a point
// (no pixels drawn); when nothing is shown the mesh is hidden. No new materials, no new shader programs.
// ===================================================================
import * as THREE from 'three';
import * as K from './spacekit.js';

const TINY = new THREE.SphereGeometry(1, 6, 4), BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 12), LOW = new THREE.SphereGeometry(1, 8, 6), CONE = new THREE.ConeGeometry(1, 1, 8), DISC = new THREE.CylinderGeometry(1, 1, 1, 16), OCT = new THREE.OctahedronGeometry(1, 0);
// (the drop towers' thin parts: few sides, they are far from the camera and thin)
const POLE = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), POLE_DISC = new THREE.CylinderGeometry(1, 1, 1, 12), RING = new THREE.TorusGeometry(.78, .04, 3, 12), SEAM = new THREE.TorusGeometry(.2, .015, 3, 10);
for (const g of [TINY, BOX, CYL, LOW, CONE, DISC, OCT, POLE, POLE_DISC, RING, SEAM]) g.userData.shared = true;
const HIDE = () => new THREE.MeshBasicMaterial({ visible: false });

/** paint the light into a geometry's colours from its normals (lighter on top, a little on the front): drawn unlit */
export function bake(g, base = .62, up = .48, front = .14) {
  const n = g.attributes.normal, c = g.attributes.color;
  for (let i = 0; i < c.count; i++) { const l = base + up * Math.max(0, n.getY(i)) + front * Math.max(0, n.getZ(i)) + .05 * n.getX(i); c.setXYZ(i, Math.min(1, c.getX(i) * l), Math.min(1, c.getY(i) * l), Math.min(1, c.getZ(i) * l)); }
  c.needsUpdate = true; return g;
}

/** ONE mesh of moving pieces. defs: [(batch) => void, ...], each built round its own origin (its pivot). Every piece starts
 *  hidden. set(i, x, y, z, sx, sy, sz, ry, rz) places piece i (scale, then a turn about z, then about y); hide(i) folds it
 *  away; tint(i, r, g, b, k) multiplies its colours towards (r, g, b) by k; flush() uploads what changed (call once a frame). */
export function movers(defs, cx, cy, cz, radius, glow = []) {
  const geos = defs.map((d, i) => { const b = K.makeBatch(); d(b); const g = b.geometry(); if (!glow.includes(i)) bake(g); return g; });
  let nv = 0, ni = 0; for (const g of geos) { nv += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), L = new Float32Array(nv * 3), C0 = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), R = [];
  let v = 0, j = 0;
  for (const g of geos) { const n = g.attributes.position.count, ia = g.index.array; L.set(g.attributes.position.array, v * 3); nor.set(g.attributes.normal.array, v * 3); C0.set(g.attributes.color.array, v * 3);
    for (let q = 0; q < ia.length; q++) idx[j + q] = ia[q] + v; R.push([v, v + n]); v += n; j += ia.length; g.dispose(); }
  col.set(C0);
  const geo = new THREE.BufferGeometry(), pA = new THREE.BufferAttribute(pos, 3), cA = new THREE.BufferAttribute(col, 3);
  pA.setUsage(THREE.DynamicDrawUsage); cA.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', pA); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', cA); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), radius); // (fixed: covers everywhere the pieces go)
  const mesh = new THREE.Mesh(geo, K.glowMat()); mesh.userData.dynamic = true; mesh.visible = false;
  let dirtyP = false, dirtyC = false; const shown = R.map(() => false);
  const M = {
    mesh, count: R.length, shown,
    set(i, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rz = 0) {
      const [a, b] = R[i], cY = Math.cos(ry), sY = Math.sin(ry), cZ = Math.cos(rz), sZ = Math.sin(rz);
      for (let q = a * 3; q < b * 3; q += 3) { const lx = L[q] * sx, ly = L[q + 1] * sy, lz = L[q + 2] * sz, x1 = lx * cZ - ly * sZ, y1 = lx * sZ + ly * cZ;
        pos[q] = x + x1 * cY + lz * sY; pos[q + 1] = y + y1; pos[q + 2] = z - x1 * sY + lz * cY; }
      shown[i] = sx !== 0 || sy !== 0 || sz !== 0; dirtyP = true;
    },
    hide(i) { if (!shown[i]) return; const [a, b] = R[i]; for (let q = a * 3; q < b * 3; q++) pos[q] = 0; shown[i] = false; dirtyP = true; },
    /** (for a piece that turns, like a rolling ball: its light stays on top) paint piece i's light from its normals turned by rz */
    shade(i, rz, base = .62, up = .48) { const [a, b] = R[i], cZ = Math.cos(rz), sZ = Math.sin(rz);
      for (let q = a * 3; q < b * 3; q += 3) { const nx = nor[q] * cZ - nor[q + 1] * sZ, ny = nor[q] * sZ + nor[q + 1] * cZ, l = base + up * Math.max(0, ny) + .14 * Math.max(0, nor[q + 2]) + .05 * nx;
        col[q] = Math.min(1, C0[q] * l); col[q + 1] = Math.min(1, C0[q + 1] * l); col[q + 2] = Math.min(1, C0[q + 2] * l); } dirtyC = true; },
    tint(i, r, g, bl, k) { const [a, b] = R[i]; for (let q = a * 3; q < b * 3; q += 3) { col[q] = Math.min(1, C0[q] * (1 + (r - 1) * k)); col[q + 1] = Math.min(1, C0[q + 1] * (1 + (g - 1) * k)); col[q + 2] = Math.min(1, C0[q + 2] * (1 + (bl - 1) * k)); } dirtyC = true; },
    flush() { if (dirtyP) { pA.needsUpdate = true; dirtyP = false; mesh.visible = shown.some(Boolean); } if (dirtyC) { cA.needsUpdate = true; dirtyC = false; } },
  };
  for (let i = 0; i < R.length; i++) { shown[i] = true; M.hide(i); } M.flush();
  return M;
}
/** a batch builder that puts everything s times bigger (round the piece's own origin) */
const big = (f, k2) => b2 => f({ put: (g, x, y, z, c, sc = 1, r) => b2.put(g, x * k2, y * k2, z * k2, c, typeof sc === 'number' ? sc * k2 : sc.map(v => v * k2), r) });
/** (the 🐾 spot: she stands this far to the LEFT of the thing, so the camera shows it beside her, not hidden behind her) */
const STAND = 2.2;
const hitBox = (k, x, y, z, w, h, d, fn) => { const m = new THREE.Mesh(BOX, HIDE()); m.scale.set(w, h, d); m.position.set(x, y, z); k.add(m); k.tapIt(m, fn); return m; };
const near = (P, x, r) => P.layer === 'space' && Math.abs(P.x - x) < r;
/** (module-level test hooks) every activity's state, by name, for node tests and the browser tests alike */
export const HOOKS = {};

// =================================================================================================================
// 🌧️ JUNGLE ISLAND: THE RAIN STICK AND THE PUDDLE SPLASH (the landing, x +80 to +100: after the vine swings the jungle
// floor was empty). A rain stick stands on a forked stick beside the path. The 🐾 by it (or a tap) shakes it: it rattles
// like rain, a little cloud gathers over the path and it RAINS; five puddles fill up along her lane. She splashes in
// each one (walk in, or jump in for a big splash): each splash plays a rising plink and a frog's ribbit, and the flower
// beside that puddle opens. All five: a little rainbow and the fact. Shake it again for more rain (the flowers close
// up and wait for the rain). Static parts in the landing's batch; the stick, cloud, puddles, flowers and rainbow: one mesh.
// =================================================================================================================
export function junglePuddles(k, props, X) {
  const P = k.P, S = k.Sound, sx = X + 90, sz = -2.3, xs = [X + 80, X + 84.5, X + 89, X + 93.5, X + 98], FZ = -1.7, CY = 5.6;
  // still parts (the landing's one shiny batch): the stick's forked stand, and the flowers' stems and leaves
  props.put(CYL, sx - .3, .45, sz, '#7a5434', [.07, .9, .07], [0, 0, .25]); props.put(CYL, sx + .3, .45, sz, '#7a5434', [.07, .9, .07], [0, 0, -.25]);
  for (const x of xs) { props.put(CYL, x, .5, FZ, '#3f9a3a', [.05, 1, .05]); props.put(LOW, x - .24, .3, FZ, '#4fbf4a', [.32, .07, .15], [0, 0, .5]); props.put(LOW, x + .24, .45, FZ, '#4fbf4a', [.32, .07, .15], [0, 0, -.5]); }
  const PETAL = ['#ff4f8a', '#ffb02e', '#b07cff', '#ff6fd8', '#ff5a5a'];
  const defs = [
    b => { b.put(CYL, 0, 0, 0, '#c8925a', [.12, 2.4, .12]); for (let i = 0; i < 6; i++) b.put(CYL, 0, -1 + i * .4, 0, '#8a5a2a', [.13, .06, .13]); b.put(LOW, 0, 1.22, 0, '#ffd23f', .14); b.put(LOW, 0, -1.22, 0, '#ffd23f', .14); }, // 0: the rain stick (pivot in its middle)
    b => { [[-1.4, 0, 0, .9], [-.2, .3, .1, 1.15], [1.2, .05, -.1, 1], [.1, .8, 0, .7]].forEach(([x, y, z, r], i) => b.put(LOW, x, y, z, i % 2 ? '#8a98b8' : '#a8b4cc', [r, r * .7, r])); }, // 1: the rain cloud
    ...xs.map(() => b => { b.put(DISC, 0, 0, 0, '#4f8ac8', [.85, .04, .55]); b.put(DISC, 0, .005, 0, '#8fc8f0', [.55, .04, .32]); }), // 2-6: the puddles
    ...xs.map((_, i) => big(b => { b.put(TINY, 0, 0, 0, '#ffd23f', .1); for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; b.put(TINY, Math.cos(a) * .17, 0, Math.sin(a) * .17, PETAL[i], [.14, .05, .09], [0, -a, 0]); } }, 2)), // 7-11: the flowers (twice the size: they read from the camera)
    b => { ['#ff4f6a', '#ff9a2e', '#ffd23f', '#3fc65a', '#3fa8ff', '#9a6cff'].forEach((c, i) => b.put(new THREE.TorusGeometry(3.3 - i * .14, .07, 4, 24, Math.PI), 0, 0, 0, c)); }, // 12: the rainbow
  ];
  const M = movers(defs, X + 89, 2.5, -1, 13, [12]); k.add(M.mesh);
  const PUD = i => 2 + i, FLO = i => 7 + i;
  const pud = xs.map(() => ({ s: 0, want: 0, splash: 0 })), flo = xs.map(() => ({ s: .35, want: .35 }));
  let rains = 0, splashed = 0, done = 0, rainT = 0, shake = 0, bowT = 0, cloudS = 0, wasAir = false, lastX = P.x;
  const out = () => pud.some(p => p.want > 0);
  const rain = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - sx) > 9) return;
    shake = 1.6; for (let j = 0; j < 14; j++) S.noise(.07, 3000, 7000, .025, j * .09 + Math.random() * .04); // (the pebbles inside rattle down: shhh-shhh)
    if (rainT > 0 || out()) { k.say('🌧️ Shh-shh-shh! Splash in the puddles!', true); return; }
    rains++; k.G.sharedFx && k.G.sharedFx.send('rain', sx); /* (Play Together) */ splashed = 0; rainT = 3.6; bowT = 0; for (let i = 0; i < xs.length; i++) { pud[i].want = 0; flo[i].want = .35; }
    S.noise(2.6, 500, 2400, .03, .4);
    k.say(rains === 1 ? '🌧️ Shh-shh-shh... the rain stick makes it RAIN! Splash in all the puddles!' : '🌧️ More rain! Splash in the puddles!', true); k.disc('junglerain'); };
  k.G.interact.push({ x: sx - STAND, y: 0, layer: 'space', icon: '🌧️', action: 'Shake the rain stick', hintY: 2.8, run: rain });
  hitBox(k, sx, 1.2, sz, 1.4, 2.8, 1.2, rain);
  M.set(0, sx, 1.25, sz, 1, 1, 1, 0, 1.1); for (let i = 0; i < xs.length; i++) M.set(FLO(i), xs[i], 1.02, FZ, .35); M.flush();
  const splash = i => { const p = pud[i], big = wasAir; p.want = 0; p.splash = .5; splashed++;
    S.noise(.3, 700, 2600, .05); S.bell(523 * Math.pow(1.122, splashed + 1), .04, .05); S.tone(170, .08, 'square', .025, 1.7, .18); S.tone(200, .09, 'square', .025, 1.7, .32); // splash, a rising plink, and ribbit
    k.api.burst(xs[i], .2, 0, ['#8fc8f0', '#ffffff', '#4f8ac8'], big ? 22 : 12, big ? 3 : 2); flo[i].want = 1.15; k.api.burst(xs[i], .8, FZ, ['#ffffff', PETAL[i], '#ffd23f'], 8, 1.4);
    if (splashed === 1 && rains === 1) k.say('💦 SPLASH! Look, the flower opened!', true);
    if (splashed === xs.length) { done++; bowT = 7; setTimeout(() => S.chime(), 300); k.api.burst(X + 89, 2.5, -3.6, ['#ff4f6a', '#ffd23f', '#3fc65a', '#3fa8ff', '#9a6cff'], 26, 3);
      k.say('🌈 You splashed every puddle, and all the flowers opened! A rainforest gets rain almost every day. All that rain makes the jungle grow so big and green!', true); k.disc('junglepuddles'); } };
  k.U.push((dt, t) => {
    if (!near(P, X + 89, 40)) return; dt = Math.min(dt, .1);
    if (shake > 0) { shake = Math.max(0, shake - dt); M.set(0, sx, 1.25, sz, 1, 1, 1, 0, 1.1 * (shake > .2 ? Math.cos(shake * 9) : 1)); }
    // the cloud gathers while it rains, then drifts away
    const cw = rainT > 0 ? 1 : 0; if (cloudS !== cw) { cloudS += Math.sign(cw - cloudS) * Math.min(Math.abs(cw - cloudS), dt * 1.6); if (cloudS > .01) M.set(1, X + 89, CY + Math.sin(t) * .1, -1.4, cloudS * 1.6, cloudS * 1.6, cloudS * 1.2); else { cloudS = 0; M.hide(1); } }
    else if (cloudS > 0) M.set(1, X + 89 + Math.sin(t * .5) * .3, CY + Math.sin(t) * .1, -1.4, 1.6, 1.6, 1.2);
    if (rainT > 0) { rainT -= dt; for (let j = 0; j < 3; j++) if (Math.random() < dt * 14) k.api.burst(X + 89 + (Math.random() - .5) * 18, CY - .6, -1 + (Math.random() - .5) * 2.4, ['#bfe8ff', '#9fd0ff'], 1, .2);
      const u = 1 - rainT / 3.6; for (let i = 0; i < xs.length; i++) if (u > .15 + i * .12 && pud[i].want === 0 && pud[i].s === 0 && !pud[i].filled) { pud[i].want = 1; pud[i].filled = true; S.tone(900 + i * 80, .05, 'sine', .02, .6); } }
    else for (const p of pud) p.filled = false;
    for (let i = 0; i < xs.length; i++) { const p = pud[i];
      if (p.splash > 0) { p.splash -= dt; p.s = Math.max(0, p.s - dt * 2.4); if (p.s > 0) M.set(PUD(i), xs[i], .025, 0, p.s * (1 + (.5 - p.splash) * .6), 1, p.s); else M.hide(PUD(i)); }
      else if (p.s !== p.want) { p.s += Math.sign(p.want - p.s) * Math.min(Math.abs(p.want - p.s), dt * 1.5); if (p.s > 0) M.set(PUD(i), xs[i], .025, 0, p.s, 1, p.s); else M.hide(PUD(i)); }
      const f = flo[i]; if (f.s !== f.want) { f.s += Math.sign(f.want - f.s) * Math.min(Math.abs(f.want - f.s), dt * 2.2); if (f.want > 1 && f.s >= f.want) f.want = 1; M.set(FLO(i), xs[i], 1.02, FZ, f.s, f.s, f.s, f.s * 2); } } // (still once open: nothing is rewritten while nothing moves)
    if (bowT > 0) { bowT -= dt; const s = Math.min(1, bowT * 2, (7 - bowT) * 2); M.set(12, X + 89, 0, -4, s, s, s); if (bowT <= 0) M.hide(12); }
    // splash: walking (or landing) into a filled puddle
    if (!P.ride && P.y < .3) { const from = Math.abs(P.x - lastX) < 4 ? lastX : P.x, a = Math.min(from, P.x) - .8, b2 = Math.max(from, P.x) + .8; /* (swept from where she was last frame: a slow frame cannot step over a puddle; a jump of the camera cannot splash them all) */ for (let i = 0; i < xs.length; i++) if (pud[i].want > 0 && pud[i].s > .5 && xs[i] > a && xs[i] < b2) splash(i); }
    wasAir = P.y > .6; lastX = P.x;
    M.flush(); });
  HOOKS.junglePuddles = k.G.junglePuddles = { sx, stand: sx - STAND, xs, rain, get rains() { return rains; }, get splashed() { return splashed; }, get done() { return done; }, get raining() { return rainT > 0; },
    puddles: () => pud.map((p, i) => ({ x: xs[i], s: +p.s.toFixed(2), out: p.want > 0 })), flowers: () => flo.map(f => +f.s.toFixed(2)), mesh: M.mesh };
}

// =================================================================================================================
// 🐚 TURTLE BEACH: THE CONCH SHELL WAVE (area 2, x +170 to +190: the turtle swims out at sea, and the sand along her lane
// was empty). A big conch shell rests on a driftwood stand by the path. The 🐾 by it (or a tap) blows it like a horn:
// TOOO-OOT! A big foamy wave rolls up the beach right to her feet, splashes, and slides back, leaving five sea treasures on
// the sand in her lane: a pink scallop, a spiral shell, a starfish, a sand dollar and a piece of green sea glass. Walking
// over one picks it up (a sparkle and its own note). All five: the fact. The treasures wait (no timer); blow again for
// another wave. Static stand in the area's batch; conch, wave and treasures: one mesh.
// =================================================================================================================
export function conchWave(k, b) {
  const P = k.P, S = k.Sound, s = k.s0, cx = s + 70, cz = -2.4, xs = [s + 60, s + 64.5, s + 69, s + 73.5, s + 78], WX = s + 69, Z0 = -5.6, Z1 = -.5;
  b.put(CYL, cx - .35, .3, cz, '#b89a78', [.08, .6, .08], [.2, 0, .2]); b.put(CYL, cx + .35, .3, cz, '#b89a78', [.08, .6, .08], [-.2, 0, -.2]); b.put(BOX, cx, .62, cz, '#c8aa88', [1.1, .08, .3]); // (a little driftwood stand)
  const defs = [
    big(b2 => { b2.put(LOW, 0, 0, 0, '#ffcfa8', [.5, .3, .32]); b2.put(CONE, -.55, .02, 0, '#f4b890', [.2, .5, .2], [0, 0, Math.PI / 2]); for (let i = 0; i < 3; i++) b2.put(TINY, -.1 - i * .17, .2, 0, '#e8a07a', [.08, .08, .22]); b2.put(LOW, .38, 0, 0, '#ff8fb0', [.14, .2, .22]); }, 1.6), // 0: the conch (1.6 times: it reads beside her)
    b2 => { b2.put(CYL, 0, 0, 0, '#dff6ff', [.3, 22, .3], [0, 0, Math.PI / 2]); b2.put(BOX, 0, -.12, -1.2, '#7fd0f0', [22, .06, 2.4]); for (let i = 0; i < 18; i++) b2.put(TINY, -10.5 + i * 1.24, .22 + (i % 3) * .05, .05, '#ffffff', [.32, .16, .22]); }, // 1: the wave (its crest and the water behind)
    b2 => { b2.put(LOW, 0, 0, 0, '#ffa8c8', [.3, .07, .26]); for (let i = 0; i < 4; i++) b2.put(TINY, -.15 + i * .1, .05, .02, '#ff7aa8', [.025, .03, .22], [0, (i - 1.5) * .3, 0]); }, // 2: a pink scallop
    b2 => { b2.put(CONE, 0, .12, 0, '#fff1dc', [.15, .42, .15], [0, 0, -1.3]); for (let i = 0; i < 3; i++) b2.put(TINY, -.1 + i * .1, .12 + i * .02, 0, '#d8a878', [.03, .12 - i * .03, .12 - i * .03]); }, // 3: a spiral shell
    b2 => { for (let a = 0; a < 5; a++) { const r = a * 1.2566; b2.put(BOX, Math.cos(r) * .16, .03, Math.sin(r) * .16, '#ff7a4a', [.34, .06, .11], [0, -r, 0]); } b2.put(TINY, 0, .05, 0, '#ffb02e', .09); }, // 4: a starfish
    b2 => { b2.put(DISC, 0, .02, 0, '#f4ead0', [.26, .03, .26]); for (let a = 0; a < 5; a++) { const r = a * 1.2566; b2.put(TINY, Math.cos(r) * .11, .04, Math.sin(r) * .11, '#d8c8a0', [.06, .01, .03], [0, -r, 0]); } }, // 5: a sand dollar
    b2 => { b2.put(OCT, 0, .08, 0, '#5fe0a8', [.17, .1, .13], [0, .4, 0]); b2.put(OCT, .02, .1, .02, '#bff8e0', [.08, .05, .06]); }, // 6: green sea glass
  ];
  const M = movers(defs, WX, 1, -2.6, 14, [1, 6]); k.add(M.mesh); // (the wave unbaked: bright foam)
  const it = xs.map((x, i) => ({ x, i, st: 'none', t: 0 })), NOTE = [523, 587, 659, 784, 880];
  let waves = 0, got = 0, ph = 'idle', wt = 0, wob = 0, told = false, lastX = P.x;
  const out = () => it.some(q => q.st === 'sand' || q.st === 'pop');
  const horn = () => { S.tone(196, 1.1, 'triangle', .06, 1.02); S.tone(294, 1, 'sine', .025, 1.01, .05); S.tone(392, .6, 'sine', .012, 1, .1); wob = 1.1; };
  const blow = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - cx) > 9) return; if (wob > 0) return;
    horn(); if (ph !== 'idle' || out()) { k.say('🐚 Toot! Pick up the sea treasures on the sand!', true); return; }
    waves++; k.G.sharedFx && k.G.sharedFx.send('conch', cx); /* (Play Together) */ got = 0; ph = 'in'; wt = 0; S.noise(1.6, 200, 900, .05, .4); /* (the wave's roar) */ for (const q of it) { q.st = 'none'; M.hide(2 + q.i); }
    k.say(waves === 1 ? '🐚 TOOO-OOT! The big conch shell calls a wave! Here it comes!' : '🐚 TOOO-OOT! Another wave!', true); k.disc('turtleconch'); };
  k.G.interact.push({ x: cx - STAND, y: 0, layer: 'space', icon: '🐚', action: 'Blow the conch shell', hintY: 1.8, run: blow });
  hitBox(k, cx, .7, cz, 1.6, 1.2, 1, blow);
  M.set(0, cx, 1.14, cz); M.flush();
  const take = q => { q.st = 'pop'; q.t = 0; got++; S.bell(NOTE[got - 1], .05); k.api.burst(q.x, .5, 0, ['#ffffff', '#ffd23f', '#bff4ff', '#ffa8c8'], 12, 1.8);
    if (got === xs.length) { setTimeout(() => S.chime(), 300); k.api.burst(P.x, 1.4, 0, ['#ffffff', '#ffa8c8', '#ffd23f', '#5fe0a8', '#7fd0f0'], 26, 3);
      k.say('🐚 You found all five sea treasures! Waves wash shells up onto the beach. Every shell was once the home of a little sea animal!', true); k.disc('turtleseatreasures'); } };
  k.U.push((dt, t) => {
    if (!near(P, WX, 40)) { lastX = P.x; return; } dt = Math.min(dt, .1);
    if (wob > 0) { wob = Math.max(0, wob - dt); M.set(0, cx, 1.14 + Math.sin(wob * 3) * .15, cz, 1 + Math.sin(wob * 20) * .06 * wob, 1, 1, 0, Math.sin(wob * 14) * .15 * wob); }
    if (ph !== 'idle') { wt += dt; let z, sq = 1;
      if (ph === 'in') { const u = Math.min(1, wt / 1.5); z = Z0 + (Z1 - Z0) * (1 - (1 - u) * (1 - u)); sq = .5 + u * .6; if (Math.random() < dt * 20) k.api.burst(WX + (Math.random() - .5) * 20, .4, z, ['#ffffff', '#dff6ff'], 2, 1.2);
        if (u >= 1) { ph = 'out'; wt = 0; S.noise(.8, 400, 2600, .06); for (let j = 0; j < 8; j++) k.api.burst(WX - 10 + j * 2.9, .5, Z1, ['#ffffff', '#bff4ff', '#7fd0f0'], 6, 2.4); } }
      else { const u = Math.min(1, wt / 1.8); z = Z1 + (Z0 - Z1) * u * u; sq = 1.1 - u * .7;
        for (const q of it) if (q.st === 'none' && u > .15 + q.i * .1) { q.st = 'rise'; q.t = 0; S.tone(1200 + q.i * 120, .05, 'sine', .02, .7); k.api.burst(q.x, .3, 0, ['#ffffff', '#bff4ff'], 4, 1); }
        if (u >= 1) { ph = 'idle'; M.hide(1); if (!told) { told = true; k.say('🌊 The wave left treasures on the sand! Walk over them to pick them up!', true); } } }
      if (ph !== 'idle') M.set(1, WX, .12, z, 1, sq, 1); }
    for (const q of it) {
      if (q.st === 'rise') { q.t += dt; const u = Math.min(1, q.t / .5); M.set(2 + q.i, q.x, .02 + Math.sin(u * Math.PI) * .4, 0, 2.6 * u, 2.6 * u, 2.6 * u, q.i + u * 3); if (u >= 1) q.st = 'sand'; }
      else if (q.st === 'pop') { q.t += dt; const u = Math.min(1, q.t / .45); M.set(2 + q.i, q.x, .1 + u * 1.4, 0, 2.6 * (1 - u), 2.6 * (1 - u), 2.6 * (1 - u), q.i + u * 9); if (u >= 1) { q.st = 'got'; M.hide(2 + q.i); } } }
    if (!P.ride && P.y < 1.6) { const from = Math.abs(P.x - lastX) < 4 ? lastX : P.x, a = Math.min(from, P.x) - .8, b3 = Math.max(from, P.x) + .8; for (const q of it) if (q.st === 'sand' && q.x > a && q.x < b3) take(q); }
    lastX = P.x; M.flush(); });
  HOOKS.conchWave = k.G.conchWave = { cx, stand: cx - STAND, xs, blow, get waves() { return waves; }, get got() { return got; }, get phase() { return ph; }, items: () => it.map(q => q.st), mesh: M.mesh };
}

// =================================================================================================================
// 🦀 TREASURE COVE: THE TIDE POOL PEEK (area 3, x +288 to +304: past the lookout rock the cove was empty sand up to the
// boat sign). Three little rock pools lie beside the path. The 🐾 by a pool (or a tap on it) peeks in, and its friend
// comes up to say hello: a CRAB that scuttles sideways clacking its claws, an OCTOPUS that changes colour and puffs a
// little ink cloud, and a CLOWNFISH that swims out of its sea anemone. Each says one thing about itself. Meeting all three:
// a chime and the fact about tide pools. Peek again any time. Rocks and water in the area's batch; the friends: one mesh.
// =================================================================================================================
export function tidePoolPeek(k, b) {
  const P = k.P, S = k.Sound, s = k.s0, xs = [s + 68, s + 76, s + 84], Z = -2.4, WY = .05;
  const ROCK = ['#9a8a78', '#b09c86', '#8a7c6c'], CB = 1.8; // (the friends 1.8 times their first size: from the camera they were too small to see)
  for (const [j, x] of xs.entries()) { for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; b.put(TINY, x + Math.cos(a) * 1.25, .1, Z + Math.sin(a) * .9, ROCK[(i + j) % 3], [.36, .22 + (i % 3) * .05, .3], [0, a, 0]); }
    b.put(DISC, x, WY - .02, Z, '#2fa8c8', [1.15, .04, .82]); b.put(DISC, x, WY - .01, Z, '#5fd0e8', [.7, .04, .45]);
    b.put(TINY, x - .7, .06, Z + .45, ['#ff7aa8', '#ffd23f', '#9a6cff'][j], [.12, .05, .1]); b.put(TINY, x + .6, .07, Z - .5, '#fff1dc', [.1, .05, .08]); }
  const defs = [
    big(b2 => { b2.put(LOW, 0, 0, 0, '#ff5a3a', [.32, .14, .24]); for (const e of [-.08, .08]) { b2.put(CYL, e, .14, .12, '#ff5a3a', [.02, .14, .02]); b2.put(TINY, e, .22, .12, '#ffffff', .045); b2.put(TINY, e, .22, .155, '#1a1a2a', .022); }
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) b2.put(CYL, sd * (.24 + i * .02), -.06, -.1 + i * .1, '#e84a2a', [.02, .2, .02], [0, 0, sd * 1.1]); }, CB), // 0: the crab's body
    ...[-1, 1].map(sd => big(b2 => { b2.put(CYL, 0, .06, 0, '#ff5a3a', [.03, .14, .03], [0, 0, -sd * .6]); b2.put(LOW, sd * .06, .16, 0, '#ff6a4a', [.09, .07, .06]); b2.put(TINY, sd * .12, .19, 0, '#ff8a6a', [.06, .03, .04], [0, 0, sd * .5]); }, CB)), // 1, 2: its claws (pivot at the shoulder)
    big(b2 => { b2.put(LOW, 0, .22, 0, '#9a5ad8', [.26, .3, .24]); for (const e of [-.09, .09]) { b2.put(TINY, e, .26, .2, '#ffffff', .06); b2.put(TINY, e, .26, .24, '#1a1a2a', .03); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b2.put(LOW, Math.cos(a) * .24, -.02, Math.sin(a) * .2, '#b07ae8', [.15, .05, .05], [0, -a, 0]); } }, CB), // 3: the octopus
    big(b2 => { b2.put(CYL, 0, .06, 0, '#e86a9a', [.2, .12, .2]); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .06 + (i % 3) * .05; b2.put(CONE, Math.cos(a) * r, .26, Math.sin(a) * r, i % 2 ? '#ff9fc8' : '#ffc8e0', [.04, .3, .04], [Math.sin(a) * .3, 0, -Math.cos(a) * .3]); } }, 1.5), // 4: the sea anemone (it opens and closes)
    big(b2 => { b2.put(LOW, 0, 0, 0, '#ff8a1e', [.17, .1, .06]); b2.put(TINY, -.02, 0, 0, '#ffffff', [.025, .1, .065]); b2.put(TINY, .08, 0, 0, '#ffffff', [.02, .08, .062]); b2.put(CONE, -.2, 0, 0, '#ff8a1e', [.07, .1, .03], [0, 0, Math.PI / 2]); b2.put(TINY, .12, .03, .05, '#1a1a2a', .02); }, 2), // 5: the clownfish
  ];
  const M = movers(defs, xs[1], .5, Z, 10); k.add(M.mesh);
  const FRIEND = [
    { id: 'crab', say: '🦀 A crab! Crabs walk sideways, and they wear their bones on the outside, like a suit of armour!', dur: 3.8 },
    { id: 'octopus', say: '🐙 An octopus! It has eight arms and three hearts, and it can change colour to hide!', dur: 3.8 },
    { id: 'clownfish', say: '🐠 A clownfish! It lives safely inside a sea anemone. The anemone\'s wavy arms sting other fish, but not the clownfish!', dur: 4.2 },
  ];
  const pools = xs.map((x, i) => ({ x, i, t: -1, peeks: 0 })), seen = new Set(); let rounds = 0, finale = false;
  const anem = op => M.set(4, xs[2] + .25, WY, Z - .15, .6 + .4 * op, .4 + .6 * op, .6 + .4 * op);
  anem(0); M.flush();
  const peek = q => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - q.x) > 8 || q.t >= 0) return; q.t = 0; q.peeks++;
    S.noise(.35, 900, 2400, .03); k.api.burst(q.x, .3, Z, ['#ffffff', '#bff4ff'], 8, 1.2); k.say(FRIEND[q.i].say, true); k.disc('tidepool_' + FRIEND[q.i].id);
    if (!seen.has(q.i)) { seen.add(q.i); if (seen.size === 3) finale = true; } };
  for (const q of pools) { k.G.interact.push({ x: q.x - STAND, y: 0, layer: 'space', icon: ['🦀', '🐙', '🐠'][q.i], action: 'Peek in the tide pool', hintY: 1.6, run: () => peek(q) }); hitBox(k, q.x, .3, Z, 2.6, .8, 2, () => peek(q)); }
  const sink = (u0, u1, t) => t < u0 ? 0 : t > u1 ? 1 : (t - u0) / (u1 - u0);
  const show = (q, dt, t) => { const T = q.t += dt, x = q.x, F = FRIEND[q.i], end = T >= F.dur;
    if (q.i === 0) { const up = Math.min(1, T / .5) * (1 - sink(F.dur - .5, F.dur, T)), cx = x + (T > .5 && T < F.dur - .5 ? Math.sin((T - .5) * 2.4) * .55 : 0), y = WY - .45 + up * .72, clack = Math.sin(T * 18) * .35 * (T > .5 && T < F.dur - .5);
      if (end) { M.hide(0); M.hide(1); M.hide(2); } else { M.set(0, cx, y, Z + .1, 1, 1, 1, 0, Math.sin(T * 12) * .06); M.set(1, cx - .54, y + .09, Z + .36, 1, 1, 1, 0, .4 + clack); M.set(2, cx + .54, y + .09, Z + .36, 1, 1, 1, 0, -.4 - clack); }
      if (T > .5 && T < F.dur - .5 && Math.floor(T / .35) !== Math.floor((T - dt) / .35)) S.tone(1500 + Math.random() * 300, .03, 'square', .02, .6); }
    if (q.i === 1) { const up = Math.min(1, T / .6) * (1 - sink(F.dur - .6, F.dur, T)), c = T > .6 && T < 3 ? (1 - Math.cos((T - .6) * Math.PI / 1.2)) / 2 : 0;
      if (end) { M.hide(3); M.tint(3, 1, 1, 1, 0); } else { M.set(3, x, WY - .7 + up * .72, Z, 1 + Math.sin(T * 6) * .05, 1 - Math.sin(T * 6) * .05, 1 + Math.sin(T * 6) * .05, T * .6); M.tint(3, 1.7, 1.5, .35, c); }
      if (T >= 1.8 && T - dt < 1.8) { S.tone(300, .35, 'sine', .05, .4); k.api.burst(x + .3, .25, Z + .2, ['#2a2040', '#3a3060', '#4a4070'], 16, 1.2); } }
    if (q.i === 2) { const op = Math.min(1, T / .6) * (1 - sink(F.dur - .6, F.dur, T)); anem(op);
      const sw = T > .6 && T < F.dur - .6, a = T * 2.2; if (sw) M.set(5, x + .25 + Math.cos(a) * .6, WY + .35 + Math.sin(T * 3) * .05, Z - .15 + Math.sin(a) * .4, 1, 1, 1, -a - Math.PI / 2); else M.hide(5);
      if (sw && Math.random() < dt * 4) { k.api.burst(x + .25 + Math.cos(a) * .55, .3, Z + Math.sin(a) * .4, ['#ffffff', '#bff4ff'], 2, .6); S.tone(1000 + Math.random() * 500, .04, 'sine', .015, 1.4); } }
    if (end) { q.t = -1; if (finale) { finale = false; rounds++; seen.clear(); S.chime(); k.api.burst(xs[1], 1.6, Z, ['#ffffff', '#ffd23f', '#5fd0e8', '#ff7aa8'], 26, 3);
      k.say('🌊 You met all the tide pool friends! Tide pools are little ponds the sea leaves behind in the rocks when the tide goes out.', true); k.disc('covetidepools'); } } };
  k.U.push((dt, t) => { if (!near(P, xs[1], 40)) return; dt = Math.min(dt, .1); let any = false;
    for (const q of pools) if (q.t >= 0) { any = true; show(q, dt, t); }
    if (any) M.flush(); });
  HOOKS.tidePools = k.G.tidePools = { xs, stands: xs.map(x => x - STAND), peek: i => peek(pools[i]), pools: () => pools.map(q => ({ x: q.x, showing: q.t >= 0, peeks: q.peeks })), seen, get rounds() { return rounds; }, mesh: M.mesh };
}

// =================================================================================================================
// 🁢 GIANT TOY UNIVERSE: THE GIANT DOMINOES (area 3, x +248 to +266: the wooden coaster runs behind, and her lane under
// it was empty). Twelve giant dominoes stand in a row beside the path, a little bell at the end. The 🐾 by the first one
// (or a tap) gives it a push: CLACK, clack, clack... each knocks over the next with a rising note, faster and faster, and
// the last one rings the bell: DING! A burst of confetti and the fact (a chain reaction). The 🐾 again stands them all back
// up, one after another, for another go. Their mat in the area's batch; the dominoes and the bell: one mesh.
// =================================================================================================================
export function toyDominoes(k, b) {
  const P = k.P, S = k.Sound, s = k.s0, N = 12, GAP = 1.3, x0 = s + 28, Z = -1.2, H = 1.8, T = .3, D = .9, END = 1.15, TOUCH = Math.asin((GAP - T) / H);
  const COL = ['#ff4f6a', '#ffd23f', '#4fb0ff', '#5fd36a', '#ff9a2e', '#b07cff'], bx = x0 + (N - 1) * GAP + T / 2 + H + .35;
  b.put(BOX, x0 + (N * GAP) / 2, .02, Z, '#fff3d0', [N * GAP + 3.4, .04, 1.5]); b.put(CYL, bx, .6, Z - .55, '#c8a070', [.06, 1.2, .06]); b.put(BOX, bx, 1.2, Z - .3, '#c8a070', [.08, .08, .6]); // the mat, the bell's post and arm
  const dom = c => b2 => { b2.put(BOX, -T / 2, H / 2, 0, c, [T, H, D]); b2.put(BOX, -T / 2, H / 2, 0, '#ffffff', [T + .01, .05, D * .9]);
    for (const [py, pz] of [[1.35, -.22], [1.35, .22], [.45, 0], [.45, -.25], [.45, .25]]) { b2.put(BOX, -T / 2, py, pz, '#ffffff', [T + .02, .14, .14]); } };
  const defs = [...Array(N)].map((_, i) => dom(COL[i % 6]));
  defs.push(b2 => { b2.put(LOW, 0, -.18, 0, '#ffd23f', [.32, .3, .32]); b2.put(CYL, 0, -.45, 0, '#ffd23f', [.34, .06, .34]); b2.put(TINY, 0, -.52, 0, '#c8a070', .07); }); // the bell (pivot at its top)
  const M = movers(defs, x0 + 9, 1, Z, 13); k.add(M.mesh);
  const BELL = N, ds = [...Array(N)].map((_, i) => ({ x: x0 + i * GAP + T / 2, th: 0, w: 0, st: 'up' }));
  let pushes = 0, rings = 0, ph = 'up', bellT = 0, said = false;
  const put = i => M.set(i, ds[i].x, 0, Z, 1, 1, 1, 0, -ds[i].th);
  for (let i = 0; i < N; i++) put(i); M.set(BELL, bx, 1.2, Z, 1); M.flush();
  const push = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - x0) > 9) return;
    if (ph === 'up') { ph = 'falling'; pushes++; k.G.sharedFx && k.G.sharedFx.send('dominoes', x0); /* (Play Together) */ ds[0].st = 'fall'; ds[0].w = 1.2; ds[0].th = .05; S.tone(300, .08, 'triangle', .05, 1.2); k.say(said ? '👉 Push! Clack clack clack!' : '👉 A little push... and watch them go!', true); said = true; k.disc('toydominopush'); return; }
    if (ph === 'down') { ph = 'rising'; for (const d of ds) d.st = 'rise'; S.tone(400, .3, 'sine', .04, 2.2); k.say('🔄 Up they go! Push them again!', true); } };
  k.G.interact.push({ x: x0 - 1.2, y: 0, layer: 'space', get icon() { return ph === 'down' ? '🔄' : '👉'; }, get action() { return ph === 'down' ? 'Stand the dominoes up' : 'Push the dominoes'; }, need: () => ph === 'up' || ph === 'down', hintY: 2.6, run: push });
  hitBox(k, x0 + 1, 1, Z, 3.2, 2.2, 1.4, push);
  k.U.push((dt, t) => {
    if (!near(P, x0 + 9, 40)) return; dt = Math.min(dt, .1); let moved = false;
    if (ph === 'falling') for (let step = 0; step < 4; step++) { const h = dt / 4;
      for (let i = 0; i < N; i++) { const d = ds[i]; if (d.st !== 'fall') continue; const end = i === N - 1 ? Math.PI / 2 : END;
        d.w += 8 * Math.sin(d.th + .06) * h; d.th = Math.min(end, d.th + d.w * h); moved = true;
        if (i < N - 1 && d.th >= TOUCH && ds[i + 1].st === 'up') { const n = ds[i + 1]; n.st = 'fall'; n.th = .08; n.w = Math.min(4.5, 1.6 + i * .25); S.tone(380 * Math.pow(1.06, i), .05, 'square', .03, .8); S.tone(1500, .02, 'square', .015, .6); }
        if (d.th >= end) { d.st = 'down'; d.w = 0; k.api.burst(d.x + 1, .2, Z, ['#fff3d0', '#ffffff'], 3, .8);
          if (i === N - 1) { ph = 'down'; rings++; bellT = 1.8; S.bell(1047, .07); S.bell(1568, .04, .08); setTimeout(() => S.chime(), 500);
            k.api.burst(bx, 1.4, Z, ['#ff4f6a', '#ffd23f', '#4fb0ff', '#5fd36a', '#b07cff'], 30, 3.2);
            k.say('🔔 DING! One little push knocked down all twelve! Each domino pushes the next one: that is called a chain reaction!', true); k.disc('toydominoes'); } } } }
    if (ph === 'rising') { let all = true; for (let i = N - 1; i >= 0; i--) { const d = ds[i]; if (d.th <= 0) continue; all = false;
        if (i === N - 1 || ds[i + 1].th < .5) { d.th = Math.max(0, d.th - dt * 4.5); moved = true; if (d.th === 0) S.tone(700 + (N - i) * 30, .05, 'sine', .03, 1.3); } }
      if (all) { ph = 'up'; for (const d of ds) d.st = 'up'; } }
    if (moved) for (let i = 0; i < N; i++) put(i);
    if (bellT > 0) { bellT = Math.max(0, bellT - dt); M.set(BELL, bx, 1.2, Z, 1, 1, 1, 0, Math.sin(bellT * 18) * .45 * bellT / 1.8); }
    M.flush(); });
  HOOKS.dominoes = k.G.dominoes = { x0, bx, ds, push, get phase() { return ph; }, get pushes() { return pushes; }, get rings() { return rings; }, fallen: () => ds.filter(d => d.st === 'down').length, mesh: M.mesh };
}

// =================================================================================================================
// 🍮 SQUISHY JELLY WORLD: THE RAINBOW JELLY MOULD (area 2, x +196 to +208: past the jelly slide and the gummy bear the
// path was empty up to the trampolines). A little table with a plate and a jug of jelly stands beside the path. Each 🐾
// (or a tap) pours one layer: the jug lifts, tips, a colourful stream pours, and a layer of jelly fills the mould. Three
// layers and a cherry pops on top: the jelly fact. Then she JUMPS next to it and it wibble-wobbles (it wobbles after each
// pour too). The 🐾 then gobbles it up (slurp, slurp, slurp) and she can make another one, in new colours each time.
// Table and plate in the area's batch; the jug, the three layers and the cherry: one mesh.
// =================================================================================================================
export function jellyMould(k, b) {
  const P = k.P, S = k.Sound, J = k.s0 + 92, Z = -2.2, TOP = .74, LH = .4, R = [1, .82, .64];
  const PAL = [[1, .25, .35], [1, .82, .2], [.35, .9, .4], [1, .55, .15], [.7, .45, 1], [.35, .7, 1]], HEX = ['#ff4060', '#ffd23f', '#5fe068', '#ff8c26', '#b073ff', '#59b3ff'];
  b.put(BOX, J + .4, TOP / 2 - .02, Z, '#ffb0d0', [3.4, TOP - .04, 1.7]); b.put(BOX, J + .4, TOP - .02, Z, '#ffffff', [3.5, .04, 1.8]); b.put(DISC, J, TOP + .01, Z, '#f4f4ff', [1.25, .03, 1.25]);
  const defs = [
    b2 => { b2.put(CYL, 0, .35, 0, '#ffd0e8', [.28, .7, .28]); b2.put(CYL, 0, .72, 0, '#ff9fc8', [.3, .06, .3]); b2.put(CONE, -.3, .62, 0, '#ffd0e8', [.1, .22, .1], [0, 0, Math.PI / 2]); b2.put(new THREE.TorusGeometry(.17, .04, 4, 10, Math.PI), .3, .38, 0, '#ff9fc8', 1, [0, 0, -Math.PI / 2]); }, // 0: the jug (pivot at its base)
    ...R.map((r, i) => b2 => { b2.put(CYL, 0, LH / 2, 0, '#ffffff', [r, LH, r]); for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2; b2.put(CYL, Math.cos(a) * r * .96, LH / 2, Math.sin(a) * r * .96, '#ffffff', [r * .2, LH, r * .2]); } if (i === 2) b2.put(LOW, 0, LH, 0, '#ffffff', [r, .16, r]); }), // 1-3: the layers (white: painted by tint)
    b2 => { b2.put(LOW, 0, .14, 0, '#e8102e', .15); b2.put(CYL, .05, .36, 0, '#3f8a2a', [.015, .22, .015], [0, 0, -.3]); b2.put(TINY, .04, .2, .1, '#ffffff', .035); }, // 4: the cherry
  ];
  const M = movers(defs, J + .5, 1.5, Z, 4); k.add(M.mesh);
  const JUG = [J + 1.5, TOP, Z];
  let settle = 0, n = 0, rounds = 0, pours = 0, busy = null, bt = 0, wob = 0, cherry = 0, eaten = 0, wasAir = false, told = false, pal = 0;
  const lay = [0, 0, 0];
  const place = t => { let y = TOP; const q = Math.sin(t * 14) * wob * .12;
    for (let i = 0; i < 3; i++) { if (lay[i] <= 0) { M.hide(1 + i); continue; } const sq = 1 - q * (i % 2 ? -1 : 1) * .8, sx = 1 + q * (i % 2 ? -1 : 1) * .5; M.set(1 + i, J + q * .15 * i, y, Z, sx, lay[i] * sq, sx); y += LH * lay[i] * sq; }
    if (cherry > 0) M.set(4, J + q * .3, y + Math.max(0, 1 - cherry) * .6, Z, Math.min(1, cherry), Math.min(1, cherry), Math.min(1, cherry)); else M.hide(4); };
  const go = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - J) > 8 || busy) return;
    if (n < 3) { busy = 'pour'; bt = 0; pours++; M.tint(1 + n, ...PAL[(pal + n) % 6], 1); S.tone(500, .4, 'sine', .03, .6); k.disc('jellypour');
      k.say(n === 0 ? (rounds ? '🍮 Let\'s make another jelly! Pour!' : '🍮 Let\'s make a rainbow jelly! Pour the first layer!') : n === 1 ? '🍮 Pour! Another layer!' : '🍮 And the last layer!', true); return; }
    busy = 'eat'; bt = 0; k.say('😋 Slurp, slurp, slurp! Yummy jelly!', true); };
  k.G.interact.push({ x: J - STAND, y: 0, layer: 'space', get icon() { return n < 3 ? '🍮' : '😋'; }, get action() { return n < 3 ? 'Pour the jelly' : 'Eat the jelly'; }, need: () => !busy, hintY: 2.6, run: go });
  hitBox(k, J + .4, 1, Z, 3.4, 2, 1.8, go);
  M.set(0, ...JUG); M.flush();
  k.U.push((dt, t) => {
    if (!near(P, J, 40)) return; dt = Math.min(dt, .1); let moving = wob > 0 || (cherry > 0 && cherry < 1);
    if (busy === 'pour') { bt += dt; moving = true; const u = Math.min(1, bt / .35), back = Math.max(0, Math.min(1, (bt - 1.6) / .35)), tilt = bt < .35 ? 0 : bt < 1.6 ? Math.min(1, (bt - .35) / .3) : 1 - back;
      const jx = JUG[0] + (J + .75 - JUG[0]) * u * (1 - back), jy = TOP + (1.9 - TOP) * u * (1 - back); M.set(0, jx, jy, Z, 1, 1, 1, 0, tilt * 1.9);
      if (bt > .55 && bt < 1.6) { lay[n] = Math.min(1, (bt - .55) / 1.05); if (Math.random() < dt * 30) k.api.burst(jx - .55, jy + .45, Z, [HEX[(pal + n) % 6], '#ffffff'], 2, .4); if (Math.random() < dt * 6) S.tone(300 + Math.random() * 200, .06, 'sine', .02, 1.5); }
      if (bt >= 1.95) { M.set(0, ...JUG); lay[n] = 1; n++; busy = null; wob = .8; S.boing && S.boing();
        if (n === 3) { cherry = .01; S.chime(); k.api.burst(J, TOP + 1.7, Z, [...HEX, '#ffffff'], 24, 2.6);
          k.say('🍒 Your rainbow jelly is finished! Jelly is mostly water, held in a tiny net, so it wobbles but does not spill. JUMP next to it to make it wobble!', true); k.disc('jellymould'); } } }
    if (busy === 'eat') { bt += dt; moving = true; const i = 2 - Math.floor(bt / .55);
      if (bt < .3) cherry = Math.max(0, 1 - bt / .3); else cherry = 0;
      if (i >= 0 && i <= 2) { const f = 1 - (bt % .55) / .55; lay[i] = Math.min(lay[i], f); if (Math.random() < dt * 10) k.api.burst(J, TOP + LH * (i + 1), Z + .5, [HEX[(pal + i) % 6], '#ffffff'], 2, 1); if (Math.floor(bt / .55) !== Math.floor((bt - dt) / .55) || bt <= dt) S.tone(600, .25, 'sine', .04, .45); /* (a slurp for each layer) */ }
      if (bt >= 1.75) { lay[0] = lay[1] = lay[2] = 0; cherry = 0; n = 0; busy = null; rounds++; eaten++; pal = (pal + 3) % 6; for (let j = 0; j < 3; j++) M.tint(1 + j, 1, 1, 1, 0); k.say('😋 All gone! Make another jelly!', true); k.disc('jellyslurp'); } }
    if (cherry > 0 && cherry < 1 && !busy) cherry = Math.min(1, cherry + dt * 2.5);
    // a jump next to it: she lands, and the jelly wibble-wobbles
    if (!P.ride && Math.abs(P.x - J) < 3.5) { if (P.y > .5) wasAir = true; else if (wasAir && P.y < .15) { wasAir = false; if (lay[0] > .5) { wob = 1; S.boing && S.boing(); S.tone(220, .3, 'sine', .04, 1.8, .05); if (n === 3 && !told) { told = true; k.say('🍮 Wibble wobble! Jump again!', true); k.disc('jellywobble'); } } } } else wasAir = false;
    if (wob > 0) { wob = Math.max(0, wob - dt * .7); if (!wob) settle = 1; }
    if (moving || busy || settle) { place(t); settle = busy ? 1 : 0; }
    M.flush(); });
  HOOKS.jellyMould = k.G.jellyMould = { J, stand: J - STAND, go, get layers() { return n; }, get busy() { return busy; }, get pours() { return pours; }, get rounds() { return rounds; }, get wobbling() { return wob > 0; }, lay, get cherry() { return cherry; }, mesh: M.mesh };
}

// =================================================================================================================
// ⚖️ WACKY GRAVITY WORLD: THE GRAVITY DROP TOWERS (the landing, x +80 to +100: after the slide down from the sky platform
// the meadow was empty up to the boat sign). Three tall see-through drop towers stand beside the path, each with a planet
// on top: the Moon, the Earth and Jupiter, and a little basket of balls by its top. The 🐾 by a tower (or a tap) drops a
// heavy bowling ball and a light tennis ball from the top: they fall with that planet's real pull (slowly on the Moon,
// fast on Jupiter) and always land TOGETHER, thud. Then they sink away through the hatch in the floor, puff, and the 🐾
// drops another pair. All three towers: the fact (heavy and light things fall at the same speed).
// SPEED (build 288 was 6-10 % slower where the towers could be seen, with 3 more draw calls): everything still (towers,
// planets, the ball baskets, the floor hatches and each tower's own painted 🐾 ring) is in the landing's ground batch,
// which is drawn anyway and casts no shadow: 0 draw calls. The balls are one movers mesh drawn ONLY while a drop is on
// (a few seconds), and the 🐾 ring is the painted one (ownRing), so the game's moving hint ring is not drawn either.
// With no drop on, the towers cost no draw call and no per-frame work at all.
// =================================================================================================================
export function wackyDrop(k, stat, X) {
  const P = k.P, S = k.Sound, Z = -2.2, TOPY = 5.4, H = 6;
  const T = [{ id: 'moon', x: X + 82, g: 1.62, icon: '🌙', say: '🌙 On the Moon they fall sloooowly... and land together! The heavy ball and the light ball!' },
    { id: 'earth', x: X + 90, g: 9.8, icon: '🌍', say: '🌍 On Earth they fall faster... and they still land together!' },
    { id: 'jupiter', x: X + 98, g: 24.8, icon: '🪐', say: '🪐 Jupiter pulls so hard, they fall super fast... and land together again!' }];
  // (speed: the ground batch is drawn whole in every frame here, ~66,000 triangles, and the frame time follows its size,
  //  so the still towers are kept to ~1,000 triangles: few-sided poles, rings and discs, small planets, octahedron spots)
  const SX = 2.2, D8 = new THREE.CylinderGeometry(1, 1, 1, 8, 1), P3 = new THREE.CylinderGeometry(1, 1, 1, 3, 1, true), R8 = new THREE.TorusGeometry(.78, .045, 3, 8),
    MK = new THREE.TorusGeometry(.62, .07, 2, 12), PL = new THREE.SphereGeometry(1, 8, 5); // (she stands 2.2 m to the RIGHT of each tower: 10 m from the third Zoomer at +74)
  for (const [i, t] of T.entries()) { const x = t.x;
    stat.put(D8, x, .05, Z, '#c8b8ff', [1, .1, 1]); stat.put(D8, x, .11, Z, '#3a3060', [.5, .02, .5]); // (the base, and the dark hatch the balls sink through)
    for (const [dx, dz] of [[-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]]) stat.put(P3, x + dx, H / 2, Z + dz, '#ffffff', [.05, H, .05]);
    for (const y of [3, H]) stat.put(R8, x, y, Z, '#4fd8c8', 1, [Math.PI / 2, 0, Math.PI / 8]);
    // the basket of spare balls by the top (they wait there; each drop lets a pair go from the top of the tower)
    stat.put(D8, x + .95, TOPY + .1, Z + .3, '#b07cff', [.42, .3, .32]); stat.put(OCT, x + .82, TOPY + .32, Z + .32, '#3a3a5a', .2); stat.put(OCT, x + 1.12, TOPY + .3, Z + .34, '#d8f040', .13);
    const py = H + .7;
    if (i === 0) { stat.put(PL, x, py, Z, '#c8c8d0', .6); for (const [a, c] of [[.3, .2], [-.2, .35], [.05, -.25]]) stat.put(OCT, x + a, py + c, Z + .52, '#9a9aa8', .13); }
    if (i === 1) { stat.put(PL, x, py, Z, '#3f8fe8', .62); for (const [a, c] of [[.25, .2], [-.3, -.1], [.1, -.35]]) stat.put(OCT, x + a, py + c, Z + .5, '#4fcf6a', [.24, .18, .14]); }
    if (i === 2) { stat.put(PL, x, py, Z, '#e8b070', .7); for (const [y, c] of [[.3, '#c87a4a'], [-.3, '#c87a4a']]) stat.put(D8, x, py + y, Z, c, [.69 * Math.cos(y * 1.6), .1, .69 * Math.cos(y * 1.6)]); stat.put(OCT, x + .3, py - .18, Z + .6, '#c8402a', [.16, .1, .08]); }
    stat.put(MK, x + SX, .03, 0, '#ffd23f', 1, [Math.PI / 2, 0, 0]); } // (its own painted 🐾 ring, where she stands)
  for (const g of [D8, P3, R8, MK, PL]) g.dispose();
  const defs = [];
  for (let i = 0; i < 3; i++) { defs.push(b2 => { b2.put(LOW, 0, 0, 0, '#3a3a5a', .34); for (const [a, c] of [[-.08, .1], [.08, .1], [0, -.05]]) b2.put(TINY, a, c + .08, .3, '#111122', .05); });
    defs.push(b2 => { b2.put(LOW, 0, 0, 0, '#d8f040', .2); b2.put(SEAM, 0, 0, 0, '#ffffff', 1, [.6, .3, 0]); }); }
  const M = movers(defs, X + 90, 3, Z, 9.4); k.add(M.mesh); // (drawn only while a pair is out: see flush)
  const R = [.34, .2], st = T.map(() => ({ ph: 'ready', y: TOPY, v: 0, t: 0, drops: 0, sink: 0 })), seen = new Set(); let drops = 0, sets = 0, busy = 0;
  const put = i => { const s = st[i]; if (s.ph === 'ready') { M.hide(i * 2); M.hide(i * 2 + 1); return; }
    const k2 = 1 - s.sink; for (let j = 0; j < 2; j++) M.set(i * 2 + j, T[i].x + (j ? .25 : -.2), Math.max(R[j], s.y + (j ? R[1] - R[0] : 0) + (j ? s.bounce || 0 : 0)) - s.sink * .5, Z, k2, k2, k2, s.spin || 0); };
  const drop = i => { const s = st[i], t = T[i]; if (P.layer !== 'space' || P.ride || Math.abs(P.x - t.x) > 8 || s.ph !== 'ready') return;
    s.ph = 'fall'; s.y = TOPY; s.v = 0; s.t = 0; s.sink = 0; s.bounce = 0; s.spin = 0; drops++; s.drops++; busy++;
    S.tone(1400, Math.min(2.4, Math.sqrt(2 * TOPY / t.g)), 'sine', .025, .4); k.api.burst(t.x, TOPY + .4, Z, ['#ffffff', '#4fd8c8'], 6, 1); put(i); M.flush();
    if (drops === 1) k.say('⬇️ Which one lands first, the heavy ball or the light ball? Watch!', true); };
  for (const [i, t] of T.entries()) { k.G.interact.push({ x: t.x + SX, y: 0, layer: 'space', icon: t.icon, action: 'Drop the balls', ownRing: true, need: () => st[i].ph === 'ready', hintY: 2.4, run: () => drop(i) }); hitBox(k, t.x, 3, Z, 1.6, 6, 1.4, () => drop(i)); }
  k.U.push((dt) => {
    if (!busy) return; dt = Math.min(dt, .1); // (no drop on: no work at all)
    for (const [i, s] of st.entries()) { const t = T[i]; if (s.ph === 'ready') continue;
      if (s.ph === 'fall') { s.v += t.g * dt; s.y -= s.v * dt; s.spin += dt * 2;
        if (s.y <= R[0]) { s.y = R[0]; s.ph = 'down'; s.t = 0; S.tone(70, .3, 'sine', .09, .6); S.tone(110, .2, 'triangle', .05, .6, .02); k.api.burst(t.x, .2, Z, ['#e8e0ff', '#ffffff', '#c8b8ff'], 16, 2);
          k.say(t.say, true); k.disc('drop_' + t.id); seen.add(t.id);
          if (seen.size === 3) { seen.clear(); sets++; setTimeout(() => S.chime(), 300); setTimeout(() => k.say('⚖️ A heavy ball and a light ball fall at the same speed! A scientist called Galileo found that out long ago. Big planets pull harder, so things fall faster there.', true), 3200); k.disc('wackydrop'); } } }
      else if (s.ph === 'down') { s.t += dt; s.bounce = Math.abs(Math.sin(s.t * 9)) * .3 * Math.max(0, 1 - s.t / 1.2); // (the tennis ball bounces a little)
        if (s.t > 2.6) { s.ph = 'sink'; s.t = 0; S.tone(500, .5, 'sine', .03, .4); k.api.burst(t.x, .3, Z, ['#c8b8ff', '#ffffff'], 8, 1); } }
      else if (s.ph === 'sink') { s.t += dt; s.sink = Math.min(1, s.t / .6); if (s.sink >= 1) { s.ph = 'ready'; s.y = TOPY; s.sink = 0; busy--; } }
      put(i); }
    M.flush(); });
  HOOKS.wackyDrop = k.G.wackyDrop = { T, stands: T.map(t => t.x + SX), st, drop, seen, get drops() { return drops; }, get sets() { return sets; }, get busy() { return busy; }, mesh: M.mesh };
}

// =================================================================================================================
// 🫧 THE BUBBLE UNIVERSE: THE GIANT BUBBLE WAND (area 2, x +206: after the foam friend, the meadow before the bus was
// empty). A big soap tub and a giant wand ring on a stand beside the path. Each 🐾 (or a tap) blows into the ring: whoosh,
// and a soap bubble swells in it, bigger each time (no hurry: it waits). The third blow makes it HUGE: it lets go and floats
// up into the sky, wobbling, and she can JUMP into it to pop it (or it pops by itself up high): POP, a shower of rainbow
// sparkles and the fact (bubbles are always round). Blow another one. The tub and the wand in the area's batch; the bubble
// is one mesh in the world's own shared bubble paint with its rim and shine as one unlit child: 2 draw calls, only while
// there is a bubble.
// =================================================================================================================
export function bubbleWand(k, b, BALL, film) {
  const P = k.P, S = k.Sound, cx = k.s0 + 96, Z = -2.2, RY = 2.6, RR = .95, SIZES = [.5, .95, 1.5];
  // still parts: the tub of soap, the stand and the giant ring (facing her)
  b.put(CYL, cx - 1.6, .32, Z + .2, '#ff9ad8', [.75, .64, .75]); b.put(LOW, cx - 1.6, .64, Z + .2, '#ffffff', [.68, .14, .68]);
  for (const [dx, dz, c] of [[-.2, .1, '#ffffff'], [.25, -.1, '#e8f4ff'], [0, .3, '#fff0fa']]) b.put(TINY, cx - 1.6 + dx, .76, Z + .2 + dz, c, .16);
  b.put(CYL, cx, (RY - RR) / 2, Z, '#b07cff', [.08, RY - RR, .08]); b.put(DISC, cx, .04, Z, '#b07cff', [.5, .08, .5]);
  { const ring = new THREE.TorusGeometry(RR, .1, 6, 20); b.put(ring, cx, RY, Z, '#ffd23f'); ring.dispose(); }
  const m = new THREE.Mesh(BALL, film()); m.visible = false; m.userData.dynamic = true; m.position.set(cx, RY, Z); k.add(m);
  { // (it must show against the pale sky: a rainbow rim round its edge and a bright shine spot, unlit, ONE child mesh that
    //  scales with it; the bubble paint alone was almost invisible there)
    const d = K.makeBatch(), r1 = new THREE.TorusGeometry(1, .035, 4, 32), r2 = new THREE.TorusGeometry(.95, .025, 4, 32);
    d.put(r1, 0, 0, 0, '#ff9ad8'); d.put(r2, 0, 0, .02, '#8fd8ff'); r1.dispose(); r2.dispose();
    d.put(TINY, -.42, .5, .8, '#ffffff', [.2, .26, .06], [0, 0, .5]); d.put(TINY, -.2, .66, .72, '#ffffff', [.07, .07, .03]);
    const dm = d.mesh(K.glowMat()); dm.userData.dynamic = true; m.add(dm); }
  const B = { blows: 0, ph: 'none', r: 0, rT: 0, x: cx, y: RY, z: Z, vy: 0, t: 0 }; let made = 0, popped = 0, mine = 0;
  const pop = (byHer) => { if (B.ph !== 'fly') return; B.ph = 'none'; m.visible = false; popped++; S.pop(); S.tone(1500, .25, 'sine', .04, .5, .05); S.chime && S.chime();
    k.api.burst(B.x, B.y, B.z, ['#ff6fae', '#ffd23f', '#5fd36a', '#4fb0ff', '#b07cff', '#ffffff'], 30, 3);
    if (byHer) { mine++; k.disc('bubblewandpop'); }
    k.say(byHer ? '🫧 POP! You popped the giant bubble! Bubbles are always round: the soapy skin pulls in the same from every side, and a ball is the smallest skin that can hold the air.' : '🫧 POP! Bubbles are always round: the soapy skin pulls in the same from every side, and a ball is the smallest skin that can hold the air.', true);
    k.disc('bubblewand'); };
  const blow = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - cx) > 8 || B.ph === 'fly') return;
    if (B.ph === 'none') { B.ph = 'grow'; B.blows = 0; B.r = 0; B.x = cx; B.y = RY; m.visible = true; }
    B.blows++; B.rT = SIZES[B.blows - 1]; B.t = 0; S.whoosh ? S.whoosh() : S.noise(.6, 300, 1200, .04); S.tone(300 + B.blows * 160, .5, 'sine', .03, 1.6);
    k.api.burst(cx - .4, RY, Z + .6, ['#ffffff', '#c8e8ff'], 6, 1);
    if (B.blows === 1) k.say('🫧 Blow into the giant wand! Again, to make it bigger!', true);
    else if (B.blows === 2) k.say('🫧 Bigger! One more!', true); };
  k.G.interact.push({ x: cx - STAND, y: 0, layer: 'space', icon: '🫧', action: 'Blow a giant bubble!', need: () => B.ph !== 'fly', hintY: 2.4, run: blow });
  hitBox(k, cx, RY, Z, 2.4, 2.4, 1, blow);
  k.tapIt(m, () => pop(true)); // (tap the flying bubble: pop!)
  k.U.push((dt, tt) => {
    if (B.ph === 'none' || !near(P, cx, 40)) return; dt = Math.min(dt, .1);
    if (B.ph === 'grow') { B.r += (B.rT - B.r) * Math.min(1, dt * 4); B.t += dt;
      if (B.blows === 3 && B.t > .9) { B.ph = 'fly'; B.vy = .9; B.t = 0; B.x0 = B.x; made++; S.tone(500, .9, 'sine', .03, 2); k.say('🫧 It is HUGE! There it goes... JUMP into it to pop it!', true); } }
    else { B.t += dt; B.y += B.vy * dt; B.x = B.x0 + Math.sin(B.t * .7) * 1.4 + B.t * .25; B.z += (Z - B.z) * Math.min(1, dt);
      // (only a JUMP pops it: as it lets go its bottom hangs low beside the ring, and standing next to it, or a slow frame
      //  at the moment it lets go, must not pop it before it has floated)
      if (!P.grounded && Math.abs(P.x - B.x) < B.r + .3 && P.y + 1.2 > B.y - B.r && P.y + .3 < B.y + B.r) { pop(true); return; }
      if (B.y > 11) { pop(false); return; } }
    const w = 1 + Math.sin(tt * 5) * .04 * (B.ph === 'fly' ? 1.5 : 1); if (B.ph === 'grow') { B.x = cx + B.r * .35; B.y = RY - Math.max(0, B.r - RR) * .6; B.z = Z + .25 + B.r * .7; } // (it swells out of the front of the ring, towards her)
    m.scale.set(B.r * w, B.r / w, B.r * w); m.position.set(B.x, B.y, B.z); });
  HOOKS.giantBubble = k.G.giantBubble = { cx, stand: cx - STAND, B, blow, pop, get made() { return made; }, get popped() { return popped; }, get mine() { return mine; }, mesh: m };
}

// =================================================================================================================
// 🥁 THE SQUISHY JELLY WORLD: THE JELLY DRUMS (area 3, x +296 to +302: between the jelly house and the gummy bear the
// park was empty). Four round jelly drums in a row beside the path, from a big wide one to a little tall one. Each 🐾 (or a
// tap on a drum) bonks the next drum: it wobbles and sings its own note, the big one low and slow, the little one high and
// quick. All four in turn: they play a little tune by themselves, and the fact (big things wobble slowly and sound low,
// small things wobble fast and sound high). Again and again. Their stands in the area's batch; the drums: one mesh.
// =================================================================================================================
export function jellyDrums(k, b) {
  const P = k.P, S = k.Sound, x0 = k.s0 + 75, Z = -2.4, GAP = 2.2, NOTE = [196, 262, 330, 392], WOB = [5, 8, 12, 17];
  const D = [{ r: .95, h: .8, c: '#ff4060' }, { r: .78, h: .95, c: '#ffd23f' }, { r: .62, h: 1.1, c: '#5fe068' }, { r: .48, h: 1.25, c: '#59b3ff' }].map((d, i) => ({ ...d, x: x0 + i * GAP, amp: 0, t: 0 }));
  for (const d of D) b.put(DISC, d.x, .06, Z, '#ffffff', [d.r + .18, .12, d.r + .18]);
  const defs = D.map(d => b2 => { b2.put(CYL, 0, d.h / 2, 0, d.c, [d.r, d.h, d.r]); b2.put(LOW, 0, d.h, 0, d.c, [d.r * .98, .18, d.r * .98]); // (round jelly top)
    for (const a of [-.35, .35]) b2.put(TINY, a * d.r, d.h * .62, d.r * .96, '#1a1a2a', [.07, .09, .05]); b2.put(TINY, 0, d.h * .45, d.r * .97, '#1a1a2a', [.12, .05, .04]); }); // (a little smiling face)
  const M = movers(defs, x0 + GAP * 1.5, 1, Z, 6); k.add(M.mesh);
  let next = 0, rounds = 0, bonks = 0, tune = -1, tuneT = 0, active = true;
  const place = () => { for (const d of D) { const q = Math.sin(d.t * WOB[D.indexOf(d)]) * d.amp; M.set(D.indexOf(d), d.x, .12, Z, 1 + q * .18, 1 - q * .25, 1 + q * .18); } M.flush(); };
  const bonk = (i, quiet) => { const d = D[i]; d.amp = 1; d.t = 0; active = true; bonks++; S.tone(NOTE[i], .5 + (3 - i) * .15, 'sine', .07, 1.2); S.tone(NOTE[i] * 2, .2, 'triangle', .02, 1);
    k.api.burst(d.x, d.h + .5, Z, [d.c, '#ffffff'], 6, 1.4); if (!quiet) k.disc('jellydrum'); };
  const play = i => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - x0 - GAP * 1.5) > 9 || tune >= 0) return; bonk(i);
    if (i === next) { next++; if (next === 1 && !rounds) k.say('🥁 Bonk! The big jelly drum sings a low note. Bonk the next one!', true);
      if (next === 4) { next = 0; tune = 0; tuneT = -.6; } } else next = i === 0 ? 1 : 0; };
  k.G.interact.push({ x: x0 - STAND, y: 0, layer: 'space', icon: '🥁', action: 'Bonk a jelly drum', need: () => tune < 0, hintY: 2.4, run: () => play(next) });
  for (const [i, d] of D.entries()) hitBox(k, d.x, d.h / 2 + .2, Z, d.r * 2, d.h + .4, d.r * 2, () => play(i));
  place();
  k.U.push((dt) => {
    if (!active || !near(P, x0, 40)) return; dt = Math.min(dt, .1); let any = false;
    if (tune >= 0) { tuneT += dt; if (tuneT >= .32) { tuneT = 0; bonk([0, 1, 2, 3, 3, 2, 1, 0][tune], true); tune++;
      if (tune === 8) { tune = -1; rounds++; S.chime(); k.disc('jellydrums'); k.api.burst(x0 + GAP * 1.5, 2.4, Z, ['#ff4060', '#ffd23f', '#5fe068', '#59b3ff', '#ffffff'], 24, 2.4);
        k.say('🥁 A jelly drum song! Big things wobble slowly and sing low notes. Little things wobble fast and sing high notes!', true); } } any = true; }
    for (const d of D) if (d.amp > 0) { any = true; d.t += dt; d.amp = Math.max(0, d.amp - dt * 1.1); }
    place(); if (!any) active = false; });
  HOOKS.jellyDrums = k.G.jellyDrums = { D, x0, stand: x0 - STAND, play, get next() { return next; }, get tune() { return tune; }, get rounds() { return rounds; }, get bonks() { return bonks; }, mesh: M.mesh };
}

// =================================================================================================================
// 🏐 TREASURE COVE: THE GIANT BEACH BALL (area 3's start, x +183 to +242: after the parrot's last treasure the sand was
// empty up to the tide-pool stepping stones). A giant beach ball rests on the sand. No button to begin: she walks or runs
// into it and it rolls ahead of her with a soft bounce (her own running is the control; the faster she runs, the faster
// it rolls). Shells and starfish it rolls over stick to it, and two little crabs' party hats hop onto it: her decorated
// ball. At the far end it rolls up the little boardwalk and down the ramp, SPLASH into the tide water with a coloured spray
// (it floats: it is full of air), the sea washes the shells back to the beach, and the big crab in the sun hat throws it
// all the way back to the start. The 🐾 by the ball gives it a big kick. It never blocks her (she walks through its soft
// edge or jumps over it; it never moves her), it can't leave the stretch (a sand bank stops it at the start, the crab
// brings it back from the water), and it pushes and rolls the same both ways. The boardwalk in the area's batch; the ball,
// its shadow, the shells, the crabs and the big crab: one mesh. Nothing runs while she is more than 45 m away.
// =================================================================================================================
export function beachBall(k, b) {
  const P = k.P, S = k.Sound, s = k.s0, R = 1.2, ZB = -1.5, ZW = -3.4, START = s - 34, LSTOP = START - 2.6, DS = 1.6; // (DS: the decorations, scaled along with the ball)
  const B0 = s + 8, B1 = s + 11, B2 = s + 15, B3 = s + 17.8, WX = s + 19.6, SX = s + 21, HB = .5, MID = (START + SX) / 2;
  const h = x => x < B0 ? 0 : x < B1 ? (x - B0) / (B1 - B0) * HB : x < B2 ? HB : x < WX ? HB * (1 - (x - B2) / (WX - B2)) : 0; // (the surface under the ball)
  const slope = x => x < B0 || x >= WX ? 0 : x < B1 ? HB / (B1 - B0) : x < B2 ? 0 : -HB / (WX - B2);
  const zAt = x => x < B3 ? ZB : ZB + (ZW - ZB) * Math.min(1, (x - B3) / (SX - B3)); // (it turns back into the water only past the beach umbrella)
  // (low-poly local shapes: the moving mesh about 1,600 triangles, the still parts about 300)
  const C5 = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true), C8 = new THREE.CylinderGeometry(1, 1, 1, 8), D8 = new THREE.CylinderGeometry(1, 1, 1, 10), S6 = new THREE.SphereGeometry(1, 6, 4), S8 = new THREE.SphereGeometry(1, 8, 5);
  // the still boardwalk (up, along the top, down to the water) and the sand bank at the start, in the area's batch
  const WOOD = ['#d9a86a', '#c8955a'], plank = (x0, y0, z0, x1, y1, z1, c) => { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx), pitch = Math.atan2(dy, L);
    b.put(BOX, (x0 + x1) / 2, (y0 + y1) / 2 - .05, (z0 + z1) / 2, c, [Math.hypot(L, dy), .1, 2.3], [0, yaw, pitch]);
    for (const e of [-1.15, 1.15]) b.put(BOX, (x0 + x1) / 2 - Math.sin(yaw) * e, (y0 + y1) / 2 + .02, (z0 + z1) / 2 + Math.cos(yaw) * e, '#ffffff', [Math.hypot(L, dy), .12, .08], [0, yaw, pitch]); };
  plank(B0, 0, ZB, B1, HB, ZB, WOOD[0]); plank(B1, HB, ZB, B2, HB, ZB, WOOD[1]); plank(B2, HB, ZB, B3, h(B3), ZB, WOOD[0]); plank(B3, h(B3), ZB, WX, 0, zAt(WX), WOOD[0]);
  for (const x of [B1 + .4, B2 - .4]) for (const e of [-1, 1]) b.put(BOX, x, HB / 2, ZB + e, '#a87a48', [.1, HB, .1]);
  b.put(S6, LSTOP - 1.1, .05, ZB, '#e0c890', [1.4, .7, 1.7]); b.put(S6, LSTOP - .8, .04, ZB + 1.1, '#e8d4a0', [.9, .4, .8]); // (clear of the parrot's last treasure at x +180) // (the sand bank that stops it at the start)
  // the moving pieces
  const GORE = ['#ff2e55', '#ffffff', '#ffe11a', '#ffffff', '#1e9bff', '#ffffff']; // (bright and clear)
  const KINDS = [['shell', '#ffb4c8', .55], ['star', '#ff8a3a', .3], ['hat', '#9a5ad8', .2], ['shell', '#d8b4ff', .7], ['star', '#ffc21c', .45], ['hat', '#3fc8a0', .2], ['shell', '#fff1dc', .4]];
  const PX = [s - 31, s - 27, s - 23, s - 18, s - 13, s - 9, s - 5];
  const crabDef = (sc, hat) => big(b2 => { b2.put(hat ? S8 : S6, 0, 0, 0, '#ff5a3a', [.32, .14, .24]); for (const e of [-.08, .08]) { b2.put(C5, e, .14, .12, '#ff5a3a', [.02, .14, .02]); b2.put(S6, e, .22, .12, '#ffffff', .045); b2.put(OCT, e, .22, .158, '#1a1a2a', .022); }
    for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) b2.put(C5, sd * (.24 + i * .03), -.06, -.06 + i * .14, '#e84a2a', [.022, .2, .022], [0, 0, sd * 1.1]);
    if (hat) { b2.put(D8, 0, .17, -.02, '#f2d27a', [.3, .015, .26]); b2.put(C8, 0, .22, -.02, '#f2d27a', [.14, .1, .12]); b2.put(C8, 0, .2, -.02, '#ff7aa8', [.145, .03, .125]); } }, sc);
  const clawDef = (sd, sc) => big(b2 => { b2.put(C5, 0, .06, 0, '#ff5a3a', [.03, .14, .03], [0, 0, -sd * .6]); b2.put(S6, sd * .06, .16, 0, '#ff6a4a', [.09, .07, .06]); b2.put(S6, sd * .12, .19, 0, '#ff8a6a', [.06, .03, .04], [0, 0, sd * .5]); }, sc);
  const defs = [
    b2 => { for (let j = 0; j < 6; j++) { const g = new THREE.SphereGeometry(R, 2, 7, j * Math.PI / 3, Math.PI / 3); b2.put(g, 0, 0, 0, GORE[j], 1, [Math.PI / 2, 0, 0]); g.dispose(); }
      for (const e of [-1, 1]) b2.put(OCT, 0, 0, e * R * .97, '#ff2e55', [.24, .24, .06]); }, // 0: the ball (gores round the axis that faces the camera)
    b2 => b2.put(D8, 0, 0, 0, '#c9b07a', [1, .01, 1]), // 1: its soft shadow on the sand
    ...KINDS.map(([kind, c]) => big(b2 => { // 2..8: what sticks to it (each built lying on the sand, its top pointing out)
      if (kind === 'shell') { b2.put(S6, 0, .04, 0, c, [.2, .08, .16]); for (let i = -1; i <= 1; i++) b2.put(BOX, i * .07, .1, 0, '#ffffff', [.018, .02, .15], [0, i * .3, 0]); }
      else if (kind === 'star') for (let a = 0; a < 5; a++) { const r = a * 1.2566; b2.put(BOX, Math.cos(r) * .13, .035, -Math.sin(r) * .13, c, [.28, .06, .09], [0, r, 0]); }
      else { b2.put(CONE, 0, .2, 0, c, [.13, .4, .13]); b2.put(C8, 0, .14, 0, '#ffd23f', [.105, .05, .105]); b2.put(S6, 0, .42, 0, '#ffffff', .055); } }, 1)),
    crabDef(1.6), crabDef(1.6), // 9, 10: the little crabs who wear the party hats
    crabDef(3.8, true), clawDef(-1, 3.8), clawDef(1, 3.8), // 11, 12, 13: the big crab in its sun hat, and its claws
  ];
  const M = movers(defs, MID, 5, -1.5, 36, [0]); k.add(M.mesh); for (const g of [C5, C8, D8, S6, S8]) g.dispose();
  const HAT = [2, 5], CRAB = { 2: 9, 5: 10 };
  const st = { bx: START, vx: 0, hy: 0, hv: 0, roll: 0, ph: 'roll', t: 0, splashes: 0, kicks: 0, pushes: 0 };
  const picks = KINDS.map(([kind, , zo], i) => ({ i, kind, x: PX[i], z: ZB + zo, on: false, th: 0, hop: -1, crabZ: ZB }));
  let said = false, saidShell = false, saidHat = false, decorated = false, active = true, crabT = -1, from = 0, tx = START, now = 0;
  const ballY = () => h(st.bx) + R + st.hy;
  const tap = hitBox(k, START, R, ZB, 2.4, 2.4, 2.4, () => { if (Math.abs(P.x - st.bx) < 6) kick(); });
  const kick = () => { if (st.ph !== 'roll' || P.layer !== 'space') return; let dir = Math.sign(st.bx - P.x); if (Math.abs(st.bx - P.x) < .2 || !dir) dir = P.facing || 1;
    st.vx = dir * 10; st.hv = Math.max(st.hv, 4.2); st.kicks++; active = true; S.boing(); S.tone(240, .12, 'sine', .07, .5);
    k.api.burst(st.bx - dir * R, .3, ZB + .3, ['#fff1dc', '#e8d4a0'], 8, 1.4); if (st.kicks === 1) k.say('🏐 A BIG kick! Look at it go!', true); };
  // (the 🐾 spot is the side of the ball she touches: the kick is offered while she pushes it, and from up to 3.2 m short of it)
  k.G.interact.push({ get x() { return st.bx - (st.bx >= P.x ? 1 : -1) * (R + .3); }, y: 0, layer: 'space', icon: '🏐', action: 'Kick the ball', ownRing: true, hintY: 2.2, need: () => st.ph === 'roll' && st.bx < B0, run: kick });
  const sticker = (q, cx, cy, cz) => { const a = q.th + st.roll, r = R + .02, zo = q.z - ZB, rr = Math.sqrt(Math.max(.05, r * r - zo * zo));
    M.set(2 + q.i, cx - Math.sin(a) * rr, cy + Math.cos(a) * rr, cz + zo, 1.5 * DS, 1.5 * DS, 1.5 * DS, 0, a); }; // (half as big again on the ball, so they read from the camera)
  const placeAll = () => { const x = st.bx, y = ballY(), z = zAt(x);
    M.set(0, x, y, z, 1, 1, 1, 0, st.roll); M.shade(0, st.roll, .8, .3);
    const gy = st.ph === 'roll' ? h(x) : st.ph === 'fly' ? 0 : -9, up = Math.max(0, y - R - gy); if (gy > -1) M.set(1, x, gy + .02, z, R * .95 / (1 + up * .35), 1, R * .8 / (1 + up * .35)); else M.hide(1);
    for (const q of picks) { if (q.on) sticker(q, x, y, z);
      else if (q.hop >= 0) { const u = Math.min(1, q.hop / .35), ey = y + R + .02; const sc = DS * (1 + .5 * u); M.set(2 + q.i, q.x + (x - q.x) * u, .5 + (ey - .5) * u + Math.sin(u * Math.PI) * 1.2, q.crabZ + (z + q.z - ZB - q.crabZ) * u, sc, sc, sc, 0, 0); }
      else if (q.kind === 'hat') M.set(2 + q.i, q.x, .5, q.crabZ + .02, DS, DS, DS, 0, -.15);
      else M.set(2 + q.i, q.x, 0, q.z, DS, DS, DS, 0, 0); }
    for (const i of HAT) { const q = picks[i], cz = q.crabZ, wave = q.crabZ < ZB - .5 ? Math.sin(now * 9 + i) * .25 : 0; M.set(CRAB[i], q.x, .12 + Math.abs(wave) * .2, cz, 1, 1, 1, 0, wave * .3); } };
  const resetPicks = () => { for (const q of picks) { q.on = false; q.hop = -1; q.crabZ = ZB; } decorated = false; };
  placeAll(); M.flush();
  const stuck = q => { S.tone(700 + picks.filter(p => p.on).length * 90, .1, 'triangle', .05, 1.6); k.api.burst(q.on && q.kind === 'hat' ? st.bx : q.x, q.kind === 'hat' ? ballY() + R : .3, q.z, ['#ffffff', '#ffd23f'], 6, 1);
    if (!saidShell && q.kind !== 'hat') { saidShell = true; k.say(q.kind === 'shell' ? '🐚 A shell stuck to your ball!' : '⭐ A starfish stuck to your ball!', true); }
    else if (!saidHat && q.kind === 'hat') { saidHat = true; k.say('🎉 The little crab gave your ball its party hat!', true); }
    if (picks.every(p => p.on) && !decorated) { decorated = true; S.chime(); k.say('🎉 Your ball is all decorated! Shells, starfish and party hats! Push it all the way to the water!', true); k.disc('beachball_decorated'); } };
  const splash = () => { st.ph = 'splash'; st.t = 0; st.splashes++; st.vx = 0; S.noise(.9, 250, 2600, .08); S.tone(160, .4, 'sine', .07, .5);
    for (let j = 0; j < 4; j++) k.api.burst(SX + (j - 1.5) * .4, .4 + j * .2, ZW, [['#ff4a5a', '#ffd23f'], ['#3fa8ff', '#ffffff'], ['#5fd0e8', '#ff7aa8'], ['#9fe6ff', '#3fc8a0']][j], 14, 3.2);
    for (const q of picks) { if (q.on) { const a = q.th + st.roll; k.api.burst(SX - Math.sin(a) * R, R * .5 + Math.cos(a) * R, ZW, ['#ffffff', '#bff4ff'], 3, 1.2); } q.on = false; q.hop = -1; } // (the sea washes them back to the beach)
    k.say('💦 SPLASH! Your beach ball floats on the water: it is full of air, and air is lighter than water!', true); k.disc('beachball_splash'); };
  k.U.push((dt, t) => { if (!near(P, MID, 45)) return; dt = Math.min(dt, .05); now = t;
    if (!said && Math.abs(P.x - st.bx) < 7) { said = true; k.say('🏐 A giant beach ball! Walk into it and push it along the sand!', true); }
    const d = st.bx - P.x, dir = Math.sign(d) || 1, touch = st.ph === 'roll' && !P.ride && Math.abs(d) < R + .3 && P.y < h(st.bx) + R * 1.05 && (P.grounded || P.y < h(st.bx) + .4); // (above its middle she goes over its soft top, and a jump passes softly over it: it never pushes while she is in the air)
    if (!active && !touch && st.ph === 'roll') return; // (resting, and she is not touching it: nothing to do)
    let moved = false;
    if (st.ph === 'roll') {
      if (touch) { const vt = Math.abs(P.vx) * 1.25 + .6, toward = P.vx * dir > .3;
        if (toward && st.vx * dir < vt) { const imp = vt - st.vx * dir; st.vx = dir * vt; st.hv = Math.max(st.hv, Math.min(2.6, imp * .45)); st.pushes++; if (imp > 1.2) S.tone(200 + imp * 20, .14, 'sine', .06, .55); }
        else if (!toward && st.vx * dir < -.2) { st.vx = -st.vx * .35; S.tone(180, .08, 'sine', .04, .6); } // (it rolls into her: a soft bump back, she is never moved)
        if (toward) st.bx = P.x + dir * (R + .3); }
      const prev = st.bx; st.vx += -9.8 * slope(st.bx) * .71 * dt; st.vx *= Math.exp(-dt * (h(st.bx) > 0 ? .3 : .9)); st.bx += st.vx * dt;
      if (st.bx < LSTOP) { st.bx = LSTOP; st.vx = Math.abs(st.vx) * .3; if (st.vx > .3) S.tone(150, .1, 'sine', .04, .6); }
      st.roll -= (st.bx - prev) / R;
      for (const q of picks) if (!q.on && q.hop === -1) { if (q.kind === 'hat') { if (Math.abs(st.bx - q.x) < 3.6) { q.hop = 0; S.tone(1200, .06, 'square', .03, .6); } } // (the crab sees it coming: its hat hops on, it scuttles aside)
        else if ((prev - q.x) * (st.bx - q.x) <= 0 && prev !== st.bx) { q.on = true; q.th = Math.PI - st.roll; stuck(q); } } // (it sticks where the ball touches it)
      if (st.bx >= WX - .1) splash(); moved = true; }
    for (const q of picks) if (q.hop >= 0) { q.hop += dt; q.crabZ = Math.max(ZB - 1.9, q.crabZ - dt * 8); if (q.hop >= .35) { q.hop = -1; q.on = true; q.th = -st.roll; stuck(q); } moved = true; }
    if (st.ph === 'roll') { st.hv -= 14 * dt; st.hy += st.hv * dt; if (st.hy <= 0) { if (st.hv < -2) S.tone(170, .1, 'sine', .05, .6); st.hy = 0; st.hv = st.hv < -1.2 ? -st.hv * .42 : 0; } }
    if (st.ph === 'splash') { st.t += dt; const u = Math.min(1, st.t / .5); st.bx = WX + (SX - WX) * u; st.hy = -R * .55 * u + Math.sin(st.t * 3) * .05; st.hv = 0; st.roll -= dt * .6;
      if (st.t > 1.3) { st.ph = 'crab'; st.t = 0; S.tone(1300, .07, 'square', .03, .5); } moved = true; }
    else if (st.ph === 'crab') { st.t += dt; st.hv = 0; const lift = Math.max(0, Math.min(1, (st.t - .7) / .7)); st.hy = -R * .55 + lift * 1.9;
      if (st.t >= 1.5) { st.ph = 'fly'; st.t = 0; from = SX; tx = Math.abs(P.x - START) < 1.8 ? START - 1.9 : START; S.whoosh(); k.say('🦀 The big crab throws your ball back! Push it again!', true); } moved = true; }
    else if (st.ph === 'fly') { st.t += dt; const u = Math.min(1, st.t / 2.4); st.bx = from + (tx - from) * u; st.hy = (1 - u) * (1.9 - R * .55) + 32 * u * (1 - u); st.hv = 0; st.roll += dt * 9;
      if (u >= 1) { st.ph = 'roll'; st.hy = 0; st.hv = 3.4; st.vx = -.6; resetPicks(); S.boing(); k.api.burst(st.bx, .2, ZB, ['#fff1dc', '#e8d4a0'], 10, 1.6); } moved = true; }
    if (crabT >= 0 || st.ph === 'crab' || st.ph === 'fly') { if (st.ph === 'crab' && crabT < 0) crabT = 0; crabT += dt; const T = crabT, up = Math.min(1, T / .6) * (st.ph === 'fly' ? Math.max(0, 1 - st.t / .8) : st.ph === 'roll' ? 0 : 1), cy = -.9 + up * 1.05, cx = SX + 2.1, cz = ZW - .3, lift = st.ph === 'crab' ? Math.max(0, Math.min(1, (st.t - .7) / .7)) : st.ph === 'fly' ? Math.max(0, 1 - st.t * 3) : 0, wave = st.ph === 'fly' ? Math.sin(T * 10) * .3 : 0;
      if (up <= 0 && st.ph === 'roll') { crabT = -1; for (const i of [11, 12, 13]) M.hide(i); }
      else { M.set(11, cx, cy, cz, 1, 1, 1, 0, Math.sin(T * 8) * .05); M.set(12, cx - 1.14, cy + .34, cz + .76, 1, 1 + lift * .8, 1, 0, .4 + lift * 1.4 + wave); M.set(13, cx + 1.14, cy + .34, cz + .76, 1, 1 + lift * .8, 1, 0, -.4 - lift * 1.4 - wave); } moved = true; }
    if (moved) { placeAll(); tap.position.set(st.bx, ballY(), zAt(st.bx)); M.flush(); }
    active = st.ph !== 'roll' || Math.abs(st.vx) > .02 || st.hy > 0 || st.hv !== 0 || picks.some(q => q.hop >= 0) || crabT >= 0;
    if (!active) st.vx = 0; });
  HOOKS.beachBall = k.G.beachBall = { st, picks: () => picks.map(q => ({ kind: q.kind, x: q.x, on: q.on })), START, LSTOP, B0, WX, SX, PX, kick, get y() { return ballY(); }, get z() { return zAt(st.bx); }, mesh: M.mesh, R };
}
