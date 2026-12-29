// ===================================================================
// big-parks.js (build 71): PLUTO'S GIANT INFLATABLE PARK and URANUS'S ICE PALACE (and a bigger skating rink).
//   PLUTO (area 3): musical bounce pads · an inflatable obstacle course · a 14 m inflatable tower (bounce up its bouncy
//     ledges, or tap it and climb its soft wall with the joystick) · the giant inflatable slide from the top into the
//     bounce pit with hoops · a puffy tunnel with a hidden star and a surprise room. Pluto's tiny gravity = huge floaty bounces.
//   URANUS (area 2, beside the castle): the ICE PALACE, open at the front: the throne room (sit on the throne), the crystal
//     hall (ring the crystals from small to big and a secret door opens to an ice tunnel with a treasure), the ballroom
//     (the snow dancers dance), the balcony upstairs (one tap: up the ice stairs) and an ice slide back down.
//   URANUS rink: hoops to skate through, stars, and musical ice.
// ===================================================================
import * as THREE from 'three';
import { makeBatch, shinyMat, glowMat } from './spacekit.js';
import { toy } from './creatures.js';
import { launcher, slideTube, rideTo, glass, painted } from './jupiter-world.js';
import { starField } from './control-rides.js';

const RB = ['#ff4f6a', '#ff9a2e', '#ffd23f', '#7fe0a0', '#5aa8ff', '#9b6cff', '#ff6fae'];
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const GEO = () => ({ box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 14), ball: new THREE.SphereGeometry(1, 14, 10), lo: new THREE.SphereGeometry(1, 8, 6), torus: new THREE.TorusGeometry(1, .28, 8, 24), ring: new THREE.TorusGeometry(1, .08, 6, 24), oct: new THREE.OctahedronGeometry(1), cone: new THREE.ConeGeometry(1, 1, 14) });
const near = (P, x, y, dx = 5, dy = 2) => P.layer === 'space' && !P.ride && Math.abs(P.x - x) < dx && Math.abs(P.y - y) < dy;

// =================== PLUTO: THE GIANT INFLATABLE PARK ===================
export function* plutoInflatableParkSteps(k) {
  const P = k.P, G = k.G, X0 = k.s0, G0 = GEO(), S = k.Sound, x = v => X0 + v, b = makeBatch(), gb = makeBatch();
  const puff = (px, py, pz, c, sx, sy, sz) => b.put(G0.ball, px, py, pz, c, [sx, sy, sz]);       // a soft, inflated shape
  // ---- musical bounce pads (8–20): each sings a note and bounces you up ----
  const notes = [262, 294, 330, 392, 440, 523];
  // (build 236) BOUNCE A SONG: 🐾 by the pads starts a tune (Twinkle Twinkle: C C G G A A G); a glowing ring floats over the pad
  //  to bounce on next; the right pad moves the ring on (a wrong pad just sings its own note: no losing); all seven: the fact
  const SONG = [0, 0, 3, 3, 4, 4, 3], SG = { on: false, i: 0, done: 0, pads: notes.map((f, i) => x(9 + i * 2)) };
  const mk = makeBatch(); mk.put(G0.ring, 0, 0, 0, '#ffd23f', .75); const marker = mk.mesh(glowMat()); marker.visible = false; marker.userData.dynamic = true; k.add(marker);
  const showNext = () => { marker.visible = SG.on; if (SG.on) marker.position.set(SG.pads[SONG[SG.i]], 2.4, -1.2); };
  const songHit = i => { if (!SG.on) return; if (i !== SONG[SG.i]) return; SG.i++; k.api.burst(SG.pads[i], 1.6, -1.2, ['#ffd23f', '#ffffff'], 6, 1.2);
    if (SG.i >= SONG.length) { SG.on = false; SG.done++; showNext(); setTimeout(() => { S.chime(); for (const px of SG.pads) k.api.burst(px, 2, -1.2, RB, 8, 1.8); k.fact('🎵 You bounced a whole song! Pluto is so far away that from there the Sun looks like a very bright star.', 'plutosongdone'); }, 350); }
    else showNext(); };
  const songGo = () => { if (P.layer !== 'space' || P.ride) return; SG.on = true; SG.i = 0; showNext(); S.tone(262, .2, 'triangle', .06, 1); k.say('🎵 Bounce a song! Hop onto the pad under the glowing ring!', true); k.disc('plutosong'); };
  G.interact.push({ x: x(14), y: 0, layer: 'space', disc: 'plutosonggo', run: songGo, hintY: 2.4 });
  k.U.push((dt, t) => { if (SG.on) marker.position.y = 2.4 + Math.sin(t * 4) * .15; });
  G.plutoSong = SG;
  notes.forEach((f, i) => { const px = x(9 + i * 2); b.put(G0.cyl, px, .2, -1.2, RB[i], [.85, .4, .85]); puff(px, .42, -1.2, '#ffffff', .6, .12, .6);
    launcher(k, px - .8, px + .8, 0, 3.6, 0, () => { S.tone(f, .25, 'triangle', .07, 1); k.disc('plutomusicpads', '🎵 Musical bounce pads! Each one sings a note.'); songHit(i); }); });
  yield; // (mobile review: the park is made in six parts, one per frame; see pluto.sections in planets.js)
  // ---- the inflatable obstacle course (22–40): soft pillars to hop along, and arches to go through ----
  [[23, .8], [25, 1.6], [27, 2.4], [29, 3.2], [31, 2.4], [33, 1.6], [35, .8]].forEach(([px, h], i) => { b.put(G0.cyl, x(px), h / 2, -1.85, RB[i % 7], [.85, h, .85]); puff(x(px), h, -1.85, '#ffffff', .75, .15, .75); k.plat(x(px - .85), x(px + .85), h, { z: -1.85, /* (build 126: just behind her path; she steps back onto them) */ step: true, stepMax: 1 }); });
  for (const ax of [21, 37.5, 40]) b.put(G0.torus, x(ax), 2.2, -1.2, RB[ax % 7], [2.2, 2.2, 1.3]);
  // ---- the 14 m inflatable tower (44–56): bouncy ledges up the front, and a soft climbing wall ----
  const tx = x(51); for (let i = 0; i < 5; i++) puff(tx, 1.5 + i * 2.8, -4, i % 2 ? '#ff6fae' : '#9fd8ff', 4.2 - i * .3, 1.9, 2.4);
  puff(tx, 15, -4, '#ffd23f', 2.6, 1.4, 2); for (const s of [-1, 1]) { puff(tx + s * 3.6, 16, -4, '#ff4f6a', .7, 2, .7); b.put(G0.cone, tx + s * 3.6, 18.4, -4, '#ffd23f', [.7, 1.4, .7]); }
  b.put(G0.box, x(48), 6.9, -1.6, '#7fe0a0', [4, .6, 2.6]); b.put(G0.box, x(52.5), 13.7, -1.6, '#ffd23f', [6, .6, 2.8]);  // the bouncy ledge (7 m) and the top deck (14 m)
  k.plat(x(46), x(50), 7.2, { z: -1.2 }); k.plat(x(49.5), x(55.5), 14, { z: -1.2 });
  b.put(G0.cyl, x(44.5), .2, -1.2, '#ff4f6a', [.85, .4, .85]); b.put(G0.cyl, x(48.8), 7.4, -1.2, '#ff4f6a', [.75, .3, .75]);
  launcher(k, x(43.8), x(45.2), 0, 5.2, 1.6, () => { S.boing(); k.disc('plutotowerbounce', '🎈 Bounce up the giant inflatable tower!'); });   // ground → ledge
  launcher(k, x(48.2), x(49.4), 7.2, 5.2, 1.2, () => S.boing());                                                                               // ledge → top deck
  const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 13, .6), new THREE.MeshBasicMaterial({ visible: false })); wall.position.set(x(57.2), 6.5, -1.6); k.add(wall);
  for (let r = 0; r < 10; r++) for (let c = 0; c < 2; c++) puff(x(56.5 + c * 1.3 + (r % 2) * .3), 1 + r * 1.3, -1.25, RB[(r + c) % 7], .28, .22, .18);  // soft handholds on the side wall
  b.put(G0.box, x(57.2), 6.5, -1.9, '#c9a6ff', [3, 13, .5]);
  k.tapIt(wall, () => { if (!near(P, x(57.2), 0, 4, 1.5)) return; k.say('🧗 Climb the soft wall! Push the joystick up.', true); k.disc('plutoclimb');
    const R = rideTo(k, 'plutoclimb', (R, dt) => { const st = k.api.stick ? k.api.stick() : { x: 0, y: 0 }; P.y = Math.max(0, Math.min(14, P.y + (Math.abs(st.y) > .2 ? st.y * 2.2 : R.t > 3 ? .7 : 0) * dt)); P.x = x(57.2) + st.x * .9; P.z = -1; R.roll = Math.sin(R.t * 5) * .12; return P.y >= 14 || (P.y <= 0 && st.y < -.2 && R.t > 1); },
      () => { if (P.y >= 14) { P.x = x(55); P.y = 14; k.say('🎈 The top! Take the giant slide down!', true); } P.z = 0; P.grounded = true; }); }, x(57.2), 'plutoclimbwall');
  yield;
  // ---- the GIANT INFLATABLE SLIDE from the top deck down into the bounce pit (60–90) ----
  const path = new THREE.CatmullRomCurve3([[55.4, 14.5, -1.2], [58, 14, -2.5], [62, 12, -6], [66, 9.5, -8], [70, 8, -5.5], [72, 6.5, -2.5], [76, 4, -2], [79, 2, -3], [82, .9, -2], [84, .8, -1.2]].map(([a, y, z]) => V3(x(a), y, z)), false, 'catmullrom', .35);
  slideTube(k, path, { segs: 150, r: 1.2, cols: ['#ff6fae', '#ffd23f', '#5aa8ff', '#7fe0a0'], bands: 16, postEvery: .1 });
  let cool = 0; k.U.push(dt => { cool = Math.max(0, cool - dt); if (!cool && P.layer === 'space' && !P.ride && P.grounded && Math.abs(P.y - 14) < .2 && P.x > x(55.2) && P.vx > .3) { cool = 2; G.startSlide(path, { vmax: 9, acc: 4 }); k.say('🎈 Wheee! Down the giant inflatable slide!', true); k.disc('plutoslide'); } });
  G.interact.push({ x: x(53), y: 14, layer: 'space', disc: 'plutoslidego', run: () => { if (Math.abs(P.y - 14) < 1) { P.x = x(55.4); G.startSlide(path, { vmax: 9, acc: 4 }); k.disc('plutoslide'); } }, hintY: 2.4 });
  yield;
  // ---- the BOUNCE PIT (82–92) with three hoops above it ----
  b.put(G0.box, x(87), .25, -2.0, '#ff4f6a', [10, .5, 3.2]); puff(x(87), .7, -3.7, '#ffd23f', 5.2, .5, .5); puff(x(87), .62, -.62, '#ffd23f', 5.2, .36, .3); /* (build 126: the big trampoline stands back; its front roll no longer hides her feet) */
  launcher(k, x(82.2), x(91.8), .5, 5.5, 0, () => S.boing());
  const hoops = [[84, 9], [87, 10.5], [90, 9]].map(([hx, hy], i) => { gb.put(G0.ring, x(hx), hy, -1.2, RB[i * 2], 1.1); return { x: x(hx), y: hy, hit: 0 }; });
  k.U.push(dt => { for (const h of hoops) { h.hit = Math.max(0, h.hit - dt); if (!h.hit && P.layer === 'space' && Math.abs(P.x - h.x) < 1 && Math.abs(P.y + .6 - h.y) < .8) { h.hit = 1.5; S.tone(700, .2, 'sine', .07, 1.5); k.api.burst(h.x, h.y, -1.2, RB, 14, 2); k.disc('plutohoops', '🎈 Bounce up through the hoops!'); } } });
  yield;
  // ---- the PUFFY TUNNEL (94–106) with a hidden star, and the SURPRISE ROOM at its end ----
  for (let i = 0; i < 7; i++) b.put(G0.torus, x(94 + i * 2), 1.6, -1.2, RB[i % 7], [2.4, 2.4, 1.6], [0, Math.PI / 2, 0]);
  const dome = new THREE.Mesh(G0.ball, toy('#c9a6ff', { r: .7 })); dome.position.set(x(107), 0, -3.4); dome.scale.set(2.4, 2.8, 2.2); k.add(dome); let surprise = 0;
  const friend = new THREE.Mesh(G0.ball, toy('#7fe0a0', { r: .5 })); friend.scale.setScalar(.5); friend.position.set(x(107), -1, -1.4); friend.userData.dynamic = true; /* (build 252: it moves between the hiding mounds) */ k.add(friend);
  // (build 252) HIDE AND SEEK with the bouncy friend: after the surprise it hides behind one of three puffy mounds by the
  //  tunnel (part of the park mesh), peeks out and giggles now and then; walk to it and press 🐾 (or tap it) to find it.
  //  Three finds: the Pluto-heart fact. The friend is the same mesh; no new draw call.
  // (overlap pass) the mounds stand .6 m further back: at -4.4 the tunnel's hoops (they reach back to -4.3) cut through their tops
  const HIDE = [[97, -5], [101, -5], [104.2, -5]].map(([hx, hz]) => ({ x: x(hx), z: hz }));
  for (const h of HIDE) { puff(h.x, .7, h.z, '#ff9ad5', 1.3, .9, .9); puff(h.x - .6, .45, h.z + .35, '#ffd1ec', .6, .45, .5); }
  const HS = { on: false, at: -1, found: 0, wait: 0, giggle: 0, rounds: 0 };
  const hideNext = () => { let i; do { i = Math.floor(Math.random() * 3); } while (i === HS.at); HS.at = i; HS.wait = 0; HS.giggle = 1.5; };
  const startHS = () => { HS.on = true; HS.found = 0; HS.at = -1; hideNext(); k.say('🙈 Hide and seek! I am hiding behind a puffy pink mound. Find me and press the paw!', true); };
  const findIt = i => { if (!HS.on || HS.at !== i || HS.wait > 0 || !near(P, HIDE[i].x, 0, 2.6, 2)) return; HS.found++; HS.wait = 1.6; S.giggle(); k.api.burst(HIDE[i].x, 1.6, HIDE[i].z, RB, 18, 2.2);
    if (HS.found >= 3) { HS.on = false; HS.rounds++; setTimeout(() => { S.chime(); k.fact('🙈 You found me three times! Pluto has a giant heart on it: a huge heart-shaped plain of ice!', 'plutohideseek'); }, 900); }
    else k.say(HS.found === 1 ? '🙈 You found me! Now I will hide again...' : '🙈 Found me again! One more time...', true); };
  HIDE.forEach((h, i) => G.interact.push({ x: h.x, y: 0, layer: 'space', icon: '🙈', action: 'Find the bouncy friend', run: () => findIt(i), need: () => HS.on && HS.at === i && HS.wait <= 0, hintY: 2 }));
  friend.userData.tap = () => { if (HS.on && HS.at >= 0) findIt(HS.at); }; G.taps.push(friend);
  k.tapIt(dome, () => { surprise = 3; S.giggle(); k.api.burst(x(107), 3, -2, RB, 36, 3); k.fact('🎉 SURPRISE! A bouncy friend lives in the surprise room!', 'plutosurprise'); if (!HS.on) setTimeout(startHS, 2600); }, x(107), 'plutosurprise');
  k.U.push((dt, t) => { surprise = Math.max(0, surprise - dt);
    if (HS.on || HS.wait > 0) { const h = HIDE[Math.max(0, HS.at)]; if (HS.wait > 0) { HS.wait -= dt; friend.position.set(h.x, 1.4 + Math.abs(Math.sin(t * 6)) * 1.2, h.z + .9); if (HS.wait <= 0 && HS.on) hideNext(); }
      else { friend.position.set(h.x + .55, .95 + Math.max(0, Math.sin(t * 1.7)) * .35, h.z - .2); HS.giggle -= dt; if (HS.giggle <= 0) { HS.giggle = 4; if (near(P, h.x, 0, 14, 3)) S.tone(880 + Math.random() * 200, .12, 'sine', .04, 1.8); } } }
    else friend.position.set(x(107), surprise > 0 ? 1 + Math.abs(Math.sin(t * 4)) * 2 : -1, -1.4); });
  G.plutoHide = HS; G.plutoHideSpots = HIDE;
  starField(k, [[x(13), 4.5, -1.2], [x(29), 5, -1.2], [x(51), 16.5, -1.2], [x(70), 10, -1.2], [x(100), 1.3, -1.2], [x(87), 12.5, -1.2]], () => { S.chime(); k.say('⭐ All the bouncy park stars!', true); k.disc('plutostars'); });
  yield;
  const park = b.mesh(shinyMat()); park.castShadow = true; k.add(park); k.add(gb.mesh(glowMat()));
  k.tapIt(park, () => k.fact('🎈 The giant inflatable park! On Pluto you bounce super high and float down slowly.', 'plutopark'), x(10), 'plutopark');
}

