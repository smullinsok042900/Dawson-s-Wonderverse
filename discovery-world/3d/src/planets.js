// ===================================================================
// planets.js (build 50): BIGGER PLANETS. Each expanded place is 330 m long instead of 110: the landing area (built by
// space.js as before) plus two new areas, each built only when you walk near it, and the whole planet is freed from
// memory when you fly away. Shapes come from a few shared unit geometries (scaled), so new scenery adds almost no memory.
//
// Everything is pictures, sounds and short spoken sentences. Real facts are said as facts; the pretend parts (our
// friendly aliens, the pretend explorer stations) are said to be pretend.
//
// kit (from space.js): { X, s0 (where this area starts), add, sball, sbox, tapIt, fact, say, disc, Sound, U,
//   P, G, api, placeAlien, plat, rocketSign, setSkyColor }
// ===================================================================
import { makeMemory } from './ridehelp.js'; // (an early press is remembered)
import { quitter } from './getoff.js';
import { upside } from './upside.js';
import { toyworld } from './toy.js';
import { bubbleworld } from './bubble.js';
import { jellyworld } from './jelly.js';
import { wackyworld } from './wacky.js';
import { jungleworld } from './jungle.js';
import { volcanoworld, turtleworld, coveworld } from './islands2.js';
import * as THREE from 'three';
import { populate } from './planet-life.js';
import { sun } from './sun.js'; // (build 126) the Sun's attractions
import { CRAFT_FRIEND_HOMES } from './craft-friend-homes.js';
import { toy } from './creatures.js';
import { makeBatch, shinyMat, glowMat } from './spacekit.js';
import { buildMoonCoaster } from './moon-coaster.js';
import { jupiterSkyArea2, jupiterSkyArea3, halfPipe, glass as seeThrough, painted } from './jupiter-world.js';
import { mercuryFunhouse, mercuryMazePlus, mercuryRotatingWalls, mercuryMirrorSparkles, mercuryBumperCars } from './mercury-funhouse.js';
import { neptuneBungee2, neptuneSkyDive, marsClimbParkSteps, starField, marsCanyonTramp, marsBounceRace, marsZipWall, marsCanyonRocks, rockMounds } from './control-rides.js';
import { plutoInflatableParkSteps, uranusIcePalace, uranusRinkFun, plutoMatchGame, uranusPalaceUpstairs, plutoRainbowTower, uranusIceTrail, uranusIceTunnels, plutoSquishMaze } from './big-parks.js';

// (build 69) the giant Moon roller coaster lives in moon-coaster.js (its course in coaster-course.js)

// ---------- (build 68) 🧗 MARS: THE GIANT CLIMBING WALL and the GIANT TRAMPOLINE ----------
// A 22 m red rock cliff with colourful handholds. Tap it (or PAW): she climbs up the front of it, faster while you hold ▲.
// At the top she stands on the cliff; walk off the right edge and you fall onto a giant trampoline that bounces you high
// (Mars gravity is low, so the bounces are big). Walk off the trampoline to stop.
function marsClimbWall(k, X) {
  const P = k.P, wx = X + 92.5, H = 22, b = makeBatch(), box = new THREE.BoxGeometry(1, 1, 1);
  b.put(box, wx, H / 2, -2, '#b8573a', [5, H, 3.2]); b.put(box, wx, H + .15, -2, '#d06a44', [5.3, .3, 3.4]);
  for (let i = 0; i < 8; i++) b.put(box, wx - 2.2 + (i * 1.7) % 4.4, 1 + i * 2.7, -.38, '#8f3f28', [1.1, .9, .3], [0, 0, i * .7]); // rocky lumps
  const HC = ['#ff4f6a', '#ffd23f', '#3cc46e', '#2fa8ff', '#9b6cff', '#ff9a2e'];
  for (let i = 0; i < 36; i++) { const y = .8 + i * .6, x = wx + Math.sin(i * 2.3) * 1.3; b.put(new THREE.SphereGeometry(.2, 8, 6), x, y, -.38, HC[i % HC.length], [1.2, .9, .8]); }
  for (const s of [-1, 1]) b.put(new THREE.CylinderGeometry(.03, .03, H + 1.2, 6), wx + s * .25, (H + 1.2) / 2, -.3, '#ffffff'); // safety ropes
  const cliff = b.mesh(shinyMat()); cliff.castShadow = true; k.add(cliff);
  k.plat(wx - 2.5, wx + 2.5, H + .3, { z: -1.2 });
  const flag = k.sbox(wx - 1.8, H + .3, -2.6, .06, 1.6, .06, '#ffffff'); k.sbox(wx - 1.5, H + 1.5, -2.6, .6, .38, .03, '#ffd23f');
  // the giant trampoline, right of the cliff
  const tx0 = wx + 4, tx1 = wx + 16.5, tc = (tx0 + tx1) / 2, tb = makeBatch();
  for (const x of [tx0, tc, tx1]) for (const z of [-.2, -3]) tb.put(new THREE.CylinderGeometry(.12, .12, 1, 8), x, .5, z, '#5a6a8a');
  tb.put(box, tc, 1, -.2, '#2fa8ff', [tx1 - tx0 + .4, .25, .3]); tb.put(box, tc, 1, -3, '#2fa8ff', [tx1 - tx0 + .4, .25, .3]); for (const x of [tx0, tx1]) tb.put(box, x, 1, -1.6, '#2fa8ff', [.3, .25, 3]);
  for (let i = 0; i < 14; i++) tb.put(new THREE.CylinderGeometry(.05, .05, .35, 6), tx0 + .4 + i * (tx1 - tx0 - .8) / 13, 1, -.35, '#ffd23f', 1, [Math.PI / 2, 0, 0]);
  k.add(tb.mesh(shinyMat()));
  const mat = k.sbox(tc, .85, -1.6, tx1 - tx0 - .4, .1, 2.5, '#1d1d2b', { r: .5 }); let squash = 0, n = 0;
  k.U.push(dt => { squash = Math.max(0, squash - dt * 3); mat.position.y = .85 + .05 - Math.sin(squash * Math.PI) * .45; });
  k.plat(tx0 + .2, tx1 - .2, 1, { z: -1.2, pad: true, bounce: 14, onLand: () => { squash = 1; n++; if (n === 1) k.fact('🤸 BOING! A giant trampoline! Mars gravity is low, so you bounce super high!', 'marstramp'); if (n % 5 === 0) k.say(`🤸 ${n} bounces!`); } });
  const go = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - wx) > 6 || P.y > 2) return; k.say('🧗 Climb up the giant rock wall! Hold ▲ to climb faster!', true);
    jupiterRide(k, 'rockclimb', (R, dt) => { const fast = k.api.keysUp && k.api.keysUp(); const y0 = P.y; P.y = Math.min(H + .3, P.y + dt * (fast ? 2.6 : 1.2)); P.x = wx + Math.sin(P.y * 1.1) * .6; P.z = -.05; R.roll = Math.sin(P.y * 2.2) * .15; P.facing = Math.sin(P.y * 1.1 + 1.5) > 0 ? 1 : -1;
      if (Math.floor(P.y / 1.2) !== Math.floor(y0 / 1.2)) k.Sound.tone(300 + P.y * 25, .06, 'triangle', .03, 1); R.maxY = Math.max(R.maxY || 0, P.y); return P.y >= H + .3; },
      R => { if (R.quit) { P.z = 0; return; } P.y = H + .3; P.x = wx + .5; P.z = 0; P.vy = 0; P.grounded = true; k.api.burst(P.x, H + 1.5, -1, ['#ffd23f', '#ffffff', '#ff4f6a'], 24, 2.6); k.Sound.chime && k.Sound.chime(); k.say('🏔️ You made it to the top! Now walk off the edge onto the giant trampoline!', true); k.disc('marsclimbtop'); }, { noExit: true }); };
  k.tapIt(cliff, go, wx, 'marsclimbgo');
  k.tapIt(mat, () => k.fact('🤸 The giant trampoline! Climb the rock wall and jump off the top onto it!', 'marstrampoline'), tc, 'marstrampoline');
}

const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const Cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- (build 226) 🏠 INSIDE THE MOON STATION (ATTRACTIONS row 5: the pretend dome only talked) ----------
// 🐾 or a tap at the dome: its front opens away like a doll's house and she stands inside (it is built on the planet
// itself, so the planet keeps its areas). ◀ ▶ walk about; ▼ (or 🐾) helps at the nearest thing: the bunk (the shade comes
// down and sleepy stars float up), the air machine (pump its gauge up) and the little garden (water it until a strawberry
// grows). All three done: a cheer. JUMP goes back out of the door. Everything is shared shapes in one paint (no new shader).
function moonHome(k, X, dome, door, wins) {
  const P = k.P, cx = X + 40, cz = -5.5, ZIN = -4.4, box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), sph = new THREE.SphereGeometry(1, 14, 10), oct = new THREE.OctahedronGeometry(1);
  const mesh = (fn, at) => { const b = makeBatch(); fn(b); const m = b.mesh(shinyMat()); if (at) m.position.set(at[0], at[1], at[2]); k.add(m); return m; };
  const BED = cx - 2.2, AIR = cx, PLANT = cx + 2.2;
  // the room: a floor, the curved back wall (a doll's-house cut-away), a round window full of stars and the little Earth
  mesh(b => { b.put(cyl, cx, .03, cz, '#d8dcf0', [3, .06, 3]);
    for (let a = 0; a < 7; a++) { const ang = Math.PI + (a + .5) / 7 * Math.PI; b.put(box, cx + Math.cos(ang) * 2.95, 1.15, cz + Math.sin(ang) * 2.95, a === 3 ? '#cfd6f2' : '#eef2ff', [1.45, 2.3, .12], [0, -(ang + Math.PI / 2), 0]); }
    b.put(cyl, cx, 2.05, cz - 2.82, '#14142a', [.62, .05, .62], [Math.PI / 2, 0, 0]); b.put(sph, cx + .22, 2.15, cz - 2.78, '#4f8cff', .14); b.put(sph, cx + .26, 2.2, cz - 2.76, '#7fe0a0', .06);
    for (const [dx, dy] of [[-.3, .2], [-.1, -.3], [.35, -.25], [-.4, -.15]]) b.put(sph, cx + dx, 2.05 + dy, cz - 2.77, '#ffffff', .03);
    b.put(box, cx, 2.35, cz - 2.6, '#5a82f0', [6, .12, .5]); }); // (a blue band along the top of the wall)
  // the three things to help with: the bunk, the air machine, the little garden (each a tap target of its own)
  const bedM = mesh(b => { b.put(box, BED, .28, cz - 1.5, '#9aa6d8', [1.6, .5, .9]); b.put(sph, BED + .15, .62, cz - 1.5, '#ff8a3c', [.65, .17, .38]); b.put(sph, BED - .55, .6, cz - 1.5, '#ffffff', [.26, .12, .3]); });
  const airM = mesh(b => { b.put(box, AIR, .85, cz - 2.05, '#c9c9d4', [1.1, 1.7, .6]); b.put(box, AIR + .3, 1.05, cz - 1.74, '#1b1f3a', [.22, 1.1, .04]); b.put(cyl, AIR - .22, 1.2, cz - 1.74, '#1b1f3a', [.3, .04, .3], [Math.PI / 2, 0, 0]); });
  const potM = mesh(b => { b.put(cyl, PLANT, .25, cz - 1.6, '#c8653f', [.38, .5, .38]); b.put(cyl, PLANT, .5, cz - 1.6, '#5a3a24', [.33, .03, .33]); });
  // the moving bits (hidden or small until used; no shadows, so nothing new to draw for them)
  const gauge = mesh(b => b.put(box, 0, .5, 0, '#7fe0a0', [.16, 1, .03]), [AIR + .3, .52, cz - 1.71]); gauge.scale.y = .02;
  const fan = mesh(b => { for (let i = 0; i < 3; i++) b.put(box, 0, 0, 0, '#ffffff', [.5, .08, .02], [0, 0, i * Math.PI / 3]); }, [AIR - .22, 1.2, cz - 1.7]);
  const shade = mesh(b => b.put(box, 0, -.5, 0, '#3a4a8a', [1.35, 1, .03]), [cx, 2.7, cz - 2.72]); shade.scale.y = .02;
  const plant = mesh(b => { b.put(cyl, 0, .3, 0, '#3f9f4a', [.04, .6, .04]); for (const s of [-1, 1]) b.put(sph, s * .16, .42, 0, '#4fbf5a', [.18, .07, .1], [0, 0, s * .5]); b.put(sph, 0, .66, 0, '#4fbf5a', [.15, .1, .1]); }, [PLANT, .5, cz - 1.6]); plant.scale.setScalar(.35);
  const berry = mesh(b => { b.put(sph, 0, 0, 0, '#ff3a5a', [.13, .16, .13]); b.put(sph, 0, .14, 0, '#3f9f4a', [.09, .03, .09]); }, [PLANT + .18, .9, cz - 1.45]); berry.visible = false;
  const stars = [0, 1, 2].map(i => { const m = mesh(b => b.put(oct, 0, 0, 0, '#ffd23f', .1)); m.visible = false; m.userData.t = i * .7; return m; });
  for (const m of [gauge, fan, shade, plant, berry, ...stars]) m.userData.dynamic = true;
  const H = { on: null, air: 0, g: 0, sleep: 0, shadeT: 0, done: new Set(), cheer: 0 };
  const inside = v => { dome.visible = door.visible = !v; for (const w of wins) w.visible = !v; };
  const leave = () => { const R = H.on; H.on = null; if (P.ride === R) { P.ride = null; P.vy = 0; P.grounded = true; } P.z = 0; P.y = 0; P.x = cx; H.sleep = 0; inside(false); };
  const job = at => { if (!H.on || H.sleep) return; const x = at ?? [BED, AIR, PLANT].reduce((a, q) => Math.abs(q - P.x) < Math.abs(a - P.x) ? q : a);
    if (at == null && Math.abs(x - P.x) > 1.2) { k.say('🏠 Walk to the bed, the air machine or the little garden, then press ▼!', true); return; }
    if (x === BED) { H.sleep = 3; H.shadeT = 0; stars.forEach((m, i) => { m.visible = true; m.userData.t = i * .7; }); [0, .5, 1].forEach((d, i) => k.Sound.tone([392, 330, 262][i], .4, 'sine', .04, 1.4, d)); k.say('😴 Shh! Bedtime in the moon station…', true); }
    else if (x === AIR) { if (H.air >= 4) { k.say('💨 The air tank is full! Everyone can breathe.', true); return; } H.air++; k.Sound.tone(300 + H.air * 110, .15, 'triangle', .05, 1.2); k.api.burst(AIR - .22, 1.3, cz - 1.5, ['#ffffff', '#cfefff'], 6, 1.2);
      if (H.air === 4) { H.done.add('air'); k.fact('💨 Whoosh! There is no air on the Moon, so a moon home has to make its own air for the explorers to breathe.', 'moonhomeair'); } else k.say(`💨 ${Cap(NUM[H.air])}! Pump some more!`, true); }
    else { if (H.g >= 3) { k.say('🍓 Yum, a moon strawberry!', true); return; } H.g++; k.Sound.tone(520 + H.g * 90, .15, 'sine', .05, 1.2); k.api.burst(PLANT, 1.2, cz - 1.5, ['#5aa8ff', '#9fe6ff'], 8, 1.4);
      if (H.g === 3) { berry.visible = true; H.done.add('plant'); k.Sound.chime(); k.fact('🍓 A strawberry! Plants need light, water and air. Astronauts have really grown plants in space!', 'moonhomeplant'); } else k.say('🌱 Splash! It grows!', true); }
    if (H.done.size === 3 && !H.cheer) H.cheer = 1.2; };
  const goIn = () => { if (H.on || P.ride || P.layer !== 'space' || Math.abs(P.x - cx) > 8) return; k.disc('moonhome');
    if (H.done.size === 3) { H.done.clear(); H.air = 0; H.g = 0; berry.visible = false; H.cheer = 0; } // (all done last time: a fresh day in the station)
    const R = { type: 'moonhome', noExit: true, stick: true, was: k.G.downTaps || 0 }; H.on = R; P.ride = R; P.vx = P.vy = 0; P.x = cx; P.y = 0; P.z = ZIN; P.facing = 1; inside(true);
    R.pawIcon = '👩‍🚀'; R.getOff = () => { leave(); k.say('🏠 Tap the moon station to go back in!', true); }; R.onPaw = () => job();
    k.Sound.tone(300, .2, 'sine', .04, 1.6); k.Sound.tone(500, .2, 'sine', .04, 1.6, .2);
    k.say('🏠 Pssh! Inside the moon station! ◀ ▶ walk about. Press ▼ to help at the bed, the air machine and the little garden.', true); };
  k.tapIt(dome, goIn, cx, 'moonhome'); k.tapIt(door, goIn);
  k.tapIt(bedM, () => H.on ? job(BED) : goIn()); k.tapIt(airM, () => H.on ? job(AIR) : goIn()); k.tapIt(potM, () => H.on ? job(PLANT) : goIn());
  k.U.push((dt, t) => { dt = Math.min(dt, .1);
    gauge.scale.y = Math.max(.02, gauge.scale.y + ((H.air / 4) * 1.05 - gauge.scale.y) * Math.min(1, dt * 6)); fan.rotation.z += dt * (1 + H.air * 3);
    const pg = .35 + H.g * .25; plant.scale.setScalar(plant.scale.x + (pg - plant.scale.x) * Math.min(1, dt * 4)); berry.rotation.y += dt;
    const R = H.on; if (!R) return; if (P.ride !== R || P.layer !== 'space') { leave(); return; }
    if (H.sleep) { H.sleep = Math.max(0, H.sleep - dt); H.shadeT = Math.min(1, H.shadeT + dt * 2); shade.scale.y = .02 + Math.min(H.shadeT, H.sleep) * 1.1;
      for (const m of stars) { m.userData.t += dt; const f = (m.userData.t % 2.1) / 2.1; m.position.set(BED + .2 + Math.sin(f * 6) * .25, .9 + f * 1.4, cz - 1.3); m.rotation.y += dt * 3; m.scale.setScalar(1 - f * .6); }
      if (!H.sleep) { for (const m of stars) m.visible = false; shade.scale.y = .02; H.done.add('bed'); k.Sound.chime(); k.fact('😴 Good morning! On the Moon one day lasts about two weeks, so moon explorers pull the shades down to sleep.', 'moonhomebed'); if (H.done.size === 3 && !H.cheer) H.cheer = 1.2; } }
    else { const st = k.api.stick ? k.api.stick() : { x: 0, y: 0 }; P.x = Math.max(cx - 2.6, Math.min(cx + 2.6, P.x + st.x * 2.6 * dt)); if (Math.abs(st.x) > .2) P.facing = st.x > 0 ? 1 : -1; }
    P.z = ZIN; P.y = 0; P.vx = P.vy = 0;
    const taps = k.G.downTaps || 0; if (taps > R.was) { R.was++; job(); } else R.was = taps;
    if (H.cheer && (H.cheer -= dt) <= 0) { H.cheer = -1; k.Sound.chime(); k.api.burst(cx, 2, cz, ['#ffd23f', '#ffffff', '#9fe6ff', '#ff8a3c'], 26, 2.4); k.fact('🎉 You looked after the whole moon station: a good sleep, fresh air and a strawberry! What a great moon explorer!', 'moonhomeall'); } });
  k.G.moonHome = { H, cx, BED, AIR, PLANT, get on() { return H.on; }, stars, shade, berry, gauge };
}

