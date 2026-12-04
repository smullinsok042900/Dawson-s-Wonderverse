// ===================================================================
// rooms.js (build 149, the family's request: "I want it to be like walking into an actual house"): REAL ROOMS INSIDE.
// Going in through the igloo's or the lighthouse's door takes her INTO A ROOM of its own (no see-through bubble any more):
// walls, a floor and a ceiling all round, things to tap, and the camera framing the room like standing in it. Walking
// out of the door (or 🐾 at the door) takes her back outside, right at the door.
//   🧊 the igloo: walls of ice blocks, ice windows, a crackling fire on a fur rug, a cup of hot cocoa, a baby penguin
//      asleep in its snow bed.
//   💡 the lighthouse: a tall round tower room with round windows on the sea; stairs climb back and forth up to the lamp
//      room at the top, where she taps the great lamp and its beam sweeps across the sea.
// Rooms are built only the first time she goes in (a few batched meshes in the shared paint: no new shaders), far from
// the world (x -5400 …), on their own layer 'room'; they are hidden while she is not in one.
// G.roomCam ({x0, x1, y0, y1, z}) asks main.js for the room camera: it fits the room and follows her inside it.
// ===================================================================
import * as THREE from 'three';
import { makeBatch, shinyMat } from './spacekit.js';
import { toy } from './creatures.js';
import { CAVE, UG } from './underground.js';

const LEAFG = new THREE.SphereGeometry(1, 8, 6), BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 12, 9), CYL = new THREE.CylinderGeometry(1, 1, 1, 16), CONE = new THREE.ConeGeometry(1, 1, 10);
const FRONT = 1.6; // the open front of every room (z); the back wall is at FRONT - depth