// =================== PLUTO: THE RAINBOW TOWER (build 92; area 2, x 95–108) ===================
// A second inflatable tower: bounce pad → the 7 m ledge → bounce pad → the 14 m top deck with a star, then a TWISTY
// SPIRAL SLIDE that winds round and round behind the tower down to the ground. Walk off the deck (or tap) to slide.
export function plutoRainbowTower(k) {
  const P = k.P, G = k.G, S = k.Sound, G0 = GEO(), x = v => k.s0 + v, b = makeBatch();
  const puff = (px, py, pz, c, sx, sy, sz) => b.put(G0.lo, px, py, pz, c, [sx, sy, sz]);   // (low-detail balls: it is seen from afar)
  const tx = x(102.5); for (let i = 0; i < 5; i++) puff(tx, 1.5 + i * 2.8, -4.2, RB[i], 3.9 - i * .25, 1.9, 2.3);
  puff(tx, 15.2, -4.2, '#ffffff', 2.4, 1.3, 1.9); puff(tx, 17, -4.2, '#ff6fae', .8, .8, .8);
  b.put(G0.box, x(100), 6.9, -1.6, '#9fd8ff', [4.4, .6, 2.6]); b.put(G0.box, x(104.5), 13.7, -1.6, '#ff9a2e', [6.4, .6, 2.8]);   // the ledge (7 m) and the top deck (14 m)
  for (const s of [-1, 1]) puff(x(104.5) + s * 3, 14.6, -2.9, '#ffd23f', .5, .6, .5);
  k.plat(x(97.8), x(102.2), 7.2, { z: -1.2 }); k.plat(x(101.4), x(107.6), 14, { z: -1.2 });
  b.put(G0.cyl, x(96.5), .2, -1.2, '#7fe0a0', [.85, .4, .85]); b.put(G0.cyl, x(100.8), 7.4, -1.2, '#7fe0a0', [.75, .3, .75]);
  launcher(k, x(95.8), x(97.2), 0, 5.2, 1.6, () => { S.boing(); k.disc('plutotower2bounce', '🌈 Bounce up the rainbow tower!'); });
  launcher(k, x(100.2), x(101.4), 7.2, 5.2, 1.2, () => S.boing());
  // the spiral slide: two turns round behind the tower
  const pts = [[107.6, 14.5, -1.2], [109, 14, -2.6]]; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 4; pts.push([104.8 + 3.6 * Math.sin(a + 1.2), 13.2 - i * .72, -6 + 3.4 * Math.cos(a + 1.2)]); }
  pts.push([107.5, 1.3, -2.2], [109, .8, -1.2]);
  const path = new THREE.CatmullRomCurve3(pts.map(([a, y, z]) => V3(x(a), y, z)), false, 'catmullrom', .35);
  { const tube = slideTube(k, path, { segs: 72, r: 1.1, cols: ['#9b6cff', '#5aa8ff', '#7fe0a0', '#ffd23f', '#ff6fae'], bands: 20 }); tube.castShadow = false; /* (light: no shadow; its posts are part of the tower mesh) */
    for (let u = .1; u < .95; u += .2) { const p = path.getPointAt(u); if (p.y > 1.8) b.put(G0.cyl, p.x, (p.y - 1.1) / 2, p.z, '#ffd23f', [.13, p.y - 1.1, .13]); } }
  const go = () => { G.startSlide(path, { vmax: 8, acc: 3.5 }); k.say('🌈 Round and round the spiral slide!', true); k.disc('plutospiralslide'); };
  let cool = 0; k.U.push(dt => { cool = Math.max(0, cool - dt); if (!cool && P.layer === 'space' && !P.ride && P.grounded && Math.abs(P.y - 14) < .2 && P.x > x(107.3) && P.vx > .3) { cool = 2; go(); } });
  G.interact.push({ x: x(105), y: 14, layer: 'space', disc: 'plutospiralgo', run: () => { if (Math.abs(P.y - 14) < 1) { P.x = x(107.6); go(); } }, hintY: 2.4 });
  const m = b.mesh(shinyMat()); k.add(m);
  k.tapIt(m, () => k.fact('🌈 The rainbow tower! Bounce on the green pads to go up, then slide down the spiral!', 'plutotower2'), x(97), 'plutotower2');
}