// ---------- 🌕 THE MOON: crater valley and the explorer station; moon mountains and the hidden cave ----------
const VENUS_MOUND = { light: '#ffe6b8', dark: '#6a3a20' }; // (gfx) Venus's sandstone colours for rockMounds
const MOON_MOUND = { light: '#f4f4fa', dark: '#4a4a58' }; // (gfx) the Moon's colours for rockMounds
const MOON_ROCK = { top: '#e4e4ee', cap: '#8e8e9c', lip: '#eeeef6' }; // (gfx) the Moon's colours for the shared layered-rock blocks
const moon = {
  all: [k => buildMoonCoaster(k), k => { // (build 69) THE GIANT ROLLER COASTER: built with the Moon itself, so you see it from anywhere on it (mobile review: the coaster and the rest are two parts, made on different slices)
    populate(k, [['rocky', 35, -3] /* (whole-game review: was 30, on the alien, whose 🐾 it hid) */, ['moonpup', 56, -2.6], ['dustbun', 66, -3.2], ['craterhop', 128, -2.8], ['lumi', 153, -2.4] /* (build 226: was 150, right at the moon station's door) */, ['stardrop', 178, -2.6], ['orbiter', 206, -3], ['boing', 250, -2.8], ['glowsnail', 298, -3.4] /* (whole-game review: was 304, on the moon buggy, which 🐾 could never start) */]); // (build 107) Moon friends and pets to befriend (planet-life.js)
 // footprints in the moon dust wherever you walk (one shared instanced mesh: 40 prints, the oldest fades away)
    const N = 40, prints = new THREE.InstancedMesh(new THREE.CircleGeometry(.16, 12), toy('#8a8a96', { r: 1 }), N); prints.count = 0; prints.frustumCulled = false; k.add(prints);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), s = new THREE.Vector3(1, 1.5, 1), v = new THREE.Vector3(); let last = null, n = 0, side = 1;
    k.U.push(() => { const P = k.P; if (!P.grounded || P.y > .05 || P.layer !== 'space') return; if (last === null) last = P.x; if (Math.abs(P.x - last) < .55) return; last = P.x; side = -side;
      v.set(P.x, .015, P.z + side * .14); m.compose(v, q, s); prints.setMatrixAt(n % N, m); n++; prints.count = Math.min(N, n); prints.instanceMatrix.needsUpdate = true; if (n === 12) k.fact('👣 Look! Your footprints stay in the moon dust. There is no wind on the Moon to blow them away.', 'moonsteps'); });
  }],
  sections: [
    // ----- area 2: CRATER VALLEY and the EXPLORER STATION -----
    k => { const X = k.s0;
      // a giant crater: climb its rim, hop down inside, and land on the bouncy middle
      const cx = X + 20; rockMounds(k, [[cx, -.2, -2.5, 9, .9, 4, '#b8b8c4'], [cx, .05, -2.5, 6.5, .2, 3, '#8f8f9c']], MOON_MOUND); // (gfx: the crater's rim and floor, one matte shaded mesh; they were 2 glossy balls)
      marsCanyonRocks(k, [], [-1, 1].map(s => [cx + s * 7.5, 2.2, 1.2, -2.05, 2, '#c9c9d4']), MOON_ROCK); // (gfx: the two grey blocks, at the same size, are one shaded mesh of layered moon rock with a pale dusty top)
      for (const s of [-1, 1]) { k.plat(cx + s * 7.5 - 1.1, cx + s * 7.5 + 1.1, 1.2, { step: true, stepMax: 1.3, z: -1.9 }); } /* (build 126: just behind her path, she steps back onto them) */
      const pad = k.sball(cx, .02, -1.2, 1.3, .12, 1.3, '#ffd23f', { em: '#ffb000', ei: .5 }); let cool = 0;
      k.tapIt(pad, () => k.fact('🌕 Stand on the yellow spot in the crater and you bounce up high!', 'moonbounce'), cx, 'moonbounce');
      k.U.push((dt, t) => { const P = k.P; cool = Math.max(0, cool - dt); pad.scale.y = .12 + Math.sin(t * 4) * .02; if (!cool && P.grounded && P.layer === 'space' && Math.abs(P.x - cx) < 1.2 && P.y < .2) { cool = .6; P.vy = 5.5; P.grounded = false; P.jumps = 2; k.Sound.boing(); k.disc('moonbounce'); } });
      // the explorer station (pretend): a dome, a blinking antenna dish that calls Earth, and a telescope
      const dome = k.sball(X + 40, 0, -5.5, 3.2, 2.6, 3.2, '#eef2ff', { r: .3, cc: .8 }), domeDoor = k.sbox(X + 40, 0, -3.2, 1.4, 1.8, .2, '#5a82f0', { r: .4 }), domeWins = [];
      for (let i = 0; i < 4; i++) { const w = k.sball(X + 38.2 + i * 1.2, 1.8, -2.75, .2, .2, .05, '#9fe6ff', { em: '#9fe6ff', ei: .6 }); domeWins.push(w); k.U.push((dt, t) => { w.material.emissiveIntensity = .3 + (Math.sin(t * 3 + i * 1.7) > .6 ? .9 : 0); }); }
      const dishG = new THREE.Group(); dishG.position.set(X + 46, 0, -3.6); k.add(dishG); const mast = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 2.6, 10), toy('#c9c9d4', { m: .5, r: .4 })); mast.position.y = 1.3; dishG.add(mast);
      const dish = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.6), toy('#ffffff', { r: .3, side: THREE.DoubleSide })); dish.position.y = 2.8; dish.rotation.x = -1.1; dishG.add(dish); let call = 0;
      // (build 225) CALL EARTH, made hands-on (ATTRACTIONS row 5: a tap made the dish wobble and beep). 🐾 at the dish (or a
      //  tap) takes its controls: ◀ ▶ turn it and ▲ ▼ tilt it; a beep gets faster as it points closer to the little blue Earth
      //  in the black sky. Held on Earth a moment, the call goes through: "Hello from Earth!" and the radio fact. JUMP lets go.
      const aim = new THREE.Group(); aim.position.y = 2.8; dishG.add(aim); dishG.remove(dish); aim.add(dish); dish.position.set(0, 0, 0); dish.rotation.set(-Math.PI / 2, 0, 0); // (the cup opens along the pivot's +z, so the pivot can simply look where she aims)
      const P = k.P, DP = new THREE.Vector3(X + 46, 2.8, -3.6), dir = new THREE.Vector3(), toE = new THREE.Vector3(), Y0 = Math.PI * .5, T0 = .6; let yaw = Y0, pit = T0, R = null;
      const point = () => { dir.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit)); aim.lookAt(DP.x + dir.x, DP.y + dir.y, DP.z + dir.z); }; point();
      const stopAim = () => { if (P.ride === R) { P.ride = null; P.vy = 0; P.grounded = true; } R = null; };
      const callEarth = () => { if (R || call || P.ride || P.layer !== 'space') return; k.disc('moonradio'); yaw = Y0; pit = T0; point();
        R = { type: 'moondish', noExit: true, stick: true, hold: 0, tick: 0, done: 0 }; P.ride = R; P.vx = P.vy = 0; R.getOff = () => { stopAim(); k.say('📡 Tap the dish to call Earth again!', true); };
        k.say('📡 Point the dish at the little blue Earth in the sky! ◀ ▶ turn it, ▲ ▼ tilt it. Listen: the beeps get faster when you are close!', true); };
      k.tapIt(dishG, callEarth, X + 46, 'moonradio');
      k.U.push(dt => { if (call) { call += dt; dish.rotation.z = Math.sin(call * 6) * .25; if (call > 2.5) { call = 0; dish.rotation.z = 0; } }
        if (!R) return; if (P.ride !== R || Math.abs(P.x - DP.x) > 3) { stopAim(); return; } dt = Math.min(dt, .1);
        if (R.done) { if ((R.done -= dt) <= 0) stopAim(); return; }
        const st = k.api.stick ? k.api.stick() : { x: 0, y: 0 }; yaw -= st.x * .9 * dt; pit = Math.max(-.1, Math.min(1.3, pit + st.y * .6 * dt)); point();
        const E = k.G.moonEarth; if (!E) return; E.getWorldPosition(toE).sub(DP); const a = dir.angleTo(toE); R.err = a;
        if (a < .7 && (R.tick -= dt) < 0) { R.tick = .1 + a * .9; k.Sound.tone(700 + (.7 - a) * 900, .05, 'sine', .03, 1); }
        if (a < .12) { R.hold += dt; if (R.hold > .8) { R.done = 3; call = .001; [0, .35, .7].forEach(d => k.Sound.tone(1200, .12, 'sine', .04, 1, d)); k.api.burst(DP.x, DP.y + .5, DP.z, ['#9fe6ff', '#ffffff', '#5aa0ff'], 18, 2);
          k.fact('📡 Beep beep! You reached Earth! "Hello, little explorer on the Moon!" A radio message takes about one second to get from the Moon to Earth.', 'moonradiocall'); } } else R.hold = 0; });
      k.G.moonDish = { aim, get on() { return R; }, get yaw() { return yaw; }, get pit() { return pit; }, DP };
      moonHome(k, X, dome, domeDoor, domeWins);
      // the moon phases toy: a big moon ball with a shadow cover; each tap moves the shadow: new, crescent, half, full
      const pm = k.sball(X + 58, 2.8, -4.6, 1.7, 1.7, 1.7, '#f4f4f8', { r: .8, em: '#f4f4f8', ei: .25 }); const shade = new THREE.Mesh(new THREE.SphereGeometry(1.73, 24, 14, 0, Math.PI), toy('#14142a', { r: 1 })); shade.position.copy(pm.position); k.add(shade); k.sbox(X + 58, 0, -4.6, .3, 1.1, .3, '#c9c9d4');
      const PH = [[Math.PI * 1.5, 'a new moon: we can hardly see it!'], [Math.PI * 1.25, 'a crescent moon: a thin smile!'], [Math.PI, 'a half moon!'], [Math.PI * .5, 'a full moon: big and round!']]; let ph = 3, phT = 0;
      const nextPhase = () => { ph = (ph + 1) % 4; phT = .001; k.Sound.tone(500 + ph * 120, .2, 'sine', .05, 1.3); k.fact(`🌙 This is ${PH[ph][1]} The Moon looks different as the Sun lights it from different sides.`, 'moonphases'); };
      shade.rotation.y = PH[ph][0]; k.tapIt(pm, nextPhase, X + 58, 'moonphases'); k.tapIt(shade, nextPhase);
      k.U.push(dt => { if (!phT) return; phT = Math.min(1, phT + dt * 2); const from = PH[(ph + 3) % 4][0], to = PH[ph][0]; shade.rotation.y = from + (((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * phT; if (phT >= 1) phT = 0; shade.visible = ph !== 3 || phT > 0; });
      k.placeAlien(X + 30, -2.4, 3); k.placeAlien(X + 66, -2, 4);
      // moon rocks to collect: a glowing sample box counts them
      let got = 0; const samples = []; const box = k.sbox(X + 80, 0, -2.6, 1.6, .9, 1.1, '#5a82f0', { r: .4 });
      for (let i = 0; i < 4; i++) { const r = k.sball(X + 70 + i * 3.4 + (i % 2), .25, -1.5 - (i % 2) * .8, .32, .26, .3, ['#d8d8e4', '#a8a8b8', '#e8e0d0', '#c0c8d8'][i], { r: .9 }); samples.push(r);
        k.tapIt(r, () => { if (!r.visible) return; r.visible = false; got++; k.Sound.tone(600 + got * 90, .12, 'triangle', .05, 1.2); k.say(`🪨 ${Cap(NUM[got])} moon rock${got > 1 ? 's' : ''} in the box!`, true); k.disc('moonsamples', '🪨 Collect moon rocks for the explorers!'); if (got === 4) setTimeout(() => { k.say('🎉 Four moon rocks! Thank you, little explorer! More rocks will roll out.', true); got = 0; for (const q of samples) q.visible = true; }, 900); }, i === 0 ? X + 70 : null, i === 0 ? 'moonsamples' : null); }
      k.tapIt(box, () => k.say(got ? `📦 ${Cap(NUM[got])} moon rock${got > 1 ? 's' : ''} so far!` : '📦 Find the moon rocks and tap them!', true));
      k.rocketSign(X + 4);
    },
    // ----- area 3: MOON MOUNTAINS and the HIDDEN CAVE -----
    k => { const X = k.s0;
      // a moon mountain to climb (big steps; a star waits at the top)
      const steps = [[X + 12, 1.4], [X + 15, 2.8], [X + 18, 4.2], [X + 21, 5.6], [X + 24, 7]] /* (no gaps between steps) */; marsCanyonRocks(k, [], steps.map(([x, h]) => [x, 3, h, -2.3, 2.4, '#b4b4c0']), MOON_ROCK); /* (gfx: the five grey steps, at the same size, are one shaded mesh of layered moon rock with pale dusty tops; they were 5 plain boxes) */ for (const [x, h] of steps) { k.plat(x - 1.5, x + 1.5, h, { step: true, stepMax: 1.5, z: -1.9 }); } /* (build 126: just behind her path, she steps back onto them) */
      rockMounds(k, [[X + 20, -2, -8, 12, 11, 6, '#a4a4b2'], [X + 44, -.5, -4.6, 6, 4.6, 3.2, '#9a9aa8']], MOON_MOUND); // (gfx: the moon mountain and the cave hill, one matte shaded mesh; they were 2 glossy balls)
      const star = k.sball(X + 24, 8, -1.6, .45, .45, .15, '#ffd23f', { em: '#ffd23f', ei: .8 }); let won = false;
      k.U.push((dt, t) => { star.rotation.y += dt * 2; star.position.y = 8 + Math.sin(t * 2) * .1; const P = k.P; if (!won && P.layer === 'space' && P.y > 6.8 && Math.abs(P.x - (X + 24)) < 1.6) { won = true; k.Sound.chime(); k.api.burst && k.api.burst(X + 24, 8, -1.6, ['#ffd23f', '#ffffff'], 18, 3); k.fact('⛰️ You climbed a moon mountain! What a view!', 'moonpeak'); } });
      k.G.interact.push({ x: X + 12, y: 0, layer: 'space', disc: 'moonpeak', run: () => k.say('⛰️ Climb the big steps all the way to the star at the top!', true), hintY: 2.4 });
      // the hidden cave: walk in front of the dark opening and the crystals inside light up and sing
      const cvX = X + 44; const mouth = k.sball(cvX, 0, -2.2, 2.2, 2.2, .6, '#16162a', { r: 1 });
      const cr = [0, 1, 2, 3, 4].map(i => { const c = new THREE.Mesh(new THREE.OctahedronGeometry(.32), toy(['#9fe6ff', '#c9a8ff', '#ff9fd2', '#9fe6ff', '#fff3a6'][i], { em: ['#9fe6ff', '#c9a8ff', '#ff9fd2', '#9fe6ff', '#fff3a6'][i], ei: .1 })); c.position.set(cvX - 1.3 + i * .65, .6 + (i % 2) * .5, -1.8); c.scale.y = 1.6; k.add(c);
        k.tapIt(c, () => { c.userData.lit = 1; k.Sound.bell([523, 587, 659, 784, 880][i], .05); k.disc('mooncave'); }); return c; }); let found = false;
      k.U.push((dt, t) => { const near = k.P.layer === 'space' && Math.abs(k.P.x - cvX) < 3; if (near && !found) { found = true; k.Sound.twinkle(); k.fact('💎 A hidden moon cave, full of glowing crystals! Tap them to make them sing. (The crystals are pretend.)', 'mooncave'); }
        for (const c of cr) { c.userData.lit = Math.max(0, (c.userData.lit || 0) - dt); c.material.emissiveIntensity = (near ? .5 : .1) + c.userData.lit * 1.2 + Math.sin(t * 2 + c.position.x) * .1; c.rotation.y += dt; } });
      k.tapIt(mouth, () => { for (const c of cr) c.userData.lit = 1.5; k.Sound.twinkle(); k.fact('💎 A hidden moon cave, full of glowing crystals! Tap them to make them sing. (The crystals are pretend.)', 'mooncave'); }, cvX, 'mooncave'); /* (PAW at the cave lights it up, as walking up does) */
      // shape sorting: round, square and pointy moon rocks each go into their own hole
      const sx = X + 64; k.sbox(sx, 0, -3.2, 4.4, 1, 1.4, '#5a6aa8', { r: .5 }); const holes = [['circle', -1.4], ['square', 0], ['triangle', 1.4]];
      const shapeGeo = { circle: new THREE.CylinderGeometry(.42, .42, .3, 24), square: new THREE.BoxGeometry(.75, .3, .75), triangle: new THREE.CylinderGeometry(.5, .5, .3, 3) };
      for (const [s, dx] of holes) { const h = new THREE.Mesh(shapeGeo[s], toy('#1b1f3a', { r: 1 })); h.position.set(sx + dx, 1.02, -3.2); h.scale.y = .1; k.add(h); }
      let sorted = 0; const rocks = holes.map(([s, dx], i) => { const r = new THREE.Mesh(shapeGeo[s], toy(['#ff9fd2', '#9fe6ff', '#ffd23f'][i], { r: .6 })); const home = new THREE.Vector3(sx - 5 + i * 2.2 + (i === 2 ? 9 : 0), .2, -1.4); r.position.copy(home); r.rotation.x = Math.PI / 2; k.add(r); r.userData.fly = 0;
        k.tapIt(r, () => { if (r.userData.fly) return; r.userData.fly = .001; k.Sound.whoosh(); k.say(['⚪ The round rock goes in the round hole!', '⬜ The square rock goes in the square hole!', '🔺 The pointy triangle rock goes in the triangle hole!'][i], true); k.disc('moonshapes', '🔷 Match each moon rock to its shape!'); }); return { r, home, dx }; });
      k.G.interact.push({ x: sx, y: 0, layer: 'space', disc: 'moonshapes', run: () => { const q = rocks.find(q => !q.r.userData.fly); if (q) q.r.userData.tap(); }, hintY: 2.2 });
      k.U.push(dt => { for (const q of rocks) { const f = q.r.userData; if (!f.fly) continue; f.fly += dt; const kk = Math.min(1, f.fly / .8); q.r.position.set(q.home.x + (sx + q.dx - q.home.x) * kk, q.home.y + Math.sin(kk * Math.PI) * 2.4 + (1.05 - q.home.y) * kk, q.home.z + (-3.2 - q.home.z) * kk); q.r.rotation.x = Math.PI / 2 * (1 - kk);
        if (kk >= 1 && !f.done) { f.done = 1; sorted++; k.Sound.tone(700 + sorted * 120, .15, 'sine', .05, 1.2); k.api.burst && k.api.burst(sx + q.dx, 1.4, -3.2, ['#ffd23f', '#ffffff'], 8, 2); if (sorted === 3) { k.Sound.chime(); k.say('🎉 Every rock in its matching hole! Well done!', true); setTimeout(() => { sorted = 0; for (const p of rocks) { p.r.userData.fly = 0; p.r.userData.done = 0; p.r.position.copy(p.home); p.r.rotation.x = Math.PI / 2; } }, 3500); } } } });
      // the moon buggy: tap it and it drives off across the dust and back (astronauts really drove buggies on the Moon)
      const bug = new THREE.Group(); bug.position.set(X + 84, 0, -2); k.add(bug); const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, .3, 1.4), toy('#d9d9e2', { m: .4, r: .4 })); base.position.y = .7; bug.add(base); const seat = new THREE.Mesh(new THREE.BoxGeometry(.6, .6, 1), toy('#5a82f0')); seat.position.set(-.3, 1.1, 0); bug.add(seat);
      const wh = []; for (const [x, z] of [[-.85, -.75], [.85, -.75], [-.85, .75], [.85, .75]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .3, 16), toy('#3a3a48', { r: .9 })); w.rotation.x = Math.PI / 2; w.position.set(x, .42, z); bug.add(w); wh.push(w); }
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 6), toy('#ffffff')); ant.position.set(.9, 1.4, .5); bug.add(ant); let drive = 0;
      k.tapIt(bug, () => { if (drive) return; drive = .001; k.Sound.tone(300, .3, 'square', .03, 1.2); k.fact('🚙 Vroom! Astronauts really drove a moon buggy like this on the Moon!', 'moonbuggy'); }, X + 84, 'moonbuggy');
      k.U.push(dt => { if (!drive) return; drive += dt; const kk = drive < 4 ? drive / 4 : drive < 8 ? 1 - (drive - 4) / 4 : 0; bug.position.x = X + 84 + Math.sin(kk * Math.PI / 2) * 14; bug.rotation.y = drive < 4 ? 0 : Math.PI; for (const w of wh) w.rotation.y += dt * 4; if (Math.random() < dt * 8) k.api.burst && k.api.burst(bug.position.x - 1, .3, -2, ['#c9c9d4', '#e4e4ee'], 2, 1.2); if (drive > 8) { drive = 0; bug.rotation.y = 0; bug.position.x = X + 84; } });
      k.placeAlien(X + 34, -2.2, 5); k.placeAlien(X + 96, -2.4, 6);
      k.rocketSign(X + 4);
    },
  ],
};

// ---------- 🔴 MARS: canyon country; the explorer station ----------
const mars = {
  all(k) { populate(k, [['dusty', 40, -2.6], ['dunehop', 70, -2.8], ['rubypup', 95, -3]]); }, // (build 108) Mars friends and pets near the landing (planet-life.js)
  sections: [
    // ----- area 2: CANYON COUNTRY -----
    [k => { const X = k.s0;
      // two tall flat-topped rocks (mesas) with big steps, and a deep canyon between them
      const STEPS = [[X + 9, X + 11, 1.5], [X + 10.2, X + 12, 3], [X + 11.2, X + 13, 4.5], [X + 12, X + 20, 6]];
      for (const [a, b, y] of STEPS) k.plat(a, b, y, { step: true, stepMax: 1.6, z: -1.9 }); /* (build 126: just behind her path, she steps back onto them) */
      k.plat(X + 30, X + 38, 7.2, { z: -1.9 });
      marsCanyonRocks(k, [[X + 16, 8, 6, -3.6, 4, '#b8573a'], [X + 34, 8, 7.2, -3.6, 4, '#b8573a']], [...STEPS.map(([a, b, y]) => [(a + b) / 2, b - a, y, -1.95, 1.6, '#c8653f']), [X + 34, 8, 7.2, -1.95, 1.6, '#c8653f']]); // (gfx: the same boxes, one shaded mesh)
      marsCanyonTramp(k); // (build 86) the canyon trampoline
      marsBounceRace(k); // (build 89) the bounce race
      const flag = k.sbox(X + 19, 6, -1.4, .08, 1.8, .08, '#ffffff'); const cloth = k.sbox(X + 19.5, 7.2, -1.4, .9, .55, .04, '#2fa8ff'); let viewed = false;
      k.U.push((dt, t) => { cloth.rotation.y = Math.sin(t * 2) * .2; const P = k.P; if (!viewed && P.layer === 'space' && P.y > 5.8 && P.x > X + 12 && P.x < X + 20) { viewed = true; k.Sound.chime(); k.fact('🏜️ What a view! Mars has a giant canyon called Valles Marineris. It is much, much bigger than the Grand Canyon on Earth!', 'marscanyon'); } });
      k.G.interact.push({ x: X + 9, y: 0, layer: 'space', disc: 'marscanyon', run: () => k.say('🧗 Climb the big red steps to the top of the rock!', true), hintY: 2.2 });
      // rocks to look at: each kind says what it is
      const KINDS = [['#b2462a', '🔴 A red rock: Mars is red because its dust has rust in it!'], ['#d8a070', '🟤 A stripy rock: it was made in layers, a long, long time ago.'], ['#3a3a48', '⚫ A dark rock from an old volcano.'], ['#e8e8ec', '⚪ A white rock with ice inside! Mars has ice under the ground.'], ['#c08a5a', '🟠 A bumpy rock, round from rolling in old rivers. Mars had rivers long ago!']]; let seen = 0;
      KINDS.forEach(([c, msg], i) => { const r = k.sball(X + 44 + i * 3.2, .3, -1.4 - (i % 2) * .7, .42, .32, .38, c, { r: .85 }); if (i === 1) { for (let j = 0; j < 3; j++) k.sbox(X + 44 + i * 3.2, .14 + j * .16, -1.4 - (i % 2) * .7 + .36, .7, .05, .04, '#f0c898'); }
        k.tapIt(r, () => { r.userData.hop = .5; seen = Math.min(5, seen + 1); k.Sound.tone(420 + i * 90, .15, 'triangle', .05, 1.2); k.say(`🔍 ${msg}`, true); k.disc('marsrocks', '🔍 Tap the rocks to find out about them!'); }, i === 0 ? X + 44 : null, i === 0 ? 'marsrocks' : null);
        k.U.push(dt => { r.userData.hop = Math.max(0, (r.userData.hop || 0) - dt); r.position.y = .3 + Math.sin(r.userData.hop * Math.PI * 2) * r.userData.hop * .8; }); });
      // the ice cave
      const cvX = X + 66; rockMounds(k, [[cvX, -.5, -4.8, 5.5, 4.4, 3, '#a8442a'], [cvX, 0, -2.4, 2, 2.1, .6, '#2a1410', { flat: true }]], { light: '#ffd0a0', dark: '#4a1a10' }); // (gfx: the cave hill and its mouth, one matte shaded mesh; they were 2 glossy balls)
      const ice = [0, 1, 2].map(i => { const b = new THREE.Mesh(new THREE.BoxGeometry(.7, .7, .7), toy('#cfefff', { r: .2, cc: .9, em: '#9fe6ff', ei: .2 })); b.position.set(cvX - .9 + i * .9, .45 + (i === 1 ? .4 : 0), -2); b.rotation.y = i * .6; k.add(b); return b; });
      k.tapIt(ice[1], () => { for (const b of ice) b.userData.glow = 1.5; k.Sound.twinkle(); k.fact('🧊 Ice in a Mars cave! Real Mars has lots of ice hiding under the ground and at its poles.', 'marsice'); }, cvX, 'marsice'); for (const b of [ice[0], ice[2]]) k.tapIt(b, () => ice[1].userData.tap && ice[1].userData.tap());
      k.U.push((dt, t) => { for (const b of ice) { b.userData.glow = Math.max(0, (b.userData.glow || 0) - dt); b.material.emissiveIntensity = .2 + b.userData.glow * .8 + Math.sin(t * 2 + b.position.x) * .05; } });
      // the blue sunset: tap the setting sun, and the sky around it turns blue (true on Mars!)
      const sun = k.sball(X + 86, 9, -40, 3, 3, 3, '#fff3d0', { em: '#ffe9a8', ei: 1 }); let dusk = 0;
      k.tapIt(sun, () => { dusk = 6; k.Sound.chime(); k.fact('🌅 On Mars the sunset looks BLUE, not orange! The red dust makes the sky look blue near the Sun.', 'marssunset'); });
      k.G.interact.push({ x: X + 86, y: 0, layer: 'space', disc: 'marssunset', run: () => sun.userData.tap && sun.userData.tap(), hintY: 2.4 });
      const red = new THREE.Color('#b8794a'), blue = new THREE.Color('#5f7fb8'), tmp = new THREE.Color();
      k.U.push(dt => { if (dusk <= 0) return; dusk = Math.max(0, dusk - dt); const a = Math.min(1, Math.min(dusk, 6 - dusk) / 1.2); tmp.copy(red).lerp(blue, a); k.setSkyColor(tmp); sun.position.y = 9 - a * 3; });
      k.placeAlien(X + 26, -2, 3); k.placeAlien(X + 76, -2.4, 4); populate(k, [['pebbleturtle', 128, -3.4], ['drummer', 178, -3], ['emberbug', 205, -2.6]]); // (build 108: planet-relative)
    }, k => { k.climbPark = marsClimbParkSteps(k, k.s0); k.climbPark.next(); }, ...Array(3).fill(k => k.climbPark.next()), k => { while (!k.climbPark.next().done); // (build 71: the climbing wall you climb yourself, and the trampoline park; was marsClimbWall) (mobile review: in five parts, one per frame)
      k.rocketSign(k.s0 + 4);
    }],
    // ----- area 3: THE EXPLORER STATION (pretend) -----
    [k => { const X = k.s0;
      // a pretend Mars base: domes, a door that opens, and a greenhouse where plants grow
      k.sball(X + 18, 0, -6, 4, 3.4, 4, '#f4f4f8', { r: .3, cc: .8 }); k.sball(X + 27, 0, -6.4, 3, 2.6, 3, '#f4f4f8', { r: .3, cc: .8 }); k.sbox(X + 22.5, 0, -6.2, 5, 1.6, 1.6, '#e0e0ea', { r: .4 });
      const door = k.sbox(X + 18, 0, -2.5, 1.6, 2.2, .2, '#ff8a3c', { r: .4 }); let open = 0;
      k.tapIt(door, () => { open = 3; k.Sound.tone(300, .2, 'sine', .04, 1.6); k.Sound.tone(500, .2, 'sine', .04, 1.6, .2); k.fact('🏠 Pssh! The door opens. This is a pretend Mars base: one day people might live on Mars in homes like this!', 'marsbase'); }, X + 18, 'marsbase');
      k.U.push(dt => { open = Math.max(0, open - dt); door.position.y = Math.min(1, open) * 2.1; });
      const pots = [0, 1, 2].map(i => { const x = X + 32 + i * 2.4; k.sbox(x, 0, -2.4, 1, .7, 1, '#c8653f', { r: .7 }); const leaf = k.sball(x, .7, -2.4, .2, .2, .2, '#4fbf5a', { r: .7 }); const tom = k.sball(x + .25, 1.2, -2.2, .17, .17, .17, '#ff4a3a', { r: .4 }); tom.visible = false; return { x, leaf, tom, g: 0 }; });
      const grow = q => { q.g = q.g >= 3 ? 0 : q.g + 1; q.leaf.scale.set(.2 + q.g * .22, .2 + q.g * .35, .2 + q.g * .22); q.leaf.position.y = .7 + q.g * .3; q.tom.visible = q.g === 3; q.tom.position.y = .9 + q.g * .35; k.Sound.tone(400 + q.g * 120, .15, 'sine', .05, 1.2);
        k.say(q.g === 0 ? '🌱 Plant a new seed!' : q.g === 3 ? '🍅 A tomato! Plants could grow in a greenhouse on Mars one day.' : '🌱 It grows!', true); k.disc('marsgarden', '🌱 Tap the pots to grow plants on Mars!'); };
      pots.forEach(q => k.tapIt(q.leaf, () => grow(q))); k.G.interact.push({ x: X + 34.4, y: 0, layer: 'space', disc: 'marsgarden', run: () => grow(pots.find(q => q.g < 3) || pots[0]), hintY: 2.2 });
      // the little Mars helicopter (a real one flew on Mars!): tap and it flies up and around
      const heli = new THREE.Group(); heli.position.set(X + 48, 0, -2.2); k.add(heli); const hb = new THREE.Mesh(new THREE.BoxGeometry(.6, .5, .6), toy('#d9d9e2', { m: .4 })); hb.position.y = .55; heli.add(hb);
      for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .6, 6), toy('#9a9aa6')); leg.position.set(s * .3, .2, 0); leg.rotation.z = s * .4; heli.add(leg); }
      const rot = [1.2, 1.5].map(y => { const b = new THREE.Mesh(new THREE.BoxGeometry(2, .04, .16), toy('#3a3a48')); b.position.y = y; heli.add(b); return b; }); let fly = 0;
      k.tapIt(heli, () => { if (fly) return; fly = .001; k.Sound.noise ? k.Sound.noise(1.6, 400, 900, .03) : k.Sound.whoosh(); k.fact('🚁 Whirr! A real little helicopter called Ingenuity flew on Mars!', 'marsheli'); }, X + 48, 'marsheli');
      k.U.push(dt => { rot[0].rotation.y += dt * (fly ? 40 : 2); rot[1].rotation.y -= dt * (fly ? 40 : 2); if (!fly) return; fly += dt; const kk = Math.min(1, fly / 6); heli.position.y = Math.sin(kk * Math.PI) * 5; heli.position.x = X + 48 + Math.sin(kk * Math.PI * 2) * 3; if (fly > 6) { fly = 0; heli.position.set(X + 48, 0, -2.2); } });
      // Mars's two little moons, Phobos and Deimos: count them
      const pm = [[X + 60, 16, '#9a8a7a', 1.4], [X + 78, 21, '#b8a898', .9]].map(([x, y, c, r]) => k.sball(x, y, -30, r * 1.3, r, r, c, { r: .9 })); let cnt = 0;
      pm.forEach((m, i) => k.tapIt(m, () => { cnt = cnt % 2 + 1; k.Sound.tone(500 + cnt * 150, .15, 'sine', .05, 1.2); k.say(cnt === 2 ? '🌑 Two! Mars has two little moons, Phobos and Deimos. They look like potatoes!' : '🌑 One!', true); k.disc('marsmoons'); }));
      k.G.interact.push({ x: X + 66, y: 0, layer: 'space', disc: 'marsmoons', run: () => pm[cnt % 2].userData.tap && pm[cnt % 2].userData.tap(), hintY: 2.2 });
      // a long rover track to follow: tap the flags in a row and the rover beeps at each one
      const flags = [0, 1, 2, 3].map(i => { const x = X + 84 + i * 5; k.sbox(x, 0, -1.6, .06, 1.4, .06, '#ffffff'); const f = k.sbox(x + .3, 1.1, -1.6, .55, .35, .03, ['#ff4f6a', '#ffd23f', '#3cc46e', '#2fa8ff'][i]); return f; }); let nextF = 0;
      flags.forEach((f, i) => k.tapIt(f, () => { if (i !== nextF) { k.say(`🚩 Find the ${['red', 'yellow', 'green', 'blue'][nextF]} flag first!`, true); return; } nextF = (nextF + 1) % 4; k.Sound.tone(600 + i * 120, .12, 'square', .03, 1.2); f.userData.wave = 1; k.say(nextF === 0 ? '🎉 All four flags! Great exploring!' : `🚩 ${['Red', 'Yellow', 'Green', 'Blue'][i]}!`, true); k.disc('marsflags', '🚩 Tap the flags in a row: red, yellow, green, blue!'); }));
      k.G.interact.push({ x: X + 84, y: 0, layer: 'space', disc: 'marsflags', run: () => flags[nextF].userData.tap && flags[nextF].userData.tap(), hintY: 2.2 });
      k.U.push((dt, t) => { for (const f of flags) { f.userData.wave = Math.max(0, (f.userData.wave || 0) - dt); f.rotation.y = Math.sin(t * 3 + f.position.x) * .15 + f.userData.wave * Math.sin(t * 20); } });
      k.placeAlien(X + 40, -2.4, 5); k.placeAlien(X + 102, -2, 6); populate(k, [['marsmoth', 250, -3.2], ['crystalkid', 282, -3], ['sandsnake', 300, -3.4]]); // (build 108)
    }, k => { marsZipWall(k); // (build 92) the rainbow wall and zip line (mobile review: its own part)
      k.rocketSign(k.s0 + 4);
    }],
  ],
};


