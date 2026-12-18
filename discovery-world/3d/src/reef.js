// ===================================================================
// reef.js (build 282, the family's request): SCUBA DIVING FROM THE BOAT. While she sails the open ocean, 🤿 puts on her
// mask and she dives straight down from the boat into THE DEEP REEF, a big underwater world (about 400 m) to swim all over:
//   * the anchor rope and the boat's shadow up on the surface (swim up to the top, or tap ⛵, to climb back into the boat);
//   * the CORAL SONG: six tall corals that each sing a note (all six plays a little tune);
//   * the KELP FOREST: swaying kelp with three shy seahorses hiding in it (find them all);
//   * the BUBBLE RINGS: five glowing rings at different heights to swim through;
//   * the SUNKEN SHIP: five gold coins to collect (counted aloud), then its treasure chest opens;
//   * the GLOW CAVE: tap the five glow stones and the whole cave lights up;
//   * the FISH FEEDER: a shell that sprinkles food, and a school of fish swirls round her;
//   * the MANTA RAY gliding overhead: tap it and it does a loop-the-loop;
//   * the SINGING WHALE: tap it and it sings and blows bubbles;
//   * the CLAM CHOIR: four clams that open one after another and sing.
// It uses the underwater world's swimming (layer 'sea', the same floor and surface as the deep pool) far from it (x 3200+),
// is built the first time she dives, hidden when she is not there, and owns the light while she is down (a blue sea haze).
// Static scenery is one batch (one draw call); materials are the shared toy and paint materials (no new kinds of shader).
// Every 🐾 target is at least 6 m from the next, so the 🐾 always reaches the thing she is next to.
// ===================================================================
import * as THREE from 'three';
import { toy } from './creatures.js';
import { makeToyModel } from './toy-models.js';
import * as K from './spacekit.js';
import { SEA } from './sea.js';

export const REEF = { ox: 3200, w: 400 };
const LOOK = { sun: ['#bfe8ff', 1.6], hemi: ['#9fdcff', '#1f5f9a', 1.5], fog: ['#2f86c8', 14, 70], env: .3, rim: ['#9fe6ff', .5] };
const NOTES = [523, 587, 659, 698, 784, 880];
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];