// =================== URANUS: THE ICE PALACE ===================
export function uranusIcePalace(k) {
  const P = k.P, G = k.G, X0 = k.s0, G0 = GEO(), S = k.Sound, x = v => X0 + v, F2 = 6, b = makeBatch(), gb = makeBatch(), ice = '#bfe6ff', pale = '#e8f6ff', deep = '#7fbde8';
  // the palace: back wall, columns, an upper floor (balcony) with windows, towers and spires
  b.put(G0.box, x(85), 6, -5.6, pale, [46, 12, .5]); b.put(G0.box, x(85), F2 - .15, -3, ice, [44, .3, 5]); k.plat(x(63), x(107), F2, { z: -1.2 });
  for (let i = 0; i < 9; i++) { const cx = x(63 + i * 5.5); b.put(G0.cyl, cx, F2 / 2, -1.05, pale, [.3, F2, .3]); b.put(G0.cyl, cx, F2 + 1.5, -1.05, ice, [.2, 3, .2]); /* (build 126: the balcony pillars stand back out of her path) */ }
  for (let i = 0; i < 7; i++) b.put(G0.box, x(66 + i * 6), F2 + 3.2, -5.3, '#9fd8ff', [2.6, 3, .1]);                  // tall windows
  for (const tx of [62, 108]) { b.put(G0.cyl, x(tx), 8, -4.5, pale, [2, 16, 2]); b.put(G0.cone, x(tx), 18, -4.5, deep, [2.3, 4, 2.3]); gb.put(G0.oct, x(tx), 20.6, -4.5, '#ffffff', .5); }
  for (let i = 0; i < 22; i++) b.put(G0.cone, x(63 + i * 2), F2 - .55, -.5, '#ffffff', [.12, .7, .12], [Math.PI, 0, 0]);     // icicles along the balcony
  // ---- the THRONE ROOM (64–76): tap the throne and you sit on it ----
  b.put(G0.box, x(70), .8, -4.6, deep, [2.4, 1.6, 1.2]); b.put(G0.box, x(70), 2.6, -5.1, ice, [2.4, 3, .3]); gb.put(G0.oct, x(70), 4.4, -5, '#ffd23f', .5); b.put(G0.box, x(70), .05, -2.5, '#6aa8e8', [5, .1, 4]);
  const throne = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3, 1.4), new THREE.MeshBasicMaterial({ visible: false })); throne.position.set(x(70), 1.5, -4.6); k.add(throne);
  k.tapIt(throne, () => { if (!near(P, x(70), 0, 6, 1.5)) return; S.chime(); k.api.burst(x(70), 3, -4, ['#ffd23f', '#ffffff', '#9fd8ff'], 24, 2); k.fact('👑 You sit on the ice throne! You are the queen of the Ice Palace!', 'uranusthrone');
    // (build 273) the throne waits for her (it used to stand her up after 3 seconds): JUMP, 🐾 or ◀ ▶ hops down; a voice hint once
    rideTo(k, 'throne', R => { if (!R.onPaw) { R.getOff = R.onPaw = () => { R.stop = true; }; G.throneRide = R; } P.x = x(70); P.y = 1.6; P.z = -4.2; P.facing = 1;
      if (R.t > 4 && !R.hinted) { R.hinted = true; k.say('👑 Tap the flag to hop down from the throne.', true); }
      const st = k.api.stick ? k.api.stick() : { x: 0 }; return R.stop || (R.t > .8 && Math.abs(st.x) > .5); }, () => { G.throneRide = null; P.y = 0; P.z = 0; P.x = x(72.5); }); }, x(70), 'uranusthrone');
  // ---- the CRYSTAL HALL (76–90): ring the crystals from the smallest to the biggest → a secret door opens ----
  const sizes = [.5, .7, .9, 1.1, 1.3], crys = sizes.map((s, i) => { const m = new THREE.Mesh(G0.oct, toy(['#9fe6ff', '#c9a6ff', '#ff9fd2', '#9fffd0', '#fff3a6'][i], { em: '#bfe6ff', ei: .3, cc: 1 })); m.scale.set(s * .6, s * 1.4, s * .6); m.position.set(x(78 + [2, 4.2, 0, 6.4, 8.6][i]), s * 1.4, -3.6); k.add(m); return m; });
  let order = 0, open = 0, glowT = crys.map(() => 0), hintN = 0;
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4, .3), toy(deep, { r: .2, cc: 1 })); door.position.set(x(88.5), 2, -5.25); k.add(door);
  crys.forEach((m, i) => k.tapIt(m, () => { glowT[i] = 1; S.tone(880 - i * 110, .4, 'sine', .07, 1); const want = sizes.indexOf([...sizes].sort((a, b) => a - b)[order]);
    if (open) return; if (i === want) { order++; if (order === sizes.length) { open = .001; S.twinkle(); k.fact('✨ You rang them all, from small to big! A secret door opens to an ice tunnel!', 'uranussecret'); } }
    // (build 273) a wrong crystal keeps the ones she already rang (it used to start her over): the next crystal glows to show her
    else { glowT[want] = 1; hintN++; if (hintN === 1 || hintN % 3 === 0) k.say('🔔 This one glows next: the next smallest crystal!', true); } }));
  G.interact.push({ x: x(82), y: 0, layer: 'space', disc: 'uranuscrystals', run: () => k.say('🔔 Ring the crystals, from the smallest to the biggest!', true), hintY: 2.4 });
  G.icePalace = { ring: i => crys[i].userData.tap(), sizes, get open() { return open > 0; }, get order() { return order; }, glow: () => glowT.slice() };
  const tun = makeBatch(); for (let i = 0; i < 6; i++) tun.put(G0.torus, x(88.5), 1.6, -6 - i * 1.6, '#9fe6ff', [1.7, 2, 1], [0, 0, 0]); k.add(tun.mesh(glowMat()));
  const treasure = new THREE.Mesh(G0.oct, toy('#ffd23f', { em: '#ffb000', ei: .9 })); treasure.scale.set(.5, .7, .25); treasure.position.set(x(88.5), 1.4, -13); k.add(treasure);
  // ---- the BALLROOM (90–106): snow dancers twirl; tap them and they dance faster; the floor glows where you walk ----
  b.put(G0.box, x(98), .04, -2.5, '#dff1ff', [15, .08, 4.4]); const dancers = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); const db = makeBatch(); db.put(G0.ball, 0, .5, 0, '#ffffff', .45); db.put(G0.ball, 0, 1.15, 0, '#ffffff', .3); db.put(G0.cone, 0, .25, 0, RB[i * 2 % 7], [.6, .5, .6]); g.add(db.mesh(shinyMat())); k.add(g); return g; });
  let dance = 1; const hall = new THREE.Mesh(new THREE.BoxGeometry(14, 3, 3), new THREE.MeshBasicMaterial({ visible: false })); hall.position.set(x(98), 1.5, -3); k.add(hall);
  // (build 230) COPY THE SNOW DANCE (ATTRACTIONS row 8: a tap only made the dancers spin faster). 🐾 (or a tap) in the
  //  ballroom: she steps into the middle and a big glowing arrow above the dancers shows a move: ◀, ▶ or ⬆ (a jump). She
  //  copies it with ◀, ▶ or JUMP and everyone twirls that way; a different move just shows it again (no losing). Four moves:
  //  the snow dance is done, with the fact that Uranus spins tipped over on its side. 🐾 stops dancing.
  const arrow = new THREE.Group(); { const ab = makeBatch(); ab.put(G0.box, -.35, 0, 0, '#9fe6ff', [1.1, .35, .25]); ab.put(G0.cone, .45, 0, 0, '#ffffff', [.45, .7, .3], [0, 0, -Math.PI / 2]); const am = ab.mesh(shinyMat()); am.userData.dynamic = true; arrow.add(am); }
  arrow.position.set(x(98), 3.6, -3.4); arrow.visible = false; k.add(arrow);
  const DM = ['left', 'right', 'up'], SD = { on: null, want: null, done: 0, flash: 0, spin: 0 };
  const showMove = () => { let m; do m = DM[Math.floor(Math.random() * 3)]; while (m === SD.want && Math.random() < .7); SD.want = m; arrow.rotation.set(0, 0, m === 'up' ? Math.PI / 2 : m === 'left' ? Math.PI : 0); SD.flash = 1; S.tone(m === 'up' ? 784 : m === 'left' ? 523 : 659, .2, 'triangle', .05, 1.2); };
  const danceStop = () => { const R = SD.on; SD.on = null; arrow.visible = false; if (P.ride === R) { P.ride = null; P.vy = 0; P.grounded = true; P.y = 0; } P.z = 0; };
  const move = m => { const R = SD.on; if (!R || R.wait > 0) return; if (m !== SD.want) { SD.flash = 1; S.tone(330, .12, 'sine', .04, 1.2); return; }
    SD.done++; dance = 4; SD.spin = m === 'left' ? -1 : m === 'right' ? 1 : 0; if (m === 'up') R.hop = .001; S.tone(523 + SD.done * 131, .2, 'sine', .07, 1.4); k.api.burst(P.x, 2, -2.5, RB, 10, 1.8);
    if (SD.done >= 4) { R.wait = 2.5; arrow.visible = false; S.chime(); k.api.burst(x(98), 2.5, -2.8, RB, 30, 2.6); k.fact('💃 You danced the snow dance! Uranus spins tipped over on its side, so it rolls round the Sun like a ball.', 'uranussnowdance'); }
    else { R.wait = .7; } };
  const danceGo = () => { if (SD.on || P.ride || P.layer !== 'space' || Math.abs(P.x - x(98)) > 9 || P.y > 1.5) return; k.disc('uranusballroom');
    const R = { type: 'snowdance', noExit: true, stick: true, wait: 1.2, hop: 0, px: 0 }; SD.on = R; SD.done = 0; SD.want = null; P.ride = R; P.vx = P.vy = 0; arrow.visible = true;
    R.onJump = () => move('up'); R.getOff = R.onPaw = () => { danceStop(); k.say('💃 Tap the ballroom to dance again!', true); };
    S.chime(); k.say('💃 Copy the snow dance! Watch the big arrow: push ◀ or ▶, or press JUMP when it points up!', true); };
  k.tapIt(hall, danceGo, x(98), 'uranusballroom');
  k.U.push(dt => { const R = SD.on; if (!R) return; if (P.ride !== R || P.layer !== 'space') { danceStop(); return; } dt = Math.min(dt, .1);
    P.x = x(98); P.z = -2.8; P.vx = P.vy = 0; if (R.hop) { R.hop += dt; P.y = Math.max(0, Math.sin(Math.min(1, R.hop / .6) * Math.PI) * 1.2); if (R.hop >= .6) { R.hop = 0; P.y = 0; } } else P.y = 0;
    if (SD.spin) { R.roll = SD.spin * .5; P.facing = SD.spin; SD.spin *= Math.max(0, 1 - dt * 2); if (Math.abs(SD.spin) < .05) { SD.spin = 0; R.roll = 0; } }
    SD.flash = Math.max(0, SD.flash - dt * 2); arrow.scale.setScalar(1 + SD.flash * .4); arrow.position.y = 3.6 + Math.sin(performance.now() / 300) * .1;
    if (R.wait > 0) { R.wait -= dt; if (R.wait <= 0) { if (SD.done >= 4) danceStop(); else showMove(); } return; }
    const st = k.api.stick ? k.api.stick() : { x: 0 }, px = st.x > .5 ? 1 : st.x < -.5 ? -1 : 0; if (px && px !== R.px) move(px > 0 ? 'right' : 'left'); R.px = px; });
  G.snowDance = { SD, arrow, ballroomX: x(98) };
  k.U.push((dt, t) => { dance = Math.max(1, dance - dt * .5); dancers.forEach((g, i) => { const a = t * .6 * dance + i * Math.PI / 2; g.position.set(x(98) + Math.cos(a) * 4, 0, -2.8 + Math.sin(a) * 1.2); g.rotation.y = t * 3 * dance; });
    glowT = glowT.map(v => Math.max(0, v - dt * 2)); crys.forEach((m, i) => { m.material.emissiveIntensity = .3 + glowT[i] * 1.4 + (open ? .5 : 0); m.rotation.y = t * .5 + i; });
    if (open > 0 && open < 1) { open = Math.min(1, open + dt * .7); door.position.y = 2 + open * 4; }
    treasure.rotation.y = t * 2; if (open >= 1 && treasure.visible && Math.abs(P.x - treasure.position.x) < 1.6 && P.y < 2) { treasure.visible = false; S.chime(); k.api.burst(treasure.position.x, 1.6, -6, ['#ffd23f', '#ffffff'], 30, 2.6); k.fact('💎 The ice tunnel treasure! You found the palace secret!', 'uranustreasure'); } });
  // ---- the ICE STAIRS (one tap, up or down) and the ICE SLIDE from the balcony ----
  for (let i = 0; i < 10; i++) b.put(G0.box, x(63.5 + i * .6), (i + 1) * .3, -4.4, i % 2 ? pale : ice, [.6, (i + 1) * .6, 1.2]);
  const stairs = new THREE.Mesh(new THREE.BoxGeometry(6.4, 6, 1.6), new THREE.MeshBasicMaterial({ visible: false })); stairs.position.set(x(66.5), 3, -4.4); k.add(stairs);
  const climb = () => { if (P.ride || P.layer !== 'space' || P.x < x(60) || P.x > x(74)) return; const up = P.y < 1; if (!up && Math.abs(P.y - F2) > 1) return; k.disc('uranusstairs', '🧊 Up and down the ice stairs!');
    rideTo(k, 'icestairs', R => { const f = Math.min(1, R.t / 2.2), g = up ? f : 1 - f; P.x = x(63.5 + g * 6); P.y = Math.min(F2, Math.ceil(g * 10) * .6); P.z = -4.4 * Math.min(1, R.t * 3) * (f < .97 ? 1 : 0); P.facing = up ? 1 : -1; return f >= 1; }, () => { P.y = up ? F2 : 0; P.x = x(up ? 70.5 : 62.5); P.z = 0; }); };
  k.tapIt(stairs, climb, x(64.5), 'uranusstairsup'); /* (whole-game review: was x(66), on the ❄️ tunnel door, whose 🐾 it hid) */ G.interact.push({ x: x(68), y: F2, layer: 'space', disc: 'uranusstairsdown', run: climb, hintY: 2.4 });
  const path = new THREE.CatmullRomCurve3([[107.2, 6.4, -1.2], [109, 6, -2.5], [109.5, 4.5, -5], [108, 3, -7.5], [105, 1.8, -7.5], [104.5, 1, -4.5], [106.5, .7, -1.5], [108.5, .7, -.6]].map(([a, y, z]) => V3(x(a), y, z)), false, 'catmullrom', .35);
  slideTube(k, path, { segs: 90, r: .9, cols: ['#bfe6ff', '#ffffff'], bands: 14 });
  let cool = 0; k.U.push(dt => { cool = Math.max(0, cool - dt); if (!cool && P.layer === 'space' && !P.ride && P.grounded && Math.abs(P.y - F2) < .2 && P.x > x(106.6) && P.vx > .3) { cool = 2; G.startSlide(path, { vmax: 8 }); k.disc('uranusslide', '🧊 Down the ice slide!'); } });
  G.interact.push({ x: x(105), y: F2, layer: 'space', disc: 'uranusslidego', run: () => { if (Math.abs(P.y - F2) < 1) { P.x = x(107.2); G.startSlide(path, { vmax: 8 }); k.disc('uranusslide'); } }, hintY: 2.4 });
  const pal = b.mesh(shinyMat()); pal.castShadow = true; k.add(pal); k.add(gb.mesh(glowMat()));
  const front = new THREE.Mesh(painted(new THREE.PlaneGeometry(46, 12), '#dff4ff'), glass(.1)); front.position.set(x(85), 6, -5.3); k.add(front);
  k.tapIt(pal, () => k.fact('🏰 The Ice Palace! A throne room, a crystal hall with a secret, a ballroom, and a balcony upstairs.', 'uranuspalace'), x(64), 'uranuspalace');
}