// ---------- (build 66) 🏰 PLUTO: SUPER BOUNCY BOUNCE CASTLES ----------
// Three inflatable castles, each bouncier than the last. Walk onto the floor and you bounce on your own, over and over;
// with Pluto's tiny gravity the bounces go very high (about 6 m, 11 m and 18 m) and you float down slowly.
// Walk off the edge to stop. Each castle's walls, towers and flags are one mesh; its floor squashes when you land.
function bounceCastle(k, cx, w, cols, v, big) {
  const b = makeBatch(), box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.SphereGeometry(1, 16, 12), cyl = new THREE.CylinderGeometry(1, 1, 1, 16), cone = new THREE.ConeGeometry(1, 1, 16);
  const d = 4.2, z = -2.6, H = big ? 3.4 : 2.6, h = w / 2;
  b.put(box, cx, .22, z, cols[0], [w + .6, .44, d + .6]);                                                   // the puffy base
  b.put(box, cx, .44 + H / 2, z - d / 2, cols[1], [w, H, .5]);                                              // back wall
  for (const s of [-1, 1]) b.put(box, cx + s * h, .44 + H * .32, z, cols[1], [.5, H * .64, d]);            // low side walls
  for (let i = 0; i < Math.round(w / 1.2); i++) b.put(ball, cx - h + .6 + i * 1.2, .44 + H, z - d / 2, i % 2 ? cols[2] : cols[3], [.38, .32, .32]); // puffy battlements
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const tx = cx + sx * h, tz = z + sz * d / 2, th = H + 1.4;
    b.put(cyl, tx, .44 + th / 2, tz, cols[sz < 0 ? 2 : 3], [.6, th, .6]); b.put(cone, tx, .44 + th + .55, tz, cols[0], [.75, 1.1, .75]); b.put(ball, tx, .44 + th + 1.2, tz, '#ffffff', .16);
    b.put(box, tx + .35, .44 + th + .85, tz, cols[2], [.5, .3, .04]); }                                   // little flags
  b.put(box, cx, .44 + H + .9, z - d / 2, cols[3], [1.6, 1, .5]); b.put(ball, cx, .44 + H + 1.5, z - d / 2, cols[2], [.5, .45, .45]); // the middle gable
  const m = b.mesh(shinyMat()); m.castShadow = true; k.add(m);
  const floor = k.sbox(cx, .3, z + .1, w - .4, .18, d - .4, cols[2], { r: .35, cc: .6 });                 // the bouncy floor (squashes)
  let squash = 0, n = 0;
  k.U.push(dt => { squash = Math.max(0, squash - dt * 3); floor.scale.y = .18 * (1 - Math.sin(squash * Math.PI) * .6); });
  k.plat(cx - h + .1, cx + h - .1, .48, { z: -1.2, step: true, stepMax: .6, pad: true, bounce: v, onLand: () => { squash = 1; n++; if (n === 1) k.fact('🏰 Boing! On Pluto you bounce super high, because Pluto\'s gravity is so tiny!', 'plutobounce'); if (n % 5 === 0) k.say(`🏰 ${n} bounces! Wheee!`); } });
  k.tapIt(m, () => k.fact('🏰 Hop on the bouncy floor and bounce!', 'plutocastle'), cx, big ? 'plutocastle' : null);
}
const pluto = {
  all(k) { populate(k, [['frostfluff', 12, -2.8], ['snowballkid', 24, -2.6], ['heartling', 34, -3.4], ['heartbun', 58, -3], ['charondot', 72, -2.8], ['snowpup', 86, -3], ['icehamster', 100, -2.8], ['icesquirrel', 290, -3], ['babyyak', 296, -3] /* (build 252: were 316 and 326, on the hide-and-seek mounds and the surprise room, where they took the 🐾) */]); }, // (build 116) Pluto friends and pets (planet-life.js); none on the ice-slide plain (+37 to +51)
  sections: [
    // ----- area 2: THE BOUNCE CASTLE PARK -----
    [k => bounceCastle(k, k.s0 + 22, 7, ['#ff9fd2', '#ff6fae', '#fff3a6', '#c9a6ff'], 4.3), // (mobile review: in parts, one per frame)
      k => bounceCastle(k, k.s0 + 46, 9, ['#9fd8ff', '#5aa8ff', '#fff3a6', '#ffb35c'], 5.8),
      k => bounceCastle(k, k.s0 + 74, 12, ['#ffd23f', '#ff6fae', '#7fe0a0', '#5aa8ff'], 7.4, true),
      k => plutoMatchGame(k), // (build 78) the puffy picture-matching game
      k => { plutoSquishMaze(k); // (build 100) the puffy squish maze (where the rainbow tower would stand)
      // plutoRainbowTower(k); // (build 92: written and tested, but 7-15% slower where it is in view on desktop; off until it is lighter)
      k.rocketSign(k.s0 + 4); }],
    // ----- area 3: the icy plains beyond (sparkling ice spires, and the way back to the rocket) -----
    [k => { const X = k.s0;
      for (let i = 0; i < 7; i++) { const x = X + 14 + i * 13 + (i % 2) * 3, hh = 2.5 + (i * 7 % 5); k.sball(x, hh * .45, -6 - (i % 3) * 3, .7, hh, .7, i % 2 ? '#dcecff' : '#bcd4f2', { r: .2, cc: .8 }); } },
      k => { k.inflPark = plutoInflatableParkSteps(k); k.inflPark.next(); }, ...Array(4).fill(k => k.inflPark.next()), k => { while (!k.inflPark.next().done); /* (build 71) the giant inflatable park (mobile review: in six parts, one per frame) */ k.rocketSign(k.s0 + 4); }],
  ],
};

// ---------- (build 66) 🪐 JUPITER: A PLAYGROUND and the SUPER-DUPER TALL CRAZY SLIDE ----------
// Jupiter's gravity is strong (you can only hop a little), so everything here works by tapping: swings that go higher
// and higher, a merry-go-round, a seesaw with a teddy, a rocket spring-rider; and a 30 m tower with a glass lift up to a
// see-through rainbow slide that spirals three times round the tower, then drops, corkscrews and wiggles down to the path.
function jupiterRide(k, type, step, done, o = {}) { // a ride the planet drives itself (main.js just pauses walking while P.ride is set)
  const P = k.P, R = quitter({ type, t: 0, noExit: o.noExit ?? type === 'jlift' }); P.ride = R; P.vx = P.vy = 0;
  const f = dt => { if (P.ride !== R) return true; R.t += dt; if (R.quit || step(R, dt)) { if (P.ride === R) { P.ride = null; P.vy = 0; P.grounded = true; } done && done(R); return true; } };
  k.U.push((dt) => { if (R.over) return; if (f(dt)) R.over = true; });
}
function jupiterPlayground(k, X) {
  const P = k.P, near = x => P.layer === 'space' && !P.ride && Math.abs(P.x - x) < 7;
  // the swing set: two swings on a frame; tap one and you swing higher and higher (about 10 s)
  { const sx = X + 18, b = makeBatch(), cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
    for (const s of [-1, 1]) for (const z of [-.9, .9]) b.put(cyl, sx + s * 2.6 - s * .55, 1.6, -3 + z, '#ff6fae', [.09, 3.4, .09], [0, 0, s * .17]);
    b.put(cyl, sx, 3.2, -3, '#ffd23f', [.1, 5.6, .1], [0, 0, Math.PI / 2]); const fm = b.mesh(shinyMat()); fm.castShadow = true; k.add(fm);
    for (const dx of [-1.2, 1.2]) { const piv = new THREE.Group(); piv.position.set(sx + dx, 3.2, -3); k.add(piv); const sb = makeBatch();
      for (const z of [-.28, .28]) sb.put(cyl, 0, -1.3, z, '#c9c9d4', [.025, 2.6, .025]); sb.put(new THREE.BoxGeometry(1, 1, 1), 0, -2.6, 0, dx < 0 ? '#5aa8ff' : '#7fe0a0', [.8, .1, .62]); piv.add(sb.mesh(shinyMat()));
      const go = () => { if (!near(sx + dx)) return; k.fact('🛝 Whee! Swinging on Jupiter!', 'jupiterswing'); k.Sound.giggle && k.Sound.giggle();
        jupiterRide(k, 'jswing', (R, dt) => { const a = Math.min(.95, .15 + R.t * .12) * Math.sin(R.t * 2.1) * (R.t > 9 ? Math.max(0, 1 - (R.t - 9)) : 1); piv.rotation.z = a; P.x = piv.position.x + Math.sin(a) * 2.55; P.y = 3.2 - Math.cos(a) * 2.55 - .35; P.z = -3; P.facing = Math.cos(R.t * 2.1) >= 0 ? 1 : -1; return R.t > 10; }, () => { piv.rotation.z = 0; P.y = 0; P.z = 0; }); };
      k.tapIt(piv, go, sx + dx, dx < 0 ? 'jupiterswing' : null); } }
  // the merry-go-round: tap it and ride round and round
  { const mx = X + 34, g = new THREE.Group(); g.position.set(mx, 0, -3.2); k.add(g); const b = makeBatch(), cyl = new THREE.CylinderGeometry(1, 1, 1, 24);
    b.put(cyl, 0, .25, 0, '#ffd23f', [2.4, .16, 2.4]); for (let i = 0; i < 6; i++) b.put(new THREE.BoxGeometry(1, 1, 1), 0, .34, 0, ['#ff6fae', '#5aa8ff', '#7fe0a0'][i % 3], [4.6, .03, .5], [0, i * Math.PI / 6, 0]);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.put(cyl, Math.cos(a) * 1.8, .9, Math.sin(a) * 1.8, '#ffffff', [.06, 1.2, .06]); } b.put(cyl, 0, 1.4, 0, '#ff6fae', [.12, 2.2, .12]); b.put(new THREE.SphereGeometry(1, 16, 10), 0, 2.6, 0, '#ffd23f', .3);
    g.add(b.mesh(shinyMat())); let spin = .3; k.U.push(dt => { g.rotation.y += spin * dt; spin = Math.max(.3, spin - dt * .4); });
    const go = () => { if (!near(mx)) return; spin = 3; k.fact('🎠 Round and round on the merry-go-round!', 'jupiterspin');
      jupiterRide(k, 'jspin', R => { const a = g.rotation.y + .6; P.x = mx + Math.cos(a) * 1.9; P.z = -3.2 - Math.sin(a) * 1.9; P.y = .4; P.facing = Math.sin(a) > 0 ? 1 : -1; spin = Math.max(spin, 2.4); return R.t > 8; }, () => { P.z = 0; P.y = 0; P.x = mx + 2.6; }); };
    k.tapIt(g, go, mx, 'jupiterspin'); }
  // the seesaw, with a teddy on one end: tap it and it rocks
  { const sx2 = X + 48, base = k.sbox(sx2, 0, -2.6, .5, .7, .5, '#ff6fae', { r: .4 }); const pivot = new THREE.Group(); pivot.position.set(sx2, .75, -2.6); k.add(pivot);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(5, .16, .5), toy('#5aa8ff', { r: .4, cc: .5 })); pivot.add(plank); const teddy = new THREE.Mesh(new THREE.SphereGeometry(.35, 14, 10), toy('#b98a5a', { r: .8 })); teddy.position.set(2.2, .4, 0); pivot.add(teddy);
    let rock = 0; k.U.push((dt, t) => { rock = Math.max(0, rock - dt * .25); pivot.rotation.z = Math.sin(t * 3) * .28 * Math.min(1, rock); });
    k.tapIt(pivot, () => { rock = 2.5; k.Sound.boing && k.Sound.boing(); k.fact('🪅 Up and down! The teddy loves the seesaw!', 'jupiterseesaw'); }, sx2, 'jupiterseesaw'); }
  // a rocket spring-rider: tap it and it wobbles
  { const rx = X + 58, g = new THREE.Group(); g.position.set(rx, 0, -2.4); k.add(g); const b = makeBatch();
    b.put(new THREE.CylinderGeometry(.12, .12, .8, 10), 0, .4, 0, '#c9c9d4'); b.put(new THREE.CylinderGeometry(.35, .45, 1.3, 16), 0, 1.4, 0, '#ffffff'); b.put(new THREE.ConeGeometry(.35, .6, 16), 0, 2.35, 0, '#ff4f6a'); for (const s of [-1, 1]) b.put(new THREE.BoxGeometry(.08, .5, .4), s * .4, 1, 0, '#5aa8ff');
    g.add(b.mesh(shinyMat())); let wob = 0; k.U.push((dt, t) => { wob = Math.max(0, wob - dt * .5); g.rotation.z = Math.sin(t * 9) * .2 * wob; });
    k.tapIt(g, () => { wob = 1.5; k.Sound.boing && k.Sound.boing(); k.fact('🚀 Boing boing! A wobbly rocket ride!', 'jupiterrider'); }, rx, 'jupiterrider'); }
}
function jupiterSuperSlide(k, X) {
  const P = k.P, tx = X + 14, TOP = 30, V3 = (x, y, z) => new THREE.Vector3(x, y, z), pts = [];
  // three turns round the tower, then wild drops, a corkscrew and S-bends down to the path
  for (let i = 0; i <= 36; i++) { const a = Math.PI / 2 + i / 36 * Math.PI * 6, r = 4.2; pts.push(V3(tx + Math.cos(a) * r, TOP - .6 - i / 36 * 14, -6 + Math.sin(a) * r)); }
  for (const p of [[tx + 10, 14, -8], [tx + 16, 9, -10], [tx + 22, 13, -10.5], [tx + 28, 6, -9], [tx + 34, 10, -6.5], [tx + 40, 5, -8.5], [tx + 44, 7, -11], [tx + 46, 9, -8], [tx + 44, 7.5, -5.5], [tx + 48, 5, -4],
    [tx + 56, 4.5, -7], [tx + 62, 6, -10], [tx + 70, 3.5, -8], [tx + 76, 4.2, -4.5], [tx + 82, 2, -3], [tx + 86, 1, -2], [tx + 89, .7, -1.5]]) pts.push(V3(...p));
  const path = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .35);
  // (build 70: an open rainbow half-pipe with the shared material, instead of a see-through clearcoat tube: much cheaper to draw, no extra shader)
  const tube = new THREE.Mesh(halfPipe(path, 300, .9, ['#ff4f6a', '#ff9a2e', '#ffd23f', '#7fe0a0', '#5aa8ff', '#9b6cff', '#ff6fae'], 14), shinyMat()); tube.castShadow = true; k.add(tube);
  // posts under the slide and the tower itself (one mesh), a glass lift tube, the lift car
  const b = makeBatch(), cyl = new THREE.CylinderGeometry(1, 1, 1, 12);
  for (let u = .02; u < .98; u += .025) { const p = path.getPointAt(u); if (p.y > 1.6 && Math.hypot(p.x - tx, p.z + 6) > 3) b.put(cyl, p.x, (p.y - .9) / 2, p.z, '#ffd23f', [.12, p.y - .9, .12]); }
  for (let i = 0; i < 10; i++) b.put(cyl, tx, i * 3 + 1.5, -6, i % 2 ? '#ffffff' : '#ff6fae', [1.6, 3, 1.6]);
  b.put(cyl, tx, TOP + .15, -6, '#ffd23f', [2.6, .3, 2.6]); b.put(new THREE.ConeGeometry(1, 1, 20), tx, TOP + 2.4, -6, '#9b6cff', [2.4, 2.6, 2.4]); b.put(new THREE.SphereGeometry(1, 14, 10), tx, TOP + 3.9, -6, '#ffd23f', .35);
  for (const s of [-1, 1]) b.put(cyl, tx + s * .9, TOP + .9, -6 + 1.2, '#ffffff', [.06, 1.5, .06]);
  const tw = b.mesh(shinyMat()); tw.castShadow = true; k.add(tw);
  const glass = new THREE.Mesh(painted(new THREE.CylinderGeometry(1, 1, TOP + 1, 20, 1, true), '#cfefff'), seeThrough(.25)); glass.position.set(tx - 2.4, (TOP + 1) / 2, -2.6); k.add(glass);
  const car = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .25, 20), toy('#5aa8ff', { r: .3, cc: .8 })); car.position.set(tx - 2.4, .12, -2.6); k.add(car);
  const go = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - tx) > 9) return; k.fact('🛝 Up, up, up to the top of the super slide!', 'jupiterslide'); P.x = tx - 2.4; P.z = -2.6;
    jupiterRide(k, 'jlift', (R, dt) => { car.position.y = Math.min(TOP, car.position.y + dt * 5); P.y = car.position.y + .15; P.x = tx - 2.4; P.z = -2.6; if (R.t % .5 < dt) k.Sound.tone(300 + car.position.y * 15, .06, 'sine', .03, 1); return car.position.y >= TOP; },
      () => { k.say('🛝 Here we go! Wheeeee!', true); k.G.startSlide(path, { vmax: 13, acc: 6 }); setTimeout(() => { car.position.y = .12; }, 1500); }); };
  k.tapIt(tw, go, tx, 'jupiterslide'); k.tapIt(car, go); k.tapIt(glass, go);
  return path;
}
const jupiter = {
  all(k) { populate(k, [['balloonpup', 12, -2.8], ['zappy', 27, -2.6], ['cloudcub', 42, -3], ['swirly', 57, -3.2], ['jellyfloat', 72, -2.8], ['bigpuff', 87, -3.6], ['thunderchick', 102, -3], ['windkite', 316, -3], ['windbunny', 326, -2.8]]); }, // (build 112) Jupiter friends and pets (planet-life.js); its busy sky playground has none, to keep it light
  sections: [
    [k => jupiterPlayground(k, k.s0), k => { jupiterSkyArea2(k); k.rocketSign(k.s0 + 1); }],   // area 2: the playground + (build 70) the Sky Playground's towers, islands and games
    [k => jupiterSuperSlide(k, k.s0), k => { jupiterSkyArea3(k); k.rocketSign(k.s0 + 104); }],  // area 3: the super slide + (build 70) the Floaty Bubble, the Sky Lookout and its slides
  ],
};

// ---------- (build 67) 🧊 URANUS: an ICE CASTLE and an ICE SKATING RINK ----------
const ICE_SLIDE_MAT = () => new THREE.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .55, roughness: .08, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
function uranusIceCastle(k, cx) {
  const P = k.P, b = makeBatch(), box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), cone = new THREE.ConeGeometry(1, 1, 18), ice = '#bfe6ff', pale = '#e8f6ff', deep = '#7fbde8';
  b.put(box, cx, 3, -6, ice, [16, 6, .9]);                                                       // the back wall
  for (const s of [-1, 1]) { b.put(cyl, cx + s * 8, 4.5, -5.6, pale, [1.3, 9, 1.3]); b.put(cone, cx + s * 8, 10.2, -5.6, deep, [1.6, 2.4, 1.6]); b.put(new THREE.OctahedronGeometry(1), cx + s * 8, 11.8, -5.6, '#ffffff', .3); }
  b.put(cyl, cx, 5.5, -6.3, pale, [1.7, 11, 1.7]); b.put(cone, cx, 12.4, -6.3, deep, [2, 2.8, 2]); b.put(new THREE.OctahedronGeometry(1), cx, 14.3, -6.3, '#ffffff', .45);
  b.put(box, cx, 1.6, -5.5, '#3f6f9e', [2.6, 3.2, .2]); b.put(new THREE.CylinderGeometry(1.3, 1.3, .2, 20, 1, false, 0, Math.PI), cx, 3.2, -5.5, '#3f6f9e', 1, [Math.PI / 2, 0, Math.PI / 2]); // the gate
  for (let i = 0; i < 12; i++) { const x = cx - 7 + i * 1.27; b.put(box, x, 6.35, -6, pale, [.7, .7, 1]); b.put(cone, x + .6, 5.6, -5.45, '#ffffff', [.12, .7, .12], [Math.PI, 0, 0]); } // battlements and icicles
  for (const x of [cx - 4.5, cx + 4.5]) for (const y of [2.2, 4.4]) b.put(box, x, y, -5.5, '#9fd8ff', [1.2, 1.2, .1]);  // frosty windows
  // stairs up on the left and a long rampart along the front, with an ice slide down on the right
  const steps = [[cx - 12, 1.2], [cx - 10.8, 2.4], [cx - 9.6, 3.6], [cx - 8.4, 4.8]];
  for (const [x, h] of steps) { b.put(box, x, h / 2, -1.6, i2c(h), [1.2, h, 1.6]); k.plat(x - .6, x + .6, h, { z: -1.2, step: true, stepMax: 1.3 }); }
  b.put(box, cx, 4.65, -1.6, pale, [15.2, .3, 1.6]); k.plat(cx - 7.6, cx + 7.6, 4.8, { z: -1.2 });
  for (let x = cx - 7.5; x <= cx + 7.5; x += 1.5) b.put(cyl, x, 4.8 + .45, -2.3, '#ffffff', [.06, .9, .06]); b.put(box, cx, 5.7, -2.3, ice, [15.2, .1, .1]);
  for (let x = cx - 6; x <= cx + 6; x += 4) b.put(cyl, x, 2.3, -1.6, pale, [.25, 4.6, .25]);
  const m = b.mesh(shinyMat()); m.castShadow = true; k.add(m);
  function i2c(h) { return ['#dff4ff', '#cfeeff', '#bfe6ff', '#afdcff'][Math.round(h / 1.2) - 1] || ice; }
  const path = new THREE.CatmullRomCurve3([[cx + 7.6, 5.4, -1.4], [cx + 10, 4.6, -1.6], [cx + 12.5, 2.8, -2.6], [cx + 13.5, 1.6, -4.4], [cx + 15.5, 1, -4.2], [cx + 17, .7, -2], [cx + 18.5, .6, -.6]].map(p => new THREE.Vector3(...p)), false, 'catmullrom', .4);
  const geo = new THREE.TubeGeometry(path, 90, .85, 14, false); { const cols = [], c = new THREE.Color(); for (let i = 0; i <= 90; i++) { c.set(i % 18 < 9 ? '#bfe6ff' : '#ffffff'); for (let j = 0; j < 15; j++) cols.push(c.r, c.g, c.b); } geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); }
  const tube = new THREE.Mesh(geo, ICE_SLIDE_MAT()); tube.renderOrder = 2; k.add(tube);
  let fired = 0; k.U.push(dt => { fired = Math.max(0, fired - dt); if (!fired && P.layer === 'space' && !P.ride && Math.abs(P.y - 4.8) < .1 && P.x > cx + 7.3 && P.x < cx + 8.5 && P.vx > .5) { fired = 2; k.G.startSlide(path, { vmax: 9 }); k.Sound.whoosh && k.Sound.whoosh(); } });
  k.tapIt(m, () => k.fact('🏰 An ice castle! Uranus is an ice giant: deep down it is full of icy water. Climb the steps and slide down!', 'uranuscastle'), cx, 'uranuscastle');
}
function uranusRink(k, cx) {
  const P = k.P, rx = 32, rz = 5, cz = -2.6, b = makeBatch(), cyl = new THREE.CylinderGeometry(1, 1, 1, 64); /* (build 71: rx 32, was 22) */
  b.put(cyl, cx, .03, cz, '#8fd0ff', [rx, .06, rz]); b.put(cyl, cx, .035, cz, '#c9ecff', [rx - 1.2, .06, rz - .7]); /* (a blue rink with a pale centre: it stands out from the icy ground) */
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, x = cx + Math.cos(a) * (rx + .3), z = cz + Math.sin(a) * (rz + .25); if (z > -.7) continue; /* (build 126: no post in her path) */ b.put(new THREE.CylinderGeometry(1, 1, 1, 8), x, .4, z, i % 2 ? '#5aa8ff' : '#ffffff', [.09, .8, .09]); }
  { // (build 126) the top rail goes round the back of the rink only: the full loop crossed her path twice, at knee height
    const lim = Math.asin((-.7 - cz) / (rz + .25)), pts = []; for (let i = 0; i <= 60; i++) { const a = Math.PI - lim + i / 60 * (Math.PI + 2 * lim); pts.push(new THREE.Vector3(cx + Math.cos(a) * (rx + .3), .82, cz + Math.sin(a) * (rz + .25))); }
    const rail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .03, 6, false); b.put(rail, 0, 0, 0, '#ffffff'); rail.dispose(); }
  const rink = b.mesh(shinyMat()); rink.receiveShadow = true; k.add(rink);
  // three snowy skaters gliding round and round
  const skaters = [0, 1, 2].map(i => { const g = new THREE.Group(), sb = makeBatch(), ball = new THREE.SphereGeometry(1, 14, 10); sb.put(ball, 0, .5, 0, '#ffffff', .45); sb.put(ball, 0, 1.15, 0, '#ffffff', .32); sb.put(new THREE.TorusGeometry(.26, .07, 6, 14), 0, .92, 0, ['#ff4f6a', '#5aa8ff', '#ffd23f'][i], 1, [Math.PI / 2, 0, 0]);
    sb.put(new THREE.ConeGeometry(.06, .25, 8), .32, 1.15, 0, '#ff9a2e', 1, [0, 0, -Math.PI / 2]); for (const z of [-.1, .1]) sb.put(ball, .26, 1.24, z, '#1d1d2b', .04); g.add(sb.mesh(shinyMat())); k.add(g); return { g, a: i * 2.1 }; });
  let glide = 0, said = false;
  k.U.push((dt, t) => {
    for (const s of skaters) { s.a += dt * .35; const x = cx + Math.cos(s.a) * (rx - 4), z = cz + Math.sin(s.a) * (rz - 1.4); s.g.position.set(x, .06, z); s.g.rotation.y = -s.a - Math.PI / 2; s.g.rotation.z = Math.sin(t * 4 + s.a) * .08; }
    const on = P.layer === 'space' && P.grounded && !P.ride && Math.pow((P.x - cx) / rx, 2) + Math.pow((P.z - cz) / rz, 2) < 1;
    if (!on) { glide = 0; return; }
    if (!said) { said = true; k.fact('⛸️ Skating on Uranus! Walk, then let go: you glide on the ice!', 'uranusskate'); }
    const held = k.api.keysHeld && k.api.keysHeld();
    if (held && Math.abs(P.vx) > .5) glide = P.vx * 1.15; else if (Math.abs(glide) > .25) { const nx = P.x + glide * dt; if (Math.abs(nx - cx) < rx - 1) P.x = nx; else glide = 0; glide *= Math.exp(-dt * .35); P.facing = glide > 0 ? 1 : -1; if (Math.random() < dt * 10) k.api.burst(P.x - Math.sign(glide) * .4, .1, P.z, ['#ffffff', '#cfefff'], 1, .6); }
  });
  k.tapIt(rink, () => { k.Sound.twinkle && k.Sound.twinkle(); k.api.burst(P.x, 1.6, P.z, ['#ffffff', '#cfefff', '#ffd23f'], 16, 2); k.fact('⛸️ Wheee! Walk onto the ice and let go to glide!', 'uranusrink'); }, cx, 'uranusrink');
}
const uranus = {
  all(k) { populate(k, [['icepup', 12, -2.8], ['frosty', 27, -2.6], ['polarcub', 50, -3] /* (build 239: was 42, where its 🐾 took the bowling ball's) */, ['snowman', 57, -3.4], ['sealpup', 72, -2.8], ['skatey', 87, -3], ['snowflake', 102, -3], ['babypenguin', 316, -3], ['icefly', 326, -2.8]]); }, // (build 114) Uranus friends and pets (planet-life.js)
  sections: [
    [k => uranusIceCastle(k, k.s0 + 40), k => uranusIcePalace(k), k => { uranusPalaceUpstairs(k); uranusIceTunnels(k); /* (build 97) */ k.rocketSign(k.s0 + 4); }],   // area 2: the ice castle + (build 71) the Ice Palace
    [k => uranusRink(k, k.s0 + 50), k => { uranusRinkFun(k, k.s0 + 50, 32); uranusIceTrail(k); /* (build 94) */ k.rocketSign(k.s0 + 100); }],       // area 3: the (bigger) skating rink + hoops, stars, musical ice
  ],
};