export function initRooms(k) {
  const { G, P, scene, Sound, say, disc } = k;
  const R = {}; let cur = null;
  const glowM = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });

  // the room's shell: floor, back wall, side walls, ceiling, and a frame all round the open front (so nothing of the
  // world outside is ever seen from inside)
  function shell(b, W, H, D, wall, floor, ceil, frame) {
    const zb = FRONT - D, zc = (FRONT + zb) / 2;
    b.put(BOX, W / 2, -.1, zc, floor, [W, .2, D]);
    b.put(BOX, W / 2, H / 2, zb - .15, wall, [W + .6, H + .4, .3]);
    for (const x of [-.15, W + .15]) b.put(BOX, x, H / 2, zc, wall, [.3, H + .4, D]);
    b.put(BOX, W / 2, H + .15, zc, ceil, [W + .6, .3, D]);
    const z = FRONT + .25; // the frame: big walls around the opening
    b.put(BOX, -20.3, H / 2, z, frame, [40, H + 60, .3]); b.put(BOX, W + 20.3, H / 2, z, frame, [40, H + 60, .3]);
    b.put(BOX, W / 2, H + 20.3, z, frame, [W + 1, 40, .3]); b.put(BOX, W / 2, -20.3, z, frame, [W + 1, 40, .3]);
    b.put(BOX, W / 2, H - .1, FRONT + .05, frame, [W + .4, .5, .4]); // a beam along the top of the opening
  }
  function tapObj(o, fn) { o.traverse(m => { m.userData.tap = fn; }); G.taps.push(o); }

  // ---------- 🧊 THE IGLOO ----------
  function buildIgloo(g) {
    const W = 14, H = 5.2, D = 6.2, zb = FRONT - D, b = makeBatch();
    shell(b, W, H, D, '#dcecf8', '#f2f8fd', '#e6f1fa', '#cfe2f2');
    for (let r = 0; r < 5; r++) for (let c = -1; c < 11; c++) { const x = c * 1.4 + (r % 2 ? .7 : 0) + .7; if (x < .4 || x > W - .4) continue; b.put(BOX, x, r * 1.04 + .52, zb + .05, (r + c) % 3 ? '#eaf4fc' : '#d6e8f6', [1.32, .96, .2]); } // ice blocks
    for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * Math.PI / 2; b.put(BOX, W / 2, H - .9 + Math.sin(a) * .9, zb + .9 - Math.cos(a) * .9, '#e2eef9', [W, .3, .5], [a, 0, 0]); } // the dome curving into the ceiling
    b.put(BOX, 1.4, 1.2, zb + .2, '#9fd4f5', [1.7, 2.4, .1]); b.put(CYL, 1.4, 2.4, zb + .2, '#9fd4f5', [.85, .1, .85], [Math.PI / 2, 0, 0]); // the round doorway (bright snow outside)
    for (const x of [5, 10.5]) b.put(CYL, x, 3, zb + .2, '#bfe6ff', [.55, .12, .55], [Math.PI / 2, 0, 0]); // round ice windows
    b.put(CYL, 7, .03, -.6, '#c89a6a', [2.2, .05, 1.2]); b.put(CYL, 7, .06, -.6, '#e0b88a', [1.6, .05, .85]); // a fur rug
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; b.put(SPH, 7 + Math.cos(a) * .55, .14, -2.2 + Math.sin(a) * .4, '#8a8f98', .17); } // the fire's stones
    b.put(CYL, 7, .2, -2.2, '#7a4a2a', [.08, .9, .08], [0, 0, Math.PI / 2 - .3]); b.put(CYL, 7, .2, -2.2, '#6a3a1a', [.08, .9, .08], [0, .9, Math.PI / 2 + .3]); // logs
    b.put(BOX, 4, .45, -2.4, '#cfe6f6', [1.2, .9, .9]); b.put(CYL, 4, 1.05, -2.4, '#c8343a', [.16, .3, .16]); b.put(CYL, 4, 1.21, -2.4, '#6a3a1f', [.13, .02, .13]); // an ice table and a cup of cocoa
    b.put(BOX, 11.4, .35, -2.6, '#f6fbff', [2.4, .7, 1.4]); b.put(BOX, 11.7, .74, -2.6, '#ff9fc8', [1.7, .1, 1.3]); b.put(SPH, 10.5, .82, -2.6, '#ffffff', [.35, .16, .45]); // the snow bed, its blanket and pillow
    for (const x of [3, 12.4]) { b.put(CYL, x, 4.3, zb + .4, '#9a6a3a', [.04, .6, .04]); b.put(SPH, x, 3.95, zb + .5, '#ffd23f', .14); } // little lanterns
    const shellM = b.mesh(shinyMat()); g.add(shellM);
    const flames = new THREE.Group(); flames.position.set(7, .2, -2.2); g.add(flames);
    for (const [c, s, dx] of [['#ff7a1e', 1, 0], ['#ffb23f', .75, .12], ['#ffe36e', .5, -.08]]) { const f = new THREE.Mesh(CONE, glowM(c)); f.scale.set(.32 * s, .9 * s, .32 * s); f.position.set(dx, .45 * s, 0); flames.add(f); }
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({ color: '#ffb84a', transparent: true, opacity: .25, depthWrite: false, toneMapped: false })); glow.position.set(7, 1.1, zb + .35); g.add(glow);
    for (const x of [3, 12.4]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), glowM('#fff3b0')); l.position.set(x, 3.95, zb + .62); g.add(l); }
    // the baby penguin, asleep in its bed (tap: a sleepy peep)
    const chick = new THREE.Group(); chick.position.set(11.6, .8, -2.5); g.add(chick); const cb = makeBatch();
    cb.put(SPH, 0, .3, 0, '#2a2a38', [.32, .36, .3]); cb.put(SPH, 0, .26, .17, '#ffffff', [.22, .26, .16]); cb.put(SPH, 0, .7, 0, '#2a2a38', .22); cb.put(SPH, 0, .66, .13, '#ffffff', [.15, .13, .12]);
    cb.put(CONE, 0, .64, .25, '#ff9a2e', [.05, .12, .05], [Math.PI / 2, 0, 0]); for (const dx of [-.07, .07]) cb.put(BOX, dx, .74, .2, '#2a2a38', [.07, .015, .02]); // closed sleepy eyes
    chick.add(cb.mesh(shinyMat())); chick.rotation.z = -.25;
    const zz = new THREE.Mesh(new THREE.TorusGeometry(.09, .025, 6, 12), glowM('#ffffff')); zz.position.set(11.9, 1.9, -2.5); g.add(zz);
    const cocoa = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1.5, 8), new THREE.MeshBasicMaterial({ visible: false })); cocoa.position.set(4, .75, -2.4); g.add(cocoa);
    const steam = new THREE.Mesh(new THREE.TorusGeometry(.08, .02, 6, 12), glowM('#ffffff')); steam.position.set(4, 1.4, -2.4); g.add(steam);
    const fireHit = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 1.6, 8), new THREE.MeshBasicMaterial({ visible: false })); fireHit.position.set(7, .8, -2.2); g.add(fireHit);
    let warm = 0, peep = 0;
    const sip = () => { Sound.giggle ? Sound.giggle() : Sound.chime(); say('☕ Hot cocoa in the igloo! Yum, yum!'); disc('cocoa'); };
    const hush = () => { peep = 1.2; Sound.tone ? Sound.tone(1400, .08, 'sine', .03, 1.3) : Sound.click(); say('🐧 Shh... the baby penguin is sleeping. Peep!'); disc('penguinchick'); };
    const warmUp = () => { warm = 3; Sound.whoosh ? Sound.whoosh() : Sound.click(); say('🔥 Ahh, the fire is so warm and cosy!'); disc('iglooFire'); };
    tapObj(cocoa, sip); tapObj(chick, hush); tapObj(fireHit, warmUp);
    return { W, H, D, door: 1.4, icon: '🧊', name: 'the igloo', out: 'the snow outside', hello: '🧊 Inside the igloo! A cosy fire, hot cocoa and a sleepy baby penguin!',
      inter: [{ x: 4, icon: '☕', action: 'Drink cocoa', run: sip }, { x: 7, icon: '🔥', action: 'Warm up', run: warmUp }, { x: 11, icon: '🐧', action: 'Baby penguin', run: hush }],
      update: (dt, t) => { const f = 1 + Math.sin(t * 14) * .1 + (warm > 0 ? .35 : 0); warm = Math.max(0, warm - dt); flames.scale.set(1, f, 1); flames.rotation.y += dt * 2;
        glow.material.opacity = .22 + Math.sin(t * 9) * .04 + (warm > 0 ? .15 : 0);
        peep = Math.max(0, peep - dt); chick.position.y = .8 + Math.abs(Math.sin(t * 1.4)) * .03 + (peep > 0 ? Math.abs(Math.sin(peep * 9)) * .15 : 0);
        zz.position.y = 1.6 + (t * .4 % 1) * .8; zz.scale.setScalar(1 + (t * .4 % 1)); steam.position.y = 1.35 + (t * .5 % 1) * .5; steam.scale.setScalar(1 + (t * .5 % 1)); } };
  }

  // ---------- 💡 THE LIGHTHOUSE ----------
  function buildLighthouse(g) {
    const W = 12, H = 17.5, D = 6, zb = FRONT - D, b = makeBatch(), plats = [];
    shell(b, W, H, D, '#fbf7f0', '#c8925a', '#f3ece0', '#e8ded0');
    for (const y of [4.2, 9.6, 15]) b.put(BOX, W / 2, y, zb + .02, '#ff4f6a', [W, .7, .1]); // red stripes round the tower
    for (const [x, y] of [[3, 2.6], [9, 7.2], [3, 12], [6, 16.2]]) { b.put(CYL, x, y, zb + .08, '#ffffff', [.85, .1, .85], [Math.PI / 2, 0, 0]); b.put(CYL, x, y, zb + .12, '#7fd0ff', [.7, .1, .7], [Math.PI / 2, 0, 0]); b.put(BOX, x, y - .3, zb + .14, '#3f9ae0', [1.3, .25, .05]); } // round windows on the sea
    b.put(BOX, 1.3, 1.15, zb + .05, '#c8102e', [1.3, 2.3, .12]); b.put(SPH, 1.75, 1.1, zb + .15, '#ffd23f', .07); // the door (inside)
    // the stairs: three flights back and forth, with landings, up to the lamp room
    const step = (x, y) => { b.put(BOX, x, y - .12, -1.1, '#b07a4a', [1.2, .24, 2.4]); b.put(BOX, x, (y - .24) / 2, -2.3, '#8a5a3a', [.14, Math.max(.05, y - .24), .14]); plats.push({ a: x - .6, b: x + .6, y, z: 0, layer: 'room', step: true, stepMax: .75 }); };
    for (let i = 0; i < 7; i++) step(2.6 + i * 1.2, .6 * (i + 1)); // flight 1, going right: up to 4.2
    b.put(BOX, 11.03, 4.8 - .12, -1.1, '#b07a4a', [1.65, .24, 2.4]); plats.push({ a: 10.2, b: 11.85, y: 4.8, z: 0, layer: 'room', step: true, stepMax: .75 }); // landing
    for (let i = 0; i < 7; i++) step(9.7 - i * 1.2, 5.4 + .6 * i); // flight 2, going left: up to 9 (its first stair overlaps the landing, so turning there never drops her)
    b.put(BOX, 1.1, 9.6 - .12, -1.1, '#b07a4a', [1.9, .24, 2.4]); plats.push({ a: .15, b: 2.05, y: 9.6, z: 0, layer: 'room', step: true, stepMax: .75 }); // landing
    for (let i = 0; i < 7; i++) step(2.6 + i * 1.2, 10.2 + .6 * i); // flight 3, going right: up to 13.8
    b.put(BOX, 11.1, 14.4 - .12, -1.1, '#b07a4a', [1.6, .24, 2.4]); plats.push({ a: 10.3, b: 11.85, y: 14.4, z: 0, layer: 'room', step: true, stepMax: .75 });
    b.put(BOX, 6, 14.4 - .12, -1.6, '#c8925a', [8.6, .24, 3.4]); plats.push({ a: 1.7, b: 10.3, y: 14.4, z: 0, layer: 'room', step: true, stepMax: .75 }); // the lamp-room floor (build 163: open at the left, where the slide pole goes down)
    b.put(CYL, .9, 7.8, -.5, '#ffd23f', [.07, 15.6, .07]); b.put(CYL, .9, .05, -.5, '#ff4f6a', [.5, .1, .5]); // (build 163, the family's report: no way back down) THE SLIDE POLE, from the lamp room to the ground floor
    for (let x = .6; x < 10; x += 1.1) b.put(CYL, x, 14.9, .05, '#ffffff', [.04, 1, .04]); b.put(BOX, 5.2, 15.4, .05, '#ffffff', [10, .08, .08]); // its railing
    b.put(BOX, 5.2, 16.4, zb + .06, '#7fd0ff', [9, 1.6, .08]); // the wide window up top, out over the sea
    b.put(CYL, 5.2, 14.7, -2.2, '#4a4a5a', [.7, .6, .7]); b.put(CYL, 5.2, 16.95, -2.2, '#4a4a5a', [.95, .2, .95]); // the lamp's base and cap
    g.add(b.mesh(shinyMat())); for (const p of plats) { p.a += cur0; p.b += cur0; G.platforms.push(p); }
    const lens = new THREE.Mesh(new THREE.SphereGeometry(.75, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff3a0', toneMapped: false })); lens.position.set(5.2, 15.8, -2.2); g.add(lens);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 1.9, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#d8f2ff', transparent: true, opacity: .25, depthWrite: false })); glass.position.set(5.2, 15.85, -2.2); g.add(glass);
    const beam = new THREE.Group(); beam.position.copy(lens.position); g.add(beam); beam.visible = false;
    for (const s of [1, -1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.1, 9, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff6b0', transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); c.rotation.z = s * Math.PI / 2; c.position.x = s * 4.5; beam.add(c); }
    let spin = 0;
    const shine = () => { if (P.y < 13.5) { say('💡 Climb the stairs all the way to the top to reach the lamp!'); return; } spin = 8; beam.visible = true; Sound.tone ? Sound.tone(110, 1.2, 'sawtooth', .03, 1) : Sound.chime(); say('💡 You lit the great lamp! Its light shines over the sea for the boats!'); disc('lighthousetop'); disc('lighthouse'); };
    tapObj(lens, shine);
    // THE SLIDE POLE: walk off the open left end of the lamp room (or 🐾 / tap the pole) and she slides all the way down
    let poleR = null; const cur0L = cur0, pole = () => { if (poleR || P.ride) return; poleR = { type: 'pole', noExit: true, stick: true }; P.ride = poleR; P.vx = P.vy = 0; Sound.whoosh ? Sound.whoosh() : Sound.click(); say('🚒 Wheee! Down the slide pole!'); disc('lighthousepole'); };
    const poleHit = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 15.6, 8), new THREE.MeshBasicMaterial({ visible: false })); poleHit.position.set(.9, 7.8, -.5); g.add(poleHit); tapObj(poleHit, () => { if (P.y > 1) pole(); else say('🚒 The slide pole! Climb the stairs to the top and slide down!'); });
    const poleStep = dt => { if (!poleR) return; if (P.ride !== poleR) { poleR = null; return; } P.x = cur0L + .9; P.z = -.2; P.vx = 0; P.vy = 0; P.y = Math.max(0, P.y - Math.min(dt, .1) * 7); if (P.y <= 0) { P.ride = null; poleR = null; P.y = 0; P.grounded = true; P.z = 0; say('🚒 Down at the bottom! What a slide!'); } };
    return { W, H, D, door: 1.3, icon: '💡', name: 'the lighthouse', out: 'the beach outside', hello: '💡 Inside the lighthouse! Climb the stairs all the way up to the great lamp!', plats,
      inter: [{ x: 5.2, y: 14.4, icon: '💡', action: 'Light the lamp', run: shine }, { x: 1.5, y: 14.4, icon: '🚒', action: 'Slide down the pole', run: () => pole() }],
      onTop: () => { if (!poleR && P.layer === 'room' && P.y > 13 && P.x < cur0L + 1.65 && P.vx < -.3 && !P.ride) pole(); if (P.y > 14.3 && !G._lhTop) { G._lhTop = 1; say('💡 The top of the lighthouse! Tap the great lamp to make it shine!'); } },
      update: (dt, t) => { poleStep(dt); lens.scale.setScalar(1 + Math.sin(t * 3) * .04); if (spin > 0) { spin -= dt; beam.rotation.y += dt * 2.2; if (spin <= 0) beam.visible = false; } } };
  }
  // ---------- 🌱 THE GREENHOUSE (build 157, the family's request) ----------
  //  glass walls and ceiling ribs, planter beds full of flowers, butterflies; THE WATERING CAN: tap it (or 🐾) and she
  //  carries it; tap a little sprout (or 🐾 beside it) and she waters it: it grows up into a big flower. All three blooming:
  //  "Your flowers are blooming!"
  function buildGreenhouse(g) {
    const W = 14, H = 6, D = 6.2, zb = FRONT - D, b = makeBatch();
    shell(b, W, H, D, '#dff3e6', '#c8b89a', '#e8f6ee', '#cfe3d4');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) b.put(BOX, .8 + c * 1.55, .9 + r * 1.75, zb + .02, (r + c) % 2 ? '#cdeedd' : '#d8f4e4', [1.45, 1.65, .05]); // glass panes
    for (let c = 0; c <= 9; c++) b.put(BOX, .05 + c * 1.55, H / 2, zb + .06, '#7fae8b', [.08, H, .06]); for (const y of [1.75, 3.5, 5.25]) b.put(BOX, W / 2, y, zb + .06, '#7fae8b', [W, .07, .06]); // the frame
    for (let i = 0; i < 6; i++) b.put(BOX, 1.2 + i * 2.3, H - .05, FRONT - D / 2, '#7fae8b', [.1, .12, D]); // ceiling ribs
    b.put(BOX, 1.3, 1, zb + .08, '#31423a', [1.4, 2, .08]); b.put(CYL, 1.3, 1.55, zb + .14, '#bfe9f2', [.2, .04, .2], [Math.PI / 2, 0, 0]); // the door (inside)
    const FLW = ['#ff4f8a', '#ffd23f', '#b07cff', '#ff9a2e', '#ff6f6f', '#4fb0ff'];
    for (const [x0, x1] of [[2.4, 6.6], [7.6, 13.2]]) { b.put(BOX, (x0 + x1) / 2, .4, zb + .9, '#8a5a3a', [x1 - x0, .8, 1.2]); b.put(BOX, (x0 + x1) / 2, .78, zb + .9, '#6b4a34', [x1 - x0 - .15, .06, 1.05]);
      for (let x = x0 + .4, i = 0; x < x1 - .2; x += .55, i++) { b.put(LEAFG, x, 1.05, zb + .9 + (i % 2 ? .25 : -.25), i % 2 ? '#3fbf5a' : '#5fd36a', [.3, .25, .25]); b.put(SPH, x, 1.3 + (i % 3) * .08, zb + .9 + (i % 2 ? .25 : -.25), FLW[i % 6], .11); } } // planter beds full of flowers
    for (const x of [.8, 13.2]) { b.put(CYL, x, .35, -.6, '#c8603a', [.35, .7, .35]); for (let i = 0; i < 5; i++) b.put(LEAFG, x + Math.cos(i * 1.3) * .3, 1.1 + (i % 2) * .3, -.6 + Math.sin(i * 1.3) * .25, '#3fbf5a', [.35, .5, .25]); } // tall potted plants
    b.put(BOX, 3, .3, -1.6, '#a8743a', [.7, .6, .7]); // the stool the watering can stands on
    g.add(b.mesh(shinyMat()));
    // the watering can (also the one she carries)
    const can = new THREE.Group(); { const cb = makeBatch(); cb.put(CYL, 0, .22, 0, '#4fb0ff', [.22, .4, .22]); cb.put(CYL, .3, .32, 0, '#4fb0ff', [.04, .45, .04], [0, 0, -1]); cb.put(CYL, .5, .45, 0, '#3a90df', [.07, .06, .07], [0, 0, -1]); cb.put(BOX, -.05, .48, 0, '#3a90df', [.35, .05, .06]); can.add(cb.mesh(shinyMat())); }
    can.position.set(3, .6, -1.6); g.add(can); const hand = new THREE.Group(); let carrying = false;
    // the three sprouts: each grows into a big flower when watered
    const sprouts = [5.2, 8.4, 11.6].map((x, i) => { const grp = new THREE.Group(); grp.position.set(x, 0, -1.4); g.add(grp); const pot = new THREE.Mesh(CYL, new THREE.MeshStandardMaterial({ color: '#c8603a', roughness: .8 })); pot.scale.set(.3, .45, .3); pot.position.y = .22; grp.add(pot);
      const plant = new THREE.Group(); plant.position.y = .45; grp.add(plant); const fb = makeBatch(); fb.put(CYL, 0, .7, 0, '#3f9a4a', [.05, 1.4, .05]); fb.put(LEAFG, .18, .5, 0, '#5fd36a', [.25, .1, .12]); fb.put(LEAFG, -.18, .85, 0, '#5fd36a', [.25, .1, .12]);
      for (let p = 0; p < 6; p++) fb.put(SPH, Math.cos(p / 6 * Math.PI * 2) * .26, 1.45 + Math.sin(p / 6 * Math.PI * 2) * .26, .02, FLW[i * 2], [.17, .17, .06]); fb.put(SPH, 0, 1.45, .06, '#ffd23f', .14); plant.add(fb.mesh(shinyMat())); plant.scale.setScalar(.15);
      return { x, grp, plant, grown: 0, grow: 0 }; });
    let bloomed = 0;
    const take = () => { if (carrying) { carrying = false; can.position.set(3, .6, -1.6); g.add(can); G.hold && G.hold(null); say('🪴 The watering can goes back on its stool.'); return; } carrying = true; hand.add(can); can.position.set(.1, -.4, 0); G.hold && G.hold(hand); Sound.click && Sound.click(); say('💧 You have the watering can! Water the little sprouts!'); disc('wateringcan'); };
    const water = q => { if (!carrying) { say('💧 Take the watering can first! It is on the stool by the door.'); return; } if (q.grown) { say('🌸 This flower is already blooming!'); return; } q.grown = 1; q.grow = 0; Sound.twinkle ? Sound.twinkle() : Sound.chime(); bloomed++;
      say(bloomed < 3 ? '💧 Splish splash! Look, it is growing into a big flower!' : '🌸 All three flowers are blooming! What a gardener!'); if (bloomed === 3) disc('greenhouseflowers'); };
    tapObj(can, () => { if (!carrying) take(); }); for (const q of sprouts) tapObj(q.grp, () => water(q));
    const bfM = ['#ff8fc8', '#ffd23f', '#9fe6ff'].map(c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false })), flies = bfM.map((m, i) => { const f = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.14, 10), m); w.position.x = s * .12; w.userData.s = s; f.add(w); } g.add(f); return { f, i }; });
    const drops = new THREE.Group(); g.add(drops); for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 4), new THREE.MeshBasicMaterial({ color: '#7fd0ff' })); d.visible = false; drops.add(d); }
    return { W, H, D, door: 1.3, icon: '🌱', name: 'the greenhouse', out: 'the garden outside', hello: '🌱 Inside the greenhouse! Take the watering can and water the little sprouts!',
      inter: [{ x: 3, icon: '💧', action: 'Watering can', run: take }, ...sprouts.map(q => ({ x: q.x, icon: '🌱', action: 'Water the sprout', run: () => water(q) }))],
      onLeave: () => { if (carrying) { carrying = false; can.position.set(3, .6, -1.6); g.add(can); if (G.holding === hand) G.hold(null); } },
      update: (dt, t) => { for (const q of sprouts) { if (q.grown && q.grow < 1) { q.grow = Math.min(1, q.grow + dt * .6); const d = drops.children; for (const [j, dd] of d.entries()) { dd.visible = q.grow < .5; dd.position.set(q.x + .1 + Math.sin(j) * .1, 1.6 - ((t * 2 + j * .17) % 1) * 1, -1.4); } }
          q.plant.scale.setScalar(.15 + q.grow * .85); q.plant.rotation.z = Math.sin(t * 1.5 + q.x) * .04; }
        if (!sprouts.some(q => q.grown && q.grow < .5)) for (const dd of drops.children) dd.visible = false;
        for (const { f, i } of flies) { const a = t * (.5 + i * .12) + i * 2; f.position.set(W / 2 + Math.sin(a) * (4.5 - i), 2.6 + Math.sin(a * 2.3) * .7 + i * .4, -1.5 - i * .6); for (const w of f.children) w.rotation.y = w.userData.s * (.4 + Math.abs(Math.sin(t * 14 + i)) * .9); } } };
  }
  // ---------- ⛏️ THE DEEP CAVES (build 158, the family's request: "make the underground way bigger, different caves to go
  //  through and explore, and a shovel so she can dig her own cave tunnels she can actually explore") ----------
  //  Through the glowing cave mouth in the underground she walks into the DEEP CAVES, one long cave after another:
  //   the GLOW-WORM CAVE (a ceiling of glowing lights, stalactites, glowing mushrooms; a bounce mushroom up to a high ledge),
  //   the UNDERGROUND RIVER (stepping stones across; a waterfall behind; fall in: splash, back to the bank),
  //   the DINOSAUR CAVE (a giant skeleton in the rock: tap it, RAWR), the CRYSTAL GROTTO (big crystals that chime),
  //   and THE DIGGING WALL: the SHOVEL waits on a rock; with it she digs into a big wall of soft earth (walk into it, ▼ to
  //   dig down, ▲ to dig up, tap a bit of earth, or 🐾): every bit she digs is gone, so her tunnels are real tunnels she
  //   walks, falls and climbs through, with gems hidden in the earth. Her tunnels are kept (saved) for next time.
  function buildCaves(g) {
    const W = 120, H = 8, D = 6.4, zb = FRONT - D, zc = (FRONT + zb) / 2, b = makeBatch(), plats = [], X0 = cur0, Y0 = cur0Y; /* (build 212: the caves are really under the underground now: Y0 is how deep their floor is) */
    const DIG0 = 92, NC = 26, NR = 12, YB = -8, RIV = [34, 50];
    // the cave's shell: back wall, ceiling, ends, the floor (not under the river or the digging wall), a frame round the front
    b.put(BOX, W / 2, (H + YB) / 2, zb - .15, '#3a2d5c', [W + .6, H - YB + .4, .3]); b.put(BOX, W / 2, H + .15, zc, '#2a2440', [W + .6, .3, D]);
    b.put(BOX, W + .15, (H + YB) / 2, zc, '#2a2440', [.3, H - YB + .4, D]); b.put(BOX, -.15, (H + YB) / 2, (zb - 5.9) / 2, '#2a2440', [.3, H - YB + .4, zb + 5.9]); /* (build 212: no wall at the near end, the cave stairs come in there; only the corner where the underground's deeper back wall meets the cave's) */
    for (const [a, c2] of [[0, RIV[0]], [RIV[1], DIG0]]) { b.put(BOX, (a + c2) / 2, -.6, zc, '#5a4a6a', [c2 - a, 1.2, D]); plats.push({ a, b: c2, y: 0, z: 0, layer: 'room' }); }
    b.put(BOX, (RIV[0] + RIV[1]) / 2, -1.7, zc, '#3a3050', [RIV[1] - RIV[0], 1, D]); // the river bed
    const z = FRONT + .25; b.put(BOX, W + 20.3, H / 2, z, '#1a1528', [40, 80, .3]); b.put(BOX, W / 2, H + 20.3, z, '#1a1528', [W + 1, 40, .3]); b.put(BOX, W / 2, YB - 20.3, z, '#1a1528', [W + 1, 40, .3]);
    b.put(BOX, (DIG0 - 1.6) / 2, -5, z - .1, '#1a1528', [DIG0 + 1.6, 9, .3]); /* (build 212: from the foot of the cave stairs) */ // (under the cave floor: rock, not the void) (build 195, the family's picture: it ran on to x 109, in FRONT of the digging wall, so digging down past the floor there hid her in darkness; it now stops where the digging wall starts)
    // 1) THE GLOW-WORM CAVE (x 4-30): stalactites, glowing mushrooms, a bounce mushroom up to a ledge
    for (let i = 0; i < 16; i++) { const x = 4 + i * 1.7, l = .6 + (i % 4) * .4; b.put(CONE, x, H - l / 2, -2.5 - (i % 3), '#4a4060', [.35, l, .35], [Math.PI, 0, 0]); }
    for (const [x, c2] of [[8, '#7fe0ff'], [12, '#ff8fd8'], [16, '#b0ff7f']]) { b.put(CYL, x, .3, -2.6, '#fff3e0', [.18, .6, .18]); b.put(SPH, x, .65, -2.6, c2, [.6, .3, .6]); }
    b.put(CYL, 21, .3, -1, '#fff3e0', [.3, .6, .3]); b.put(SPH, 21, .7, -1, '#7fe0ff', [1, .4, 1]); plats.push({ a: 20, b: 22, y: 1, z: 0, layer: 'room', pad: true, bounce: 15 });
    b.put(BOX, 24.6, 4.3, -1.6, '#4a4060', [4.6, .5, 2.4]); plats.push({ a: 22.3, b: 26.9, y: 4.55, z: 0, layer: 'room' });
    // 2) THE UNDERGROUND RIVER (x 34-50): stepping stones, a waterfall behind
    const stones = [36.2, 39.6, 43, 46.4]; for (const x of stones) { b.put(CYL, x, -.3, -.6, '#7a7090', [1, .9, .9]); plats.push({ a: x - 1, b: x + 1, y: .15, z: 0, layer: 'room' }); }
    // 3) THE DINOSAUR CAVE (x 54-72): a giant skeleton in the rock of the back wall
    { const bx = 63, by = 3.2, zz = zb + .2; for (let i = 0; i < 9; i++) b.put(SPH, bx - 5 + i * 1.1, by + Math.sin(i / 8 * Math.PI) * .8, zz, '#f4efe4', [.42, .3, .2]);
      for (let i = 0; i < 6; i++) b.put(BOX, bx - 2.5 + i * .9, by - .9, zz, '#f4efe4', [.14, 1.6, .12], [0, 0, .25]);
      b.put(SPH, bx + 5.6, by + .9, zz, '#f4efe4', [1.1, .7, .3]); b.put(SPH, bx + 5.9, by + 1.1, zz + .2, '#2a2440', .14); for (let i = 0; i < 4; i++) b.put(CONE, bx + 5.2 + i * .3, by + .35, zz + .15, '#ffffff', [.06, .22, .06], [Math.PI, 0, 0]);
      for (const dx of [-2.2, 2.4]) { b.put(BOX, bx + dx, by - 2.2, zz, '#f4efe4', [.25, 2, .15]); b.put(BOX, bx + dx + .3, .15, zz, '#f4efe4', [.8, .2, .2]); }
      for (let i = 0; i < 7; i++) b.put(SPH, bx - 6 - i * .9, by - .2 - i * .35, zz, '#f4efe4', [.32 - i * .03, .24 - i * .02, .16]); }
    // 4) THE CRYSTAL GROTTO (x 74-88)
    const CRY = [[75, '#9fe6ff', 1.8], [77.5, '#ff9fd8', 2.6], [80, '#c9a6ff', 2], [82.5, '#7dffb0', 2.9], [85, '#fff3a6', 2.2], [87.5, '#ff9a6a', 1.7]];
    // 5) THE DIGGING WALL: a rock with the shovel; the earth wall (x 92-118, y -8 to 4)
    b.put(SPH, 90, .3, -1.2, '#6a6080', [.8, .5, .7]);
    b.put(BOX, DIG0 + NC / 2, (YB + 4) / 2, -3.05, '#3a2618', [NC, 4 - YB, .1]); // the back of the tunnels she digs
    g.add(b.mesh(shinyMat())); for (const p of plats) { p.a += X0; p.b += X0; p.y += Y0; G.platforms.push(p); }
    // glowing things (no light sources: bright paint), a ceiling of glow-worm lights
    const glowG = new THREE.SphereGeometry(.06, 6, 4), gl = new THREE.InstancedMesh(glowG, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 160), m4 = new THREE.Matrix4(), cc = new THREE.Color();
    for (let i = 0; i < 160; i++) { m4.makeTranslation(1 + (i * 7.37) % 88, H - .3 - (i * 1.7) % 2.6, zb + .2 + (i * .53) % 3); gl.setMatrixAt(i, m4); gl.setColorAt(i, cc.set(['#9fe6ff', '#b0ff7f', '#ffffff', '#c9a6ff'][i % 4])); } g.add(gl);
    const fallM = new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: .5, depthWrite: false }), fall = new THREE.Mesh(new THREE.PlaneGeometry(3, 8), fallM); fall.position.set(42, 3, zb + .35); g.add(fall);
    const water = new THREE.Mesh(new THREE.BoxGeometry(RIV[1] - RIV[0], .1, D), new THREE.MeshBasicMaterial({ color: '#3a9ad8', transparent: true, opacity: .85 })); water.position.set((RIV[0] + RIV[1]) / 2, -.35, zc); g.add(water);
    const cry = CRY.map(([x, c2, h], i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: c2, toneMapped: false })); m.scale.set(.5, h / 2, .5); m.position.set(x, h / 2, -2.2 - (i % 2) * .8); g.add(m); return { m, x, i, lit: 0, h }; });
    const dino = new THREE.Mesh(new THREE.BoxGeometry(14, 6, .4), new THREE.MeshBasicMaterial({ visible: false })); dino.position.set(63, 3, zb + .3); g.add(dino);
    const rawr = () => { Sound.tone ? (Sound.tone(90, .9, 'sawtooth', .05, .6), Sound.tone(70, .9, 'square', .03, .5, .2)) : Sound.click(); say('🦖 RAWR! A giant dinosaur skeleton, from long, long ago! It was as big as a bus!'); disc('dinobones'); };
    tapObj(dino, rawr); for (const q of cry) tapObj(q.m, () => { q.lit = 1; Sound.bell ? Sound.bell([523, 587, 659, 784, 880, 988][q.i], .05) : Sound.chime(); disc('cavecrystals'); });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.35, 0), new THREE.MeshBasicMaterial({ color: '#ff4f8a', toneMapped: false })); gem.position.set(24.8, 5.4, -1); g.add(gem); let gemGot = false;
    // ---------- THE DIGGING WALL ----------
    const X = k.world && (k.world.exp = k.world.exp || {}); const dug = new Set((X && X.digs) || []);
    const idx = (c2, r) => r * NC + c2, filled = (c2, r) => c2 >= 0 && c2 < NC && r >= 0 && r < NR && !dug.has(idx(c2, r)), cellOf = (x, y) => [Math.floor(x - X0 - DIG0), Math.floor(y - Y0 - YB)];
    const dirtM = toy('#ffffff', { r: .9 }), dirt = new THREE.InstancedMesh(BOX, dirtM, NC * NR); dirt.frustumCulled = false; g.add(dirt);
    const EARTH = ['#8a5a3a', '#7a4e32', '#9a6a44', '#6e4630'];
    const S1 = new THREE.Matrix4(), SV = new THREE.Vector3(), SQ = new THREE.Quaternion(), SS = new THREE.Vector3();
    const draw = () => { for (let r = 0; r < NR; r++) for (let c2 = 0; c2 < NC; c2++) { const i = idx(c2, r), on = filled(c2, r); S1.compose(SV.set(DIG0 + c2 + .5, YB + r + .5, -1.1), SQ, on ? SS.set(.99, .99, 3.8) : SS.set(0, 0, 0)); dirt.setMatrixAt(i, S1); dirt.setColorAt(i, cc.set(r >= NR - 1 ? '#5a7a3a' : EARTH[(c2 * 7 + r * 3) % 4])); } dirt.instanceMatrix.needsUpdate = true; dirt.instanceColor.needsUpdate = true; };
    // gems hidden in the earth (the same places every time)
    const GEMS = [[3, 7], [6, 5], [9, 9], [12, 3], [15, 6], [18, 2], [20, 8], [23, 4], [8, 1], [24, 9]].map(([c2, r], i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.28, 0), new THREE.MeshBasicMaterial({ color: ['#ff4f8a', '#4fb0ff', '#ffd23f', '#7dffb0', '#c9a6ff'][i % 5], toneMapped: false })); m.position.set(DIG0 + c2 + .5, YB + r + .5, .2); g.add(m); return { m, c2, r, got: ((X && X.digGems) || []).includes(i), i }; });
    let walk = [], solidsL = [];
    const physics = () => { for (const p of walk) { const i = G.platforms.indexOf(p); if (i >= 0) G.platforms.splice(i, 1); } for (const s2 of solidsL) { const i = G.solids.indexOf(s2); if (i >= 0) G.solids.splice(i, 1); } walk = []; solidsL = [];
      for (let c2 = 0; c2 < NC; c2++) for (let r = 0; r < NR; r++) if (filled(c2, r)) { const x = X0 + DIG0 + c2, y = Y0 + YB + r; if (!filled(c2, r + 1)) walk.push({ a: x, b: x + 1, y: y + 1, z: 0, layer: 'room', key: 'dig' }); solidsL.push({ a: x + .02, b: x + .98, top: y + 1, bottom: y, layer: 'room', key: 'dig', hopMax: filled(c2, r + 1) ? .01 : 1.1 }); } // (a single step she hops up by herself; a wall of earth stops her, to be dug)
      walk.push({ a: X0 + DIG0, b: X0 + DIG0 + NC, y: Y0 + YB, z: 0, layer: 'room', key: 'dig' }); for (const p of walk) G.platforms.push(p); for (const s2 of solidsL) G.solids.push(s2); };
    draw(); physics();
    const shovel = new THREE.Group(); { const sb = makeBatch(); sb.put(CYL, 0, .55, 0, '#a8743a', [.04, 1.1, .04]); sb.put(BOX, 0, 1.12, 0, '#a8743a', [.3, .06, .06]); sb.put(BOX, 0, -.08, 0, '#9aa3b0', [.28, .36, .04]); shovel.add(sb.mesh(shinyMat())); }
    const restShovel = () => { shovel.position.set(90, .9, -1.2); shovel.rotation.set(0, 0, .5); g.add(shovel); }; restShovel(); const hand = new THREE.Group(); let holding = false, digT = 0, found = 0, climbing = false;
    const take = () => { if (holding) { holding = false; restShovel(); if (G.holding === hand) G.hold(null); say('⛏️ The shovel goes back on its rock.'); return; } holding = true; hand.add(shovel); shovel.position.set(.05, -.1, 0); shovel.rotation.set(0, 0, -.6); G.hold && G.hold(hand); Sound.click && Sound.click();
      say('⛏️ You have the shovel! Walk into the earth to dig a tunnel! ▼ digs down, ▲ digs up. Find the hidden gems!'); disc('cavesshovel'); };
    const save = () => { if (!X) return; X.digs = [...dug]; X.digGems = GEMS.filter(q => q.got).map(q => q.i); k.saveSoon && k.saveSoon(); };
    const digCells = list => { let n = 0; for (const [c2, r] of list) if (filled(c2, r) && r < NR - 0) { dug.add(idx(c2, r)); n++; } if (!n) return false; draw(); physics(); save();
      Sound.tone ? Sound.tone(160 + Math.random() * 60, .12, 'square', .03, .7) : Sound.click(); const [c2, r] = list[0]; k.burst && k.burst(X0 + DIG0 + c2 + .5, Y0 + YB + r + .5, .4, ['#8a5a3a', '#c8925a', '#6e4630'], 8, 1.6); disc('cavesdig'); return true; };
    const here = () => cellOf(P.x, P.y + .05);
    const digForward = () => { const [c2, r] = here(), f = P.facing || 1, cf = Math.floor(P.x + f * .75 - X0 - DIG0); return digCells([[cf, r], [cf, r + 1]]); };
    const digDown = () => { const [c2, r] = here(); return digCells([[c2, r - 1]]); };
    const digUp = () => { const [c2, r] = here(); return digCells([[c2, r + 2], [c2, r + 3]]); };
    tapObj(dirt, h => { if (!holding) { say('⛏️ Take the shovel first! It is on the rock by the earth wall.'); return; } const i = h && h.instanceId; if (i == null) return; const c2 = i % NC, r = Math.floor(i / NC), x = X0 + DIG0 + c2 + .5, y = Y0 + YB + r + .5; if (Math.hypot(x - P.x, y - (P.y + .7)) > 3) { say('⛏️ Walk closer to dig there!'); return; } digCells([[c2, r]]); });
    tapObj(shovel, () => { if (!holding) take(); });
    const inZone = () => P.layer === 'room' && P.x > X0 + DIG0 - 2.5;
    // (build 212, the family's words: "when you dig down you're just stuck and can't get out") NEVER STUCK IN HER TUNNELS: holding
    //  ▲ climbs up any tunnel she has dug, like a ladder (with the shovel, ▲ into earth still digs up), and down below the cave
    //  floor without the shovel, 🐾 "Climb out!" pulls her up and out of her tunnels to the shovel's rock.
    const deepIn = () => P.layer === 'room' && P.x > X0 + DIG0 && P.y < Y0 - .3;
    const climbOut = () => { Sound.whoosh && Sound.whoosh(); k.burst && k.burst(P.x, P.y + .6, .4, ['#8a5a3a', '#ffd23f', '#ffffff'], 12, 2); P.x = X0 + DIG0 - 1.6; P.y = Y0; P.vx = P.vy = 0; P.grounded = true; P.facing = -1; k.snap && k.snap(); say('🪜 Up you come! Out of your tunnels!'); disc('cavesclimbout'); };
    return { W, H, D, yMin: YB, viewH: 7.5, door: 1.3, icon: '⛏️', name: 'the deep caves', out: 'the underground', hello: '⛏️ The Deep Caves! Glowing caves, an underground river, dinosaur bones, crystals... and a shovel to dig your own tunnels!', plats,
      inter: [{ x: 21, icon: '🍄', action: 'Bounce mushroom', run: () => { P.x = X0 + 21; P.vy = 15; P.grounded = false; P.drift = 3; P.driftT = 1.2; Sound.boing && Sound.boing(); } }, { x: 63, icon: '🦖', action: 'Dinosaur bones', run: rawr }, { x: 81, icon: '💎', action: 'Crystals', run: () => { for (const q of cry) q.lit = 1; Sound.chime(); disc('cavecrystals'); } }, { x: 90, icon: '⛏️', action: 'Take the shovel', run: take, need: () => !holding },
        { x: -1e9, icon: '⛏️', action: 'Dig!', run: () => { if (!digForward()) digDown(); }, dynamic: { get x() { return holding && inZone() ? P.x : -1e9; }, get y() { return P.y; } } },
        { x: -1e9, icon: '🪜', action: 'Climb out!', run: () => climbOut(), dynamic: { get x() { return !holding && deepIn() ? P.x : -1e9; }, get y() { return P.y; } } }],
      onLeave: () => { if (holding) { holding = false; restShovel(); if (G.holding === hand) G.hold(null); } },
      exit: r0 => { P.layer = ''; P.ride = null; P.x = r0.back; P.y = UG.floor; P.z = 0; P.groundZ = 0; P.vx = P.vy = 0; P.grounded = true; G.roomCam = null; k.world && (k.world.flash = 1); say('🕳️ Back in the underground!'); k.snap && k.snap(); },
      ground: x => { const lx = x - X0; if (lx > RIV[0] && lx < RIV[1]) return Y0 - 1.2; if (lx >= DIG0 - .01) return Y0 + YB; return Y0; },
      update: (dt, t) => { gl.rotation.y = 0; fallM.opacity = .42 + Math.sin(t * 8) * .08; for (const q of cry) { q.lit = Math.max(0, q.lit - dt); q.m.scale.set(.5 + q.lit * .25, q.h / 2 * (1 + q.lit * .15), .5 + q.lit * .25); q.m.rotation.y = t * .3 + q.i;
          if (!q.lit && P.grounded && Math.abs(P.x - X0 - q.x) < .4 && Math.abs(P.vx) > 1) { q.lit = 1; Sound.bell && Sound.bell([523, 587, 659, 784, 880, 988][q.i], .04); } }
        if (!gemGot) { gem.rotation.y = t * 2; if (Math.abs(P.x - X0 - 24.8) < 2.2 && P.y - Y0 > 4) { gemGot = true; gem.visible = false; Sound.chime(); say('💎 A glowing cave gem, way up on the ledge!'); disc('cavegem'); } }
        if (P.y - Y0 < -1 && P.x - X0 > RIV[0] && P.x - X0 < RIV[1]) { Sound.whoosh && Sound.whoosh(); k.burst && k.burst(P.x, Y0 - .3, .4, ['#bfe8ff', '#ffffff'], 14, 2); P.x = X0 + RIV[0] - .6; P.y = Y0; P.vy = 0; say('💦 Splash! Back to the bank. Hop across on the stepping stones!'); }
        for (const q of GEMS) { const open = !filled(q.c2, q.r); q.m.visible = open && !q.got; if (open && !q.got) { q.m.rotation.y = t * 2; if (Math.abs(P.x - q.m.position.x - X0) < .8 && Math.abs(P.y - Y0 + .6 - q.m.position.y) < 1) { q.got = true; found++; Sound.chime(); k.burst && k.burst(q.m.position.x + X0, q.m.position.y + Y0, .4, ['#ffd23f', '#ffffff'], 12, 2); say(`💎 You dug up a hidden gem! ${GEMS.filter(z2 => z2.got).length} of ${GEMS.length}!`); disc('cavesgem'); save(); } } }
        if (P.layer === 'room' && P.x > X0 + DIG0 && P.y < Y0 + YB + NR - .3 && !P.ride) { const st = k.stick ? k.stick() : { x: 0, y: 0 }, [c2, r] = cellOf(P.x, P.y + 1.6);
          if (st.y > .5 && !filled(c2, r)) { P.vy = 3.6; P.grounded = false; if (!climbing) { climbing = true; disc('cavesclimb'); } } else climbing = false; } /* (▲ climbs her tunnels) */
        if (holding && inZone() && P.layer === 'room') {
          // the ceiling of her tunnel: she cannot jump up through the earth
          if (P.vy > 0) { const [c2, r] = cellOf(P.x, P.y + 1.45); if (filled(c2, r)) { P.y = Y0 + YB + r - 1.45; P.vy = 0; } }
          const st = k.stick ? k.stick() : { x: 0, y: 0 }; let want = null;
          if (P.grounded && Math.abs(st.x) > .3) { const f = Math.sign(st.x), cf = Math.floor(P.x + f * .75 - X0 - DIG0), [, r] = here(); if (filled(cf, r) || filled(cf, r + 1)) want = digForward; }
          else if (P.grounded && st.y < -.5) want = digDown; else if (P.grounded && st.y > .5) want = digUp;
          if (want) { digT += dt; if (digT > .3) { digT = 0; want(); } } else digT = 0; }
        else if (P.layer === 'room' && P.vy > 0 && P.x > X0 + DIG0) { const [c2, r] = cellOf(P.x, P.y + 1.45); if (filled(c2, r)) { P.y = Y0 + YB + r - 1.45; P.vy = 0; } } } };
  }

  // ---------- 🛰️ INSIDE STAR STATION (build 196, ATTRACTIONS row 19: "a second station with rooms") ----------
  //  From the rocket at Star Station, 🚪 takes her inside: one long station she walks through, room after room:
  //   the HATCH (back to the rocket), the WINDOW ROOM (a big round window with Earth outside: tap it), the FLOATING ROOM
  //   (soft gravity: she floats up when she jumps; five stars hang in the air to collect), the CONTROL ROOM (three big
  //   glowing floor buttons; stand on all three and the station's beacon turns on) and Beep the robot (tap: a wave).
  function buildStation(g) {
    const W = 60 /* (build 199: 40 -> 60, for the space kitchen and the sleeping pod) */, H = 6, D = 6.4, zb = FRONT - D, b = makeBatch();
    shell(b, W, H, D, '#d9e2f0', '#9aa8bd', '#e6edf6', '#2a3140');
    for (let i = 0; i < 15; i++) b.put(BOX, 2 + i * 4, H / 2, zb + .06, '#b7c4d8', [.15, H, .12]); // wall ribs
    for (let i = 0; i < 30; i++) b.put(BOX, 1 + i * 2, H - .05, FRONT - D / 2, '#c9d4e4', [.12, .12, D]); // ceiling ribs
    for (let i = 0; i < 30; i++) b.put(BOX, 1 + i * 2, .01, -1.6, i % 2 ? '#8796ad' : '#a4b1c4', [1.9, .02, 3.6]); // floor panels
    // (build 199) the space kitchen: the food machine and a little table; the sleeping pod's base
    b.put(BOX, 43, 1.1, zb + .8, '#f2f5fb', [2, 2.2, 1.2]); b.put(BOX, 43, 1.5, zb + 1.42, '#2a3140', [1.2, .7, .05]); b.put(CYL, 43, .55, zb + 1.45, '#ff9a3c', [.22, .05, .22], [Math.PI / 2, 0, 0]); b.put(CYL, 46, .5, -2.4, '#c9d4e4', [.6, 1, .6]); b.put(CYL, 46, 1.02, -2.4, '#f2f5fb', [1, .06, 1]);
    b.put(BOX, 54, .35, -2.2, '#c9d4e4', [3.4, .7, 1.8]); b.put(BOX, 54, .72, -2.2, '#9fb8ff', [3.1, .1, 1.5]); b.put(SPH, 52.7, .85, -2.2, '#ffffff', [.35, .16, .5]); // the pod's bed and pillow
    b.put(CYL, 1.3, 1.25, zb + .08, '#5a6478', [1.05, .1, 1.05], [Math.PI / 2, 0, 0]); b.put(CYL, 1.3, 1.25, zb + .14, '#ffb23f', [.85, .06, .85], [Math.PI / 2, 0, 0]); // the round hatch to the rocket
    b.put(CYL, 8, 3, zb + .08, '#5a6478', [2.3, .1, 2.3], [Math.PI / 2, 0, 0]); // the big window's rim
    for (const x of [16, 20, 24]) b.put(BOX, x, H - .3, -1.6, '#7fe0ff', [3, .1, .3]); // floating room lights
    b.put(BOX, 31, 2.6, zb + .3, '#2a3140', [7, 2.2, .3]); // the control room's big screen
    g.add(b.mesh(shinyMat()));
    const win = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), glowM('#050820')); win.position.set(8, 3, zb + .16); g.add(win);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(.95, 28, 18), new THREE.MeshBasicMaterial({ color: '#3a8ef0', toneMapped: false })); earth.position.set(7.4, 2.6, zb + .3); g.add(earth);
    const land = new THREE.Mesh(new THREE.SphereGeometry(.97, 14, 10, 0, 2.2, .6, 1.4), glowM('#4fcf6a')); earth.add(land);
    const winStars = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 5, 4), glowM('#ffffff'), 30); { const m4 = new THREE.Matrix4(); for (let i = 0; i < 30; i++) { const a = i * 2.39, r = .3 + (i * .37) % 1.7; m4.makeTranslation(8 + Math.cos(a) * r, 3 + Math.sin(a) * r, zb + .2); winStars.setMatrixAt(i, m4); } } g.add(winStars);
    const look = () => { Sound.twinkle ? Sound.twinkle() : Sound.chime(); say('🌍 Look! That is EARTH, our home planet, way down there! Can you see the blue sea and the green land?'); disc('stationearth'); };
    tapObj(win, look); tapObj(earth, look);
    // the floating room: five stars in the air
    const starG = new THREE.OctahedronGeometry(.3, 0), starM = glowM('#ffd23f');
    const stars = [[15, 2.6], [17.4, 4], [19.8, 3.2], [22, 4.6], [24.4, 2.8]].map(([x, y]) => { const m = new THREE.Mesh(starG, starM); m.position.set(x, y, 0); g.add(m); return { m, x, y, got: false }; });
    let got = 0;
    // the control room: three big floor buttons and the beacon
    const BCOL = ['#ff4f6a', '#4fb0ff', '#7dffb0'], BX = [28.5, 31, 33.5];
    const btns = BX.map((x, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.7, .75, .14, 24), new THREE.MeshBasicMaterial({ color: BCOL[i], toneMapped: false })); m.material.color.multiplyScalar(.35); m.position.set(x, .07, 0); g.add(m); return { m, x, on: false, col: new THREE.Color(BCOL[i]) }; });
    const screens = BX.map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshBasicMaterial({ color: '#10141c', toneMapped: false })); m.position.set(x, 2.6, zb + .47); g.add(m); return m; });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(.35, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); beacon.position.set(31, H - .6, -1.6); beacon.visible = false; g.add(beacon);
    let lit = false;
    // Beep the robot
    const beep = new THREE.Group(); beep.position.set(37.5, 0, -1.6); g.add(beep); { const rb = makeBatch(); rb.put(BOX, 0, .55, 0, '#9fb8d8', [.7, .6, .5]); rb.put(BOX, 0, 1.1, 0, '#b7cbe6', [.55, .45, .45]); rb.put(SPH, -.12, 1.15, .23, '#2a3140', .06); rb.put(SPH, .12, 1.15, .23, '#2a3140', .06); rb.put(CYL, 0, 1.45, 0, '#9fb8d8', [.02, .2, .02]); rb.put(BOX, 0, .12, 0, '#5a6478', [.6, .24, .45]); beep.add(rb.mesh(shinyMat())); }
    const antTip = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), glowM('#ff4f6a')); antTip.position.y = 1.58; beep.add(antTip); let wave = 0;
    const hello = () => { wave = 1.5; Sound.tone ? (Sound.tone(880, .08, 'square', .03, 1), Sound.tone(1175, .08, 'square', .03, 1, .1)) : Sound.click(); say('🤖 Beep boop! Hello! I am Beep, the station robot! Have you tried the floating room?'); disc('stationrobot'); };
    tapObj(beep, hello);
    // (build 199) THE SPACE KITCHEN: a tap on the food machine (or 🐾) and a snack floats out (in space, food floats!); she jumps
    //  into it to eat it ("Yum!"); three snacks: "A full tummy! Astronauts eat floating food!"
    const SNACK = ['#ff4f6a', '#ffd23f', '#7dffb0', '#c98a4a'], snackG = new THREE.SphereGeometry(.26, 14, 10), snacks = [];
    let eaten = 0;
    const dispense = () => { if (snacks.length >= 3) { say('🍎 Catch the floating snacks first!'); return; } const m = new THREE.Mesh(snackG, glowM(SNACK[(eaten + snacks.length) % 4])); m.position.set(43, 1.5, -.6); g.add(m); snacks.push({ m, t: 0, x0: 43 + (Math.random() - .5) * 1.5 });
      Sound.tone ? Sound.tone(520, .12, 'triangle', .05, 1.2) : Sound.click(); say('🍎 A snack floats out! In space, food floats! Jump up and catch it!'); disc('stationkitchen'); };
    const machine = new THREE.Mesh(new THREE.BoxGeometry(2, 2.2, 1.2), new THREE.MeshBasicMaterial({ visible: false })); machine.position.set(43, 1.1, zb + .8); g.add(machine); tapObj(machine, dispense);
    // (build 199) THE SLEEPING POD: step in and the glass lid closes over her, a lullaby, Zzz bubbles float up and the lights dim;
    //  a few seconds later: "Good morning, astronaut!" and the lid opens
    const lid = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: .35, depthWrite: false })); lid.scale.set(1.75, .1, .95); lid.position.set(54, .8, -2.2); g.add(lid);
    const zG = new THREE.TorusGeometry(.14, .04, 6, 12), zM = glowM('#ffffff'), zs = [0, 1, 2].map(() => { const m = new THREE.Mesh(zG, zM); m.visible = false; g.add(m); return m; });
    const dim = new THREE.Mesh(new THREE.PlaneGeometry(14, H + 1), new THREE.MeshBasicMaterial({ color: '#0a0c24', transparent: true, opacity: 0, depthWrite: false })); dim.position.set(54, H / 2, FRONT - .05); g.add(dim);
    let nap = 0, naps = 0;
    const sleep = () => { if (nap) return; nap = .001; naps++; Sound.tone ? [392, 330, 294, 262].forEach((f, i) => Sound.tone(f, .5, 'sine', .04, 1, i * .5)) : Sound.chime(); say('😴 Shh... sleepy time in the sleeping pod. The stars twinkle outside... Zzz...'); disc('stationsleep'); };
    G.platforms.push({ a: cur0 + 52.4, b: cur0 + 55.6, y: .77, z: 0, layer: 'room', step: true, stepMax: .8 }); /* (she steps up into the pod) */
    const pod = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 1.8), new THREE.MeshBasicMaterial({ visible: false })); pod.position.set(54, .7, -2.2); g.add(pod); tapObj(pod, sleep);
    return { W, H, D, door: 1.3, icon: '🛰️', name: 'Star Station', out: 'the rocket', hello: '🛰️ Inside Star Station! Walk through the rooms: a window to Earth, a floating room and the control room!',
      grav: x => x > 13.5 && x < 26 ? .22 : 1, /* (the floating room: soft gravity) */
      inter: [{ x: 8, icon: '🌍', action: 'Look at Earth', run: look }, { x: 37.5, icon: '🤖', action: 'Say hello to Beep', run: hello }, { x: 43, icon: '🍎', action: 'Space snack', run: dispense }, { x: 54, icon: '😴', action: 'Sleeping pod', run: sleep }],
      exit: () => { G.deepFromStation && G.deepFromStation(); },
      state: () => ({ got, lit, btns: btns.map(q => q.on), eaten, floating: snacks.length, nap: nap > 0, naps }),
      update: (dt, t) => { dt = Math.min(dt, .1);
        for (const q of stars) { if (q.got) continue; q.m.rotation.y = t * 2; q.m.position.y = q.y + Math.sin(t * 2 + q.x) * .1;
          if (Math.abs(P.x - (g.position.x + q.x)) < .7 && Math.abs(P.y + .6 - q.y) < .9) { q.got = true; q.m.visible = false; got++; Sound.tone ? Sound.tone(600 + got * 90, .15, 'sine', .06, 1.4) : Sound.chime(); k.burst && k.burst(g.position.x + q.x, q.y, 0, ['#ffd23f', '#ffffff'], 10, 1.6);
            if (got === 5) { Sound.giggle && Sound.giggle(); say('⭐ You caught all five floating stars! You are a real astronaut!'); disc('stationstars'); setTimeout(() => { for (const r of stars) { r.got = false; r.m.visible = true; } got = 0; }, 6000); }
            else say(`⭐ ${['', 'One', 'Two', 'Three', 'Four'][got]}! Float up and catch the others!`); } }
        const onX = P.grounded && P.y < .3 ? P.x - g.position.x : -99;
        btns.forEach((q, i) => { if (!q.on && Math.abs(onX - q.x) < .7) { q.on = true; q.m.material.color.copy(q.col); screens[i].material.color.copy(q.col).multiplyScalar(.8); Sound.tone ? Sound.tone(440 + i * 110, .2, 'triangle', .05, 1) : Sound.click();
          if (btns.every(r => r.on)) { lit = true; beacon.visible = true; Sound.chime(); say('🚨 All three buttons! The station beacon is ON! Every rocket can see Star Station now!'); disc('stationbeacon'); setTimeout(() => { for (const r of btns) { r.on = false; r.m.material.color.copy(r.col).multiplyScalar(.35); } for (const sc of screens) sc.material.color.set('#10141c'); lit = false; beacon.visible = false; }, 12000); }
          else say(['🔴 Red button! Two more!', '🔵 Blue button!', '🟢 Green button!'][i]); } });
        if (beacon.visible) { beacon.scale.setScalar(1 + Math.sin(t * 8) * .25); }
        if (wave > 0) { wave -= dt; beep.rotation.z = Math.sin(t * 12) * .12; } else beep.rotation.z = 0; antTip.visible = Math.sin(t * 4) > -.3;
        earth.rotation.y = t * .2;
        for (let i = snacks.length - 1; i >= 0; i--) { const q = snacks[i]; q.t += dt; q.m.position.set(q.x0 + Math.sin(q.t * .8) * .6, Math.min(2.6, 1.5 + q.t * .5) + Math.sin(q.t * 2) * .15, -.6 + Math.min(.6, q.t * .3)); q.m.rotation.y = q.t;
          if (Math.abs(P.x - (g.position.x + q.m.position.x)) < .7 && Math.abs(P.y + .7 - q.m.position.y) < .8) { g.remove(q.m); snacks.splice(i, 1); eaten++; Sound.tone ? Sound.tone(700 + eaten * 60, .12, 'sine', .05, 1.3) : Sound.click(); k.burst && k.burst(P.x, P.y + 1, 0, ['#ffd23f', '#ffffff'], 8, 1.2);
            say(eaten % 3 === 0 ? '😋 A full tummy! Astronauts eat floating food!' : '😋 Yum! Floating food is fun!'); if (eaten % 3 === 0) disc('stationsnacks'); } }
        if (!nap && P.grounded && P.y < .9 && P.y > .3 && Math.abs(P.x - (g.position.x + 54)) < 1.6) sleep(); /* (she stepped up into the pod) */
        if (nap) { nap += dt; const k2 = nap < .8 ? nap / .8 : nap < 5 ? 1 : Math.max(0, 1 - (nap - 5) / .8); lid.scale.y = .1 + k2 * .75; dim.material.opacity = k2 * .45;
          zs.forEach((z, i) => { const a = (nap * .6 + i / 3) % 1; z.visible = nap > .8 && nap < 5.2; z.position.set(53.6 + a * .8, 1.4 + a * 2, -1.6); z.scale.setScalar(.6 + a); });
          if (nap > 5.8) { nap = 0; lid.scale.y = .1; dim.material.opacity = 0; for (const z of zs) z.visible = false; Sound.chime(); say('🌞 Good morning, astronaut! What a lovely nap in space!'); } } } };
  }
  let cur0 = 0, cur0Y = 0; // (the x of the room being built, and how deep it is: the deep caves are under the underground)
  const DEF = { igloo: { x: -5400, build: buildIgloo }, lighthouse: { x: -5600, build: buildLighthouse }, greenhouse: { x: -5800, build: buildGreenhouse }, caves: { x: CAVE.x, y: CAVE.y, seam: true, build: buildCaves } /* (build 212: right at the foot of the cave stairs, one underground) */, station: { x: -6900, build: buildStation } };

  function get(id) {
    if (R[id]) return R[id];
    const d = DEF[id], g = new THREE.Group(); g.position.set(d.x, d.y || 0, 0); g.visible = false; scene.add(g); cur0 = d.x; cur0Y = d.y || 0;
    const r = d.build(g); r.g = g; r.x0 = d.x; r.y0 = d.y || 0; r.seam = !!d.seam; r.id = id; r.items = [];
    if (!r.seam) { const doorIt = { x: d.x + r.door, y: 0, layer: 'room', icon: '🚪', action: 'Go outside', hintY: 2.4, run: () => leave() }; G.interact.push(doorIt); } /* (build 212: the caves have no door: she walks back up the stairs) */
    for (const it of r.inter) { if (it.dynamic) { const dyn = it.dynamic, o = { hintY: 2.4, layer: 'room', icon: it.icon, action: it.action, run: it.run }; Object.defineProperty(o, 'x', { get: () => dyn.x }); Object.defineProperty(o, 'y', { get: () => dyn.y }); G.interact.push(o); continue; } G.interact.push({ hintY: 2.4, layer: 'room', ...it, x: d.x + it.x, y: (it.y || 0) + r.y0 }); }
    k.compile && k.compile(g);
    return (R[id] = r);
  }
  // (build 212) A ROOM THAT GOES ON FROM THE WORLD (the deep caves at the foot of the cave stairs): she walks into it and
  //  out of it where she is, with no flash, no jump and the same camera following her; only what she stands on changes.
  function slipIn(r) {
    cur = r; r.back = CAVE.x - 7.5; G.outsideX = r.back; r.g.visible = true;
    P.layer = 'room'; G.roomCam = null; G.seamCam = r.x0 + r.W; G.tunnelBounds = [r.x0 - 1.4, r.x0 + r.W - .5];
    G.roomGround = r.ground ? x => r.ground(x) : null; G.roomGrav = r.grav ? x => r.grav(x - r.x0) : null;
    const now = performance.now(); if (!r.hi || now - r.hi > 90000) { r.hi = now; Sound.chime && Sound.chime(); say(r.hello); } disc(r.id + 'in');
  }
  function slipOut() { const r = cur; cur = null; r.onLeave && r.onLeave(); P.layer = ''; G.seamCam = null; G.roomGround = null; G.roomGrav = null; }
  /** into a room; back: the x outside its door (she comes out there) */
  function enter(id, back) {
    const r = get(id); if (cur) cur.g.visible = false;
    if (r.seam) { cur = null; P.ride = null; P.stair = null; P.x = r.x0 + 1.5; P.y = r.y0; P.z = 0; P.groundZ = 0; P.vx = P.vy = 0; P.grounded = true; P.facing = 1; slipIn(r); k.snap && k.snap(); return; }
    cur = r; r.back = back; r.g.visible = true; G.outsideX = back; G.seamCam = null;
    P.ride = null; P.stair = null; P.layer = 'room'; P.x = r.x0 + r.door + .9; P.y = r.y0; P.z = 0; P.groundZ = 0; P.vx = P.vy = 0; P.grounded = true; P.facing = 1;
    G.tunnelBounds = [r.x0 - .3, r.x0 + r.W - .5];
    G.roomCam = { x0: r.x0 - .1, x1: r.x0 + r.W + .1, y0: (r.yMin ?? -.15) + r.y0, y1: r.H + .1 + r.y0, z: FRONT + .1, viewH: r.viewH }; G.roomGround = r.ground ? x => r.ground(x) : null; G.roomGrav = r.grav ? x => r.grav(x - r.x0) : null; /* (build 196: the station's floating room) */
    k.world && (k.world.flash = 1); Sound.click && Sound.click(); Sound.chime && Sound.chime(); say(r.hello); disc(id + 'in'); k.snap && k.snap();
  }
  function leave() { if (!cur) return; const r = cur; cur = null; r.onLeave && r.onLeave(); r.g.visible = false; G.roomCam = null; G.seamCam = null; G.roomGround = null; G.roomGrav = null; if (r.exit) r.exit(r); else k.travelTo(r.back, '🚪', r.out); }
  function update(dt, t) {
    // (build 212) down in the underground the deep caves are ready (built the first time she comes down) and shown when she
    //  is near the cave stairs; walking on past the foot of the stairs she is in them
    const C = R.caves, under = P.layer === '' && P.y < UG.ceil - .1 && !P.ride;
    if (under && !C) get('caves'); else if (under && P.x > C.x0 + .5 && !cur) slipIn(C);
    if (cur) {
      if (P.layer !== 'room') { cur.onLeave && cur.onLeave(); if (cur !== R.caves) cur.g.visible = false; cur = null; G.roomCam = null; G.seamCam = null; G.roomGround = null; G.roomGrav = null; } // (she left another way: the map, 🏠...)
      else if (cur.seam ? P.x < cur.x0 - .5 : P.x < cur.x0 + .05) { if (cur.seam) slipOut(); else leave(); } // walked out of the door (or back up the cave stairs)
      else { cur.onTop && cur.onTop(); cur.update(dt, t); }
    }
    if (R.caves) { const v = cur === R.caves || (P.layer === '' && P.y < UG.ceil - .1 && P.x > 54); if (R.caves.g.visible !== v) R.caves.g.visible = v; }
  }
  return { enter, leave, update, active: () => cur, rooms: R };
}