// =================== URANUS: the skating rink gets hoops, stars and musical ice ===================
export function uranusRinkFun(k, cx, rx) {
  const P = k.P, S = k.Sound, gb = makeBatch(), G0 = GEO(), hoops = [];
  for (let i = 0; i < 6; i++) { const hx = cx - rx + 6 + i * (2 * rx - 12) / 5; gb.put(G0.ring, hx, 1.3, -1, RB[i % 7], [1.3, 1.6, 1]); hoops.push({ x: hx, side: 0 }); }
  const notes = [262, 330, 392, 523]; for (let i = 0; i < 4; i++) gb.put(new THREE.CylinderGeometry(1, 1, .02, 16), cx - 9 + i * 6, .08, -3.6, RB[i * 2 % 7], [1.4, 1, .9]);
  k.add(gb.mesh(glowMat())); let n = 0, lastTile = -1;
  k.U.push(() => { if (P.layer !== 'space' || P.ride) return; for (const h of hoops) { const s = Math.sign(P.x - h.x); if (h.side && s !== h.side && P.y < 1.5) { n++; S.tone(500 + (n % 6) * 70, .2, 'sine', .07, 1.5); k.api.burst(h.x, 1.3, -1, RB, 10, 1.6); if (n === 6) { S.chime(); k.say('⛸️ Through six hoops! You are a skating star!', true); k.disc('uranushoops'); } } h.side = s; }
    const ti = P.y < .5 && Math.abs(P.z + 3.6) < 1.5 ? Math.round((P.x - (cx - 9)) / 6) : -1; if (ti >= 0 && ti < 4 && ti !== lastTile) S.tone(notes[ti], .3, 'triangle', .06, 1); lastTile = ti; });
  starField(k, [[cx - rx + 9, 1.1, -.6], [cx - 3, 1.1, -.6], [cx + 6, 1.1, -.6], [cx + rx - 8, 1.1, -.6]], () => { S.chime(); k.say('⭐ All the rink stars!', true); k.disc('uranusrinkstars'); });
  // (build 85) STEER ACROSS THE ICE: on the rink, ▲ glides you away across the ice and ▼ back (with a gentle glide), so you
  //  can skate round the whole oval, not only along it
  let vz = 0, onIce = false, gz = 0; const czc = -2.6, rzi = 4;
  k.U.push(dt => { const now = P.layer === 'space' && !P.ride && P.y < 4 && Math.abs(P.x - cx) < rx - 1; /* (build 231: a hop over a hoop no longer lets go of the ice: was P.y < 2) */
    if (!now) { if (onIce) { k.G.iceZ = null; P.groundZ = 0; onIce = false; vz = 0; gz = 0; k.G.onRinkIce = false; } return; } onIce = true; k.G.onRinkIce = true;
    const st = k.api.stick ? k.api.stick() : { y: 0 }; vz += (-st.y * 3.2 - vz) * Math.min(1, dt * (Math.abs(st.y) > .2 ? 2.5 : .6));
    const half = rzi * Math.sqrt(Math.max(0, 1 - ((P.x - cx) / rx) ** 2)); const z0 = czc - half, z1 = Math.min(1, czc + half);
    gz = Math.max(z0, Math.min(z1, gz + vz * dt)); if (gz <= z0 || gz >= z1) vz *= -.3; k.G.iceZ = gz; P.groundZ = gz; k.G.rinkZ = gz; });
  // (build 231) SKATE A BIG CIRCLE: skating leaves a short trail of glowing sparkles on the ice, and going all the way round
  //  the oval (with ◀ ▶ ▲ ▼; not just across the middle) gives a chime, a sparkle ring and the coldest-planet fact
  const DOTS = 24, db = makeBatch(), disc = new THREE.CircleGeometry(.14, 8); disc.rotateX(-Math.PI / 2); for (let i = 0; i < DOTS; i++) db.put(disc, 0, 0, 0, '#ffffff');
  const trail = db.mesh(shinyMat()); trail.frustumCulled = false; trail.userData.dynamic = true; k.add(trail); // (one mesh for the whole trail: one draw call)
  const tp = trail.geometry.attributes.position, per = tp.count / DOTS, base = Float32Array.from(tp.array.slice(0, per * 3)), dl = [...Array(DOTS)].map(() => ({ x: 0, z: 0, t: 0 }));
  const putDot = (i, sc) => { const d = dl[i], o = i * per * 3; for (let v = 0; v < per; v++) { tp.array[o + v * 3] = d.x + base[v * 3] * sc; tp.array[o + v * 3 + 1] = sc > 0 ? .08 : -5; tp.array[o + v * 3 + 2] = d.z + base[v * 3 + 2] * sc; } };
  for (let i = 0; i < DOTS; i++) putDot(i, 0); tp.needsUpdate = true;
  const RC = { total: 0, laps: 0, last: null, lx: 0, lz: 0, n: 0 };
  k.U.push(dt => { let ch = false; for (let i = 0; i < DOTS; i++) { const d = dl[i]; if (d.t > 0) { d.t -= dt; putDot(i, d.t > 0 ? d.t / 3 : 0); ch = true; } } if (ch) tp.needsUpdate = true;
    if (!onIce) { RC.total = 0; RC.last = null; return; }
    if (Math.hypot(P.x - RC.lx, gz - RC.lz) > .45) { RC.lx = P.x; RC.lz = gz; const i = RC.n++ % DOTS; dl[i].x = P.x; dl[i].z = gz; dl[i].t = 3; }
    const dx = (P.x - cx) / rx, dz = (gz - czc) / rzi, r = Math.hypot(dx, dz); if (r < .45) { RC.last = null; return; } // (crossing the middle does not count)
    const a = Math.atan2(dz, dx); if (RC.last !== null) { let d = a - RC.last; d = Math.atan2(Math.sin(d), Math.cos(d)); RC.total += d; } RC.last = a;
    if (Math.abs(RC.total) >= Math.PI * 2) { RC.total = 0; RC.laps++; S.chime(); for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2; k.api.burst(cx + Math.cos(q) * rx * .8, .4, czc + Math.sin(q) * rzi * .8, ['#ffffff', '#9fe6ff', '#ffd23f'], 3, 1.2); }
      k.fact('⛸️ You skated a big circle all the way round! Uranus is the coldest planet of all: colder than any freezer, about minus 224 degrees.', 'uranusrinkcircle'); } });
  // (build 247) SPIN ON THE ICE: on the rink, 🐾 does a skater's twirl: she spins round once, a ring of sparkles is left on
  //  the ice (the trail's own dots: no new mesh) and a rising note plays; three spins give the Uranus-rolls-on-its-side fact.
  //  The 🐾 target sits just beside her (so a friend or pet nearer to her still gets the 🐾), with no hint ring.
  const SP = { n: 0, t: 0 };
  const spin = () => { if (!onIce || SP.t > 0) return; SP.t = .9; SP.n++; k.api.tickle && k.api.tickle(); S.tone([523, 659, 784][(SP.n - 1) % 3], .45, 'sine', .07, 1.8);
    for (let j = 0; j < 8; j++) { const i = RC.n++ % DOTS, q = j / 8 * Math.PI * 2; dl[i].x = P.x + Math.cos(q) * .9; dl[i].z = gz + Math.sin(q) * .55; dl[i].t = 3; }
    k.api.burst(P.x, 1, P.z, ['#ffffff', '#9fe6ff', '#ffd23f'], 10, 1.8);
    if (SP.n === 3) { S.chime(); k.fact('🌀 Three spins on the ice! Uranus spins too, but it lies on its side, so it rolls round the Sun like a ball!', 'uranusrinkspin'); } };
  k.U.push(dt => { if (SP.t > 0) SP.t -= dt; });
  k.G.interact.push({ get x() { return P.x + 2.9; }, y: 0, layer: 'space', icon: '🌀', action: 'Spin on the ice', ownRing: true, run: spin, need: () => onIce && P.grounded && P.y < .8 });
  k.G.rinkCircle = { RC, SP, cx, rx, czc, rzi, trail, get lit() { return dl.filter(d => d.t > 0).length; } };
}