// ---------- (build 67) 🪞 MERCURY: THE FUNHOUSE MIRROR MAZE ----------
// A striped funhouse; inside, big mirrors on the back wall show YOUR character, funnily changed (tall, wide, tiny, giant,
// wobbly, upside down, squiggly). Three mirror doors stand across the way, at an angle like a maze: tap one and it spins
// open. At the end a golden star waits. One copy of your character is moved to whichever mirror you stand at.
function mercuryMirrorMaze(k, X) {
  const P = k.P, b = makeBatch(), box = new THREE.BoxGeometry(1, 1, 1), cone = new THREE.ConeGeometry(1, 1, 16), x0 = X + 14, x1 = X + 90;
  // the entrance arch (stripes and a pointed roof) and the hall: chequered floor, a back wall, posts
  for (let i = 0; i < 7; i++) b.put(box, x0 - 1.5 + i * .5, 3.5, -1.6, i % 2 ? '#ffffff' : '#ff4f9a', [.5, 7, .6]);
  b.put(cone, x0, 8.6, -1.6, '#ffd23f', [2.6, 2.4, 1.2]); b.put(new THREE.SphereGeometry(1, 12, 8), x0, 10, -1.6, '#ff4f9a', .3);
  for (let i = 0; i < 38; i++) b.put(box, x0 + 1 + i * 2, .02, -2.2, i % 2 ? '#ffe3f1' : '#e3f3ff', [2, .04, 4.4]);
  b.put(box, (x0 + x1) / 2, 2.8, -4.5, '#4a2a6a', [x1 - x0, 5.6, .3]); b.put(box, (x0 + x1) / 2, 5.75, -4.3, '#ffd23f', [x1 - x0, .3, .6]);
  for (let x = x0 + 4; x < x1; x += 8) b.put(box, x, 2.8, -4.2, '#ff9fd2', [.3, 5.6, .3]);
  const hall = b.mesh(shinyMat()); hall.castShadow = true; k.add(hall);
  // the wall mirrors, each with its own funny shape
  const SHAPES = [[.7, 1.55, .7], [1.55, .7, 1.4], [.55, .55, .55], [1.3, 1.3, 1.3], 'wobble', 'upside', 'squiggle'];
  const glassM = toy('#eef8ff', { r: .04, m: .15, cc: 1, em: '#bfe0ff', ei: .35 }), frameB = makeBatch(), mirrors = [];
  SHAPES.forEach((sh, i) => { const mx = x0 + 6 + i * 10.5; frameB.put(box, mx, 2.2, -4.25, '#ffd23f', [2.8, 4.2, .12]); frameB.put(new THREE.SphereGeometry(1, 10, 8), mx, 4.5, -4.2, ['#ff4f9a', '#5aa8ff', '#7fe0a0'][i % 3], .28);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.8), glassM); g.position.set(mx, 2.2, -4.18); k.add(g); mirrors.push({ x: mx, sh, g }); });
  k.add(frameB.mesh(shinyMat()));
  // three mirror doors across the way (solid until tapped), turned at an angle like a maze
  const doors = [x0 + 18, x0 + 39, x0 + 60].map((dx, i) => { const piv = new THREE.Group(); piv.position.set(dx, 0, -.6); piv.rotation.y = .7; k.add(piv);
    const db = makeBatch(); db.put(box, 0, 1.9, 0, '#ffd23f', [.18, 3.8, 2.8]); db.put(new THREE.SphereGeometry(1, 10, 8), 0, 4, 0, ['#ff4f9a', '#5aa8ff', '#7fe0a0'][i], .3); piv.add(db.mesh(shinyMat()));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.4), glassM); gl.rotation.y = Math.PI / 2; gl.position.set(.1, 1.9, 0); piv.add(gl); const gl2 = gl.clone(); gl2.rotation.y = -Math.PI / 2; gl2.position.x = -.1; piv.add(gl2);
    for (const o of k.G.solids.filter(s => s.key === 'mercdoor' + i)) k.G.solids.splice(k.G.solids.indexOf(o), 1);
    const solid = { a: dx - .3, b: dx + .3, top: 4.2, layer: 'space', key: 'mercdoor' + i }; k.G.solids.push(solid);
    const d = { piv, solid, open: 0, opened: false, x: dx };
    k.tapIt(piv, () => { if (d.opened) return; d.opened = true; const j = k.G.solids.indexOf(solid); if (j >= 0) k.G.solids.splice(j, 1); k.Sound.chime && k.Sound.chime(); k.say(['🪞 The mirror spins! Go through!', '🪞 Whoosh! Another mirror opens!', '🪞 The last mirror! Find the golden star!'][i], true); k.disc('mercurydoor' + i); }, dx, 'mercurydoor' + i);
    return d; });
  // the golden star at the end
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.6), toy('#ffd23f', { em: '#ffb000', ei: .8, m: .3 })); star.position.set(x1 - 3, 2, -2); k.add(star); let won = false;
  // your reflection (build 73): a live PICTURE of you on the mirror you stand at, funnily stretched; a little camera at the
  // mirror sees only you and refreshes it every third frame (one draw call, instead of a whole second character)
  const MW = 2.2, MH = 2.6, rt = new THREE.WebGLRenderTarget(176, 208), mcam = new THREE.PerspectiveCamera(40, MW / MH, .2, 20), LAYER = 5, mbg = new THREE.Color('#e6f4ff');
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ map: rt.texture, fog: false, toneMapped: false })); pic.visible = false; k.add(pic); mcam.layers.set(LAYER); (k.g.userData.ownedTextures ||= []).push(rt); /* (freed with the planet) */
  let fno = 0, tagged = null;
  k.U.push((dt, t) => {
    for (const d of doors) if (d.opened && d.open < 1) { d.open = Math.min(1, d.open + dt * 1.6); d.piv.rotation.y = .7 + d.open * (Math.PI / 2 - .7) ; d.piv.position.y = d.open * 3.2; }
    star.rotation.y = t * 1.5; star.position.y = 2 + Math.sin(t * 2) * .2;
    if (!won && P.layer === 'space' && Math.abs(P.x - (x1 - 3)) < 1.5 && P.y < 3) { won = true; k.api.burst(x1 - 3, 2.2, -2, ['#ffd23f', '#ffffff', '#ff9fd2'], 30, 3); k.Sound.chime && k.Sound.chime(); k.fact('⭐ You found your way through the mirror maze! Mercury is the planet closest to the Sun.', 'mercurymaze'); }
    const mi = P.layer === 'space' && !P.ride ? mirrors.find(m => Math.abs(P.x - m.x) < 2.2) : null;
    if (!mi) { pic.visible = false; return; }
    let sx = 1, sy = 1, rz = 0;
    if (Array.isArray(mi.sh)) [sx, sy] = mi.sh; else if (mi.sh === 'wobble') { sx = 1 + Math.sin(t * 5) * .3; sy = 1 - Math.sin(t * 5) * .25; } else if (mi.sh === 'upside') rz = Math.PI; else if (mi.sh === 'squiggle') { sx = .8 + Math.sin(t * 9) * .15; sy = 1.25; rz = Math.sin(t * 3) * .35; }
    pic.visible = true; pic.position.set(mi.x, 2.2, -4.12); pic.scale.set(-Math.min(1.15, sx) * .95, Math.min(1.4, sy) * .95, 1); pic.rotation.set(0, 0, rz);
    if (fno++ % 3) return; const body = k.G.playerBody, R = k.G.renderer; if (!body || !R) return;
    if (tagged !== body) { body.traverse(o => o.layers.enable(LAYER)); tagged = body; }
    mcam.position.set(P.x, P.y + 1.2, -4.18); mcam.lookAt(P.x, P.y + 1.2, P.z || 0);
    const prev = R.getRenderTarget(), pbg = k.G.scene.background, pc = R.getClearColor(new THREE.Color()), pa = R.getClearAlpha(), sm = R.shadowMap.autoUpdate;
    k.G.scene.background = null; R.shadowMap.autoUpdate = false; R.setClearColor(mbg, 1); R.setRenderTarget(rt); R.clear(); R.render(k.G.scene, mcam); R.setRenderTarget(prev); R.setClearColor(pc, pa); k.G.scene.background = pbg; R.shadowMap.autoUpdate = sm; k.G.mirrorPics = (k.G.mirrorPics || 0) + 1;
  });
  k.tapIt(hall, () => k.fact('🪞 The funhouse mirror maze! Look in the mirrors, and tap the mirror doors to open them.', 'mercuryfunhouse'), x0, 'mercuryfunhouse');
}
const mercury = {
  all(k) { populate(k, [['cinderpuff', 14, -2.8], ['mirrormo', 28, -2.4], ['quartzkit', 51, -3], ['sunny', 65, -3.6] /* (whole-game review: were 44 and 58, on the day/night dome and the Sun, whose 🐾 they took) */, ['glowpebble', 74, -2.8], ['pebblefolk', 88, -3], ['flicker', 102, -2.6], ['sparkmouse', 200, -3], ['lanternowl', 210, -3.4]]); /* (spread out: at most two or three in view at once) */ }, // (build 109) Mercury friends and pets (planet-life.js)
  sections: [
    [k => mercuryMirrorMaze(k, k.s0), k => mercuryMazePlus(k), k => { mercuryRotatingWalls(k); /* (build 99) */ mercuryMirrorSparkles(k); /* (build 213) */ k.rocketSign(k.s0 + 4); }],     // area 2: the funhouse mirror maze + (build 74) the gallery, light-beam puzzle, hidden door
    [k => mercuryFunhouse(k), k => { mercuryBumperCars(k); /* (build 214) */ k.rocketSign(k.s0 + 108); }], // area 3: (build 71) the giant carnival funhouse (it replaces the rocks)
  ],
};