export function initReef(G, api) {
  const { scene, Sound, player: P } = api;
  const say = (m, sp = true) => api.toast(m, sp), disc = (id, m) => api.discover(id, m);
  const X = REEF.ox, F = SEA.floor, TOP = SEA.top;
  let root = null, hud = null, from = null, upHeld = 0, bubT = 0; const ups = [];
  const st = { coral: new Set(), seahorses: new Set(), rings: new Set(), coins: 0, chest: false, stones: new Set(), fed: 0, manta: 0, whale: 0, clams: 0 };
  const add = o => { root.add(o); return o; };
  const tap = (obj, fn, x, id, y = F) => { obj.traverse(o => { if (o.isMesh) o.userData.tap = fn; }); G.taps.push(obj); if (id) G.interact.push({ x, y, layer: 'sea', disc: id, run: fn, hintY: 1.6, reef: true }); return obj; };
  const model = (e, s, x, y, z) => { const m = makeToyModel(e); m.scale.setScalar(s); m.position.set(x, y, z); return add(m); };
  const mesh = (geo, c, o = {}) => new THREE.Mesh(geo, toy(c, o));

  function build() {
    root = new THREE.Group(); root.name = 'reef'; root.userData.dynamic = true; root.visible = false;
    // ---- the scenery, all in one batch: water behind, the surface far above, the sand, rocks, coral clumps, the ship, the cave ----
    const b = K.makeBatch(), box = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 14, 10), cyl = new THREE.CylinderGeometry(1, 1, 1, 10), cone = new THREE.ConeGeometry(1, 1, 8);
    const deep = (x, y, z, nx, ny, nz, c) => { const k = Math.max(0, Math.min(1, (y - F + 4) / 18)); c.setRGB(.06 + .1 * k, .22 + .3 * k, .45 + .35 * k, THREE.SRGBColorSpace); };
    b.put(box, X + REEF.w / 2, F + 4, -18, deep, [REEF.w + 80, 30, .5]);
    b.put(box, X + REEF.w / 2, -.1, -8, '#8fdcff', [REEF.w + 80, .2, 22]);
    b.put(box, X + REEF.w / 2, F - 4, -6, (x, y, z, nx, ny, nz, c) => { const w = .5 + .5 * Math.sin(x * .7) * Math.sin(z * 1.3); c.setRGB(.85 + .07 * w, .7 + .07 * w, .46 + .06 * w, THREE.SRGBColorSpace); }, [REEF.w + 20, 8, 26]);
    for (let i = 0; i < 60; i++) { const x = X + 6 + i * 6.6 + (i * 37 % 5), z = -6 - (i % 4) * 1.6, r = .8 + (i * 13 % 7) * .25; b.put(sph, x, F + r * .2, z, ['#7a6f8a', '#6a7f8a', '#8a7a6f'][i % 3], [r * 1.3, r * .6, r]); }
    for (let i = 0; i < 46; i++) { const x = X + 10 + i * 8.5 + (i * 29 % 4), z = -3.6 - (i % 3) * 1.2, c = ['#ff6fae', '#ff9a2e', '#ffd23f', '#a15cff', '#3cc46e', '#4fd0ff'][i % 6];
      if (i % 2) for (let k = 0; k < 3; k++) b.put(cyl, x + (k - 1) * .3, F + .5 + k * .2, z, c, [.12, 1 + k * .4, .12], [0, 0, (k - 1) * .35]); else b.put(sph, x, F + .35, z, c, [.7, .45, .6]); }
    // the sunken ship (x +180..+215): a tilted hull, a broken mast, a cabin
    b.put(box, X + 196, F + 1, -5, '#7a4a2a', [16, 2.6, 4], [0, 0, .08]); b.put(box, X + 190, F + 2.6, -5, '#8a5a32', [5, 1.6, 3.4]); b.put(cyl, X + 199, F + 5, -5, '#6a3e22', [.25, 8, .25], [0, 0, -.4]); b.put(box, X + 201, F + 7, -5, '#e8e0c8', [3, 2.2, .1], [0, 0, -.4]);
    // the glow cave (x +235..+265): a dark rock arch
    for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8; b.put(sph, X + 250 - Math.cos(a) * 14, F + Math.sin(a) * 9, -5.5, '#3a3550', [3, 2.6, 3]); }
    b.put(box, X + 250, F + 4, -8, '#241f38', [28, 10, .5]);
    // the anchor rope from the boat down to the anchor (x +8)
    b.put(cyl, X + 8, (F + TOP) / 2, -2.6, '#c8a46a', [.06, TOP - F, .06]); b.put(box, X + 8, F + .4, -2.6, '#55606e', [1.6, .3, .3]); b.put(box, X + 8, F + .9, -2.6, '#55606e', [.3, 1.2, .3]);
    const scen = b.mesh(K.shinyMat()); add(scen); box.dispose(); sph.dispose(); cyl.dispose(); cone.dispose();
    // the boat's shadow on the surface above the rope
    { const hull = mesh(new THREE.BoxGeometry(4, .5, 1.6), '#20344a', { r: .9 }); hull.position.set(X + 8, -.1, -2.6); add(hull); }

    // ---- the CORAL SONG (x +30..+55): six tall corals, each a note ----
    const CC = [['#ff6fae', 'pink'], ['#ff9a2e', 'orange'], ['#ffd23f', 'yellow'], ['#3cc46e', 'green'], ['#4fd0ff', 'blue'], ['#a15cff', 'purple']];
    CC.forEach(([c, n], i) => { const x = X + 30 + i * 5, g = new THREE.Group(); g.position.set(x, F, -2.4); add(g);
      for (let k = 0; k < 5; k++) { const h = 1.6 + k * .45 + i * .15, s = mesh(new THREE.CylinderGeometry(.13, .2, h, 8), c, { r: .5 }); s.position.set((k - 2) * .28, h / 2, (k % 2) * .25); s.rotation.z = (k - 2) * .22; g.add(s);
        const tip = mesh(new THREE.SphereGeometry(.24, 10, 8), c, { r: .4, em: c, ei: .15 }); tip.position.set((k - 2) * .28 - Math.sin((k - 2) * .22) * h, h * Math.cos((k - 2) * .22), (k % 2) * .25); g.add(tip); }
      let bounce = 0; g.userData.go = () => { bounce = .6; };
      ups.push(dt => { bounce = Math.max(0, bounce - dt); g.scale.y = 1 + Math.sin(bounce * 10) * bounce * .25; });
      tap(g, () => { g.userData.go(); Sound.tone(NOTES[i], .4, 'sine', .06, 1); api.burst(x, F + 2.6, -2.4, [c, '#ffffff'], 12, 1.8); say(`🎵 ${n[0].toUpperCase() + n.slice(1)} coral sings!`, false);
        st.coral.add(i); if (st.coral.size === 6 && !st.coralDone) { st.coralDone = 1; NOTES.forEach((f, j) => Sound.tone(f, .3, 'sine', .05, 1, .5 + j * .22)); say('🎶 All six corals sang! A coral song!'); disc('reefcoralsong', '🎵 Make all six corals sing!'); } }, x, 'reefcoralsong'); });

    // ---- the KELP FOREST (x +68..+112) with three shy seahorses ----
    for (let i = 0; i < 14; i++) { const x = X + 68 + i * 3.3, h = 7 + (i * 7 % 5), g = new THREE.Group(); g.position.set(x, F, -3 - (i % 3) * .9); add(g);
      const s = mesh(new THREE.CylinderGeometry(.07, .12, h, 6), '#2fae5a', { r: .7 }); s.position.y = h / 2; g.add(s);
      for (let k = 1; k < 6; k++) { const l = mesh(new THREE.SphereGeometry(.35, 8, 6), '#4fcf6a', { r: .7 }); l.scale.set(.5, 1.4, .2); l.position.set((k % 2 ? .25 : -.25), h * k / 6, 0); l.rotation.z = k % 2 ? -.5 : .5; g.add(l); }
      ups.push((dt, t) => { g.rotation.z = Math.sin(t * .9 + i) * .08; }); }
    const horse = c => { const g = new THREE.Group(); const bd = mesh(new THREE.SphereGeometry(.32, 12, 10), c, { r: .4 }); bd.scale.set(.8, 1.3, .7); g.add(bd);
      const hd = mesh(new THREE.SphereGeometry(.22, 12, 10), c, { r: .4 }); hd.position.set(.08, .5, 0); g.add(hd); const sn = mesh(new THREE.CylinderGeometry(.05, .07, .35, 8), c); sn.position.set(.3, .5, 0); sn.rotation.z = Math.PI / 2; g.add(sn);
      const tl = mesh(new THREE.TorusGeometry(.16, .07, 8, 14, Math.PI * 1.5), c); tl.position.set(-.05, -.48, 0); g.add(tl); const fin = mesh(new THREE.ConeGeometry(.12, .3, 6), '#ffffff', { r: .3 }); fin.position.set(-.26, .05, 0); fin.rotation.z = Math.PI / 2; g.add(fin);
      for (const z of [.17, -.17]) { const e = mesh(new THREE.SphereGeometry(.05, 8, 6), '#22222a'); e.position.set(.14, .56, z); g.add(e); } return g; };
    [['#ffb84f', 74, 3.2], ['#ff7fbf', 90, 5.8], ['#9f8bff', 106, 2.4]].forEach(([c, dx, dy], i) => { const h = horse(c), x = X + dx; h.position.set(x, F + dy, -2.2); add(h); let spin = 0;
      ups.push((dt, t) => { spin = Math.max(0, spin - dt); h.position.y = F + dy + Math.sin(t * 1.4 + i) * .25 + Math.sin(spin * 3) * .8; h.rotation.y = spin * 6; });
      tap(h, () => { spin = 1.2; Sound.tone(980 + i * 120, .15, 'sine', .05, 1.3); Sound.tone(1300 + i * 120, .12, 'sine', .04, 1.2, .15); st.seahorses.add(i);
        if (st.seahorses.size === 3 && !st.horsesDone) { st.horsesDone = 1; say('🌿 You found all three seahorses hiding in the kelp!'); disc('reefseahorses', '🌿 Find the three seahorses hiding in the kelp!'); }
        else say(`🌿 A seahorse! That is ${NUM[st.seahorses.size]}!`); }, x, 'reefseahorses', F + dy - 1.2); });

    // ---- the BUBBLE RINGS (x +125..+165): swim through all five ----
    const rings = [[127, 2.2], [135, 5], [143, 8], [151, 4], [159, 6.5]].map(([dx, dy], i) => { const r = mesh(new THREE.TorusGeometry(1.2, .14, 8, 28), ['#ff6fae', '#ffd23f', '#3cc46e', '#4fd0ff', '#a15cff'][i], { em: '#ffffff', ei: .15 });
      r.material = r.material.clone(); r.position.set(X + dx, F + dy, 0); r.rotation.y = Math.PI / 2; add(r); return { r, x: X + dx, y: F + dy, lit: 0 }; });
    ups.push((dt, t) => { rings.forEach((g, i) => { g.r.position.y = g.y + Math.sin(t + i) * .3; g.lit = Math.max(0, g.lit - dt); g.r.material.emissiveIntensity = .15 + (st.rings.has(i) ? .5 : 0) + g.lit;
        if (Math.abs(P.x - g.x) < .6 && Math.abs(P.y + .5 - g.r.position.y) < 1.1 && !st.rings.has(i)) { st.rings.add(i); g.lit = 1.5; Sound.tone(600 + st.rings.size * 120, .3, 'sine', .06, 1.4); api.burst(g.x, g.r.position.y, 0, ['#ffffff', '#cfefff'], 14, 2);
          if (st.rings.size === 5) { say('🫧 Through all five bubble rings! Super swimmer!'); disc('reefrings', '🫧 Swim through all five bubble rings!'); setTimeout(() => st.rings.clear(), 8000); } else say(`🫧 ${NUM[st.rings.size][0].toUpperCase() + NUM[st.rings.size].slice(1)}!`, false); } }); });
    G.interact.push({ x: X + 143, y: F, layer: 'sea', disc: 'reefrings', run: () => say('🫧 Swim through the glowing rings! Up and down!'), hintY: 1.6, reef: true });

    // ---- the SUNKEN SHIP's gold coins (x +178..+210) and its chest (x +214) ----
    const coins = [[178, 1], [184, 4.5], [192, 6.5], [200, 3], [207, 8.5]].map(([dx, dy]) => { const c = mesh(new THREE.CylinderGeometry(.32, .32, .08, 16), '#ffd23f', { m: .6, r: .25, em: '#ffb400', ei: .2 }); c.rotation.x = Math.PI / 2; c.position.set(X + dx, F + dy, 0); add(c); return c; });
    const chest = new THREE.Group(); chest.position.set(X + 214, F, -1.6); add(chest); { const cb = mesh(new THREE.BoxGeometry(1.4, .8, .9), '#8a5a2a', { r: .6 }); cb.position.y = .4; chest.add(cb); }
    const lid = mesh(new THREE.BoxGeometry(1.44, .24, .94), '#ffd23f', { r: .3, m: .5 }); lid.position.y = .92; chest.add(lid); let lidT = 0;
    ups.push((dt, t) => { coins.forEach((c, i) => { if (!c.visible) return; c.rotation.z = t * 2 + i; if (Math.abs(P.x - c.position.x) < .9 && Math.abs(P.y + .5 - c.position.y) < 1.1) { c.visible = false; st.coins++; Sound.tone(900 + st.coins * 100, .14, 'square', .03, 1.2); api.burst(c.position.x, c.position.y, 0, ['#ffd23f', '#ffffff'], 10, 1.6);
        say(st.coins === 5 ? '🪙 Five gold coins! Now the treasure chest will open!' : `🪙 ${NUM[st.coins][0].toUpperCase() + NUM[st.coins].slice(1)}!`, st.coins === 5); if (st.coins === 5) openChest(); } });
      if (lidT) { lidT += dt; lid.rotation.x = -Math.min(1.2, lidT * 2); lid.position.z = -Math.min(.32, lidT * .5); if (lidT > 10) { lidT = 0; lid.rotation.x = 0; lid.position.z = 0; st.coins = 0; coins.forEach(c => { c.visible = true; }); } } });
    function openChest() { if (lidT) return; lidT = .001; st.chest = true; Sound.chime(); api.burst(X + 214, F + 1.4, -1.6, ['#ff6fae', '#4fd0ff', '#3cc46e', '#ffd23f', '#ffffff'], 30, 2.6); say('💎 The pirate treasure! Jewels of every colour!'); disc('reeftreasure', '🪙 Collect the five gold coins at the sunken ship!'); }
    tap(chest, () => { if (st.coins < 5) say(`🪙 The chest is locked! Find the gold coins: ${st.coins} so far.`); else openChest(); }, X + 214, 'reeftreasure');

    // ---- the GLOW CAVE (x +238..+262): five glow stones ----
    const stones = [238, 244, 250, 256, 262].map((dx, i) => { const s = mesh(new THREE.SphereGeometry(.45, 12, 10), ['#7fffd4', '#ff9fd8', '#ffe36e', '#9fd8ff', '#c8a0ff'][i], { em: ['#4fffc0', '#ff6fd0', '#ffd23f', '#4fb0ff', '#a070ff'][i], ei: .05 }); s.material = s.material.clone(); s.scale.set(1, .7, 1); s.position.set(X + dx, F + .3, -2); add(s);
      tap(s, () => { if (st.stones.has(i)) return; st.stones.add(i); Sound.tone(400 + i * 110, .5, 'triangle', .05, 1.2); say(st.stones.size === 5 ? '✨ The whole cave is glowing!' : '✨ It glows!', st.stones.size === 5);
        if (st.stones.size === 5) { disc('reefcave', '✨ Light up all the glow stones in the cave!'); api.burst(X + 250, F + 5, -3, ['#7fffd4', '#ff9fd8', '#ffe36e', '#c8a0ff'], 40, 3); setTimeout(() => st.stones.clear(), 12000); } }, X + dx, 'reefcave'); return s; });
    const caveJel = [0, 1, 2].map(i => model('🪼', .8, X + 243 + i * 7, F + 5 + i, -4));
    ups.push((dt, t) => { const all = st.stones.size === 5; stones.forEach((s, i) => { const want = st.stones.has(i) ? (all ? 1.4 : .9) + Math.sin(t * 3 + i) * .15 : .05; s.material.emissiveIntensity += (want - s.material.emissiveIntensity) * Math.min(1, dt * 4); });
      caveJel.forEach((j, i) => { j.position.y = F + 5 + i + Math.sin(t * .7 + i * 2) * 1; }); });

    // ---- the FISH FEEDER (x +285): a big shell; fish swirl round her ----
    const feeder = model('🐚', 2, X + 285, F + .8, -2); const school = [];
    for (let k = 0; k < 10; k++) { const f = model(['🐟', '🐠', '🐡'][k % 3], .5, X + 285, F + 4, -3); f.userData.k = k; school.push(f); }
    ups.push((dt, t) => { st.fed = Math.max(0, st.fed - dt); const cx = st.fed ? P.x : X + 285 + Math.sin(t * .3) * 6, cy = st.fed ? P.y + .6 : F + 4.5;
      school.forEach((f, k) => { const a = t * (st.fed ? 2.4 : .9) + k * .63, r = st.fed ? 1.6 + (k % 3) * .3 : 2 + (k % 4) * .5, tx = cx + Math.cos(a) * r, ty = cy + Math.sin(a * 1.3) * .8 + (k % 2) * .4, tz = -1 + Math.sin(a) * 1.2 - (st.fed ? 0 : 2);
        f.position.x += (tx - f.position.x) * Math.min(1, dt * 3); f.position.y += (ty - f.position.y) * Math.min(1, dt * 3); f.position.z += (tz - f.position.z) * Math.min(1, dt * 3); f.rotation.y = -Math.sin(a) >= 0 ? 0 : Math.PI; }); });
    tap(feeder, () => { st.fed = 7; Sound.tone(700, .1, 'sine', .04, 1.3); Sound.tone(900, .1, 'sine', .04, 1.3, .12); api.burst(P.x, P.y + 1, 0, ['#ffd9a0', '#fff3c4'], 20, 1.4); say('🐟 Snack time! The fish are swimming all around you!'); disc('reeffeed', '🐚 Feed the fish at the big shell!'); }, X + 285, 'reeffeed');

    // ---- the MANTA RAY (glides over x +295..+345): tap it, it loops ----
    const manta = new THREE.Group(); add(manta); { const w = mesh(new THREE.SphereGeometry(1, 16, 8), '#3a4a6a', { r: .6 }); w.scale.set(1.3, .18, 2.4); w.rotation.y = Math.PI / 2; manta.add(w); const bel = mesh(new THREE.SphereGeometry(1, 14, 8), '#e8eef8', { r: .6 }); bel.scale.set(1.1, .12, 2); bel.rotation.y = Math.PI / 2; bel.position.y = -.05; manta.add(bel);
      const tl = mesh(new THREE.CylinderGeometry(.03, .06, 2.2, 6), '#3a4a6a'); tl.rotation.z = Math.PI / 2; tl.position.x = -2.2; manta.add(tl); for (const z of [.4, -.4]) { const e = mesh(new THREE.SphereGeometry(.08, 8, 6), '#22222a'); e.position.set(1.1, .15, z); manta.add(e); } }
    let loop = 0; ups.push((dt, t) => { const a = t * .12, x = X + 320 + Math.sin(a) * 24, dir = Math.cos(a) >= 0 ? 1 : -1; loop = Math.max(0, loop - dt);
      manta.position.set(x, F + 7.5 + Math.sin(t * .6) * .6 + Math.sin(loop * Math.PI / 1.6) * 2.2, -3); manta.rotation.set(Math.sin(t * 2) * .15, dir > 0 ? 0 : Math.PI, loop ? (1.6 - loop) / 1.6 * Math.PI * 2 * dir : Math.sin(t * 1.5) * .1); manta.children[0].scale.z = 2.4 * (1 + Math.sin(t * 2.4) * .08); });
    tap(manta, () => { if (loop) return; loop = 1.6; st.manta++; Sound.tone(500, .6, 'sine', .05, 2); say('🌀 Wheee! The manta ray did a loop-the-loop!'); disc('reefmanta', '🌀 Tap the manta ray!'); }, X + 320, 'reefmanta', F + 1);

    // ---- the SINGING WHALE (x +350..+375) ----
    const whale = model('🐳', 5, X + 362, F + 6, -9);
    ups.push((dt, t) => { whale.position.x = X + 362 + Math.sin(t * .08) * 10; whale.position.y = F + 6 + Math.sin(t * .3) * .6; whale.rotation.y = Math.cos(t * .08) >= 0 ? 0 : Math.PI; });
    tap(whale, () => { st.whale++; Sound.tone(110, 1.4, 'sine', .07, 1.8); Sound.tone(160, 1.2, 'sine', .05, .7, .9); api.burst(whale.position.x, whale.position.y + 2.4, -8, ['#ffffff', '#cfefff'], 30, 2.6); say('🐳 Ooooo-oooo! The whale is singing to you!'); disc('reefwhale', '🐳 Tap the whale to hear it sing!'); }, X + 362, 'reefwhale', F + 1);

    // ---- the CLAM CHOIR (x +383..+392): four clams open one after another and sing ----
    const clams = [383, 386, 389, 392].map((dx, i) => { const g = new THREE.Group(); g.position.set(X + dx, F, -1.8); add(g); const bot = mesh(new THREE.SphereGeometry(.55, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ['#ffd1ec', '#d1ecff', '#fff1c4', '#d9ffd1'][i], { r: .5 }); bot.position.y = .4; g.add(bot);
      const top = new THREE.Group(); top.position.set(0, .4, -.5); g.add(top); const tm = mesh(new THREE.SphereGeometry(.55, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), ['#ffb8dc', '#b8dcff', '#ffe6a0', '#b8f0b0'][i], { r: .5 }); tm.position.z = .5; top.add(tm);
      const pearl = mesh(new THREE.SphereGeometry(.14, 10, 8), '#ffffff', { cc: 1 }); pearl.position.y = .48; g.add(pearl); return { g, top, open: 0 }; });
    let choir = 0; ups.push(dt => { if (choir) { const was = choir; choir += dt; clams.forEach((c, i) => { const at = .2 + i * .45; if (was < at && choir >= at) { c.open = 1.6; Sound.tone([392, 494, 587, 784][i], .35, 'sine', .06, 1); } }); if (choir > 3.5) choir = 0; }
      clams.forEach(c => { c.open = Math.max(0, c.open - dt); c.top.rotation.x += ((c.open > 0 ? -.9 : 0) - c.top.rotation.x) * Math.min(1, dt * 6); }); });
    clams.forEach((c, i) => tap(c.g, () => { if (choir) return; choir = .001; st.clams++; say('🐚 La la la! The clam choir is singing!'); disc('reefclams', '🐚 Tap the clam choir!'); }, X + 383 + i * 3, 'reefclams'));

    // ---- little fish everywhere, and a turtle and dolphins passing by ----
    for (let s = 0; s < 6; s++) { const e = ['🐠', '🐟', '🐡'][s % 3], cx = X + 20 + s * 62, cy = F + 3 + (s % 3) * 2, fish = [];
      for (let k = 0; k < 4; k++) fish.push(model(e, .45, cx, cy, -4));
      ups.push((dt, t) => { const sx = cx + Math.sin(t * .3 + s) * 9, dir = Math.cos(t * .3 + s) >= 0 ? 0 : Math.PI; fish.forEach((f, k) => { f.position.set(sx + (k % 2) * .8, cy + (k >> 1) * .6 + Math.sin(t * 2 + k) * .12, -4 - (k % 2) * .4); f.rotation.y = dir; }); }); }
    { const tur = model('🐢', 1.6, X + 60, F + 8, -6); ups.push((dt, t) => { tur.position.x = X + 200 + Math.sin(t * .05) * 150; tur.rotation.y = Math.cos(t * .05) >= 0 ? 0 : Math.PI; }); }
    { const dol = [0, 1].map(() => model('🐬', 1.3, X + 120, F + 9, -7)); ups.push((dt, t) => dol.forEach((d, i) => { const a = t * .09 + i * .4; d.position.set(X + 200 + Math.sin(a) * 170, F + 9 + Math.sin(t * 1.1 + i) * .8, -7 - i); d.rotation.y = Math.cos(a) >= 0 ? 0 : Math.PI; })); }

    root.traverse(o => { if (o.isMesh) o.castShadow = false; });
    scene.add(root); api.compile && api.compile(root);
  }

  // ---------- the ⛵ button: back up to the boat ----------
  function showHud(on) {
    if (on && !hud) { hud = document.createElement('button'); hud.id = 'reefUp'; hud.className = 'pill deepBtn'; hud.textContent = '⛵'; hud.setAttribute('aria-label', 'swim up to the boat');
      Object.assign(hud.style, { position: 'fixed', top: '116px', right: '18px', fontSize: '30px', width: '62px', height: '62px', borderRadius: '20px', zIndex: 60 });
      hud.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sound.unlocked = true; surface(); }); document.body.appendChild(hud); }
    if (hud) hud.style.display = on ? '' : 'none';
  }

  // ---------- in and out ----------
  function enter(at) {
    if (!root) build();
    from = at || null; G.reefOn = true; G.seaBounds = [X + .6, X + REEF.w - .6]; root.visible = true;
    api.flash(); P.ride = null; P.layer = 'sea'; P.x = X + 10; P.y = TOP - .8; P.z = 0; P.vx = 0; P.vy = -2.2; P.grounded = false; P.facing = 1; G.playerHidden = false; upHeld = 0;
    api.light(LOOK); showHud(true); api.snap();
    Sound.tone(300, .4, 'sine', .05, .5); Sound.whoosh && Sound.whoosh(); api.burst(P.x, P.y, 0, ['#ffffff', '#cfefff'], 24, 2.2);
    say('🤿 Splash! Scuba diving! Swim all around the reef! Swim up to the top, or tap ⛵, to climb back into the boat.'); disc('reefdive', '🤿 Dive from the boat with your scuba mask!');
  }
  function hide() { if (root) root.visible = false; G.reefOn = false; G.seaBounds = null; showHud(false); }
  function surface() {
    if (!G.reefOn) return; hide(); api.light(null); P.swim = false; Sound.tone(520, .25, 'triangle', .05, 1.3); say('⛵ Back in the boat! Drip drip!'); api.surface(from);
  }
  function update(dt, t) {
    if (!G.reefOn) return;
    if (P.layer !== 'sea' || P.x < X - 1) { hide(); return; } // (she went somewhere else: the map, 🏠)
    // (she sinks slowly, so staying up at the top means she is swimming up: a moment there climbs her back into the boat)
    if (P.y >= TOP - .15) { upHeld += dt; if (P.y > TOP) P.y = TOP; if (P.vy > 0 && P.y >= TOP) P.vy = 0; if (upHeld > .8) { surface(); return; } } else upHeld = Math.max(0, upHeld - dt * 2);
    bubT -= dt; if (bubT < 0) { bubT = 1.2; api.burst(P.x + .2 * P.facing, P.y + 1.3, .2, ['#ffffff', '#cfefff'], 3, .5); } // (her scuba bubbles)
    for (const u of ups) u(dt, t);
  }
  return { enter, surface, update, state: () => ({ on: !!G.reefOn, x: P.x - X, y: P.y, ...st, coral: st.coral.size, seahorses: st.seahorses.size, rings: st.rings.size, stones: st.stones.size }), REEF };
}