// =================== (build 97) URANUS: THE ICE TUNNEL DOORS (the palace, area 2) ===================
// Three round ice doors, each with its own picture: ❄️ on the palace ground floor, ⭐ upstairs, 🌙 out by the rink. Tap a
// door: she dives into the ice tunnel (whoosh, sparkles, an echoing chime) and pops out of the NEXT door: ❄️ → ⭐ → 🌙 → ❄️.
export function uranusIceTunnels(k) {
  const P = k.P, S = k.Sound, G0 = GEO(), x = v => k.s0 + v, F2 = 6, b = makeBatch();
  const doors = [{ x: x(66), y: 0, pic: 'snow', col: '#9fd8ff' }, { x: x(101), y: F2, pic: 'star', col: '#ffd23f' }, { x: x(122), y: 0, pic: 'moon', col: '#c9a6ff' }];
  for (const d of doors) { const z = d.x > x(110) ? -2.6 : -5.2;
    b.put(G0.torus, d.x, d.y + 1.3, z, '#e8f6ff', [1.1, 1.3, .9]); b.put(G0.cyl, d.x, d.y + 1.3, z - .1, '#1f3f7a', [1, .08, 1.2], [Math.PI / 2, 0, 0]);
    const py = d.y + 3.1; if (d.pic === 'snow') { for (let i = 0; i < 3; i++) b.put(G0.box, d.x, py, z + .1, d.col, [.9, .1, .06], [0, 0, i * Math.PI / 3]); }
    else if (d.pic === 'star') b.put(G0.oct, d.x, py, z + .1, d.col, [.42, .5, .1]); else { b.put(G0.ball, d.x, py, z + .1, d.col, [.42, .42, .08]); b.put(G0.ball, d.x + .2, py + .08, z + .14, '#e8f6ff', [.34, .36, .08]); }
    d.z = z; }
  const m = b.mesh(shinyMat()); k.add(m);
  let busy = false;
  const go = i => { if (P.layer !== 'space' || P.ride || busy) return; const a = doors[i], d = doors[(i + 1) % 3]; if (Math.abs(P.x - a.x) > 3.5 || Math.abs(P.y - a.y) > 1.2) return;
    busy = true; k.fact('🧊 An ice tunnel! Where will it take you?', 'uranusicetunnel'); S.whoosh && S.whoosh();
    rideTo(k, 'icetunnel', R => { const f = Math.min(1, R.t / 3); if (f < .25) { const g = f / .25; P.x = a.x; P.y = a.y; P.z = g * (a.z - .3); R.roll = g * .4; }
      else if (f < .8) { const g = (f - .25) / .55; P.x = a.x + (d.x - a.x) * g; P.y = a.y + (d.y - a.y) * g + Math.sin(g * Math.PI) * -1.5; P.z = -9; if (Math.random() < .3) k.api.burst(P.x, P.y + 1, -6, ['#9fd8ff', '#ffffff', '#c9a6ff'], 2, 1); }
      else { const g = (f - .8) / .2; P.x = d.x; P.y = d.y; P.z = (d.z - .3) * (1 - g); R.roll = 0; if (!R.out) { R.out = 1; S.tone(784, .3, 'sine', .06, 1.5); S.tone(1046, .4, 'sine', .04, 1.5); k.api.burst(d.x, d.y + 1.3, d.z + .5, ['#ffffff', d.col, '#9fd8ff'], 16, 2); } }
      return f >= 1; }, () => { busy = false; P.z = 0; P.x = d.x + 1.2; P.y = d.y; P.grounded = true; k.say(d.pic === 'star' ? '⭐ You came out upstairs!' : d.pic === 'moon' ? '🌙 You came out by the skating rink!' : '❄️ Back in the palace!', true); k.disc('uranustunnel' + d.pic); k.G.iceTunnelLast = d.pic; }); };
  doors.forEach((d, i) => { const hit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 1), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(d.x, d.y + 1.3, d.z + .4); k.add(hit); k.tapIt(hit, () => go(i), d.x, 'uranusdoor' + d.pic); k.G.interact[k.G.interact.length - 1].y = d.y; });
}