// ---------- (build 68) 🌬️ NEPTUNE, the windiest planet: WIND SWINGS, BUNGEE JUMPING and a SKYDIVING CHAMBER ----------
function neptuneWindSwings(k, X) {
  const P = k.P, near = x => P.layer === 'space' && !P.ride && Math.abs(P.x - x) < 7, sx = X + 26, H = 4.6, L = 3.9;
  const b = makeBatch(), cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  for (const s of [-1, 1]) for (const z of [-1, 1]) b.put(cyl, sx + s * 4.4 - s * .7, H / 2, -3 + z, '#5aa8ff', [.11, H + .3, .11], [0, 0, s * .16]);
  b.put(cyl, sx, H, -3, '#ffd23f', [.12, 9.4, .12], [0, 0, Math.PI / 2]);
  const sock = new THREE.Group(); sock.position.set(X + 12, 0, -3.5); k.add(sock); { const sb = makeBatch(); sb.put(cyl, 0, 2, 0, '#ffffff', [.06, 4, .06]); for (let i = 0; i < 4; i++) sb.put(new THREE.CylinderGeometry(.32 - i * .05, .27 - i * .05, .5, 12), .3 + i * .5, 3.8, 0, i % 2 ? '#ffffff' : '#ff6a3c', 1, [0, 0, -Math.PI / 2]); sock.add(sb.mesh(shinyMat())); }
  k.add(b.mesh(shinyMat()));
  { const cb = makeBatch(), lo = new THREE.SphereGeometry(1, 8, 6); for (let i = 0; i < 6; i++) cb.put(lo, sx + 9 + i * 1.3, .25, -1.4 + (i % 2) * .5, '#ffffff', [1.2, .45, 1.1]); k.add(cb.mesh(glowMat())); } // (build 82: the soft cloud cushion you fly onto)
  // (build 255) THREE LANDING RINGS on the cloud cushion (near pink, middle green, far gold): let go, then lean ◀ ▶ in the
  //  air to come down on one; how high you swung decides how far you fly. Each ring a bell note; all three: a fact.
  //  (one small glowing mesh: the shared glow material, no new shader)
  const TX = [sx + 8.6, sx + 11.4, sx + 14.2], TG = k.G.swingTargets = { TX, hit: [false, false, false], lands: 0 };
  { const rb = makeBatch(), ring = new THREE.TorusGeometry(.8, .13, 6, 22); TX.forEach((x, i) => rb.put(ring, x, .42, -.35, ['#ff6fae', '#7fe0a0', '#ffd23f'][i], 1, [Math.PI / 2, 0, 0])); k.add(rb.mesh(glowMat())); }
  const land = x => { TG.lands++; let j = -1, bd = 1.05; TX.forEach((tx, i) => { if (Math.abs(x - tx) < bd) { bd = Math.abs(x - tx); j = i; } }); TG.last = { x: +(x - sx).toFixed(2), ring: j };
    if (j < 0) { k.say('☁️ A soft landing! Lean ◀ ▶ in the air to land on a ring!', false); return; }
    k.Sound.tone(523 * [1, 1.26, 1.5][j], .3, 'triangle', .08, 1.1); k.api.burst(TX[j], .8, -.35, [['#ff6fae', '#7fe0a0', '#ffd23f'][j], '#ffffff'], 16, 2.2);
    if (!TG.hit[j]) { TG.hit[j] = true; const n = TG.hit.filter(Boolean).length;
      if (n === 3) { k.Sound.chime(); k.fact('🎯 You landed on all three rings! Neptune is so far away that sunlight takes four hours to get there!', 'neptuneswingrings'); }
      else k.say(['🎯 Bullseye! The pink ring!', '🎯 Bullseye! The green ring!', '🎯 Bullseye! The gold ring, the farthest one!'][j], true); }
    else k.say('🎯 Bullseye again!', false); };
  // the glide: the wind carries her about 2 s down to the cushion; ◀ ▶ slows her or speeds her up (a ride, so it is the
  //  same on a slow phone: dt is capped)
  const glide = fv => { let vx = fv, vy = 4.2; jupiterRide(k, 'wfly', (R, dt) => { const st = k.api.stick ? k.api.stick() : { x: 0 }; vx = Math.max(0, Math.min(8, vx + st.x * dt * 6)); R.vx = vx; vy -= 6 * dt; R.vy = vy;
      P.x += vx * dt; P.y = Math.max(0, P.y + vy * dt); P.z = 0; P.facing = 1; R.roll = 0; if (Math.random() < dt * 8) k.api.burst(P.x - .8, P.y + .6, 0, ['#ffffff', '#cfefff'], 2, 1.2); return P.y <= 0 && R.t > .3; },
    () => { P.y = 0; P.vx = P.vy = 0; P.grounded = true; land(P.x); }, { noExit: true }); };
  // white wind streaks blowing across
  const streakM = toy('#ffffff', { r: .2, em: '#ffffff', ei: .4 }), streaks = [...Array(10)].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, .05, .05), streakM); m.position.set(X + Math.random() * 60, 1 + (i * 1.7) % 6, -2 - (i % 4)); k.add(m); return m; });
  // (build 90) THE WIND BUTTON: a big fan; tap it and a strong gust blows for 5 s: the empty swings fly high, and yours gets a push
  let blow = 0; const fan = new THREE.Group(); fan.position.set(sx - 8, 0, -3); k.add(fan); { const fb = makeBatch(); fb.put(cyl, 0, 1.1, 0, '#5a6a8a', [.12, 2.2, .12]); fb.put(cyl, 0, 2.4, 0, '#9fd8ff', [1, .25, 1], [Math.PI / 2, 0, 0]); fan.add(fb.mesh(shinyMat()));
    const bl = makeBatch(); for (let i = 0; i < 4; i++) bl.put(new THREE.BoxGeometry(1, 1, 1), 0, 0, 0, '#ffffff', [1.6, .3, .05], [0, 0, i * Math.PI / 4]); const blades = bl.mesh(shinyMat()); blades.position.set(0, 2.4, .2); fan.add(blades); fan.userData.blades = blades; }
  k.tapIt(fan, () => { if (P.layer !== 'space') return; blow = 5; k.Sound.whoosh(); k.fact('💨 WHOOSH! A big gust of Neptune wind! Look at the swings fly!', 'neptunewindbutton'); }, sx - 8, 'neptunewindbutton');
  let gust = 0; k.U.push((dt, t) => { blow = Math.max(0, blow - dt); fan.userData.blades.rotation.z += dt * (2 + blow * 6); gust = .5 + .5 * Math.sin(t * .6) + (blow > 0 ? 1.5 : 0); k.G.windBlow = blow; for (const m of streaks) { m.position.x += dt * (8 + gust * 10); if (m.position.x > X + 70) m.position.x = X + 4; } sock.children[0].rotation.y = Math.sin(t * 2) * .2 * gust; });
  // (build 238) THREE WIND STARS float along the front of your swing's arc, each higher than the last; swing up to one and
  //  you catch it (a note, sparkles). Catch all three in one ride: the fast-winds fact. They show only while you swing and
  //  move to whichever swing you sit on. Each is its own small glowing mesh (the shared glow material: no new shader).
  const SA = [.55, .85, 1.12], wsG = new THREE.Group(); wsG.visible = false; wsG.userData.dynamic = true; k.add(wsG);
  const wsStars = SA.map(a => { const sb = makeBatch(); sb.put(new THREE.OctahedronGeometry(1), 0, 0, 0, '#ffe36e', [.32, .4, .2]); const m = sb.mesh(glowMat()); m.userData.dynamic = true;
    m.position.set(Math.sin(a) * (L - .05), -Math.cos(a) * (L - .05) + .45, .35); wsG.add(m); return m; });
  k.G.windStars = { SA, got: 0, done: 0 };
  k.U.push((dt, t) => { if (wsG.visible) for (const m of wsStars) if (m.visible) m.rotation.y = t * 2.5; });
  [-2.6, 0, 2.6].forEach((dx, i) => { const piv = new THREE.Group(); piv.position.set(sx + dx, H, -3); k.add(piv); const pb = makeBatch();
    for (const z of [-.3, .3]) pb.put(cyl, 0, -L / 2, z, '#d8e0ea', [.025, L, .025]); pb.put(new THREE.BoxGeometry(1, 1, 1), 0, -L, 0, ['#ff6fae', '#7fe0a0', '#ffd23f'][i], [.85, .1, .66]); piv.add(pb.mesh(shinyMat()));
    let idle = 0; k.U.push((dt, t) => { if (!(P.ride && P.ride.swing === piv)) { idle += dt; piv.rotation.z = Math.sin(t * 1.6 + i) * (blow > 0 ? .7 : .12 * gust); } });
    const go = () => { if (!near(sx + dx)) return; k.fact('🌬️ Neptune has the fastest winds of all the planets! The wind pushes your swing!', 'neptunewind');
      // (build 82) YOU pump the swing: press JUMP and it goes higher (the wind helps a little). When it is really high,
      //  press JUMP at the top of a forward swing to LET GO and fly onto the soft cloud cushion.
      let amp = .25, th = 0, flew = false, idleT = 0, taps0 = k.G.downTaps || 0, hinted = false; const WS = k.G.windStars; WS.got = 0; wsG.position.copy(piv.position); wsG.visible = true; for (const m of wsStars) m.visible = true;
      jupiterRide(k, 'wswing', (R, dt) => { const th0 = th; th += dt * 1.9; idleT += dt; if (blow > 0) { amp = Math.min(1.3, amp + dt * .2); idleT = 0; R.blown = true; } amp = Math.max(.2, Math.min(1.3, amp + (idleT > 4 ? -dt * .06 : gust * .012 * dt * 60 * .1))); /* (build 269: left alone it really slows down now; the wind's little push used to outweigh the slowing) */
        // (build 238) LEAN TO PUMP, like a real swing: hold ▶ as it swings forward and ◀ as it swings back (holding the
        //  wrong way just does nothing); each lean in time pushes it a little higher
        { const st = k.api.stick ? k.api.stick() : { x: 0 }, c = Math.cos(th); R.fwd = c > 0; if (st.x * c > .25) { amp = Math.min(1.3, amp + dt * .09); idleT = 0; R.leanT = (R.leanT || 0) + dt; } }
        const a = amp * Math.sin(th); piv.rotation.z = a; R.swing = piv; R.amp = amp;
        // (build 238) the highest point this frame reached (a slow frame can jump right over the top of the swing)
        { const TW = Math.PI * 2, top = Math.floor((th0 - Math.PI / 2) / TW) !== Math.floor((th - Math.PI / 2) / TW), hi = top ? amp : Math.max(amp * Math.sin(th0), a);
          SA.forEach((sa, j) => { if (wsStars[j].visible && hi >= sa) { wsStars[j].visible = false; WS.got++; R.stars = WS.got; const sp = wsStars[j].position; k.api.burst(piv.position.x + sp.x, H + sp.y, -3 + sp.z, ['#ffe36e', '#ffffff', '#9fd8ff'], 12, 2); k.Sound.tone(523 * [1, 1.26, 1.5][j], .16, 'triangle', .07, 1.2);
            if (WS.got === 1) k.say('⭐ You caught a wind star! Swing higher for the next one!', true);
            if (WS.got === SA.length) { WS.done++; k.Sound.chime(); k.fact('⭐ You caught all three wind stars! Neptune has the fastest winds of all: faster than a jet plane, and far faster than any storm on Earth!', 'neptuneswingstars'); } } }); }
        P.x = piv.position.x + Math.sin(a) * (L - .05); P.y = H - Math.cos(a) * (L - .05) - .35; P.z = -3; P.facing = Math.cos(th) >= 0 ? 1 : -1; R.maxA = Math.max(R.maxA || 0, Math.abs(a));
        if (Math.random() < .08) k.api.burst(P.x - 1, P.y + .8, P.z, ['#ffffff', '#cfefff'], 2, 1.5);
        if (R.letGo || (R.soon && R.soon())) { flew = true; return true; }
        // (build 269) SHE decides when to get off: ▼ hops off. Sitting still just lets the swing slow down (it used to
        //  put her off by itself after 8 s); once, after a while, the voice tells her how to hop off.
        if (!hinted && idleT > 8) { hinted = true; R.hinted = true; k.say('🌬️ Press ▼ to hop off the swing.', true); }
        return hopOff(k, R, taps0); },
        () => { piv.rotation.z = 0; P.z = 0; wsG.visible = false; if (flew) { const fv = Math.max(3, Math.min(5, 3 + (amp - 1.1) * 10)); /* (build 255: higher swing, farther flight; the wind carries her in a glide) */ glide(fv); P.grounded = false; k.Sound.whoosh(); k.say(TG.lands ? '🌬️ WHEEE! Lean ◀ ▶ to land on a ring!' : '🌬️ WHEEE! You let go and flew! Lean ◀ ▶ to land on a ring!', true); k.disc('neptuneswingfly'); } else P.y = 0; });
      const soon = makeMemory(3.4); P.ride.soon = () => amp > 1.1 && Math.cos(th) > 0 && Math.sin(th) > .97 && soon.use(P.ride.t); // (the very top, so the highest star is hers first)
      P.ride.onJump = () => { const R = P.ride; idleT = 0; if (amp > 1.1 && (R.maxA || 0) > 1.05 && Math.cos(th) > 0 && Math.abs(Math.sin(th)) > .8 && Math.sin(th) > 0) { R.letGo = true; return; } /* (only once it has really swung that high) */ if (amp > 1.1 && (R.maxA || 0) > 1.05) soon.press(R.t); /* (high enough, pressed too early: she lets go at the top of the next forward swing) */ amp = Math.min(1.3, amp + .14); k.Sound.tone(300 + amp * 300, .08, 'triangle', .05, 1.5); if (amp > 1.1) k.say('🌬️ So high! Press JUMP at the top to let go and fly!', false); };
      k.say('🌬️ Press JUMP, or lean ▶ forward and ◀ back, to swing higher and catch the stars!', true); };
    k.tapIt(piv, go, sx + dx, i === 1 ? 'neptuneswing' : null); });
  k.tapIt(sock, () => k.fact('🌬️ A windsock shows which way the wind blows. On Neptune the wind is super fast!', 'neptunewindsock'), X + 12, 'neptunewindsock');
}
// (build 92) THE DOUBLE SWING: one wide seat for two; a little Neptune friend sits beside her and swings with her.
//  JUMP pumps it higher (each press also makes the friend cheer); swing really high together and you both laugh.
// (build 269) a swing's way off: ▼ (a press counted as it happens, or held)
function hopOff(k, R, taps0) { const st = k.api.stick ? k.api.stick() : { y: 0 }; if ((k.G.downTaps || 0) !== taps0 || (st.y || 0) < -.5) R.hopped = true; return !!R.hopped; }
function neptuneDoubleSwing(k, X) {
  const P = k.P, sx = X + 48, H = 4.8, L = 4, cyl = new THREE.CylinderGeometry(1, 1, 1, 10), ball = new THREE.SphereGeometry(1, 12, 9), b = makeBatch();
  for (const s of [-1, 1]) for (const z of [-1, 1]) b.put(cyl, sx + s * 2.4, H / 2, -3 + z, '#ff9a2e', [.12, H + .3, .12], [0, 0, -s * .14]);
  b.put(cyl, sx, H, -3, '#ffd23f', [.13, 5.2, .13], [0, 0, Math.PI / 2]); k.add(b.mesh(shinyMat()));
  const piv = new THREE.Group(); piv.position.set(sx, H, -3); k.add(piv); const pb = makeBatch();
  for (const dx of [-1.05, 1.05]) for (const z of [-.3, .3]) pb.put(cyl, dx, -L / 2, z, '#d8e0ea', [.025, L, .025]);
  pb.put(new THREE.BoxGeometry(1, 1, 1), 0, -L, 0, '#5aa8ff', [2.4, .12, .7]); pb.put(new THREE.BoxGeometry(1, 1, 1), 0, -L + .35, -.33, '#9b6cff', [2.4, .6, .08]);
  // the friend: a round blue-green Neptune puff with big eyes and little antennae
  const fx = .6; pb.put(ball, fx, -L + .55, 0, '#5fd8c8', [.42, .45, .4]); for (const e of [-.14, .14]) { pb.put(ball, fx + e, -L + .68, .33, '#ffffff', [.11, .13, .06]); pb.put(ball, fx + e, -L + .68, .38, '#203048', [.05, .06, .03]); }
  for (const e of [-.15, .15]) { pb.put(cyl, fx + e, -L + 1.08, 0, '#5fd8c8', [.025, .3, .025]); pb.put(ball, fx + e, -L + 1.25, 0, '#ffd23f', [.07, .07, .07]); }
  piv.add(pb.mesh(shinyMat()));
  k.U.push((dt, t) => { if (!(P.ride && P.ride.swing === piv)) piv.rotation.z = Math.sin(t * 1.3) * (.1 + (k.G.windBlow > 0 ? .5 : 0)); });
  const go = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - sx) > 7) return; k.fact('🌬️ The double swing! Swing with your Neptune friend. Press JUMP to go higher together!', 'neptunedoubleswing');
    let amp = .2, th = 0, idleT = 0, laughed = false, hinted = false; const taps0 = k.G.downTaps || 0;
    jupiterRide(k, 'wswing2', (R, dt) => { th += dt * 1.8; idleT += dt; amp = Math.max(.2, amp - (idleT > 4 ? dt * .04 : 0) + ((k.G.windBlow || 0) > 0 ? dt * .15 : 0)); amp = Math.min(1.15, amp);
      const a = amp * Math.sin(th); piv.rotation.z = a; R.swing = piv; R.amp = amp; R.maxA = Math.max(R.maxA || 0, Math.abs(a));
      const ox = -.6; P.x = sx + Math.cos(a) * ox + Math.sin(a) * (L - .05); P.y = H - Math.cos(a) * (L - .05) + Math.sin(a) * ox - .35; P.z = -3; P.facing = Math.cos(th) >= 0 ? 1 : -1;
      if (!laughed && R.maxA > .95) { laughed = true; k.Sound.chime(); k.say('😄 You are swinging SO high together!', true); k.disc('neptunedoubleswinghigh'); }
      if (!hinted && idleT > 8) { hinted = true; R.hinted = true; k.say('🌬️ Press ▼ to hop off the swing.', true); } // (build 269: no more putting her off by itself)
      return hopOff(k, R, taps0); }, () => { piv.rotation.z = 0; P.z = 0; P.y = 0; P.x = sx - 3; });
    P.ride.onJump = () => { idleT = 0; amp = Math.min(1.15, amp + .15); k.Sound.tone(330 + amp * 280, .08, 'triangle', .05, 1.5); k.api.burst(sx + Math.sin(piv.rotation.z) * L + .6, H - L + 1, -3, ['#5fd8c8', '#ffd23f'], 3, 1); };
    k.say('🌬️ Press JUMP to swing higher with your friend!', true); };
  k.tapIt(piv, go, sx, 'neptunedoubleswing');
}
function neptuneBungee(k, X) {
  const P = k.P, bx = X + 76, T = 24, Lc = 10, b = makeBatch(), cyl = new THREE.CylinderGeometry(1, 1, 1, 12), box = new THREE.BoxGeometry(1, 1, 1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.put(cyl, bx + sx * 1.3, T / 2, -4 + sz * 1.3, '#9b6cff', [.16, T, .16]);
  for (let y = 3; y < T; y += 3) for (const sz of [-1, 1]) b.put(box, bx, y, -4 + sz * 1.3, '#c9a6ff', [2.6, .1, .1]);
  b.put(box, bx, T, -4, '#ffd23f', [3.4, .3, 3.4]); b.put(box, bx + 2.2, T, -3, '#ff6a3c', [1.6, .25, .9]);          // the platform and the jumping board
  for (const s of [-1, 1]) b.put(cyl, bx + s * 1.6, T + .6, -2.4, '#ffffff', [.05, 1.2, .05]); b.put(box, bx, T + 1.2, -2.4, '#ffffff', [3.2, .06, .06]);
  k.add(b.mesh(shinyMat()));
  const lift = new THREE.Mesh(new THREE.BoxGeometry(1.4, .2, 1.4), toy('#5aa8ff', { r: .3 })); lift.position.set(bx - 2.1, .1, -2.6); k.add(lift);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 6), toy('#ff4f9a', { r: .4 })); cord.visible = false; k.add(cord); const A = new THREE.Vector3(bx + 2.8, T + .1, -3), Bv = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const go = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - bx) > 9) return; k.fact('🪢 Bungee jump! Up to the top, then jump: the stretchy cord catches you and bounces you!', 'neptunebungee');
    let ph = 'lift', vy = 0, y = 0;
    jupiterRide(k, 'bungee', (R, dt) => {
      if (ph === 'lift') { lift.position.y = Math.min(T, lift.position.y + dt * 5); P.x = bx - 2.1; P.z = -2.6; P.y = lift.position.y + .1; if (lift.position.y >= T) { ph = 'walk'; R.w = 0; } return false; }
      if (ph === 'walk') { R.w += dt; P.x = bx - 2.1 + Math.min(1, R.w / 1.2) * 5; P.y = T + .15; P.z = -3; P.facing = 1; if (R.w > 1.8) { ph = 'fall'; vy = 3; y = P.y; cord.visible = true; k.Sound.whoosh && k.Sound.whoosh(); k.say('🪢 Three, two, one... JUMP!', true); R.t0 = R.t; } return false; }
      if (ph === 'fall') { vy -= 11 * dt; const stretch = (A.y - (y + 1)) - Lc; if (stretch > 0) vy += 9 * stretch * dt; vy *= Math.exp(-dt * .55); y += vy * dt; R.minY = Math.min(R.minY ?? 99, y);
        if (stretch > 0 && vy > 0 && !R.boing) { R.boing = 1; k.Sound.boing && k.Sound.boing(); } if (vy < 0) R.boing = 0;
        P.y = y; P.x = A.x; P.z = A.z; R.roll = y < T - .5 ? Math.PI : 0; if (R.t - R.t0 > 9) { ph = 'down'; R.roll = Math.PI; } }
      if (ph === 'down') { y = Math.max(0, y - dt * 3); P.y = y; if (y <= .5) R.roll = 0; if (y <= 0) { cord.visible = false; lift.position.y = .1; return true; } }
      Bv.set(P.x, P.y + (R.roll ? .2 : 1.2), P.z); cord.position.copy(A).add(Bv).multiplyScalar(.5); const d = Bv.clone().sub(A); cord.scale.set(1, d.length(), 1); cord.quaternion.setFromUnitVectors(up, d.normalize());
      return false; }, () => { cord.visible = false; lift.position.y = .1; P.x = bx + 3.6; P.y = 0; P.z = 0; k.api.burst(P.x, 1, 0, ['#ffffff', '#ff4f9a', '#ffd23f'], 16, 2.4); k.say('🪢 What a jump! Tap the tower to go again!', true); }, { noExit: true });
  };
  const tw = new THREE.Group(); tw.position.set(bx, 0, -4); k.add(tw); k.tapIt(lift, go, bx, 'neptunebungeego'); k.tapIt(tw, go);
}
function neptuneSkydive(k, X) {
  const P = k.P, cx = X + 40, cz = -3, R0 = 2.4, Hc = 11, b = makeBatch(), cyl = new THREE.CylinderGeometry(1, 1, 1, 24);
  b.put(cyl, cx, .4, cz, '#5a6a8a', [R0 + .6, .8, R0 + .6]); b.put(cyl, cx, Hc + .3, cz, '#5a6a8a', [R0 + .6, .6, R0 + .6]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.put(new THREE.CylinderGeometry(1, 1, 1, 8), cx + Math.cos(a) * (R0 + .35), Hc / 2 + .4, cz + Math.sin(a) * (R0 + .35), '#c9d6e8', [.1, Hc, .1]); }
  b.put(new THREE.BoxGeometry(1, 1, 1), cx - R0 - .9, 1.2, cz + 1.2, '#ffd23f', [1.2, 2.4, .3]); k.add(b.mesh(shinyMat()));
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, Hc, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: '#cfefff', transparent: true, opacity: .22, roughness: .05, side: THREE.DoubleSide, depthWrite: false })); glass.position.set(cx, Hc / 2 + .8, cz); k.add(glass);
  const fan = new THREE.Group(); fan.position.set(cx, .85, cz); k.add(fan); { const fb = makeBatch(); for (let i = 0; i < 5; i++) fb.put(new THREE.BoxGeometry(1, 1, 1), 0, 0, 0, '#2a3a5a', [2 * R0 - .4, .05, .4], [0, i / 5 * Math.PI, 0]); fb.put(new THREE.CylinderGeometry(.3, .3, .2, 14), 0, .05, 0, '#ffd23f'); fan.add(fb.mesh(shinyMat())); }
  const airM = toy('#ffffff', { r: .2, em: '#cfefff', ei: .6 }), air = [...Array(12)].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.2, .05), airM); const a = i * 2.4; m.position.set(cx + Math.cos(a) * (R0 - .6) * ((i % 3) / 3 + .3), 1 + (i * 1.3) % Hc, cz + Math.sin(a) * 1.2); k.add(m); return m; });
  let on = false, boost = 0; k.U.push((dt) => { fan.rotation.y += dt * (on ? 22 : 6); for (const m of air) { m.position.y += dt * (on ? 9 : 3); if (m.position.y > Hc) m.position.y = 1; } });
  const go = () => { if (P.layer !== 'space') return; if (P.ride && P.ride.type === 'skydive') { boost = 1.2; k.Sound.whoosh && k.Sound.whoosh(); return; } if (P.ride || Math.abs(P.x - cx) > 8) return;
    k.fact('🪂 A skydiving chamber! A giant fan blows air up so you float, just like flying through the sky. Tap to zoom up!', 'neptuneskydive'); on = true; let y = .9;
    jupiterRide(k, 'skydive', (R, dt) => { const target = 3.2 + Math.sin(R.t * 1.3) * 1.2 + boost * 4; boost = Math.max(0, boost - dt * .7);
      if (R.t > 15) y = Math.max(.9, y - dt * 2.5); else y += (target - y) * Math.min(1, dt * 2.2); /* (the fan slows: float gently down to the floor) */ P.y = y; P.x = cx + Math.sin(R.t * .9) * .9; P.z = cz + Math.cos(R.t * .7) * .5; R.roll = R.t > 15 && y < 1.4 ? 0 : (Math.PI / 2) * (Math.sin(R.t * .5) > 0 ? 1 : -1) + Math.sin(R.t * 3) * .15; R.maxY = Math.max(R.maxY || 0, y);
        if (Math.random() < .1) k.api.burst(P.x, P.y - .4, P.z, ['#ffffff', '#cfefff'], 2, 1.2); return R.t > 15 && y <= .95; }, () => { on = false; P.x = cx - R0 - 1.6; P.y = 0; P.z = 0; k.say('🪂 You flew! Tap the chamber to fly again!', true); }, { noExit: true }); };
  k.tapIt(glass, go, cx, 'neptuneskydivego'); k.tapIt(fan, go);
}
// (build 279, the whole-game review: Neptune's last area began with 35 m of empty ice) DIAMOND RAIN. Scientists think it
// may rain diamonds deep inside Neptune. A dark storm cloud floats over the path: the 🐾 under it (or a tap on it) makes it
// rumble and rain six sparkling diamonds into her lane. They stay on the ice until she walks over them (no hurry, no timer);
// collecting all six is a spoken fact and a discovery, and the cloud can rain again. The cloud is one batch; the six
// diamonds share one geometry and one material that the game already uses, and are hidden when none are out.
function neptuneDiamondRain(k, X) {
  const P = k.P, cx = X + 18, cy = 6.2, cz = -1.2, b = makeBatch(), LOWB = new THREE.SphereGeometry(1, 8, 6);
  /* (four puffs, kept small: a big cloud fills the screen, and screen area is what costs on the phones) */
  [[-1.6, 0, 0, 1.1], [-.2, .35, .1, 1.4], [1.4, .1, -.1, 1.2], [.2, .95, .1, .8]].forEach(([dx, dy, dz, r], i) => b.put(LOWB, cx + dx, cy + dy, cz + dz, i === 3 ? '#55679e' : i % 2 ? '#3b4c8c' : '#2f3f7a', [r, r * .72, r]));
  /* (flat glow material with the light baked into its colours, lighter on top and darker below: no lighting per pixel,
     so the cloud costs far less; measured: lit, it cost 1-2 ms a frame here on the desktop) */
  const cg = b.geometry(), nA = cg.attributes.normal, cA = cg.attributes.color;
  for (let i = 0; i < cA.count; i++) { const l = .62 + .5 * Math.max(0, nA.getY(i)) + .12 * Math.max(0, nA.getZ(i)); cA.setXYZ(i, cA.getX(i) * l, cA.getY(i) * l, cA.getZ(i) * l); }
  const cloud = new THREE.Mesh(cg, glowMat()); cloud.userData.dynamic = true; k.add(cloud);
  const db = makeBatch(); db.put(new THREE.OctahedronGeometry(.4), 0, 0, 0, '#8fe9ff', [1, 1.35, 1]); const dg = db.geometry(), dm = glowMat();
  const offs = [-7, -4.5, -2.2, 2.2, 4.5, 7], ds = offs.map(o => { const m = new THREE.Mesh(dg, dm); m.visible = false; m.userData.dynamic = true; k.add(m); return { m, x: cx + o, y: 0, vy: 0, wait: 0, st: 'none' }; });
  let got = 0, rains = 0, rumbleT = 0, said = false;
  const out = () => ds.some(d => d.st === 'fall' || d.st === 'ground');
  const rain = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - cx) > 9 || out() || rumbleT > 0) return;
    rumbleT = 1.2; rains++; got = 0; k.G.sharedFx && k.G.sharedFx.send('diamonds', cx); /* (Play Together) */ k.Sound.noise(1, 60, 260, .06); k.Sound.tone(90, .8, 'sine', .05, .6);
    ds.forEach((d, i) => { d.st = 'fall'; d.y = cy - .4; d.vy = 0; d.wait = .5 + i * .22; d.m.visible = false; d.m.position.set(d.x, d.y, 0); });
    k.say(said ? '💎 More diamond rain!' : '💎 Diamond rain! Walk over the diamonds to collect them!', true); said = true; };
  k.G.interact.push({ x: cx, y: 0, layer: 'space', icon: '💎', action: 'Make it rain diamonds', hintY: 2.4, run: rain });
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false })); hit.scale.set(5.4, 2.4, 3); hit.position.set(cx, cy + .2, cz); k.add(hit); k.tapIt(hit, rain);
  k.U.push((dt, t) => {
    if (rumbleT > 0) { rumbleT -= dt; cloud.position.x = Math.sin(t * 40) * .06 * Math.min(1, rumbleT); if (rumbleT <= 0) cloud.position.x = 0; } else cloud.position.y = Math.sin(t * .8) * .15;
    for (const d of ds) {
      if (d.st === 'fall') { if (d.wait > 0) { d.wait -= dt; if (d.wait <= 0) d.m.visible = true; continue; }
        d.vy -= 14 * dt; d.y += d.vy * dt; if (d.y <= .45) { d.y = .45; d.st = 'ground'; k.Sound.bell(1400 + (d.x - cx) * 40, .02); k.api.burst(d.x, .3, 0, ['#ffffff', '#bff4ff'], 6, 1.2); } }
      if (d.st === 'ground' || d.st === 'fall') { d.m.position.set(d.x, d.st === 'ground' ? .45 + Math.sin(t * 2.4 + d.x) * .08 : d.y, 0); d.m.rotation.y = t * 2 + d.x; }
      if (d.st === 'ground' && P.layer === 'space' && !P.ride && Math.abs(P.x - d.x) < .9 && P.y < 1.6) {
        d.st = 'got'; d.m.visible = false; got++; k.Sound.bell(523 * Math.pow(1.122, got), .05); k.api.burst(d.x, .8, 0, ['#ffffff', '#bff4ff', '#9fe6ff'], 12, 1.8);
        if (got === ds.length) { setTimeout(() => k.Sound.chime(), 300); k.api.burst(P.x, 1.4, 0, ['#ffffff', '#bff4ff', '#ffd23f', '#9fe6ff'], 28, 3);
          k.say('💎 You collected all six diamonds! Scientists think it really may rain diamonds deep inside Neptune!', true); k.disc('neptunediamonds'); } } } });
  k.G.diamondRain = { cx, ds, cloud, get got() { return got; }, get rains() { return rains; }, rain };
}
const neptune = {
  all(k) { populate(k, [['gloworb', 12, -2.8], ['whirly', 27, -2.6], ['windpup', 36, -3], ['glowjelly', 54, -3.6], ['bluejelly', 76, -2.8], ['windwhale', 88, -3.8], ['seadragon', 102, -3], ['wavebun', 316, -3], ['stormcat', 326, -2.8]]); }, // (build 115) Neptune friends and pets (planet-life.js); none at the windsock (+44) or the geyser (+64)
  sections: [
    [k => neptuneWindSwings(k, k.s0), k => neptuneDoubleSwing(k, k.s0), k => { neptuneBungee2(k, k.s0); k.rocketSign(k.s0 + 4); }],  // (build 71: the bungee you control)   // area 2: the wind swings and the bungee tower
    [k => neptuneSkydive(k, k.s0), k => neptuneSkyDive(k, k.s0), k => { neptuneDiamondRain(k, k.s0); k.rocketSign(k.s0 + 100); }],  // (build 71: + the Big Sky Dive you steer)                             // area 3: the skydiving chamber
  ],
};