// =================== (build 94) URANUS: THE WINDING ICE TRAIL (area 3, starts at the rink's east end) ===================
// Tap the glowing snowflake gate and skate a long winding trail far behind the rink, past snow banks and under glowing ice
// arches (each one chimes), then back. YOU skate: hold ▶ to go faster, ◀ to slow down; JUMP makes a little hop.
export function uranusIceTrail(k) {
  const P = k.P, S = k.Sound, G0 = GEO(), x = v => k.s0 + v;
  const path = new THREE.CatmullRomCurve3([[85, 0, -.6], [90, 0, -5], [95, 0, -11], [90, 0, -17], [78, 0, -20], [64, 0, -16], [50, 0, -19], [36, 0, -15], [24, 0, -18], [16, 0, -13], [22, 0, -9], [40, 0, -10.5], [60, 0, -9.5], [80, 0, -10], [92, 0, -7], [94, 0, -3], [88, 0, -.6]].map(([a, y, z]) => V3(x(a), y + .06, z)), false, 'catmullrom', .5), len = path.getLength();
  // the ice ribbon (one mesh) and the snow banks along it (one mesh)
  const N = Math.ceil(len / 1.2), tg = V3(), sd = V3(), pos = [], idx = [], bb = makeBatch(), bank = new THREE.SphereGeometry(1, 6, 4);
  for (let i = 0; i <= N; i++) { const u = i / N, p = path.getPointAt(u); path.getTangentAt(u, tg); sd.set(-tg.z, 0, tg.x).normalize();
    for (const s of [-1, 1]) pos.push(p.x + sd.x * 1.3 * s, .05, p.z + sd.z * 1.3 * s); if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    if (i % 16 === 0) for (const s of [-1, 1]) bb.put(bank, p.x + sd.x * 1.9 * s, .15, p.z + sd.z * 1.9 * s, i % 2 ? '#ffffff' : '#e8f6ff', [.8, .35, .6]); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals();
  /* (build 94: no ice ribbon; Uranus's ground is icy already, and a big flat ribbon over it cost 10 % on desktop. The snow banks mark the trail) */   /* (the ribbon, the banks, the arches and the gate are ONE mesh with the shared material: one draw call, no shader pause) */
  // glowing ice arches (one mesh) and the start gate
  const arches = [.12, .27, .4, .55, .68, .82].map(u => path.getPointAt(u)), ab = bb, thin = new THREE.TorusGeometry(1, .1, 5, 16);
  arches.forEach((p, i) => { path.getTangentAt([.12, .27, .4, .55, .68, .82][i], tg); ab.put(thin, p.x, 0, p.z, ['#9fd8ff', '#c9a6ff', '#7fe0ff', '#ffffff'][i % 4], [1.8, 2.2, 1.4], [0, Math.atan2(-tg.z, tg.x) + Math.PI / 2, 0]); });
  ab.put(G0.oct, x(85.5), 2.6, -1.4, '#ffffff', [.5, .5, .2]); for (const s of [-1, 1]) ab.put(G0.cyl, x(85.5) + s * 1.3, 1.1, -1.4, '#9fd8ff', [.1, 2.2, .1]);
  const gate = bb.mesh(shinyMat()); k.add(gate);
  let skating = false;
  // (build 262) ICE CRYSTALS OVER THE TRAIL (ATTRACTIONS row 9, second round: the trail was skate-and-watch apart from
  //  speed): six glowing crystals hang just above the trail, one after each arch. JUMP as she skates under one and she hops
  //  up and catches it (skating under without a hop just passes it: no losing, try again next time). All six: a fact about
  //  Uranus's blue-green colour. Made on her first skate (one shared shape, the area's material) and shown only while skating.
  const CR = { list: null, got: 0, all: 0, told: 0, jt: -9 };
  const makeCrystals = () => { const cb = makeBatch(); cb.put(G0.oct, 0, 0, 0, '#9ff0ff', [.32, .5, .32]); cb.put(G0.oct, 0, 0, 0, '#ffffff', [.18, .62, .18], [0, Math.PI / 4, 0]); const g = cb.geometry();
    CR.list = [.2, .335, .475, .615, .75, .9].map(cu => { const p = path.getPointAt(cu), m = new THREE.Mesh(g, shinyMat()); m.userData.dynamic = true; m.position.set(p.x, 1.85, p.z); m.visible = false; k.add(m); return { u: cu, m, got: false }; }); };
  k.U.push((dt, t) => { if (skating && CR.list) for (const c of CR.list) if (c.m.visible) { c.m.rotation.y = t * 2 + c.u * 9; c.m.position.y = 1.85 + Math.sin(t * 3 + c.u * 20) * .08; } });
  k.G.iceCrystals = CR;
  const go = () => { if (P.layer !== 'space' || P.ride || skating || Math.abs(P.x - x(86)) > 6) return; skating = true; k.fact('⛸️ The winding ice trail! Hold ▶ to skate faster, ◀ to slow down. JUMP to hop!', 'uranusicetrail');
    let u = 0, v = 3, hopV = 0, hopY = 0; const passed = new Set();
    if (!CR.list) makeCrystals(); CR.got = 0; CR.jt = -9; for (const c of CR.list) { c.got = c.missed = false; c.m.visible = true; }
    rideTo(k, 'icetrail', (R, dt) => { const st = k.api.stick ? k.api.stick() : { x: 0 }; const want = st.x > .3 ? 9 : st.x < -.3 ? 2 : 4.5; v += (want - v) * Math.min(1, dt * 1.5); R.maxV = Math.max(R.maxV || 0, v);
      const u0 = u; u = Math.min(1, u + v / len * dt); const p = path.getPointAt(u); path.getTangentAt(u, tg);
      if (hopV || hopY > 0) { hopV -= 14 * dt; hopY = Math.max(0, hopY + hopV * dt); if (hopY === 0) hopV = 0; }
      P.x = p.x; P.z = p.z; P.y = hopY; P.facing = tg.x >= 0 ? 1 : -1; R.roll = Math.sin(R.t * 3) * .08 - (tg.z * Math.sign(tg.x || 1)) * .15;
      [.12, .27, .4, .55, .68, .82].forEach((au, i) => { if (!passed.has(i) && u0 <= au && u >= au) { passed.add(i); S.tone(523 + i * 70, .25, 'triangle', .07, 1.5); k.api.burst(arches[i].x, 1.8, arches[i].z, ['#ffffff', '#9fd8ff', '#c9a6ff'], 12, 1.8); } });
      for (const c of CR.list) { const past = (u - c.u) * len; if (c.got || c.missed || past < 0) continue; if (hopY > .2 || R.t - CR.jt < 1) { /* (a JUMP just before it counts too: kind on slow phones) */ c.got = true; c.m.visible = false; CR.got++; S.tone(784 + CR.got * 90, .2, 'sine', .07, 1.6); k.api.burst(c.m.position.x, c.m.position.y, c.m.position.z, ['#ffffff', '#7fe0ff', '#c9a6ff'], 12, 1.8); // (build 262)
          if (CR.got === CR.list.length) { CR.all++; S.chime(); k.fact('💎 You hopped up and caught every ice crystal! Uranus looks blue-green because of a gas called methane: it soaks up the red in sunlight, so only blue and green bounce back.', 'uranustrailcrystals'); } else k.say('💎 ' + CR.got + '!', false); }
        else if (past < Math.max(1.5, v * .4)) continue; /* (just past it: a JUMP now still counts) */
        else { c.missed = true; if (!CR.told) { CR.told = 1; k.say('💎 Press JUMP to hop up and catch the ice crystals!', true); } } }
      R.arches = passed.size; R.u = u; if (Math.random() < dt * v * .5) k.api.burst(P.x, .1, P.z, ['#ffffff', '#cfefff'], 2, .8);
      return u >= 1; },
      R => { skating = false; for (const c of CR.list) c.m.visible = false; P.z = 0; P.y = 0; P.x = x(88); S.chime(); k.say('⛸️ What a skate! Tap the snowflake gate to skate again!', true); if (!R.quit) k.disc('uranusicetraildone'); k.G.iceTrailLast = { arches: passed.size }; });
    P.ride.cue = () => hopY === 0 && CR.list.some(c => !c.got && (c.u - u) * len > -.2 && (c.u - u) * len < v * .7) ? 'jump' : null; /* (an ice crystal is coming) */
    P.ride.onJump = () => { if (hopY === 0) { hopV = 4.5; CR.jt = P.ride ? P.ride.t : 0; S.boing && S.boing(); } };
    k.G.iceTrail = { len, get u() { return u; }, get v() { return v; }, get hop() { return hopY; } }; };
  k.tapIt(gate, go, x(86), 'uranusicetrail');
}

// =================== (build 78) PLUTO: THE PUFFY PICTURE-MATCHING GAME (area 2, after the bounce castles) ===================
// Six puffy cards. Tap one: it turns round and shows a picture. Tap another: the same picture? They stay turned, hooray!
// Not the same? They turn back (try again, as often as you like). All three pairs → a party, then the cards are shuffled.
export function plutoMatchGame(k) {
  const P = k.P, G = k.G, S = k.Sound, G0 = GEO(), x0 = k.s0 + 87, pics = ['star', 'heart', 'moon'], cols = ['#ffd23f', '#ff4f6a', '#9fd8ff'];
  const heart = (() => { const sh = new THREE.Shape(); sh.moveTo(0, -.6); sh.bezierCurveTo(-1.1, .1, -.6, .9, 0, .45); sh.bezierCurveTo(.6, .9, 1.1, .1, 0, -.6); return new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false, curveSegments: 6 }); })();
  const symbol = (sb, j) => { sb.put(G0.ball, 0, 0, -.25, '#ffffff', [.9, .9, .2]); if (j === 0) sb.put(G0.oct, 0, 0, -.45, cols[0], [.42, .55, .12]); else if (j === 1) sb.put(heart, 0, 0, -.53, cols[1], .5); else { sb.put(G0.ball, 0, 0, -.45, cols[2], [.45, .45, .1]); sb.put(G0.ball, .2, .08, -.49, '#ffffff', [.38, .4, .1]); } };
  // (each card is ONE mesh: the puffy back and its picture; it is remade when the cards are dealt)
  const cardGeo = j => { const b = makeBatch(); b.put(G0.ball, 0, 0, 0, '#c9a6ff', [1, 1, .35]); b.put(G0.ball, 0, 0, -.05, '#ffffff', [.75, .75, .3]); symbol(b, j); return b.geometry(); };
  const cards = [], deal = () => { const order = [0, 0, 1, 1, 2, 2].sort(() => Math.random() - .5); cards.forEach((c, i) => { c.kind = order[i]; c.open = false; c.done = false; const old = c.m.geometry; c.m.geometry = cardGeo(c.kind); old.dispose(); }); };
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(x0 + (i % 3) * 2.6, 1.3 + Math.floor(i / 3) * 2.3, -2.4); k.add(g);
    const m = new THREE.Mesh(cardGeo(0), shinyMat()); g.add(m); cards.push({ g, m, kind: 0, open: false, done: false, turn: 0 }); }
  deal(); let first = null, busy = 0, pairs = 0, rounds = 0;
  cards.forEach(c => k.tapIt(c.g, () => { if (busy > 0 || c.open || c.done || P.layer !== 'space' || Math.abs(P.x - (x0 + 2.6)) > 9) return; c.open = true; S.tone(520, .1, 'triangle', .05, 1);
    if (!first) { first = c; if (!rounds && !pairs) k.say('🎴 Find two the same! Tap another card.', true); return; }
    const a = first; first = null;
    if (a.kind === c.kind) { a.done = c.done = true; pairs++; S.chime(); k.api.burst(c.g.position.x, c.g.position.y, -2, [cols[c.kind], '#ffffff'], 18, 2); k.say(['⭐ Two stars!', '❤️ Two hearts!', '🌙 Two moons!'][c.kind], false);
      if (pairs === 3) { rounds++; pairs = 0; k.api.burst(x0 + 2.6, 3, -2, ['#ffd23f', '#ff4f6a', '#9fd8ff', '#ffffff'], 40, 3); k.fact('🎉 You matched them all! You have a great memory!', 'plutomatch'); busy = 3; setTimeout(deal, 3000); } }
    else { busy = 1; S.boing(); setTimeout(() => { a.open = false; c.open = false; }, 1000); } }));
  k.G.interact.push({ x: x0 + 2.6, y: 0, layer: 'space', disc: 'plutomatchgame', run: () => k.say('🎴 Tap two cards to find the same pictures!', true), hintY: 2.4 });
  G.plutoMatch = { cards, tap: i => cards[i].g.children[0].userData.tap(), get pairs() { return pairs; }, get rounds() { return rounds; } };
  k.U.push((dt, t) => { busy = Math.max(0, busy - dt); for (const c of cards) { const want = c.open || c.done ? Math.PI : 0; c.turn += (want - c.turn) * Math.min(1, dt * 8); c.g.rotation.y = c.turn; c.g.position.z = -2.4 + Math.sin(t * 2 + c.g.position.x) * .05; } });
}

// =================== (build 81) URANUS: THE ICE PALACE UPSTAIRS ===================
// On the balcony (6 m): the SNOWFLAKE WORKSHOP (tap the machine: snowflakes swirl out), the FROZEN BOOKCASE (tap the
// glowing snowflake switch and it slides aside) and, behind it, the SECRET MUSIC ROOM with five ice bells to play.
export function uranusPalaceUpstairs(k) {
  const P = k.P, G = k.G, S = k.Sound, G0 = GEO(), x = v => k.s0 + v, F2 = 6, b = makeBatch(), gb = makeBatch();
  const up = () => P.layer === 'space' && Math.abs(P.y - F2) < 1.5;
  // the snowflake workshop (x 74–80): a machine with a funnel
  b.put(G0.cyl, x(76), F2 + .6, -4.2, '#9fd8ff', [.8, 1.2, .8]); b.put(G0.cone, x(76), F2 + 1.6, -4.2, '#e8f6ff', [.6, .8, .6], [Math.PI, 0, 0]); b.put(G0.torus, x(76), F2 + 1.2, -4.2, '#ffffff', [.7, .7, 1], [Math.PI / 2, 0, 0]);
  const machine = new THREE.Mesh(new THREE.BoxGeometry(2, 2.4, 2), new THREE.MeshBasicMaterial({ visible: false })); machine.position.set(x(76), F2 + 1.2, -4.2); k.add(machine);
  let made = 0; k.tapIt(machine, () => { if (!up()) return; made++; S.twinkle(); for (let i = 0; i < 3; i++) k.api.burst(x(76) + (Math.random() - .5) * 2, F2 + 2 + i * .5, -3.5, ['#ffffff', '#cfefff', '#9fd8ff'], 14, 2.2); if (made === 1) k.fact('❄️ The snowflake machine! Every snowflake is different, just like on Uranus where it is icy cold.', 'uranussnowflakes'); flakesGo(); }, x(76), null);
  // (build 261) CATCH THE SNOWFLAKES (ATTRACTIONS row 8, second round: the machine was tap-and-watch). The machine now puffs
  //  four BIG snowflakes up into the air; they drift slowly down along the balcony and settle on the floor (they wait there:
  //  no hurry, no losing). She walks ◀ ▶ to them and catches each one (JUMP catches one still in the air). All four: a
  //  fact about snowflakes having six arms. The flakes are made on the first puff, one shared shape and the area's material.
  const FL = { on: false, got: 0, rounds: 0, list: null, geo: null };
  const makeFlakes = () => { const fb = makeBatch(), arm = new THREE.BoxGeometry(1, 1, 1); for (let i = 0; i < 3; i++) { fb.put(arm, 0, 0, 0, '#ffffff', [1.5, .14, .1], [0, 0, i * Math.PI / 3]);
      const q = i * Math.PI / 3; for (const sx of [-1, 1]) for (const sy of [-1, 1]) fb.put(arm, Math.cos(q) * .5 * sx, Math.sin(q) * .5 * sx, 0, '#cfefff', [.36, .08, .08], [0, 0, q + sy * 1]); } // (little side twigs on each arm)
    const g = fb.geometry(); FL.geo = g; FL.list = [72, 74.5, 78, 80.5].map((fx, i) => { const m = new THREE.Mesh(g, shinyMat()); m.userData.dynamic = true; m.visible = false; m.position.set(x(fx), F2 + 5, -1); k.add(m); return { m, x0: x(fx), y: 0, got: false, ph: i * 1.7 }; }); };
  const flakesGo = () => { if (FL.on) return; if (!FL.list) makeFlakes(); FL.on = true; FL.got = 0; for (const f of FL.list) { f.got = false; f.y = F2 + 4.5 + f.ph * .4; f.m.visible = true; f.m.position.set(f.x0, f.y, -1); f.m.scale.setScalar(.5); }
    k.say('❄️ Big snowflakes! Catch them all: walk to them, or JUMP to catch one in the air!', true); };
  k.U.push((dt, t) => { if (!FL.on) return; dt = Math.min(dt, .1);
    for (const f of FL.list) { if (f.got) continue; f.y = Math.max(F2 + .55, f.y - dt * .55); const air = f.y > F2 + .6, fx = f.x0 + (air ? Math.sin(t * .9 + f.ph) * .8 : 0);
      f.m.position.set(fx, f.y, -1); f.m.rotation.z = t * .6 + f.ph; f.m.scale.setScalar(Math.min(1, f.m.scale.x + dt));
      if (P.layer === 'space' && Math.abs(P.x - fx) < 1 && f.y - P.y > -.4 && f.y - P.y < 2.3 && Math.abs(P.y - F2) < 3) { f.got = true; f.m.visible = false; FL.got++;
        S.tone(660 + FL.got * 110, .25, 'sine', .07, 1.6); k.api.burst(fx, f.y, -1, ['#ffffff', '#cfefff', '#9fd8ff'], 14, 1.8); if (air) FL.air = (FL.air || 0) + 1; if (P.y > F2 + .3) FL.jumped = (FL.jumped || 0) + 1;
        if (FL.got === 4) { FL.on = false; FL.rounds++; S.chime(); if (FL.rounds === 1) k.fact('❄️ You caught all four snowflakes! Every snowflake has six arms, because of the way water freezes into ice.', 'uranuscatchflakes'); else k.say('❄️ All four again! Press the snowflake machine for more.', true); }
        else k.say(['❄️ One!', '❄️ Two!', '❄️ Three!'][FL.got - 1], false); } } });
  G.snowFlakes = FL;
  G.interact.push({ x: x(76), y: F2, layer: 'space', disc: 'uranussnowmachine', run: () => machine.userData.tap(), hintY: 2.4 });
  // the frozen bookcase (x 84–88) and its snowflake switch (x 90)
  const shelf = new THREE.Group(); shelf.position.set(x(86), F2, -4.6); k.add(shelf); const sb = makeBatch(); sb.put(G0.box, 0, 1.6, 0, '#bfe6ff', [3.4, 3.2, .5]);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) sb.put(G0.box, -1.4 + i * .35, .6 + r * 1, .28, ['#ff6fae', '#5aa8ff', '#ffd23f', '#7fe0a0', '#9b6cff'][(i + r) % 5], [.26, .8, .2]); shelf.add(sb.mesh(shinyMat()));
  const sw = new THREE.Mesh(G0.oct, toy('#ffffff', { em: '#9fe6ff', ei: .9 })); sw.scale.set(.35, .35, .1); sw.position.set(x(90), F2 + 1.6, -4.3); k.add(sw);
  // the secret music room behind it: five ice bells
  b.put(G0.box, x(86), F2 + 1.6, -5.25, '#2a4a7a', [3.6, 3.2, .1]); /* (the dark recess behind the bookcase) */
  const notes = [523, 587, 659, 784, 880], bells = notes.map((f, i) => { const m = new THREE.Mesh(G0.cone, toy(['#cfefff', '#bfe6ff', '#afdcff', '#9fd2ff', '#8fc8ff'][i], { cc: 1, em: '#bfe6ff', ei: .2 })); m.scale.set(.26 + i * .02, .42 + i * .04, .26 + i * .02); m.position.set(x(84.4 + i * .8), F2 + 1.3, -4.95); m.visible = false; k.add(m); return { m, f, ring: 0 }; });
  let open = 0, opened = false, played = 0;
  k.tapIt(sw, () => { if (!up() || opened) return; opened = true; S.chime(); k.api.burst(x(90), F2 + 1.6, -4, ['#ffffff', '#9fe6ff'], 16, 1.8); k.fact('📚 The snowflake switch! The frozen bookcase slides away... a secret music room!', 'uranusbookcase'); bells.forEach(bl => { bl.m.visible = true; }); }, x(90), null);
  G.interact.push({ x: x(90), y: F2, layer: 'space', disc: 'uranussecretswitch', run: () => sw.userData.tap(), hintY: 2.4 });
  // (build 246) ECHO THE ICE BELLS: ringing a bell starts a little bell song (the bells glow and play it); she copies it by
  //  walking to each bell (◀ ▶) and ringing it (🐾 or a tap). Right: a longer song next (3, 4, then 5 notes); a different
  //  bell just plays the song again (no losing). The third song: the fact that sound is a wobble in the air.
  const TUNES = [[0, 2, 4], [4, 2, 0, 2], [0, 1, 2, 3, 4]], BS = { lvl: 0, pos: 0, demo: null, songs: 0, ok: 0 };
  const demo = () => { BS.pos = 0; BS.demo = { n: 0, t: .7 }; };
  const ring = i => { const bl = bells[i]; if (!opened || !up()) return; bl.ring = 1; S.tone(bl.f, .6, 'sine', .07, 1); played++; if (played === 5) k.fact('🔔 Ice bells! You played a song in the secret music room!', 'uranusbells');
    if (BS.demo) return; const tune = TUNES[BS.lvl];
    if (BS.wait == null) { BS.wait = 0; k.say('👂 Listen to the ice bells... then play the same song!', true); demo(); return; }
    if (i === tune[BS.pos]) { BS.pos++; BS.ok++; if (BS.pos === tune.length) { BS.songs++; S.chime(); k.api.burst(x(86), F2 + 2.2, -4.6, ['#ffffff', '#9fe6ff', '#ffd23f'], 18, 2);
        if (BS.lvl === TUNES.length - 1) { BS.lvl = 0; BS.wait = null; k.fact('🎶 You played the whole ice bell song! Bells ring because they wobble very fast, and the wobble shakes the air: that is sound! In space there is no air, so space is silent.', 'uranusbellsong'); }
        else { BS.lvl++; k.say('🎶 Yes! Now a longer song: listen!', true); BS.demo = { n: 0, t: 1.8 }; BS.pos = 0; } } }
    else { k.say('👂 Listen again!', false); BS.demo = { n: 0, t: 1.2 }; BS.pos = 0; } };
  bells.forEach((bl, i) => { k.tapIt(bl.m, () => ring(i)); G.interact.push({ x: x(84.4 + i * .8), y: F2, layer: 'space', disc: 'uranusbell' + i, run: () => ring(i), need: () => opened, hintY: 2.2 }); });
  G.icePalaceUp = { bell: i => bells[i].m.userData.tap(), get opened() { return opened; }, get song() { return { ...BS, demo: !!BS.demo, tune: TUNES[BS.lvl] }; } };
  k.U.push((dt, t) => { if (opened && open < 1) { open = Math.min(1, open + dt * .7); shelf.position.x = x(86) + open * 3.6; } sw.rotation.z = t * (opened ? 3 : .8);
    if (BS.demo && (BS.demo.t -= dt) <= 0) { const tune = TUNES[BS.lvl], d = BS.demo; if (d.n < tune.length) { const bl = bells[tune[d.n]]; bl.ring = 1; S.tone(bl.f, .6, 'sine', .07, 1); d.n++; d.t = .75; } else { BS.demo = null; if (!BS.told) { BS.told = 1; k.say('🔔 Now you! Walk to the bells and ring them with 🐾.', true); } } } /* (build 246) the bells play the song */
    for (const bl of bells) { bl.ring = Math.max(0, bl.ring - dt * 2); bl.m.rotation.z = Math.sin(t * 20) * .2 * bl.ring; bl.m.material.emissiveIntensity = .2 + bl.ring * 1.2; } });
  k.add(b.mesh(shinyMat())); if (gb.count()) k.add(gb.mesh(glowMat()));
}