// ---------- (build 68) 🪵 VENUS: THE GIANT LOG RIDE ----------
// Sit in a hollow log at the station; it floats up a lift to 18 m, winds along a high water channel, then plunges down
// a giant drop into the splash pool: SPLASH! (pretend water: real Venus is far too hot for water)
function* venusLogRideSteps(k, X) {
  const P = k.P, st = X + 20, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // (build 71) a route about three times longer: lift 1 (22 m), a high channel, a drop, the jungle rapids, a crystal tunnel
  //  through a mountain, lift 2 (30 m), a high water bridge and a giant final drop into the splash pool
  const pts = [[st, .6, -2.4], [st + 5, .6, -3], [st + 9, 2, -5], [st + 14, 9, -7], [st + 19, 16, -8.5], [st + 23, 22, -9.5], [st + 28, 22.3, -11], [st + 32, 22, -15], [st + 28, 21.5, -19], [st + 20, 21, -20],
    [st + 14, 19, -23], [st + 12, 15, -27], [st + 18, 10.5, -29], [st + 26, 10, -27], [st + 34, 9, -24], [st + 42, 7, -26], [st + 48, 5, -23], [st + 54, 4, -26], [st + 60, 4, -29], [st + 68, 4.2, -27],
    [st + 74, 10, -24], [st + 78, 18, -21], [st + 82, 26, -18], [st + 86, 30, -15], [st + 88, 30, -11], [st + 84, 29.6, -8], [st + 76, 29.3, -7], [st + 70, 22, -8], [st + 66, 10, -8.5], [st + 62, 2, -9], [st + 58, .5, -7], [st + 60, .4, -5], [st + 63, .4, -3.2]].map(p => V3(...p));
  const path = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .4), len = path.getLength();
  let uTop = 0, yTop = -1; for (let u = 0; u < .4; u += .002) { const y = path.getPointAt(u).y; if (y > yTop) { yTop = y; uTop = u; } }
  // the flume: a water ribbon between two wooden walls, on posts (one mesh for the wood, one for the water)
  const N = Math.ceil(len / .7), wb = makeBatch(), box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 8), tg = V3(), side = V3(), wpos = [], widx = [];
  for (let i = 0; i <= N; i++) { if (i === N >> 1) yield; /* (mobile review: half the flume per frame) */ const u = i / N, p = path.getPointAt(u); path.getTangentAt(u, tg); side.set(-tg.z, 0, tg.x).normalize(); const yaw = Math.atan2(-tg.z, tg.x), pitch = Math.asin(Math.max(-1, Math.min(1, tg.y)));
    for (const sg of [-1, 1]) wb.put(box, p.x + side.x * .85 * sg, p.y + .15, p.z + side.z * .85 * sg, i % 2 ? '#a8703f' : '#bf8650', [.75, .5, .12], [0, yaw, pitch]);
    wb.put(box, p.x, p.y - .12, p.z, '#8a5a2a', [.75, .1, 1.8], [0, yaw, pitch]);
    if (i % 3 === 0 && p.y > 1.2) for (const sg of [-1, 1]) wb.put(cyl, p.x + side.x * .8 * sg, (p.y - .2) / 2, p.z + side.z * .8 * sg, '#7a4a22', [.09, p.y - .2, .09]);
    for (const sg of [-1, 1]) wpos.push(p.x + side.x * .78 * sg, p.y - .02, p.z + side.z * .78 * sg); if (i < N) { const a = i * 2; widx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  yield;
  const wood = wb.mesh(shinyMat()); wood.castShadow = true; k.add(wood);
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wpos, 3)); wg.setIndex(widx); wg.computeVertexNormals();
  // (build 87) FLOWING WATER: a painted water texture with white foam streaks that scrolls downstream (one texture
  //  offset per frame; the material is the kind the game prepares at start, so no shader pause)
  { const uv = []; for (let i = 0; i <= N; i++) { const vv = i / N * len / 3; uv.push(0, vv, 1, vv); } wg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }
  const wtex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, '#2f8fd8'); gr.addColorStop(.5, '#5fc4ff'); gr.addColorStop(1, '#2f8fd8'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { const x0 = 6 + (i * 23) % 52, y0 = (i * 37) % 128; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 6, y0 + 9, x0, y0 + 18); g.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ map: wtex, roughness: 1, fog: false })); k.add(water); { const host = k.g.parent || k.g; (host.userData.ownedTextures ||= []).push(wtex); } /* (freed with the planet) */
  k.U.push(dt => { wtex.offset.y -= dt * 1.1; });
  yield; // (mobile review: the ride is made in seven parts, one per frame; see venus.sections)
  // the splash pool with a rocky rim, and the station with a striped roof
  const pc = path.getPointAt(.965); const pool = k.sball(pc.x, -.25, pc.z - 1, 6.5, .35, 4.2, '#3f9fe8', { r: .1, cc: .8 });
  rockMounds(k, Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [pc.x + Math.cos(a) * 6.6, .1, pc.z - 1 + Math.sin(a) * 4.3, .7, .45, .6, '#d8a060']; }), VENUS_MOUND); // (gfx: the pool's 14 rim rocks, one matte shaded mesh; they were 14 glossy balls)
  k.sbox(st, 0, -2.6, 4, .5, 2.2, '#e8c89a', { r: .5 }); for (const dx of [-1.8, 1.8]) k.sbox(st + dx, .5, -3.4, .14, 2.5, .14, '#ffffff', { r: .4 });
  for (let i = 0; i < 5; i++) k.sbox(st - 1.7 + i * .85, 3, -2.9, .85, .16, 1.6, i % 2 ? '#ffffff' : '#ff9a2e', { r: .4 });
  // (build 71) the mountain the flume tunnels through (with glowing crystals inside), jungle plants along the rapids
  { const mb = makeBatch(), ball = new THREE.SphereGeometry(1, 12, 9), oct = new THREE.OctahedronGeometry(1); mb.put(ball, st + 57, 4, -31, '#c98a4a', [9, 9, 6]); mb.put(ball, st + 63, 3, -32.5, '#b87a3a', [7, 7.5, 5]);
    const cb = makeBatch(); for (let i = 0; i < 14; i++) { const x = st + 52 + i * 1.2, z = -27.5 + (i % 2 ? -1.6 : 1.6) * .9; cb.put(oct, x, 5.6 + (i % 3) * .5, z, ['#b07bff', '#62f0ff', '#ff6fd8', '#7dffb0'][i % 4], [.25, .6, .25]); }
    for (let i = 0; i < 16; i++) { const x = st + 30 + i * 1.6, z = -22 + (i % 2) * -6.5; cb.put(ball, x, 6 + (i % 3) * .6, z, ['#3cc46e', '#7fe0a0', '#ff6fae', '#ffd23f'][i % 4], [.9, 1.4, .9]); cb.put(new THREE.CylinderGeometry(1, 1, 1, 6), x, 3, z, '#6a8a2a', [.12, 6, .12]); }
    k.add(mb.mesh(shinyMat())); k.add(cb.mesh(glowMat())); }
  const flumeStars = []; { const sm = toy('#ffd23f', { em: '#ffb000', ei: .8 }); for (const [u, off] of [[.2, -.4], [.27, .4], [.36, -.4], [.43, .4], [.5, -.35], [.58, .4], [.75, -.4], [.82, .4]]) { const p = path.getPointAt(u); path.getTangentAt(u, tg); side.set(-tg.z, 0, tg.x).normalize(); const m = new THREE.Mesh(new THREE.OctahedronGeometry(.3), sm); m.position.set(p.x + side.x * off, p.y + 1.1, p.z + side.z * off); k.add(m); flumeStars.push({ u, off, m, got: false }); } }
  // (build 92) THE RAPIDS SPLASH GAME: five round splash targets float beside the rapids (left and right). Steer ◀ ▶
  //  toward one and press JUMP: a jet of water hits it and it spins round and lights up. Hit all five!
  const splashT = []; { const tm = toy('#ff6a3c', { em: '#ff3a1a', ei: .2, r: .35 }), dg = new THREE.CylinderGeometry(.55, .55, .14, 16); for (const [u, sd] of [[.43, 1], [.445, -1], [.46, 1], [.472, -1], [.484, 1]]) /* (all on the rapids before the crystal-cave fork at .493; the last one is on the right, so aiming keeps you on the main channel) */ { const p = path.getPointAt(u); path.getTangentAt(u, tg); side.set(-tg.z, 0, tg.x).normalize();
    const m = new THREE.Mesh(dg, tm.clone()); m.position.set(p.x + side.x * 1.9 * sd, p.y + .9, p.z + side.z * 1.9 * sd); m.rotation.set(Math.PI / 2, 0, Math.atan2(-tg.z, tg.x)); m.userData.dynamic = true; k.add(m); splashT.push({ u, sd, m, hit: false, spin: 0 }); } }
  k.G.venusSplash = splashT;
  k.U.push(dt => { for (const s of splashT) if (s.spin > 0) { s.spin = Math.max(0, s.spin - dt); s.m.rotation.z += dt * 12; } });
  // the log: hollow with lighter ends and a seat (modelled along +x)
  const log = new THREE.Group(); { const lb = makeBatch(); lb.put(new THREE.CylinderGeometry(.62, .62, 2.6, 18, 1, true), 0, .35, 0, '#8a5a3a', 1, [0, 0, Math.PI / 2]); for (const sx of [-1.3, 1.3]) lb.put(new THREE.CylinderGeometry(.62, .62, .08, 18), sx, .35, 0, '#e8c08a', 1, [0, 0, Math.PI / 2]);
    lb.put(new THREE.BoxGeometry(1, 1, 1), 0, .2, 0, '#6a4024', [2.4, .12, 1.1]); lb.put(new THREE.SphereGeometry(.2, 10, 8), 1.4, .9, 0, '#7fe0a0', [1, .6, 1]); log.add(lb.mesh(shinyMat())); }
  log.position.copy(path.getPointAt(0)); log.userData.dynamic = true; k.add(log);
  yield;
  // (build 77) THE WATERFALL SHORTCUT: at the fork (a glowing arch on the high channel), steer ◀ and the log takes a short
  //  waterfall chute straight down to the rapids; go straight on for the long way round
  const nearU = (x, y, z) => { let bu = 0, bd = 1e9; for (let i = 0; i <= 600; i++) { const q = path.getPointAt(i / 600), d = (q.x - x) ** 2 + (q.y - y) ** 2 + (q.z - z) ** 2; if (d < bd) { bd = d; bu = i / 600; } } return bu; };
  const uF = nearU(st + 28, 21.5, -19), uJ = nearU(st + 34, 9, -24), PF = path.getPointAt(uF), PJ = path.getPointAt(uJ);
  const pathB = new THREE.CatmullRomCurve3([PF.clone(), V3(st + 29.5, 20.5, -21), V3(st + 31, 15, -22.5), V3(st + 32.5, 11, -23.5), PJ.clone()], false, 'catmullrom', .4), lenB = pathB.getLength();
  { const hp = new THREE.Mesh(halfPipe(pathB, 70, .95, ['#4fb8ff', '#cfefff'], 8), shinyMat()); k.add(hp); const fb = makeBatch(); for (let i = 0; i < 8; i++) { const q = pathB.getPointAt(.25 + i * .08); fb.put(new THREE.BoxGeometry(1, 1, 1), q.x + 1.2, q.y - 1.2, q.z, i % 2 ? '#ffffff' : '#9fd8ff', [.15, 2.4, 1.6]); }
    fb.put(new THREE.TorusGeometry(1.8, .2, 6, 20, Math.PI), PF.x, PF.y, PF.z, '#62f0ff', 1, [0, Math.atan2(-(PJ.z - PF.z), PJ.x - PF.x) + Math.PI / 2, 0]); k.add(fb.mesh(glowMat())); }
  // (build 93) THE CRYSTAL-CAVE FORK: at the second glowing arch (before the crystal tunnel) steer ◀ and the log takes a
  //  branch round behind the mountain through a sparkling crystal cave, then joins the main channel again; straight on is the tunnel
  const uF2 = nearU(st + 48, 5, -23), uJ2 = nearU(st + 68, 4.2, -27), PF2 = path.getPointAt(uF2), PJ2 = path.getPointAt(uJ2);
  const pathC = new THREE.CatmullRomCurve3([PF2.clone(), V3(st + 51, 4.6, -30.5), V3(st + 57, 4.2, -35), V3(st + 64, 4.2, -33.5), PJ2.clone()], false, 'catmullrom', .4), lenC = pathC.getLength();
  { const hp = new THREE.Mesh(halfPipe(pathC, 60, .95, ['#4fb8ff', '#cfefff'], 8), shinyMat()); k.add(hp); const cb = makeBatch(), oct = new THREE.OctahedronGeometry(1);
    for (let i = 0; i < 18; i++) { const q = pathC.getPointAt(.08 + i * .05), sd = i % 2 ? 1.6 : -1.6; cb.put(oct, q.x + (i % 3 - 1) * .4, q.y + 1.2 + (i % 3) * .5, q.z + sd, ['#b07bff', '#62f0ff', '#ff6fd8', '#7dffb0'][i % 4], [.28, .7, .28]); }
    cb.put(new THREE.TorusGeometry(1.8, .2, 6, 20, Math.PI), PF2.x, PF2.y, PF2.z, '#ff6fd8', 1, [0, Math.atan2(-(PJ2.z - PF2.z), PJ2.x - PF2.x) + Math.PI / 2, 0]); k.add(cb.mesh(glowMat())); }
  yield;
  // (build 237) DUCK THE BRANCHES: three low leafy branches hang across the channel on flat stretches that every route
  //  passes (not on a part a fork skips); ▼ as the log passes and she leans right back under it (a ding); forget, and
  //  it is a leafy BONK and a giggle (no losing); duck all three in one ride: the hottest-planet fact
  const branches = []; { const flat = [], skip = u => (u > uF - .03 && u < uJ + .03) || (u > uF2 - .03 && u < uJ2 + .03) || (u > .41 && u < .5) || u < .06 || u > .9; /* (not on a part one route skips, nor among the splash targets) */
    for (let u = .06; u < .9; u += .005) { path.getTangentAt(u, tg); if (Math.abs(tg.y) < .06 && !skip(u)) flat.push(u); }
    const cand = []; for (const u of flat) if (!cand.length || u - cand[cand.length - 1] > .05) cand.push(u); /* (on today's track: about .16 on the high channel, .745 and .80 near the end) */
    const bb = makeBatch(), bx = new THREE.BoxGeometry(1, 1, 1), lf = new THREE.SphereGeometry(1, 8, 6);
    for (const u of cand.slice(0, 3)) { const p = path.getPointAt(u); path.getTangentAt(u, tg); side.set(-tg.z, 0, tg.x).normalize(); const ry = Math.atan2(-side.z, side.x);
      for (const s of [-1, 1]) bb.put(bx, p.x + side.x * 2 * s, p.y + .9, p.z + side.z * 2 * s, '#6a4024', [.22, 1.9, .22]);
      bb.put(bx, p.x, p.y + 1.75, p.z, '#7a4a2a', [4.2, .2, .2], [0, ry, 0]); for (let i = -2; i <= 2; i++) bb.put(lf, p.x + side.x * i * .8, p.y + 1.62, p.z + side.z * i * .8, i % 2 ? '#3cc46e' : '#7fe0a0', [.42, .3, .42]);
      branches.push({ u, done: false }); }
    if (branches.length) k.add(bb.mesh(shinyMat())); }
  k.G.venusBranches = branches;
  // (build 253) THE BRINK: at the top of the giant final drop the log stops right at the edge and teeters, with the splash
  //  pool far below. Press JUMP and she gives it a big push: over it goes, faster, and a fact about Venus's giant mountain.
  //  Or just wait: after a few seconds it tips over by itself (no losing, never stuck)
  let uBr = .85; { let ym = 0, um = .5; for (let u = .5; u < .95; u += .002) { const y = path.getPointAt(u).y; if (y > ym) { ym = y; um = u; } }
    for (let u = um; u < .95; u += .002) { path.getTangentAt(u, tg); if (tg.y < -.15) { uBr = u - .004; break; } } }
  k.G.venusBrink = { u: uBr };
  yield;
  const place = (u, pth = path) => { const p = pth.getPointAt(u); pth.getTangentAt(u, tg); log.position.copy(p); log.rotation.set(0, Math.atan2(-tg.z, tg.x), 0); log.rotateZ(Math.asin(Math.max(-1, Math.min(1, tg.y)))); return p; };
  place(0);
  const go = () => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - st) > 8) return;
    if (TOG.busy) { if (TOG.tapJoin && TOG.tapJoin()) return; k.say('🪵 Your friend is riding the log! Wait here and hop in next time!', true); return; } /* (build 104: a friend's log is out) */
    k.say('🪵 All aboard the log! Hold on tight!', true);
    let u = 0, v = 3, splashed = false, crest = .6, off = 0, onB = false, ub = 0, vb = 0, onC = false, uc = 0, taps0 = k.G.downTaps || 0, ducks = 0, bonks = 0; for (const f of flumeStars) { f.got = false; f.m.visible = true; } for (const q of splashT) { q.hit = false; q.m.material.emissiveIntensity = .2; } for (const br of branches) br.done = false; let hits = 0;
    k.say('🪵 Steer the log with ◀ ▶ to catch the stars! Press JUMP to SPLASH!', true);
    jupiterRide(k, 'logride', (R, dt) => {
      if (onB) { vb = Math.min(16, vb + dt * 9); ub = Math.min(1, ub + vb / lenB * dt); const pb = place(ub, pathB); P.x = pb.x; P.y = pb.y + .25; P.z = pb.z; R.roll = -.5; if (Math.random() < dt * 12) k.api.burst(pb.x, pb.y, pb.z, ['#ffffff', '#cfefff'], 2, 1.4);
        if (ub >= 1) { onB = false; u = uJ; v = vb; crest = PJ.y + vb * vb / 18; k.api.burst(pb.x, pb.y + .4, pb.z, ['#ffffff', '#4fb8ff'], 20, 3); k.Sound.boing(); } return false; }
      if (onC) { uc = Math.min(1, uc + Math.max(3.5, v) / lenC * dt); const pc = place(uc, pathC); P.x = pc.x; P.y = pc.y + .25; P.z = pc.z; R.roll = 0; if (Math.random() < dt * 5) k.api.burst(pc.x, pc.y + 1.5, pc.z, ['#b07bff', '#62f0ff', '#ff6fd8', '#ffffff'], 2, 1.2);
        if (uc >= 1) { onC = false; u = uJ2; R.pu = u; k.Sound.chime(); } return false; }
      if (!R.forked2 && u >= uF2 - .002 && u <= uF2 + .05) { /* (the first step at or past the arch, however big the step) */ R.forked2 = true; if (off < -.2) { onC = true; uc = 0; R.cave = true; k.Sound.twinkle && k.Sound.twinkle(); k.say('💎 The crystal cave! Look at all the sparkles!', true); k.disc('venuscrystalcave'); return false; } }
      if (!R.forked && u >= uF - .002 && u <= uF + .05) { R.forked = true; if (off < -.2) { onB = true; ub = 0; vb = v; R.shortcut = true; k.Sound.whoosh(); k.say('💦 The waterfall shortcut! SPLOOSH!', true); return false; } }
      if (!R.overEdge && u >= uBr) { /* (build 253) the brink: stop at the edge and teeter until JUMP (or a few seconds) */
        if (R.brink == null) { R.brink = 0; u = uBr; R.pu = u; k.Sound.tone(300, .35, 'sine', .05, 1.6); k.say('🪵 Wow, look how high! Press JUMP to push the log over the edge!', true); }
        R.brink += dt; const p = place(u); off *= Math.max(0, 1 - dt * 3); side.set(-tg.z, 0, tg.x).normalize(); const w = Math.sin(R.brink * 7) * .12; log.rotateZ(w);
        P.x = p.x + side.x * off; P.y = p.y + .25; P.z = p.z + side.z * off; log.position.x = P.x; log.position.z = P.z; R.roll = w * 3 * (tg.x >= 0 ? 1 : -1);
        if (R.push || R.brink > 4) { R.overEdge = true; crest = Math.max(crest, p.y); if (R.push) { R.pushed = true; crest += 2.5; k.Sound.whoosh && k.Sound.whoosh(); k.Sound.giggle && k.Sound.giggle(); k.api.burst(p.x, p.y + .6, p.z, ['#ffffff', '#cfefff', '#ffd23f'], 16, 2.4);
            k.fact('⛰️ What a push! Venus has a giant mountain called Maxwell Montes. It is even taller than the tallest mountain on Earth!', 'venusbrink'); } else k.say('🪵 Here we gooo!', true); }
        return false; }
      path.getTangentAt(u, tg); const lift = tg.y > .12 && u < .9, y0 = path.getPointAt(u).y;
      if (lift) { v = 3.2; crest = y0; if (R.t % .4 < dt) k.Sound.tone(220, .05, 'square', .02, 1); }
      else { crest = Math.max(y0, crest - dt * .35); v = Math.max(2.6, Math.min(17, Math.sqrt(7 + 2 * 9 * Math.max(0, crest - y0)))); if (splashed) v = Math.max(2.2, v - dt * 14); }
      R.pu = u; u = Math.min(1, u + v / len * dt); const p = place(u); R.maxY = Math.max(R.maxY || 0, p.y); R.maxV = Math.max(R.maxV || 0, v);
      const sx = k.api.stick ? k.api.stick().x : 0; off = Math.max(-.45, Math.min(.45, off + sx * dt * 1.6 * (lift ? 0 : 1))); if (lift || u > .95) off *= .9;
      side.set(-tg.z, 0, tg.x).normalize(); log.position.x += side.x * off; log.position.z += side.z * off; p.x += side.x * off; p.z += side.z * off; R.offMax = Math.max(R.offMax || 0, Math.abs(off));
      for (const f of flumeStars) if (!f.got && (R.pu ?? 0) <= f.u + .006 && u >= f.u - .006 && Math.abs(off - f.off) < .3) /* (passed it since the last frame, even on a slow phone) */ { f.got = true; f.m.visible = false; R.stars = (R.stars || 0) + 1; k.Sound.tone(560 + R.stars * 60, .15, 'sine', .07, 1.5); k.api.burst(f.m.position.x, f.m.position.y, f.m.position.z, ['#ffd23f', '#ffffff'], 10, 1.6); }
      if (u > .4 && u < .55 && Math.random() < dt * 4) k.api.burst(p.x + (Math.random() - .5), p.y + .2, p.z, ['#ffffff', '#cfefff'], 3, 1.2);   // foam on the rapids
      if (!splashed && u > .93 && p.y < 1 && v > 6) { splashed = true; R.splashed = true; for (let i = 0; i < 4; i++) k.api.burst(p.x + (Math.random() - .5) * 2, .6 + i * .5, p.z, ['#ffffff', '#cfefff', '#4fb8ff'], 30, 5); k.Sound.whoosh && k.Sound.whoosh(); k.say('💦 SPLAAASH!', true); }
      if (!R.whee && u > .6 && v > 10) { R.whee = 1; k.Sound.whoosh && k.Sound.whoosh(); }
      P.x = p.x; P.y = p.y + .25; P.z = p.z; P.facing = tg.x >= 0 ? 1 : -1; R.roll = Math.max(-.6, Math.min(.6, Math.asin(Math.max(-1, Math.min(1, tg.y))) * (tg.x >= 0 ? 1 : -1)));
      { const tp = k.G.downTaps || 0, st2 = k.api.stick ? k.api.stick() : { y: 0 }; if (tp !== taps0 || st2.y < -.5) { R.duckT = .9; taps0 = tp; } R.duckT = Math.max(0, (R.duckT || 0) - dt); if (R.duckT > 0 || branches.some(br => !br.done && br.u - u < v * .5 / len && br.u >= u)) /* (she leans back by herself just before a branch; ▼ in time makes it a star duck) */ R.roll = 1.05 * (tg.x >= 0 ? 1 : -1); /* (build 237) ▼: lean right back */
        for (const br of branches) if (!br.done && (R.pu ?? 0) <= br.u && u >= br.u) { br.done = true; if (R.duckT > 0) { ducks++; R.ducks = ducks; k.Sound.tone(600 + ducks * 90, .15, 'triangle', .06, 1.4); k.api.burst(p.x, p.y + 1.7, p.z, ['#7fe0a0', '#ffffff'], 8, 1.4);
            if (ducks === branches.length) { k.Sound.chime(); k.fact('🌿 You ducked under every branch! Venus is the hottest planet of all, hotter than an oven, even though Mercury is closer to the Sun!', 'venusduck'); } else if (ducks === 1) k.say('🌿 Duck! Great ducking!', false); }
          else { bonks++; R.bonks = bonks; k.Sound.boing(); k.Sound.giggle && k.Sound.giggle(); k.api.burst(p.x, p.y + 1.7, p.z, ['#3cc46e', '#7fe0a0', '#6a4024'], 12, 1.8); if (bonks === 1) k.say('🌿 Under the branch! Leaves everywhere! Press ▼ to duck!', true); } } }
      return u >= 1; }, () => { P.x = st + 66; P.y = 0; P.z = 0; place(0); k.say('🪵 What a ride! Tap the log to ride again!', true); }, { noExit: true });
    if (P.ride) P.ride.onJump = () => { k.api.burst(P.x, P.y + .6, P.z, ['#ffffff', '#cfefff', '#4fb8ff'], 18, 3); k.Sound.pop && k.Sound.pop(); P.ride.splashes = (P.ride.splashes || 0) + 1;
      if (P.ride.brink != null && !P.ride.overEdge) { P.ride.push = true; return; } /* (build 253) at the brink JUMP is the big push */
      /* (build 92) the splash game: a jet of water hits the nearest target on the side you steer toward */
      if (onB) return; const q = splashT.find(q => !q.hit && u > q.u - .03 && u < q.u + .012 && off * q.sd >= -.05); if (!q) return; q.hit = true; q.spin = 1.2; q.m.material.emissiveIntensity = 1.3; hits++; P.ride.hits = hits;
      const a = q.m.position; for (let i = 1; i <= 4; i++) k.api.burst(P.x + (a.x - P.x) * i / 4, P.y + .8 + (a.y - P.y - .8) * i / 4, P.z + (a.z - P.z) * i / 4, ['#ffffff', '#4fb8ff'], 5, 1.2);
      k.Sound.tone(520 + hits * 80, .15, 'triangle', .07, 1.5); if (hits === 1) k.say('💦 SPLASH! You hit a target! Steer toward the next one!', false);
      if (hits === splashT.length) { k.Sound.chime(); k.say('💦 You splashed all five targets!', true); k.disc('venussplashgame'); } }; };
  k.tapIt(log, go, st, 'venuslogride');
  // (build 104) THE LOG RIDE TOGETHER (Play Together): the log holds two. Standing at the station when a friend sets off, you
  //  hop in behind them; friends who watch see the log carry its riders (multiplayer.js moves this log). Nothing new is sent:
  //  a friend on the log is known from where they are (on the water channel) and their riding flag.
  const samples = []; for (const [pth, n] of [[path, 600], [pathB, 60], [pathC, 60]]) for (let i = 0; i <= n; i++) { const p = pth.getPointAt(i / n); samples.push([p.x, p.y, p.z, i / n, pth]); }
  const nearest = (x, y, z) => { let b = null, bd = 9; for (const q of samples) { const dx = q[0] - x, dy = q[1] + .25 - y, dz = q[2] - z, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; b = q; } } return b; }; // (within 3 m of the channel)
  const seatV = new THREE.Vector3(), P0 = path.getPointAt(0);
  const putAt = s => { const q = nearest(s.x, s.y, s.z); if (q) place(q[3], q[4]); log.position.set(s.x, s.y - .25, s.z); log.updateMatrixWorld(); };
  const TOG = k.G.venusLog = {
    log, st, busy: false, tapJoin: () => !!(k.G.venusLogTap && k.G.venusLogTap()),
    alive: () => { let o = log; while (o.parent) o = o.parent; return !!o.isScene; },
    onFlume: (x, y, z) => !!nearest(x, y, z),
    nearStart: x => Math.abs(x - P0.x) < 12, atStation: x => Math.abs(x - st) < 8,
    showAt: s => { if (P.ride && P.ride.type === 'logride') return; TOG.busy = true; putAt(s); },
    reset: () => { TOG.busy = false; if (!P.ride || P.ride.type !== 'logride') place(0); },
    seatBehind: out => { log.updateMatrixWorld(); log.localToWorld(seatV.set(-.85, .25, 0)); out[0] = seatV.x; out[1] = seatV.y - .05; out[2] = seatV.z; return out; },
    join: friend => { if (P.layer !== 'space' || P.ride) return false; TOG.busy = false; k.say('🪵 You hop in the log behind your friend! Hold on tight!', true); k.Sound.chime && k.Sound.chime();
      jupiterRide(k, 'logride', (R, dt) => { const s = friend(); if (!s) return true; putAt(s); log.localToWorld(seatV.set(-.85, .25, 0)); P.x = seatV.x; P.y = seatV.y; P.z = seatV.z; P.facing = s.vx < 0 ? -1 : 1; R.roll = 0; return false; },
        () => { P.x = st + 64.8; P.y = 0; P.z = 0; place(0); k.say('🪵 What a ride together!', true); }, { noExit: true });
      P.ride.passenger = true; P.ride.onJump = () => { k.api.burst(P.x, P.y + .6, P.z, ['#ffffff', '#cfefff', '#4fb8ff'], 18, 3); k.Sound.pop && k.Sound.pop(); }; return true; },
  };
  k.tapIt(pool, () => k.fact('🌊 The splash pool! Real Venus is far too hot for water, so this water is pretend!', 'venuspool'), pc.x, 'venuspool');
}
// (build 280, the whole-game review: Venus's last area had no activity at all) THE VOLCANO GARDEN. Venus has more
// volcanoes than any other planet. Three little volcanoes stand beside the path; the 🐾 at one (or a tap) makes it puff up
// a fountain of sparkles in its own colours with its own deep BOOM. Waking all three is a spoken fact and a discovery.
// The cones and their glowing craters are one batch (the shared flat glow material): one draw call, no new shaders.
function venusVolcanoGarden(k, X) {
  const P = k.P, z = -2.7, b = makeBatch();
  const VS = [{ id: 'red', x: X + 232, h: 1.7, col: '#8a4a34', sp: ['#ff5a2e', '#ffb03a', '#ffe36e'], f: 98 },
              { id: 'purple', x: X + 239.5, h: 2.3, col: '#6a4a6e', sp: ['#c86bff', '#ff7ad9', '#ffffff'], f: 131 },
              { id: 'gold', x: X + 260, h: 2, /* (not 268: the flower pegasus friend lives at 270, and the 🐾 picks the nearest) */ col: '#8a6a3a', sp: ['#ffd23f', '#fff2a0', '#ff9a2e'], f: 165 }];
  for (const v of VS) { const r = .55 + v.h * .45;
    b.put(new THREE.CylinderGeometry(.38, r, v.h, 10), v.x, v.h / 2, z, v.col); b.put(new THREE.CylinderGeometry(r + .25, r + .45, .25, 10), v.x, .12, z, '#c9a070');
    b.put(new THREE.SphereGeometry(.3, 6, 4), v.x - r * .7, .25, z + r * .5, '#7a5a40', [1.2, .7, 1]); b.put(new THREE.SphereGeometry(.25, 6, 4), v.x + r * .8, .2, z - .2, '#9a7a50', [1, .6, 1]);
    b.put(new THREE.CylinderGeometry(.3, .3, .06, 10), v.x, v.h + .01, z, v.sp[0]); }
  /* (one batch in the shared flat glow material, with the light baked into its colours: sunny tops and sides, darker
     backs. Measured: lit cones and a separate crater batch were 1-3 ms slower where she stands between them) */
  const vg = b.geometry(), nA = vg.attributes.normal, cA = vg.attributes.color, pA = vg.attributes.position;
  for (let i = 0; i < cA.count; i++) { const hot = pA.getY(i) > .3 && VS.some(v => Math.abs(pA.getY(i) - v.h - .04) < .05 && Math.abs(pA.getX(i) - v.x) < .35); if (hot) continue;
    const l = .58 + .32 * Math.max(0, nA.getY(i)) + .3 * Math.max(0, nA.getZ(i)) + .12 * Math.max(0, -nA.getX(i)); cA.setXYZ(i, cA.getX(i) * l, cA.getY(i) * l, cA.getZ(i) * l); }
  const vm = new THREE.Mesh(vg, glowMat()); k.add(vm);
  const woke = new Set(); let cool = 0;
  const erupt = v => { if (P.layer !== 'space' || cool > 0) return; cool = .7; k.G.sharedFx && k.G.sharedFx.send('volcano', v.x); /* (Play Together: friends nearby see it too) */
    k.Sound.tone(v.f, .6, 'sine', .09, .5); k.Sound.noise(.7, 80, 500, .05); k.Sound.bell(v.f * 4, .03, .15);
    for (let j = 0; j < 3; j++) setTimeout(() => k.api.burst(v.x, v.h + .2, z, v.sp, 14, 3.2 + j * .6), j * 160);
    const was = woke.size; woke.add(v.id); k.disc('venusvolcano_' + v.id);
    if (woke.size === VS.length && was < VS.length) setTimeout(() => { k.Sound.chime(); for (const w of VS) k.api.burst(w.x, w.h + .4, z, w.sp, 20, 4.5);
      k.say('🌋 You woke all three volcanoes! Venus is the hottest planet of all, even hotter than Mercury!', true); k.disc('venusvolcanoes'); }, 900);
    else if (!was) k.say('🌋 BOOM! Venus has more volcanoes than any other planet! Find the other volcanoes!', true); };
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false }));
  for (const v of VS) { k.G.interact.push({ x: v.x, y: 0, layer: 'space', icon: '🌋', action: 'Wake the volcano', hintY: v.h + .9, run: () => erupt(v) });
    const h = hit.clone(); h.scale.set(2.4, v.h + .6, 2.4); h.position.set(v.x, v.h / 2, z); k.add(h); k.tapIt(h, () => erupt(v)); }
  k.U.push(dt => { cool = Math.max(0, cool - dt); });
  k.G.volcanoGarden = { list: VS, woke, mesh: vm };
}
const venus = {
  all(k) { populate(k, [['mistlamb', 14, -2.8], ['nimbus', 28, -2.6], ['airfish', 44, -2.8], ['coral', 58, -3.4], ['dewdrop', 74, -2.8], ['puffo', 88, -2.8], ['puffbird', 102, -3], ['cloudkit', 250, -3], ['sunsetfly', 290, -3]]); }, // (build 110) Venus friends and pets (planet-life.js)
  sections: [
    [k => { k.logRide = venusLogRideSteps(k, k.s0); k.logRide.next(); }, ...Array(5).fill(k => k.logRide.next()), k => { while (!k.logRide.next().done); k.rocketSign(k.s0 + 4); }],   // area 2: the giant log ride (mobile review: in seven parts, one per frame)
    k => { const X = k.s0; rockMounds(k, Array.from({ length: 6 }, (_, i) => [X + 14 + i * 15, .4, -7 - (i % 3) * 2, 2 + (i % 2), 1.2, 1.6, '#d8a060']), VENUS_MOUND); /* (gfx: 6 glossy balls -> 1 matte shaded mesh) */ venusVolcanoGarden(k, X - 220); k.rocketSign(X + 100); },   // area 3: (build 280) the Volcano Garden
  ],
};

// ---------- (build 68) 🪐 SATURN: THE STAR BLASTER (spin, shoot up, drop) and the RING RACEWAY ----------
function saturnStarBlaster(k, X) {
  const P = k.P, cx = X + 40, cz = -5, T = 60, b = makeBatch(), cyl = new THREE.CylinderGeometry(1, 1, 1, 20); /* (build 71: 60 m, was 38) */
  for (let i = 0; i < 20; i++) b.put(cyl, cx, i * 3 + 1.5, cz, i % 2 ? '#ffffff' : '#9b6cff', [.9, 3, .9]);
  b.put(new THREE.ConeGeometry(1, 1, 20), cx, T + 2.2, cz, '#ffd23f', [1.6, 3, 1.6]); b.put(new THREE.SphereGeometry(1, 14, 10), cx, T + 4, cz, '#ff4f9a', .5);
  b.put(cyl, cx, .25, cz, '#5a4a8a', [5.5, .5, 5.5]); const tw = b.mesh(shinyMat()); tw.castShadow = true; k.add(tw);
  // the spinning ring of seats (one mesh), lights chasing round
  const rig = new THREE.Group(); rig.position.set(cx, 1.2, cz); k.add(rig); { const rb = makeBatch(); rb.put(new THREE.TorusGeometry(3.2, .18, 10, 40), 0, 0, 0, '#ffd23f', 1, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = Math.cos(a) * 3.2, z = Math.sin(a) * 3.2; rb.put(new THREE.BoxGeometry(1, 1, 1), x, .3, z, ['#ff4f6a', '#5aa8ff', '#7fe0a0', '#ff9a2e'][i % 4], [.8, .6, .8], [0, -a, 0]); rb.put(new THREE.BoxGeometry(1, 1, 1), x * 1.08, .8, z * 1.08, '#ffffff', [.12, .9, .7], [0, -a, 0]); }
    for (let i = 0; i < 4; i++) rb.put(new THREE.BoxGeometry(1, 1, 1), 0, 0, 0, '#c9a6ff', [6.4, .12, .2], [0, i * Math.PI / 4, 0]); rig.add(rb.mesh(shinyMat())); }
  const SB = k.G.starBlaster = { ph: null, y: 0, vy: 0 };
  let idle = .4; k.U.push(dt => { if (!(P.ride && P.ride.type === 'blaster')) { rig.rotation.y += dt * idle; rig.position.y += (1.2 - rig.position.y) * Math.min(1, dt * 3); } });
  starField(k, [...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2; return [cx + Math.cos(a) * 3.2, 30 + (i % 3) * 11, cz - Math.sin(a) * 3.2]; }), () => { k.Sound.chime(); k.say('⭐ You caught all the Star Blaster stars!', true); k.disc('saturnblasterstars'); });
  const go = (mode = 'normal') => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - cx) > 10) return; k.say(mode === 'gentle' ? '🐌 The gentle ride: a slow spin and a little hop up. Hold on!' : mode === 'wild' ? '🚀 The WILD ride! Super fast spin, then a giant blast!' : '🌀 Buckle up! Press JUMP to spin faster: the faster you spin, the higher you BLAST OFF! Push ▶ to see the whole tower.', true);
    let ph = 'spin', w = 0, y = 1.2, vy = 0, wMax = mode === 'wild' ? 8.5 : mode === 'gentle' ? 3 : 5; const capW = mode === 'gentle' ? 4 : 10;
    const RR = jupiterRide(k, 'blaster', (R, dt) => {
      if (ph === 'spin') { w = Math.min(wMax, w + dt * 2.2); if (R.t > 5.5) { ph = 'up'; vy = 14 + w * 3; R.wLaunch = w; k.Sound.whoosh && k.Sound.whoosh(); k.say('🚀 WHOOOOSH! Up we go!', true); } }
      else if (ph === 'up') { y += vy * dt; vy = vy - dt * 9; if (y >= T - 3 || vy <= 0) { y = Math.min(y, T - 3); ph = 'hang'; R.h = R.t; } }
      // (build 229) YOU CHOOSE THE DROP: at the top she waits for JUMP (it drops by itself after 8 s), and on the way down each
      //  JUMP puffs the air brake (about a second of gentle floating); slow enough at the bottom is a feather-soft landing (fast just bounces: no losing)
      else if (ph === 'hang') { w = Math.max(w, 3); if (!R.told) { R.told = 1; k.say('🎯 So high! Press JUMP when you want to DROP!', true); } if (R.dropNow || R.t - R.h > 8) { ph = 'drop'; vy = 0; R.chose = !!R.dropNow; R.dropNow = false; k.Sound.whoosh && k.Sound.whoosh(); k.say(R.chose ? '😮 You let go! DOWN! Press JUMP to puff the brakes!' : '😮 Uh oh... DOWN! Press JUMP to puff the brakes!', true); } }
      else if (ph === 'drop') { if (R.brake > 0) { R.brake -= dt; vy += (-7 - vy) * Math.min(1, dt * 6); } else vy -= 22 * dt; y += vy * dt; if (y <= 2.2) { y = 2.2; R.landV = vy; const soft = vy > -13; ph = 'bounce'; vy = soft ? 3 : 6; k.Sound.boing && k.Sound.boing();
          if (soft) { R.soft = 1; k.Sound.chime && k.Sound.chime(); k.api.burst(P.x, 2.5, P.z, ['#ffffff', '#ffd23f', '#c9a6ff'], 18, 2); k.fact('🪶 A feather-soft landing! Saturn is huge, but it is made of light gas, so on Saturn you would weigh about the same as on Earth.', 'saturnblastersoft'); } else k.say('💥 BOING! Puff the brakes on the way down for a soft landing!', true); } }
      else if (ph === 'bounce') { vy -= 14 * dt; y += vy * dt; if (y <= 1.2) { y = 1.2; ph = 'slow'; } }
      else if (ph === 'slow') { w = Math.max(0, w - dt * 2.5); if (w <= .2) return true; }
      SB.ph = ph; SB.y = y; SB.vy = vy; rig.rotation.y += w * dt; rig.position.y = y; R.maxY = Math.max(R.maxY || 0, y); R.maxW = Math.max(R.maxW || 0, w);
      { const sc = k.api.stick ? k.api.stick() : { x: 0 }; if (sc.x > .5 && !R.wide) { R.wide = true; R.views = (R.views || 0) + 1; } else if (sc.x < -.5 && R.wide) R.wide = false; /* (build 84: ▶ the WIDE view of the whole tower, ◀ back close) */
        if (R.wide) k.G.camOverride = { blaster: true, pos: [cx + 24, y + 6, cz + 36], look: [cx, y, cz] }; else if (k.G.camOverride && k.G.camOverride.blaster) k.G.camOverride = null; }
      const a = -rig.rotation.y; P.x = cx + Math.cos(a) * 3.2; P.z = cz + Math.sin(a) * 3.2; P.y = y + .3; P.facing = Math.sin(a) > 0 ? -1 : 1; R.roll = Math.min(.5, w * .07);
      if (w > 4 && Math.random() < .15) k.api.burst(P.x, P.y + .5, P.z, ['#ffffff', '#ffd23f', '#c9a6ff'], 2, 1.5); return false;
    }, () => { if (k.G.camOverride && k.G.camOverride.blaster) k.G.camOverride = null; P.x = cx + 4.6; P.y = 0; P.z = 0; k.say('🌀 Wow! Tap the Star Blaster to go again!', true); }, { noExit: true });
    const RP = P.ride; if (RP) RP.cue = () => ph === 'hang' || (ph === 'spin' && wMax < capW) ? 'jump' : null; if (RP) RP.onJump = () => { if (ph === 'hang') { RP.dropNow = true; return; } if (ph === 'drop') { if (y > 3) { RP.brake = 1; RP.puffs = (RP.puffs || 0) + 1; k.Sound.tone(220, .15, 'sine', .05, 1.5); k.api.burst(P.x, P.y + 1.2, P.z, ['#ffffff', '#e8e8f0'], 8, 1.6); } return; } if (ph === 'spin') { wMax = Math.min(capW, wMax + 1.2); w = Math.min(wMax, w + .8); k.Sound.tone(300 + wMax * 40, .1, 'triangle', .05, 2); k.api.burst(P.x, P.y + .5, P.z, ['#ffd23f', '#c9a6ff'], 6, 1.4); } }; };
  // (build 91) GENTLE or WILD: two picture pads beside the ride (a snail and a rocket)
  const gpad = k.sball(cx - 6.5, .1, -1, 1.4, .2, 1.2, '#7fe0a0', { em: '#7fe0a0', ei: .3 }), snail = k.sball(cx - 6.5, .8, -1, .45, .35, .3, '#ffd23f', { r: .4 });
  const wpad = k.sball(cx + 6.5, .1, -1, 1.4, .2, 1.2, '#ff4f6a', { em: '#ff4f6a', ei: .3 }), rkt = k.sball(cx + 6.5, 1, -1, .25, .7, .25, '#ffffff', { r: .3 });
  for (const [m, md] of [[gpad, 'gentle'], [snail, 'gentle'], [wpad, 'wild'], [rkt, 'wild']]) k.tapIt(m, () => go(md));
  k.G.interact.push({ x: cx - 6.5, y: 0, layer: 'space', disc: 'saturnblastergentle', run: () => go('gentle'), hintY: 2.4 }, { x: cx + 6.5, y: 0, layer: 'space', disc: 'saturnblasterwild', run: () => go('wild'), hintY: 2.4 });
  k.tapIt(rig, () => go(), cx, 'saturnblaster'); k.tapIt(tw, go);
}
// (build 276, the whole-game review: Saturn from about 165 to 220 m was empty sand) SATURN'S MOON GARDEN. Six of Saturn's real
// moons, each with its own look, sit on glowing stands at her height. The 🐾 at a moon (or a tap) rings its own note (the six
// make a little tune walking along) and the voice says one thing about it; the moon she greets glows. Greeting all six is a
// discovery. Beside icy Enceladus a GEYSER pad (Enceladus really sprays ice into space) shoots her up to a star.
// The moons and stands are one batch (one draw call); the glow is one shared ring that moves to the moon she greets.
function saturnMoonGarden(k, X) {
  const P = k.P, z = -3.4, b = makeBatch(), ball = new THREE.SphereGeometry(1, 16, 12), cyl = new THREE.CylinderGeometry(1, 1, 1, 12);
  const MOONS = [
    ['titan', 1, '#e8a04a', .9, "Titan is Saturn's biggest moon. It has a thick orange sky, and lakes!", 392],
    ['enceladus', 1, '#f4fbff', .55, 'Enceladus is a snowball moon. Its geysers spray ice into space! Step on the geyser!', 440],
    ['mimas', 1, '#b8b8c4', .55, 'Mimas has one giant crater. It looks like a big round eye!', 494],
    ['iapetus', 1, '#d8d0c0', .65, 'Iapetus is two colours: one side dark like chocolate, one side light like snow!', 523],
    ['rhea', 1, '#c8ccd8', .7, 'Rhea is cold and icy, and very, very old.', 587],
    ['hyperion', 1, '#c8a878', .5, 'Hyperion is shaped like a potato, full of holes like a sponge. It tumbles as it goes round!', 659],
  ];
  const list = MOONS.map(([id, , col, r, say, note], i) => {
    const x = X + [60, 67, 74, 80.5, 90, 97][i], y = 1.5 + r; // (spaced round the cloud monkey's craft home at X + 85, so each 🐾 reaches its own)
    b.put(cyl, x, .5, z, '#7a6aa8', [.14, 1, .14]); b.put(cyl, x, .06, z, '#c9a6ff', [.6, .12, .6]); b.put(cyl, x, 1.02, z, '#c9a6ff', [.32, .06, .32]);
    if (id === 'iapetus') { b.put(ball, x, y, z, '#4a3a30', r, [0, 0, 0]); b.put(new THREE.SphereGeometry(1, 16, 12, 0, Math.PI), x, y, z + .01, col, r * 1.01, [0, -Math.PI / 2, 0]); }
    else if (id === 'hyperion') { b.put(ball, x, y, z, col, [r * 1.3, r * .85, r], [.3, .5, .2]); for (let j = 0; j < 5; j++) b.put(ball, x + Math.cos(j * 1.3) * r * .9, y + Math.sin(j * 2.1) * r * .5, z + .5 * r, '#8a6a48', r * .18); }
    else b.put(ball, x, y, z, col, r);
    if (id === 'mimas') { b.put(ball, x - r * .35, y + r * .2, z + r * .82, '#8a8a98', r * .36); b.put(ball, x - r * .35, y + r * .2, z + r * .95, '#9a9aa8', r * .2); }
    if (id === 'titan') b.put(ball, x, y, z, '#ffc878', r * 1.08); // (its hazy orange sky, a soft shell)
    return { id, x, y, r, say, note, i };
  });
  // the Enceladus geyser pad (on the path, in front of Enceladus) and its star
  const E = list[1], gx = E.x + 2.5; /* (beside Enceladus, so standing in front of the moon to greet it does not launch her) */ b.put(cyl, gx, .05, -1, '#bfeaff', [1, .1, .9]); b.put(cyl, gx, .11, -1, '#ffffff', [.45, .04, .4]);
  k.add(b.mesh(shinyMat()));
  const gb = makeBatch(); gb.put(new THREE.TorusGeometry(1, .06, 6, 28), 0, 0, 0, '#fff2a0'); const glow = gb.mesh(glowMat()); glow.visible = false; glow.userData.dynamic = true; k.add(glow);
  const seen = new Set(); let glowT = 0, cool = 0, gFact = false, armed = true; // (the geyser fires when she steps ON it, not again each time she lands back on it)
  const greet = m => { k.G.sharedFx && k.G.sharedFx.send('moonhi', m.x); /* (Play Together) */ k.Sound.bell(m.note, .05); k.Sound.bell(m.note * 1.5, .025, .12); glow.position.set(m.x, m.y, z + .1); glow.scale.setScalar(m.r * 1.25); glow.visible = true; glowT = 2.5;
    k.api.burst(m.x, m.y, z + .4, ['#ffffff', '#ffd23f', '#c9a6ff'], 10, 1.4); k.say('🪐 ' + m.say, true); const was = seen.size; seen.add(m.id); k.disc('saturnmoon_' + m.id);
    if (seen.size === MOONS.length && was < MOONS.length) setTimeout(() => { k.Sound.chime(); k.api.burst(m.x, m.y + 1, z, ['#ffd23f', '#ffffff', '#ff6fd8', '#9fe6ff'], 30, 3); k.say('🌟 You met all six of Saturn\'s moons! Saturn has more than a hundred!', true); k.disc('saturnmoons'); }, 2600); };
  for (const m of list) { k.G.interact.push({ x: m.x, y: 0, layer: 'space', icon: '🌕', action: 'Say hello to the moon', hintY: m.y + m.r + .6, run: () => greet(m) }); }
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false }));
  for (const m of list) { const h = hit.clone(); h.scale.set(m.r * 2.4, m.r * 2.4 + 1, 1.4); h.position.set(m.x, m.y - .4, z); k.add(h); k.tapIt(h, () => greet(m)); }
  const stars = starField(k, [[gx, 5.4, -.2]], () => k.say('⭐ You caught the geyser star! Step on the geyser again!', true));
  k.U.push((dt, t) => {
    if (glowT > 0) { glowT -= dt; glow.rotation.z = t * 1.5; if (glowT <= 0) glow.visible = false; }
    cool = Math.max(0, cool - dt);
    if (Math.abs(P.x - gx) > 1.4 || P.layer !== 'space') armed = true;
    if (armed && !cool && P.layer === 'space' && P.grounded && !P.ride && Math.abs(P.x - gx) < 1 && P.y < .3) { armed = false; cool = .8; P.vy = 18; P.grounded = false; P.jumps = 2; // (Saturn's strong pull: 18 takes her about 6 m up)
      k.Sound.noise(.6, 800, 3200, .05); k.api.burst(gx, .4, -1, ['#ffffff', '#bfeaff', '#e6f7ff'], 22, 3.4); k.disc('enceladusgeyser'); k.G.moonGarden.launches++;
      if (!gFact) { gFact = true; k.say('💨 Whoosh! An ice geyser, just like on Enceladus!', true); } } });
  k.G.moonGarden = { list, seen, gx, stars, launches: 0 };
}
// (build 278, the whole-game review: Saturn after the raceway pad was empty sand) HEXAGON HOP. Saturn's north pole has a
// giant storm shaped like a hexagon. Six hexagon tiles lie on the path: stepping on one lights it in its own colour with a
// rising note; lighting all six starts a little "hexagon storm" of sparkles, the voice tells her about the real one, and it
// is a discovery. Then the tiles go dim again for another go. The six tiles are ONE batch: lighting a tile changes the
// colours of its own corners in place (one draw call, no new shaders).
function saturnHexHop(k, X) {
  const P = k.P, z = -.15, xs = [0, 1, 2, 3, 4, 5].map(i => X + 38 + i * 6.5), R = 1.5, b = makeBatch(), hex = new THREE.CylinderGeometry(R, R, .12, 6);
  const DIM = new THREE.Color('#cdb8ea'), RIM = '#8a6aa8', LIT = ['#ff5a7a', '#ff9a2e', '#ffd23f', '#5fd36a', '#3fa8ff', '#b07cff'].map(c => new THREE.Color(c));
  for (const x of xs) { b.put(new THREE.CylinderGeometry(R + .18, R + .18, .08, 6), x, .03, z, RIM); b.put(hex, x, .08, z, '#cdb8ea'); }
  const mesh = b.mesh(shinyMat()); k.add(mesh); mesh.userData.dynamic = true;
  const geo = mesh.geometry, pos = geo.attributes.position, colA = geo.attributes.color;
  const vtx = xs.map(x => { const out = []; for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getX(i) - x) < R + .01 && pos.getY(i) > .05) out.push(i); return out; }); // (each tile's own top corners, not its rim)
  const paint = (t, c) => { for (const i of vtx[t]) colA.setXYZ(i, c.r, c.g, c.b); colA.needsUpdate = true; };
  const on = xs.map(() => false); let n = 0, resetT = 0, done = 0, was = -1;
  const reset = () => { for (let t = 0; t < xs.length; t++) { on[t] = false; paint(t, DIM); } n = 0; };
  k.U.push(dt => {
    if (resetT > 0 && (resetT -= dt) <= 0) reset();
    if (P.layer !== 'space' || P.ride || P.y > .5) { was = -1; return; }
    const t = xs.findIndex(x => Math.abs(P.x - x) < R * .85); if (t === was) return; was = t; if (t < 0 || on[t] || resetT > 0) return;
    on[t] = true; n++; paint(t, LIT[t]); k.Sound.bell(392 * Math.pow(1.122, n), .05); k.api.burst(xs[t], .4, z, ['#ffffff', '#' + LIT[t].getHexString()], 8, 1.4);
    if (n === 1 && !done) k.say('⬡ Step on all six hexagons to light them up!', true);
    if (n === xs.length) { done++; resetT = 6; setTimeout(() => k.Sound.chime(), 350); k.G.sharedFx && k.G.sharedFx.send('hexstorm', xs[0]); /* (Play Together) */
      for (let j = 0; j < 6; j++) setTimeout(() => k.api.burst(xs[j], 1.2, z, ['#ffffff', '#ffd23f', '#9fe6ff', '#ff6fd8'], 14, 3), 120 * j);
      k.say("⬡ A hexagon storm! Saturn's north pole really has a giant storm shaped like a hexagon, bigger than the Earth!", true); k.disc('saturnhexagon'); } });
  k.G.hexHop = { xs, on, get n() { return n; }, get done() { return done; }, color: t => { const i = vtx[t][0]; return [colA.getX(i), colA.getY(i), colA.getZ(i)]; } };
}
function saturnRingRace(k, X) {
  const P = k.P, pad = X + 20, C = new THREE.Vector3(X + 60, 34, -64), RR = 40, tilt = .22;
  // a giant Saturn in the sky, with its real-looking rings, and the raceway running round on the rings
  const sat = k.sball(C.x, C.y, C.z, 16, 15, 16, '#f0d9a8', { r: .7 });
  const ringG = new THREE.Group(); ringG.position.copy(C); ringG.rotation.x = tilt; k.add(ringG);
  [['#e8d29a', 22, 28], ['#cfb37a', 28.5, 33], ['#f3e6c0', 33.5, 37.5], ['#b89a68', 43, 50]].forEach(([c, r0, r1]) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96), new THREE.MeshPhysicalMaterial({ color: c, roughness: .6, transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; ringG.add(m); });
  { const rb = makeBatch(); rb.put(new THREE.TorusGeometry(RR, 2.2, 3, 120), 0, -.05, 0, '#5a4a8a', [1, 1, .06], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2; for (const r of [RR - 2.3, RR + 2.3]) rb.put(new THREE.BoxGeometry(1, 1, 1), Math.cos(a) * r, .12, Math.sin(a) * r, i % 2 ? '#ff4f9a' : '#ffffff', [.5, .22, .5], [0, -a, 0]); }
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 24 + (i * 37 % 26); rb.put(new THREE.IcosahedronGeometry(.4 + (i % 4) * .25, 0), Math.cos(a) * r, (i % 3 - 1) * .6, Math.sin(a) * r, i % 2 ? '#ffffff' : '#dce6f0'); }
    rb.put(new THREE.BoxGeometry(1, 1, 1), RR, 2.2, 0, '#1d1d2b', [4.6, .5, .3]); for (let i = 0; i < 6; i++) rb.put(new THREE.BoxGeometry(1, 1, 1), RR - 2 + i * .8, 2.2, .2, i % 2 ? '#ffffff' : '#1d1d2b', [.8, .5, .05]);
    ringG.add(rb.mesh(shinyMat())); }
  // the launch pad on the ground, and the racer (a rocket kart)
  k.sball(pad, .1, -2.8, 2.6, .2, 2, '#ff4f9a', { em: '#ff4f9a', ei: .3 }); const arrow = k.sball(pad, 1.4, -2.8, .5, .9, .5, '#ffd23f', { em: '#ffb000', ei: .5 });
  const kart = new THREE.Group(); { const kb = makeBatch(), box = new THREE.BoxGeometry(1, 1, 1); kb.put(box, 0, .25, 0, '#5aa8ff', [2, .4, 1.1]); kb.put(new THREE.ConeGeometry(.4, .9, 12), 1.2, .3, 0, '#ffd23f', 1, [0, 0, -Math.PI / 2]); kb.put(box, -.7, .65, 0, '#ffffff', [.3, .5, 1]);
    for (const z of [-.6, .6]) for (const x of [-.6, .6]) kb.put(new THREE.CylinderGeometry(.24, .24, .16, 12), x, .1, z, '#2b2d42', 1, [Math.PI / 2, 0, 0]); kb.put(new THREE.ConeGeometry(.22, .7, 10), -1.2, .3, 0, '#ff6a3c', 1, [0, 0, Math.PI / 2]); kart.add(kb.mesh(shinyMat())); }
  const kCol = kart.children[0].geometry.attributes.color, kTmp = new THREE.Color(); // (build 260) the body (the first box: 24 corners) takes the paint
  const paintKart = c => { kTmp.set(c); for (let i = 0; i < 24; i++) kCol.setXYZ(i, kTmp.r, kTmp.g, kTmp.b); kCol.needsUpdate = true; };
  kart.position.set(pad, .3, -2.8); kart.userData.dynamic = true; k.add(kart); k.U.push((dt, t) => { arrow.position.y = 1.4 + Math.sin(t * 3) * .2; });
  const on = (a, h, l = 0) => { const v = new THREE.Vector3(Math.cos(a) * (RR + l), h, Math.sin(a) * (RR + l)).applyEuler(ringG.rotation).add(C); return v; };
  // (build 71) boost pads and stars on the track (by angle and lane), and two friendly racers
  const pads = [], stars = [], tb = makeBatch(); for (let i = 0; i < 8; i++) { const pa = (i / 8) * Math.PI * 2 + .3, l = [-1.5, 0, 1.5][i % 3]; pads.push({ a: pa, l }); tb.put(new THREE.BoxGeometry(1, 1, 1), Math.cos(-pa) * (RR + l), .2, Math.sin(-pa) * (RR + l), '#3cf0ff', [1.6, .08, 1.2], [0, pa, 0]); }
  ringG.add(tb.mesh(shinyMat())); const smat = toy('#ffd23f', { em: '#ffb000', ei: .8 });
  for (let i = 0; i < 12; i++) { const sa = (i / 12) * Math.PI * 2 + .12, l = [1.6, -1.6, 0, .8][i % 4], m = new THREE.Mesh(new THREE.OctahedronGeometry(.45), smat); m.position.set(Math.cos(-sa) * (RR + l), 1.1, Math.sin(-sa) * (RR + l)); ringG.add(m); stars.push({ a: sa, l, m }); }
  const rivals = [['#ff4f6a', -1.6], ['#7fe0a0', 1.6]].map(([c, l]) => { const m = new THREE.Group(); const rb2 = makeBatch(); rb2.put(new THREE.BoxGeometry(1, 1, 1), 0, .25, 0, c, [2, .4, 1.1]); rb2.put(new THREE.ConeGeometry(.4, .9, 10), 1.2, .3, 0, '#ffffff', 1, [0, 0, -Math.PI / 2]); m.add(rb2.mesh(shinyMat())); m.visible = false; m.userData.dynamic = true; k.add(m); return { m, l, a: 0, v: 14, name: l < 0 ? 'red' : 'green' }; });
  // (build 72) two JUMP RAMPS on the outside lane: drive over them (▲ to the outside) and the kart flies through the air
  const ramps = [Math.PI * .55, Math.PI * 1.45], rb3 = makeBatch(); for (const ra of ramps) rb3.put(new THREE.BoxGeometry(1, 1, 1), Math.cos(-ra) * (RR + 1.6), .35, Math.sin(-ra) * (RR + 1.6), '#ffd23f', [2.6, .7, 1.4], [0, ra, .25]);
  ringG.add(rb3.mesh(shinyMat()));
  // (build 75) THE OUTER RING ROUTE: at the fork (a glowing gate), stay on the OUTSIDE lane and you swing out onto a second ring
  //  for half a lap: through a starry tunnel, past its own stars, then back onto the main track
  const OA = Math.PI * .2, OB = Math.PI * 1.2, OR = 8, ob = makeBatch(), og = makeBatch();
  { const arc = new THREE.TorusGeometry(RR + OR, 2.2, 3, 70, OB - OA - .3); ob.put(arc, 0, -.05, 0, '#3a6a9a', [1, 1, .06], [Math.PI / 2, 0, -(OA + .15)]);
    for (let i = 0; i < 9; i++) { const ta = OA + .35 + i * .08; og.put(new THREE.TorusGeometry(3, .2, 4, 16, Math.PI), Math.cos(-ta) * (RR + OR), 0, Math.sin(-ta) * (RR + OR), i % 2 ? '#62f0ff' : '#ff6fd8', 1, [0, ta, 0]); }
    for (const fa of [OA, OB]) og.put(new THREE.TorusGeometry(3.4, .25, 6, 20), Math.cos(-fa) * (RR + 3), 1, Math.sin(-fa) * (RR + 3), '#ffd23f', 1, [0, fa, 0]); }
  // (build 98) THE LOOP-THE-LOOP on the outer ring (after its last star): the kart rides right round a glowing loop
  const LA = OA + 2.65, LR = 3.4; og.put(new THREE.TorusGeometry(LR, .22, 6, 36), Math.cos(-LA) * (RR + OR), .4 + LR, Math.sin(-LA) * (RR + OR), '#ffd23f', 1, [0, LA + Math.PI / 2, 0]);
  for (const s2 of [-1, 1]) og.put(new THREE.TorusGeometry(LR + .5, .12, 4, 36), Math.cos(-LA) * (RR + OR + s2 * .9), .4 + LR, Math.sin(-LA) * (RR + OR + s2 * .9), s2 > 0 ? '#ff6fd8' : '#62f0ff', 1, [0, LA + Math.PI / 2, 0]);
  // (build 260) THE PAINT ARCHES: three glowing arches side by side across the track, one per lane (pink outside, yellow in
  //  the middle, green inside). Steer into a lane (▲ ▼) and drive through its arch: SPLASH, the kart turns that colour.
  //  All three colours: a fact about the colours in Saturn's rings. (Part of the glow batch already there: no new shader.)
  const PA = 5.5, PAINT = [['#3cff8a', -1.6], ['#ffe14a', 0], ['#ff4fc8', 1.6]];
  for (const [c, l] of PAINT) { og.put(new THREE.TorusGeometry(.76, .13, 5, 14, Math.PI), Math.cos(-PA) * (RR + l), .05, Math.sin(-PA) * (RR + l), c, [1, 1.75, 1], [0, PA, 0]);
    og.put(new THREE.BoxGeometry(1, 1, 1), Math.cos(-PA) * (RR + l), .1, Math.sin(-PA) * (RR + l), c, [1.5, .05, 1.4], [0, PA, 0]); }
  ringG.add(ob.mesh(shinyMat())); ringG.add(og.mesh(glowMat()));
  for (let i = 0; i < 4; i++) { const sa = OA + .9 + i * .45, m = new THREE.Mesh(new THREE.OctahedronGeometry(.45), smat); m.position.set(Math.cos(-sa) * (RR + OR), 1.1, Math.sin(-sa) * (RR + OR)); ringG.add(m); stars.push({ a: sa, l: OR, m, outer: true }); }
  // (build 228) RING ICE: tumbling chunks of Saturn's ring ice on the main track. JUMP hops the kart over them (a sparkle);
  //  bumping one only slows the kart and knocks the chunk away for a while (no losing). Five hopped: the ring ice fact.
  const ib = makeBatch(); ib.put(new THREE.IcosahedronGeometry(.75, 0), 0, 0, 0, '#e6f2ff'); ib.put(new THREE.IcosahedronGeometry(.4, 0), .5, .25, .2, '#bcd6ee'); const iceGeo = ib.geometry(), iceMat = shinyMat();
  const ice = [[.9, 1.6], [1.7, 0], [2.5, -1.6], [3.5, 1.6], [4.4, 0], [5.3, -1.6]].map(([ca, l]) => { const m = new THREE.Mesh(iceGeo, iceMat); m.receiveShadow = true; m.userData.dynamic = true; m.position.set(Math.cos(-ca) * (RR + l), .75, Math.sin(-ca) * (RR + l)); ringG.add(m); return { a: ca, l, m, off: 0 }; });
  k.U.push((dt, t) => { for (const c of ice) { if (c.off > 0) { c.off -= dt; c.m.position.y += dt * 6; c.m.scale.setScalar(Math.max(.01, c.m.scale.x - dt * 1.5)); if (c.off <= 0) { c.m.position.y = .75; c.m.scale.setScalar(1); c.m.visible = true; } if (c.m.scale.x <= .02) c.m.visible = false; } c.m.rotation.x += dt * .7; c.m.rotation.y += dt * .4; } });
  const TAU = Math.PI * 2, norm = x => ((x % TAU) + TAU) % TAU;
  const paint = { col: -1, n: 0, got: new Set(), fact: false };
  k.G.saturnRace = { ice, RR, PA, paint, kartColor: () => [kCol.getX(0), kCol.getY(0), kCol.getZ(0)], get na() { return pn; }, get lane() { return lane; }, get hop() { return hop; } };
  let lane = 0, boost = 0, hop = 0, hv = 0, outer = 0, onOuter = false, loopT = -1, loopA = 0, pn = 0;
  const go = (mode = 'race') => { if (P.layer !== 'space' || P.ride || Math.abs(P.x - pad) > 9) return; if (mode === 'free') k.fact('⭐ Free drive! No racing: drive round Saturn\'s rings as long as you like. JUMP hops over the ice. Press the paw when you want to stop.', 'saturnfreedrive'); else k.fact('🏁 The Ring Raceway! YOU drive: ► to go faster, ◄ to slow down, ▲ ▼ to change lanes, JUMP to hop over the ice. Drive over the blue pads to BOOST, catch the stars and pass the racers! Press the paw when you want to stop.', 'saturnrace');
    let ph = 'up', a = 0, laps = 0, v = 0; const free = mode === 'free'; const start = kart.position.clone(), top = on(0, .4);
    jupiterRide(k, 'ringrace', (R, dt) => {
      if (ph === 'up') { if (R.t < .05) { lane = 0; boost = 0; outer = 0; onOuter = false; pn = 0; R.hopped = 0; R.bumps = 0; R.onJump = () => { if (ph === 'race' && !hop && loopT < 0) { hop = .001; hv = 6.5; R.hops = (R.hops || 0) + 1; k.Sound.boing(); } }; R.getOff = R.onPaw = () => { R.stop = true; }; /* (build 272: the paw stops the race too, not only a free drive: she is never held in for three laps) */ for (const s of stars) { s.got = false; s.m.visible = true; } R.passed = new Set(); for (const o of rivals) { o.was = undefined; if (free) continue; o.a = o.l > 0 ? -.05 : -.025; /* (build 245: both start a little ahead, so there is someone to pass) */ o.m.visible = true; } } const q = Math.min(1, R.t / 3.5), e = q * q * (3 - 2 * q); kart.position.lerpVectors(start, top, e); kart.position.y += Math.sin(q * Math.PI) * 10; if (q >= 1) { ph = 'race'; k.say('🏁 Three, two, one... GO!', true); k.Sound.chime && k.Sound.chime(); } }
      else if (ph === 'race') { // (build 71) YOU DRIVE: ► faster, ◄ brake (no input: a gentle cruise), ▲ ▼ change lane; boost pads and stars
        const st = k.api.stick ? k.api.stick() : { x: 0, y: 0 }, want = st.x > .2 ? 32 : st.x < -.2 ? 4 : 13; v += (want + boost - v) * Math.min(1, dt * (st.x < -.2 ? 2.5 : 1.2)); boost = Math.max(0, boost - dt * 6);
        lane = Math.max(-2, Math.min(2, lane + st.y * dt * 3)); const da = v / (RR + lane) * dt; a -= da; R.maxV = Math.max(R.maxV || 0, v); R.lanes = Math.max(R.lanes || 0, Math.abs(lane)); const nn = norm(-a), stepA = norm(nn - pn), crossed = x => { const d = norm(x - pn); return stepA < 1 && d > 0 && d <= stepA; }; // (build 228: passing a thing is found even if a slow frame jumps right over it) R.maxV = Math.max(R.maxV || 0, v); R.lanes = Math.max(R.lanes || 0, Math.abs(lane));
        for (const p of pads) if ((crossed(p.a) || Math.abs(nn - p.a) < .03) && Math.abs(lane - p.l) < .9 && R.t - (p.t || -9) > 2) { p.t = R.t; boost = 16; R.boosts = (R.boosts || 0) + 1; k.Sound.whoosh(); k.say('⚡ BOOST!', false); }
        for (const s of stars) if (!s.got && (crossed(s.a) || Math.abs(nn - s.a) < .025) && Math.abs(lane + outer - s.l) < .9) { s.got = true; s.m.visible = false; R.stars = (R.stars || 0) + 1; k.Sound.tone(600 + R.stars * 50, .15, 'sine', .07, 1.5); }
        if (!onOuter && loopT < 0 && crossed(PA)) { const pi = lane < -.8 ? 0 : lane > .8 ? 2 : 1, [pc] = PAINT[pi]; paintKart(pc); paint.col = pi; paint.n++; paint.got.add(pi); // (build 260) the paint arches
          k.Sound.tone(520 + pi * 140, .18, 'sine', .07, 1.6); k.api.burst(kart.position.x, kart.position.y + .6, kart.position.z, [pc, pc, '#ffffff'], 14, 1.8);
          if (paint.got.size === 3 && !paint.fact) { paint.fact = true; k.Sound.chime(); k.fact('🎨 Pink, yellow and green! Saturn\'s rings have colours too: clean ice shines bright white, and dusty bits make some rings look pinkish and brown.', 'saturnpaint'); }
          else k.say(['🎨 Splash! A green kart!', '🎨 Splash! A yellow kart!', '🎨 Splash! A pink kart!'][pi], false); }
        if (!free) for (const o of rivals) { o.a -= o.v / (RR + o.l) * dt; o.v = 14 + Math.sin(R.t * .7 + o.l) * 4 + (o.a > a ? 3 : -2); o.m.position.copy(on(o.a, .4, o.l)); o.m.lookAt(on(o.a - .05, .4, o.l)); o.m.rotateY(-Math.PI / 2); }
        // (build 245) PASS THE RACERS: overtaking a friendly racer gets a beep and a cheer; passing both (the inside lane is
        //  the short way round) gives the fact that Saturn's inner rings go round faster than its outer ones
        if (!free && loopT < 0) for (const o of rivals) { const ahead = a < o.a; if (o.was === false && ahead) { R.passes = (R.passes || 0) + 1; R.passed.add(o.name); k.Sound.tone(880, .09, 'square', .04, 1); k.Sound.tone(1100, .12, 'square', .04, 1);
            if (R.passed.size === 2 && !R.passFact) { R.passFact = true; k.Sound.chime(); k.fact('🏎️ You passed both racers! The inside lane is the short way round, just like Saturn\'s inner rings: they race round Saturn faster than the outer ones!', 'saturnpass'); }
            else k.say(o.name === 'red' ? '🏎️ Beep beep! You passed the red racer!' : '🏎️ Beep beep! You passed the green racer!', false); }
          o.was = ahead; }
        if (R.stop) { ph = 'down'; R.d = R.t; R.stopped = true; k.say(free ? '⭐ What a drive! Back down we go.' : '🏁 Pit stop! What a drive! Back down we go.', true); }
        if (!free && a <= -(laps + 1) * Math.PI * 2) { laps++; R.laps = laps; k.Sound.chime && k.Sound.chime(); k.say(laps < 3 ? `🏁 Lap ${laps}! Keep going!` : `🏆 You finished the race around Saturn's rings${R.stars ? ' with ' + R.stars + ' stars' : ''}! Everybody wins!`, true); if (laps >= 3) { ph = 'down'; R.d = R.t; } }
        const na = ((((-a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)); if (!hop) for (const ra of ramps) if ((crossed(ra) || Math.abs(na - ra) < .02) && lane > 1 && v > 10) { hop = .001; hv = 7 + v * .15; R.jumps = (R.jumps || 0) + 1; k.Sound.whoosh(); k.api.burst(kart.position.x, kart.position.y, kart.position.z, ['#ffd23f', '#ffffff'], 12, 2); }
        if (hop) { hv -= 14 * dt; hop += hv * dt; if (hop <= 0) { hop = 0; k.Sound.boing(); } }
        if (!onOuter && loopT < 0) for (const c of ice) if (c.off <= 0 && crossed(c.a) && Math.abs(lane - c.l) < 1.1) {
          if (hop > .45) { R.hopped++; k.Sound.tone(700 + R.hopped * 60, .15, 'sine', .07, 1.5); k.api.burst(kart.position.x, kart.position.y + 1, kart.position.z, ['#e6f2ff', '#ffffff', '#9fe6ff'], 10, 1.6); if (R.hopped === 5) k.fact('🧊 Hop! Saturn\'s rings are made of billions of chunks of ice and rock: some as small as sand, some as big as a house!', 'saturnringice'); }
          else { R.bumps++; v *= .35; boost = 0; c.off = 1.2; k.Sound.tone(160, .2, 'triangle', .07, 1.2); k.api.burst(kart.position.x, kart.position.y + .5, kart.position.z, ['#e6f2ff', '#bcd6ee'], 8, 1.4); if (R.bumps === 1) k.say('🧊 Bump! Press JUMP to hop over the ice!', true); } }
        pn = nn;
        const nb = ((((-a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
        if (!onOuter && Math.abs(nb - OA) < .03 && lane > 1.2) { onOuter = true; R.outer = (R.outer || 0) + 1; k.Sound.chime(); k.say('🌌 The outer ring route! Through the star tunnel!', false); }
        if (onOuter && nb > OB - .02 && nb < OB + .3) onOuter = false;
        outer += ((onOuter ? OR - lane : 0) - outer) * Math.min(1, dt * 1.5);
        if (loopT < 0 && onOuter && Math.abs(nb - LA) < .04 && R.t - (R.loopAt || -9) > 3) { loopT = 0; loopA = a; R.loopAt = R.t; R.loops = (R.loops || 0) + 1; k.Sound.whoosh(); k.say('🎢 LOOP-THE-LOOP!', false); }
        if (loopT >= 0) { loopT += dt / 1.5; const ang = Math.min(1, loopT) * Math.PI * 2, rr = RR + lane + outer; a = loopA - (LR * Math.sin(ang) + Math.min(1, loopT) * 1.2) / rr;
          kart.position.copy(on(a, .4 + LR * (1 - Math.cos(ang)), lane + outer)); const ahead = on(a - .05, .4 + LR * (1 - Math.cos(ang)), lane + outer); kart.lookAt(ahead); kart.rotateY(-Math.PI / 2); kart.rotateZ(ang);
          if (Math.random() < .5) k.api.burst(kart.position.x, kart.position.y, kart.position.z, ['#ffd23f', '#ff6fd8', '#62f0ff'], 2, 1);
          if (loopT >= 1) { loopT = -1; k.Sound.chime && k.Sound.chime(); } }
        else { kart.position.copy(on(a, .4 + hop, lane + outer)); const ahead = on(a - .05, .4 + hop, lane + outer); kart.lookAt(ahead); kart.rotateY(-Math.PI / 2); } if (Math.random() < .3) k.api.burst(kart.position.x, kart.position.y + .3, kart.position.z, ['#ff9a2e', '#ffd23f', '#ffffff'], 1, .8); }
      else if (ph === 'down') { for (const o of rivals) o.m.visible = false; const q = Math.min(1, (R.t - R.d) / 3.5), e = q * q * (3 - 2 * q); kart.position.lerpVectors(top, start, e); kart.position.y += Math.sin(q * Math.PI) * 8; if (q >= 1) { kart.rotation.set(0, 0, 0); return true; } }
      P.x = kart.position.x; P.y = kart.position.y + .35; P.z = kart.position.z; P.facing = 1; R.maxY = Math.max(R.maxY || 0, P.y); return false;
    }, () => { P.x = pad + 3; P.y = 0; P.z = 0; kart.position.copy(start); k.say('🏆 What a race! Tap the rocket kart to race again!', true); }, { noExit: true }); };
  // (build 88) the FREE DRIVE pad (a big star): no racers, no laps; JUMP stops
  const fpad = k.sball(pad - 6, .1, -2.8, 2.2, .2, 1.8, '#7fe0a0', { em: '#7fe0a0', ei: .3 }); const fstar = k.sball(pad - 6, 1.4, -2.8, .55, .55, .2, '#ffd23f', { em: '#ffb000', ei: .6 });
  const goFree = () => { if (P.ride) return; P.x = pad; go('free'); if (P.ride && P.ride.type === 'ringrace') P.ride.free = true; }; // (build 228: 🐾 stops a free drive, JUMP hops)
  k.tapIt(fpad, goFree, pad - 6, 'saturnfreedrive'); k.tapIt(fstar, goFree); k.U.push((dt, t) => { fstar.rotation.y = t * 1.5; });
  k.tapIt(kart, () => go('race'), pad, 'saturnracego'); k.tapIt(sat, () => k.fact('🪐 Saturn\'s rings are so wide that the Earth could roll along them... many times over!', 'saturnrings'), C.x, 'saturnrings');
}
const saturn = {
  all(k) { populate(k, [['halopup', 12, -2.8], ['ringo', 27, -2.8], ['skystar', 42, -3], ['zoomer', 57, -3], ['icechip', 72, -2.8], ['shimmer', 87, -3.4], ['cometkit', 102, -3], ['ringbird', 316, -3], ['gemmouse', 326, -2.8]]); }, // (build 113) Saturn friends and pets (planet-life.js)
  sections: [
    [k => saturnStarBlaster(k, k.s0), k => { saturnMoonGarden(k, k.s0); k.rocketSign(k.s0 + 4); }],   // area 2: the Star Blaster and (build 276) the Moon Garden
    [k => saturnRingRace(k, k.s0), k => { saturnHexHop(k, k.s0); k.rocketSign(k.s0 + 104); }],    // area 3: the Ring Raceway and (build 278) Hexagon Hop
  ],
};

export const PLANET_EXTRA = { moon, mars, pluto, jupiter, uranus, mercury, neptune, venus, saturn, sun, upside, toy: toyworld, bubble: bubbleworld, jelly: jellyworld, wacky: wackyworld, jungle: jungleworld, volcano: volcanoworld, turtle: turtleworld, cove: coveworld }; // (build 136) + the Squishy Jelly World (jelly.js)
// // (build 133) + the Bubble Universe (bubble.js)
// // (build 131) + the Upside-Down World (upside.js) (build 132) + the Giant Toy Universe (toy.js) // (build 68: + Saturn's Star Blaster and Ring Raceway) // (build 68: Neptune's wind rides; Venus's log ride)   // (build 66: Jupiter's playground and super slide) 
export const placeWidth = id => PLANET_EXTRA[id] ? 330 : 110;
export const SECTION = 110;

// Family friends in the expanded areas belong to that area's normal build and cleanup lifecycle.
// Offsets are relative to the whole planet (k.X), while each wrapper builds only its own 110 m section.
for (const [planet, extra] of Object.entries(PLANET_EXTRA)) {
  const homes = CRAFT_FRIEND_HOMES.filter(home => home.planet === planet);
  if (!homes.length) continue;
  // (mobile review) the friends are their own part of the section (made on the next frame, before the area is shown)
  extra.sections = extra.sections.map((build, index) => [...(Array.isArray(build) ? build : [build]),
    k => { populate(k, homes.filter(home => Math.floor(home.x / SECTION) === index + 1).map(home => [home.kind, home.x, home.z])); }]);
}