// =================== (build 100) PLUTO: THE PUFFY SQUISH MAZE (area 2, x 96–108) ===================
// Four big puffy walls stand in the way (she cannot walk through them). Each one has a picture on it. Tap a wall and it
// SQUISHES flat with a funny sound, so she can walk over it; after a few seconds it puffs back up. At the end: a prize balloon.
export function plutoSquishMaze(k) {
  const P = k.P, G = k.G, S = k.Sound, G0 = GEO(), x = v => k.s0 + v, walls = [];
  const pics = [['#ffd23f', 'star'], ['#ff4f6a', 'heart'], ['#7fe0a0', 'leaf'], ['#5aa8ff', 'drop']];
  [97.5, 100.5, 103.5, 106.5].forEach((wx0, i) => { const wx = x(wx0), g = new THREE.Group(); g.position.set(wx, 0, -1.2); g.userData.dynamic = true; k.add(g); const b = makeBatch();
    b.put(G0.lo, 0, 1.4, 0, ['#ff9fd2', '#9fd8ff', '#fff3a6', '#c9a6ff'][i], [.55, 1.5, 1.6]); for (const s of [-1, 1]) b.put(G0.lo, 0, 1.4, s * 1.5, '#ffffff', [.5, 1.35, .4]);
    const [c, sh] = pics[i]; if (sh === 'star') b.put(G0.oct, .5, 1.6, 0, c, [.1, .5, .42]); else if (sh === 'heart') { b.put(G0.ball, .5, 1.7, -.18, c, [.08, .24, .24]); b.put(G0.ball, .5, 1.7, .18, c, [.08, .24, .24]); b.put(G0.cone, .5, 1.38, 0, c, [.08, .4, .38], [Math.PI, 0, 0]); }
    else if (sh === 'leaf') b.put(G0.ball, .5, 1.6, 0, c, [.08, .5, .28], [.6, 0, 0]); else { b.put(G0.ball, .5, 1.5, 0, c, [.08, .3, .3]); b.put(G0.cone, .5, 1.85, 0, c, [.08, .35, .22]); }
    g.add(b.mesh(shinyMat()));
    for (const o of G.solids.filter(s => s.key === 'plutosquish' + i)) G.solids.splice(G.solids.indexOf(o), 1);
    const w = { g, wx, i, flat: 0, solid: { a: wx - .5, b: wx + .5, top: 3, layer: 'space', key: 'plutosquish' + i } }; G.solids.push(w.solid); walls.push(w);
    k.tapIt(g, () => { if (P.layer !== 'space' || w.flat > 0) return; w.flat = 5; const j = G.solids.indexOf(w.solid); if (j >= 0) G.solids.splice(j, 1); S.boing(); S.tone(180, .25, 'sawtooth', .04, .6); k.api.burst(wx, .6, -1, RB, 10, 1.6); if (i === 0) k.fact('🎈 The puffy squish maze! Tap a wall to SQUISH it, then walk over it!', 'plutosquishmaze'); }, wx, 'plutosquish' + i); });
  // the prize balloon at the end
  const prize = new THREE.Mesh(G0.ball, toy('#ff4f6a', { r: .3, em: '#ff2f5a', ei: .25 })); prize.scale.set(.6, .75, .6); prize.position.set(x(108.6), 2.4, -1.2); k.add(prize); let won = false, entered = false;
  k.U.push((dt, t) => { for (const w of walls) { if (w.flat > 0) { w.flat = Math.max(0, w.flat - dt); if (w.flat === 0) { if (Math.abs(P.x - w.wx) < .7 && P.y < 2) { w.flat = .5; continue; } /* (never puff up under her) */ G.solids.push(w.solid); S.tone(520, .15, 'sine', .04, 1.4); } }
      const sq = w.flat > 0 ? Math.max(.12, 1 - Math.min(1, (5 - w.flat) * 6)) : Math.min(1, w.g.scale.y + dt * 3); w.g.scale.y = w.flat > 0 ? sq : sq; }
    prize.position.y = 2.4 + Math.sin(t * 2) * .15;
    if (P.layer === 'space' && P.y < 3 && P.x > x(95) && P.x < x(97.2)) entered = true; /* (the prize is won only by walking in at the start, through the walls) */
    if (!won && entered && P.layer === 'space' && P.x > x(107.8) && P.y < 3) { won = true; entered = false; G.squishWins = (G.squishWins || 0) + 1; S.chime(); k.api.burst(prize.position.x, prize.position.y, -1.2, RB, 30, 2.6); k.say('🎈 You got through the puffy squish maze! A prize balloon for you!', true); k.disc('plutosquishwin'); }
    if (won && P.x < x(96)) won = false; });
  G.squishMaze = walls;
}
