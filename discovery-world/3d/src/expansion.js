// ===================================================================
// expansion.js (build 29): the world grows past the castle's rainbow gate (x 422) into four new connected
// neighbourhoods, one for each district, so the outdoor world is more than twice as long (to x 904):
//   🌉 Adventure Trail (430-548)  🧸 Toy Town (548-668)  🔬 Lab Gardens (668-788)  🖍️ Art Plaza (788-904)
// STREAMING: the ground, paths, trees and signposts are light and always there; each neighbourhood's toys and
// activities are BUILT only when you come near (one piece per frame, so the game never stalls), their shaders are
// prepared in the background before they appear (no first-sight freeze), and they are taken down again when you
// are far away. What you did there (gems, chests, stickers...) is kept in the save, not in the scene.
// Everything reuses the world's shared materials and shapes (no new shader programs).
// Every activity: one tap or one walk, a spoken line, a big reaction, nothing to read, no way to fail.
// ===================================================================
import { makePull } from './ridehelp.js'; // (a gentle lean towards the nearest star while she steers)
import { makeBatch, rocketParts, rocketGlass, shinyMat, paintMat, putBlock, tint } from './spacekit.js';
import * as THREE from 'three';
import { followLine, roomOf, ROOM } from './follow-line.js';
import { initRooms } from './rooms.js';
import { toyHouses, makeSea, crates, hayBales, boulders } from './earthkit.js';
import { makeToyModel } from './toy-models.js';
import { SPECIES as LIFE, PET_KINDS as LIFE_PETS, creatureMesh, animate as lifeAnimate, populate } from './planet-life.js'; // (build 107) pets from the planets
import { PET_PICS } from './pet-pictures.js';
import { FAMILY_FRIEND_HOMES } from './family-friend-homes.js';
import { CRAFT_FRIEND_HOMES } from './craft-friend-homes.js';
import { STORY_FRIEND_HOMES } from './story-friends.js';
import { STORY_FRIEND_HOMES_2 } from './story-friends-2.js';
import { FAMILY_HOMES } from './family.js';
import { buildToyTownDetail, buildLabGardenDetail, buildArtPlazaDetail, buildSeasideDetail, buildWoodsDetail, buildFrostyDetail, buildFarmDetail, buildPierDetail, buildHillsDetail, buildTrailDetail } from './scenery-detail.js';
import { palWalk } from './palwalk.js';

export const EXP = { x0: 424, x1: 940, xMin: -830 }; // (build 49: Balloon Hills, past the pier) // (build 43: both ends now lead up stairs into the sky) // (build 30: the world also grows to the LEFT of the Playhouse; build 35: on to the farm)
export const DISTRICTS = [
  { id: 'hills', icon: '🎈', name: 'Balloon Hills', x0: -800, x1: -668, home: -676, enter: -672, arrow: '⬅️' }, // (build 49)
  { id: 'pier', icon: '🌊', name: 'Ocean Pier', x0: -668, x1: -536, home: -544, enter: -540, arrow: '⬅️' }, // (build 38)
  { id: 'farm', icon: '🚜', name: 'Happy Farm', x0: -536, x1: -404, home: -412, enter: -408, arrow: '⬅️' }, // (build 35)
  { id: 'frosty', icon: '❄️', name: 'Frosty Peaks', x0: -404, x1: -272, home: -280, enter: -276, arrow: '⬅️' },
  { id: 'woods', icon: '🌲', name: 'Whispering Woods', x0: -272, x1: -150, home: -158, enter: -154, arrow: '⬅️' },
  { id: 'seaside', icon: '🏖️', name: 'Sunny Seaside', x0: -150, x1: -18, home: -30, enter: -26, arrow: '⬅️' },
  { id: 'trail', icon: '🌉', name: 'Adventure Trail', x0: 428, x1: 548, home: 436 },
  { id: 'toytown', icon: '🧸', name: 'Toy Town', x0: 548, x1: 668, home: 554 },
  { id: 'labgarden', icon: '🔬', name: 'Lab Gardens', x0: 668, x1: 788, home: 674 },
  { id: 'artplaza', icon: '🖍️', name: 'Art Plaza', x0: 788, x1: 904, home: 794 },
];
// (build 62: g10, g14 and g16 moved beside the pier, the igloo door and the tractor, not in front of them)
const GEMS = [['g1', 484.5, 4.7], ['g2', 540, .9], ['g3', 600, 6.2], ['g4', 644, 2.8], ['g5', 690, 1], ['g6', 756, 1.1], ['g7', 830, 2.7], ['g8', 898, .9], ['g9', -95, 5.4], ['g10', -120.6, 1], ['g11', -226, 1.9], ['g12', -259.5, .9], ['g13', -328, 6], ['g14', -384, .9], ['g15', -466, 4.6], ['g16', -518.5, .9], ['g17', -598, 3.4], ['g18', -652, .9], ['g19', -711, 6.1], ['g20', -771, .9]];
const NOTE = [262, 294, 330, 349, 392, 440, 494, 523];
const RB = ['#ff4f9a', '#ff9a2e', '#ffc21c', '#36c96b', '#2fa8ff', '#5b6cff', '#a15cff', '#ff7ad9'];
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];

// emoji pictures as sprites (one canvas texture per emoji, shared)
const emojiMats = new Map();
function emojiMat(e, shadow) {
  const k = e + (shadow ? '#s' : ''); if (emojiMats.has(k)) return emojiMats.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = '100px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(e, 64, 72);
  if (shadow) { g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(40,30,62,.78)'; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'source-over'; } // (build 120: a real dark shadow on the iPhone too: Safari ignores canvas filters, so it showed the colour picture)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: t, depthWrite: false }); emojiMats.set(k, m); return m;
}
const pictureSign = (e, s = 1, shadow) => { const sp = new THREE.Sprite(emojiMat(e, shadow)); sp.scale.setScalar(s); return sp; };

// Physical toys keep cached mesh resources; picture signs and wall shadows stay decals.
const toyGeometries = new WeakSet(), toyMaterials = new WeakSet();
function setToySymbol(group, symbol) {
  const model = makeToyModel(symbol);
  model.traverse(o => { if (o.geometry) toyGeometries.add(o.geometry); for (const m of [].concat(o.material || [])) toyMaterials.add(m); });
  group.clear(); group.add(model); group.userData.toySymbol = symbol;
  return group;
}
// (build 144, the family's report: "weird animals that just hover") stand a toy model on the ground (or on y0): its lowest
// point touches it, wherever the model's own middle is
const _gb = new THREE.Box3();
function groundToy(o, y0 = 0) { const py = o.position.y; o.position.y = 0; o.updateMatrixWorld(true); _gb.setFromObject(o); const off = _gb.min.y - (o.parent ? o.parent.getWorldPosition(new THREE.Vector3()).y : 0); o.position.y = y0 - off; o.userData.groundY = o.position.y; return o; }
// (build 144, the family's request: "make the birds actually fly") A REAL FLYING BIRD: a body, head, beak and tail (one
// mesh) and two wings on hinges that really flap (bursts of flapping, then a glide with the wings held out). fly(x, y, z, dt)
// moves it there: it faces where it is going and leans (banks) into its turns, so it looks like it is flying, not sliding.
const BIRD_GEO = { body: new THREE.SphereGeometry(1, 12, 8), cone: new THREE.ConeGeometry(1, 1, 8), wing: new THREE.BoxGeometry(1, 1, 1) };
const BIRD_MATS = {}; const birdMat = col => BIRD_MATS[col] || (BIRD_MATS[col] = new THREE.MeshStandardMaterial({ color: col, roughness: .6 }));
function flyingBird(size = 1, col = '#ffffff', tip = '#3a3f4a') {
  const g = new THREE.Group(), b = makeBatch();
  b.put(BIRD_GEO.body, 0, 0, 0, col, [.34, .17, .16]); b.put(BIRD_GEO.body, .3, .08, 0, col, [.13, .12, .11]);
  b.put(BIRD_GEO.cone, .47, .07, 0, '#ffb02e', [.04, .12, .04], [0, 0, -Math.PI / 2]); b.put(BIRD_GEO.body, .36, .12, .07, '#22222a', .022); b.put(BIRD_GEO.body, .36, .12, -.07, '#22222a', .022);
  b.put(BIRD_GEO.cone, -.36, .02, 0, col, [.1, .22, .03], [0, 0, Math.PI / 2]);
  g.add(b.mesh(shinyMat()));
  const wings = [1, -1].map(sd => { const piv = new THREE.Group(); piv.position.set(.02, .06, sd * .1); const w = new THREE.Mesh(BIRD_GEO.wing, birdMat(col)); w.scale.set(.26, .025, .55); w.position.set(0, 0, sd * .29); piv.add(w);
    const t2 = new THREE.Mesh(BIRD_GEO.wing, birdMat(tip)); t2.scale.set(.18, .026, .16); t2.position.set(-.03, 0, sd * .5); piv.add(t2); g.add(piv); return { piv, sd }; });
  g.scale.setScalar(size); g.userData.dynamic = true;
  let ph = Math.random() * 10, bank = 0, yaw = 0; const last = new THREE.Vector3(NaN, 0, 0);
  g.userData.fly = (x, y, z, dt) => { ph += dt; const vx = x - last.x, vz = z - last.z, vy = y - last.y;
    if (last.x === last.x && (vx || vz)) { const ny = Math.atan2(-vz, vx); let d = ny - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); bank += (-d / Math.max(dt, .016) * .15 - bank) * Math.min(1, dt * 3); bank = Math.max(-.7, Math.min(.7, bank)); yaw += d; g.rotation.set(0, yaw, 0); g.rotateX(bank); g.rotateZ(Math.max(-.35, Math.min(.35, vy / Math.max(dt, .016) * .08))); }
    last.set(x, y, z); g.position.set(x, y, z);
    const flapping = (ph % 3.4) < 2, a = flapping ? Math.sin(ph * 13) * .75 : .18 + Math.sin(ph * 2) * .04; // (flap, flap, flap... then glide)
    for (const w of wings) w.piv.rotation.x = -w.sd * a; };
  return g;
}
function physicalToy(symbol, size = 1) {
  const group = setToySymbol(new THREE.Group(), symbol); group.scale.setScalar(size); return group;
}

// (build 125) a real little boat hull: a side profile with a raised, curved bow and a sloped stern, given width and rounded
// edges (the boats used to sit on plain rounded boxes, which looked like slabs on the water)
function boatHull(len, h, w) {
  const L = len / 2, sh = new THREE.Shape();
  sh.moveTo(-L, h); sh.lineTo(-L + .3, 0); sh.lineTo(L - .8, 0); sh.quadraticCurveTo(L - .05, 0, L + .25, h + .2); sh.lineTo(-L, h);
  const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelSize: .12, bevelThickness: .14, bevelSegments: 3, steps: 1, curveSegments: 8 });
  g.translate(0, 0, -w / 2); return g;
}
// (build 125) a slide CHUTE under a ride path: a U-shaped trough (with real thickness) swept along the path, its floor where
// her feet are (.62 under the path), held up by posts down to the ground. The sled run and the hill slide used to send her
// down through the empty air.
function chuteGeometry(path, R = .55, N = 48) {
  const prof = [], K = 9, open = 1.25, th = .07;
  for (let k = 0; k <= K; k++) { const a = -open + 2 * open * k / K; prof.push([Math.sin(a) * R, (1 - Math.cos(a)) * R]); }
  for (let k = K; k >= 0; k--) { const a = -open + 2 * open * k / K; prof.push([Math.sin(a) * (R + th), (1 - Math.cos(a)) * (R + th) - th]); }
  const M = prof.length, pos = [], idx = [], p = new THREE.Vector3(), t = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const u = i / N; path.getPointAt(u, p); path.getTangentAt(u, t); side.set(-t.z, 0, t.x).normalize(); if (side.lengthSq() < .5) side.set(0, 0, 1);
    up.crossVectors(side, t).normalize(); if (up.y < 0) up.negate();
    for (const [sx, sy] of prof) pos.push(p.x + side.x * sx + up.x * sy, p.y - .62 + side.y * sx + up.y * sy - .02, p.z + side.z * sx + up.z * sy);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c2 = a + M, d = b + M; idx.push(a, c2, b, b, c2, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function chute(c, mat, path, color, postColor) {
  // one painted mesh (the shared shiny material: no new shader, no heavy glossy coat over a big part of the screen) and no
  // shadow: the trough and all its posts are a single draw
  const b = makeBatch(), g = chuteGeometry(path); b.put(g, 0, 0, 0, color); g.dispose();
  const p = new THREE.Vector3(), cyl = new THREE.CylinderGeometry(1, 1, 1, 8);
  for (let u = .12; u < .95; u += .2) { path.getPointAt(u, p); const h = p.y - .64; if (h < .5) continue; b.put(cyl, p.x, h / 2, p.z - .1, postColor, [.09, h, .09]); }
  cyl.dispose(); const m = b.mesh(shinyMat()); m.receiveShadow = true; c.add(m); return m;
}
export function initExpansion(G, api) {
  const { scene, Sound, world, player: P } = api, W = G.W;
  world.exp = world.exp || {}; const X = world.exp; X.gems = X.gems || []; X.stickers = X.stickers || []; X.chests = X.chests || 0; X.balloons = X.balloons || 0;
  const PHONE = api.MOBILE;
  // materials: the world's shared toy materials (with the same phone simplification the start-up pass applies)
  const mat = (c, o) => { const m = W.M(c, o); if (PHONE && m.isMeshPhysicalMaterial && m.clearcoat > 0 && m.clearcoat <= .4 && !(m.sheen > 0)) m.clearcoat = 0; return m; };
  const say = t => api.toast(t), disc = (id, msg) => api.discover(id, msg);

  // ---------- permanent, light scenery for the whole new stretch (ground is built by world.js) ----------
  // big soft hills far behind, so the new land doesn't end in nothing
  for (let x = 430; x < 910; x += 46) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), mat(pick(['#9fdc9a', '#8fd18f', '#b1e3a3']), { r: .95, cc: 0 })); h.scale.set(28 + rnd(10), 10 + rnd(8), 14); h.position.set(x + rnd(20), -3, -42 - rnd(10)); h.receiveShadow = true; scene.add(h); }
  // trees along the back of the outdoor neighbourhoods
  // (overlap pass) They were placed with a fresh random number on every load, so on some days a tree grew out of the
  // Trail's cliff, through one of the woods' own big trees, out of a haystack or a greenhouse, and no fixed review
  // picture ever showed the same one twice. Now the rows come from a fixed seed (the same trees every time) and a tree
  // that would stand in one of the things below is planted beside it instead (never left out).
  // (the seed was picked so that nowhere stand more trees than the old average: the first one gave the Trail 11 instead of 10)
  { let seed = 22603; const rr = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => Math.floor(rr() * n);
    // [from, to] along the path of what stands in each row's strip of ground (tools/overlap-tour.cjs earth, BAND=-16,-5.5)
    const TRAIL = [[454.7, 465.3], [502.7, 513.3]], LAB = [[676.9, 687.1], [700, 706], [709.6, 729.1], [741.7, 748.3], [760.9, 771.1]], HAY = [[-522, -520], [-516.4, -514.6], [-461.9, -460.1], [-456, -454], [-442.8, -441.2], [-435.4, -433.6]],
      WOODS = [[-267.4, -260.4], [-257.3, -254.8], [-245.2, -242.9], [-228.4, -225.6], [-218.3, -215.8], [-208.2, -205.9], [-197.4, -194.6], [-172.8, -170.3], [-158.2, -155.9]];
    let last = -1e9;
    const plant = (x, z, s, keep, room) => { // (room: the tree's own half width; it goes to the nearer free side, or the other one if a tree stands there already)
      for (let pass = 0; pass < 3; pass++) for (const [a, b] of keep) if (x > a - room && x < b + room) { const lo = a - room, hi = b + room; x = (x - lo < hi - x && lo - last > 2.6) || hi - last < 2.6 && lo - last > 2.6 ? lo : hi; }
      if (x - last < 2.2) x = last + 2.2 + rr(); // (never two trunks in one spot)
      for (const [a, b] of keep) if (x > a - room && x < b + room) x = b + room;
      last = x; api.makeTree(scene, x, z, s); };
    for (const [a, b] of [[432, 546], [672, 786]]) { last = -1e9; for (let x = a + 4; x < b; x += 9 + ri(6)) plant(x, -8.5 - ri(3), .9 + rr() * .3, a === 432 ? TRAIL : LAB, 1.9); }
    last = -1e9; for (let x = -268; x < -152; x += 6 + ri(4)) plant(x, -7.5 - ri(4), 1 + rr() * .35, WOODS, 1.7); // (the woods: a real forest behind the path)
    last = -1e9; for (let x = -532; x < -410; x += 13 + ri(5)) plant(x, -12 - ri(3), 1 + rr() * .3, HAY, 1.4); } // (build 35: a few trees behind the farm fields)
  // the sea behind the beach (one big shared plane; it gently bobs)
  const seaW = makeSea(140, 60, 60, 18), sea = seaW.mesh; /* (build 53: rolling waves instead of a flat blue sheet) */ sea.position.set(-86, .02, -38); scene.add(sea); G.sea = sea; { const head = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), mat('#7fcf7a', { r: .95, cc: 0 })); head.scale.set(9, 2.6, 22); head.position.set(-158, -1.2, -30); head.receiveShadow = true; scene.add(head); } /* (build 60: a grassy headland where the beach meets the woods, so the sea tucks behind it instead of ending in a straight cut) */
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(140, .9, 1, 1), mat('#ffffff', { r: .6, cc: 0 })); foam.rotation.x = -Math.PI / 2; foam.position.set(-86, .03, -8.2); scene.add(foam); G.foam = foam;
  // (build 43: the neighbourhood signposts were removed at the family's request: they overlapped activities, and the picture map
  //  and the train already show every place)

  function removeOwned(object) {
    object.removeFromParent();
    object.traverse(o => {
      if (o.isSprite) return;
      if (o.geometry && !W.isShared(o.geometry) && !toyGeometries.has(o.geometry) && !o.geometry.userData?.shared) o.geometry.dispose();
      for (const m of [].concat(o.material || [])) if (m && !W.isSharedMat(m) && !toyMaterials.has(m) && m !== shinyMat() && m !== paintMat()) { /* (build 117: never the shared paint, used by many things: freeing it rebuilt its shader on the way back) */ if (m.map) m.map.dispose(); m.dispose(); }
    });
  }

  // ---------- (build 43) RAINBOW CLOUD STAIRS at both ends of the world, up to a gate into the Sky Kingdom ----------
  // The world used to just stop. Now the path climbs a staircase of rainbow cloud steps (small enough to walk up, 0.4 m
  // each); at the top a rainbow arch takes you to the Sky Kingdom.
  const SKYGATE = [];
  for (const [start, dir] of [[908, 1], [-798, -1]]) { // (build 49: the left stairs moved out past Balloon Hills)
    for (let i = 0; i < 24; i++) { const x = start + dir * (i + .5), y = (i + 1) * .4; W.block(x, 0, 0, 1, y, 2.2, RB[i % RB.length], { r: .3, cast: false }); G.platforms.push({ a: x - .5, b: x + .5, y, layer: '', step: true, stepMax: .45, z: 0 }); }
    const top = start + dir * 24, land = [Math.min(top, top + dir * 8), Math.max(top, top + dir * 8)];
    W.block((land[0] + land[1]) / 2, 0, 0, 8, 9.6, 2.6, '#ffffff', { r: .5, cast: false }); G.platforms.push({ a: land[0], b: land[1], y: 9.6, layer: '', z: 0 });
    const gx = top + dir * 5;
    for (let i = 0; i < 6; i++) { const arc = new THREE.Mesh(new THREE.TorusGeometry(2.4 - i * .2, .12, 10, 36, Math.PI), mat(RB[i], { em: RB[i], ei: .3 })); arc.position.set(gx, 9.6, 0); arc.rotation.y = Math.PI / 2; scene.add(arc); }
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .1, 32), mat('#fff3a6', { em: '#ffd76a', ei: .8 })); pad.position.set(gx, 9.65, 0); scene.add(pad);
    SKYGATE.push({ x: gx, dir });
    G.interact.push({ x: start + dir * 2, y: 0, layer: '', disc: 'skystairs', run: () => say('🌈 Climb the rainbow stairs up into the sky!'), hintY: 1.4 });
  }
  function updateSkyGate() { if (P.layer !== '' || P.ride || P.y < 9) return; for (const g of SKYGATE) if (Math.abs(P.x - g.x) < .8) { disc('skystairs'); api.toSky && api.toSky(); return; } }

  // ---------- streaming ----------
  const S = DISTRICTS.map(d => ({ d, state: 'none', g: null, taps: [], inter: [], parts: null, step: 0, live: null, onceDone: false }));
  function makeCtx(st) {
    const g = st.g;
    const P2 = (o = {}) => ({ ...o, parent: g });
    const ctx = {
      g, mat, say, disc, Sound, P, world, X, burst: api.burst,
      block: (x, y, z, w, h, d, c, o) => W.block(x, y, z, w, h, d, c, P2(o)),
      cyl: (x, y, z, r1, r2, h, c, o) => W.cyl(x, y, z, r1, r2, h, c, P2(o)),
      sph: (x, y, z, r, c, o) => W.sph(x, y, z, r, c, P2(o)),
      add: o => { g.add(o); return o; },
      // (gfx) several plain blocks as ONE shaded mesh in the shared glossy paint (light and shade baked into the colours):
      // fill(put) gets put(x, yBottom, z, w, h, d, colour, options), like `block`
      shaded: (fill, cast = true, matte = false) => { const b = makeBatch(); fill((x, y, z, w, h, d, col, o) => putBlock(b, x, y, z, w, h, d, col, o), b); const m = b.mesh(matte ? paintMat() : shinyMat()); /* (matte: the shared matte paint, for rock) */ m.castShadow = cast; g.add(m); return m; },
      toy: (e, s, x, y, z) => { const sp = physicalToy(e, s); sp.position.set(x, y, z); g.add(sp); return sp; },
      sign: (e, s, x, y, z, shadow) => { const sp = pictureSign(e, s, shadow); sp.position.set(x, y, z); g.add(sp); return sp; },
      remove: removeOwned,
      // a tappable thing (also usable with the PAW button when you stand next to it)
      tap: (obj, fn, pawX, meta = {}) => { obj.traverse(m => { m.userData.tap = fn; }); G.taps.push(obj); st.taps.push(obj); if (pawX != null) { const it = { x: pawX, y: 0, layer: '', run: fn, hintY: 2.4, icon: st.d.icon, label: st.d.name, ...meta }; G.interact.push(it); st.inter.push(it); } return obj; },
      // floor data (stays registered: it's tiny, and the ground must exist even before the toys appear)
      plat: (a, b, y, o) => { if (!st.onceDone) G.platforms.push({ a, b, y, layer: '', ...o }); },
    };
    return ctx;
  }
  const builders = {};
  // One small build part per resident keeps their shapes inside the district's normal frame budget.
  const familyParts = (c, district) => [...FAMILY_FRIEND_HOMES, ...STORY_FRIEND_HOMES, ...STORY_FRIEND_HOMES_2, ...FAMILY_HOMES, ...CRAFT_FRIEND_HOMES.filter(home => home.planet === 'earth')].filter(home => home.district === district)
    .map(home => () => lifeHere(c, [[home.kind, home.x, home.z]]));
  function startBuild(st) {
    st.g = new THREE.Group(); st.g.name = 'district:' + st.d.id; st.taps = []; st.inter = []; st.step = 0; st.state = 'building';
    const ctx = makeCtx(st); st.ctx = ctx; st.parts = builders[st.d.id](ctx); st.updates = [];
  }
  function finishBuild(st) {
    st.onceDone = true; st.g.updateMatrixWorld(true); st.state = 'compiling';
    Promise.resolve(api.compile(st.g)).catch(() => { }).then(() => { if (st.state !== 'compiling') return; scene.add(st.g); st.state = 'ready'; if (api.warm) setTimeout(() => api.warm(st.g), 0); });
  }
  function unload(st) {
    // (shapes from the world's shared cache and sprite shapes are kept; this neighbourhood's own shapes and pictures are freed)
    if (st.g) removeOwned(st.g);
    for (const o of st.taps) { const i = G.taps.indexOf(o); if (i >= 0) G.taps.splice(i, 1); }
    for (const o of st.inter) { const i = G.interact.indexOf(o); if (i >= 0) G.interact.splice(i, 1); }
    st.g = null; st.taps = []; st.inter = []; st.state = 'none'; st.updates = [];
  }
  const NEAR = 95, FAR = 190;
  function stream(camX) {
    let busy = performance.now() + 3.5; // at most ~3.5 ms of building per frame
    for (const st of S) {
      const d = st.d, dist = camX < d.x0 ? d.x0 - camX : camX > d.x1 ? camX - d.x1 : 0;
      if (st.state === 'none' && dist < NEAR) startBuild(st);
      if (st.state !== 'none' && dist > FAR && st.state !== 'compiling') unload(st);
      while (st.state === 'building' && performance.now() < busy) { const part = st.parts[st.step++]; if (!part) { finishBuild(st); break; } const u = part(st.ctx); if (typeof u === 'function') st.updates.push(u); }
    }
  }
  // build the nearest neighbourhood completely right now (when you travel straight into it)
  function buildNow(camX) { for (const st of S) { const d = st.d; if (camX >= d.x0 - 30 && camX <= d.x1 + 30 && st.state !== 'ready') { if (st.state === 'none') startBuild(st); while (st.state === 'building') { const part = st.parts[st.step++]; if (!part) { st.onceDone = true; st.g.updateMatrixWorld(true); scene.add(st.g); st.state = 'ready'; api.compile(st.g); break; } const u = part(st.ctx); if (typeof u === 'function') st.updates.push(u); } } } }

  // ---------- (build 30) PALS: creatures you befriend and keep (a crab at the seaside, a fox cub in the woods) ----------
  X.pals = X.pals || {};
  const PALS = { crab: { home: [-66, 0, -2.4], hello: '🦀 Pinchy the crab is your friend now! Tap Pinchy to stay or to follow.' }, fox: { home: [-262, 0, -2.6], hello: '🦊 Rusty the fox cub is your friend now! Tap Rusty to stay or to follow.' }, penguin: { home: [-372, 0, -2.4], hello: '🐧 Pebble the penguin is your friend now! Tap Pebble to stay or to follow.' }, robot: { home: [646, 0, -2.4], hello: '🤖 Bolt the toy robot is your friend now! Beep boop!' }, frog: { home: [679.6, 0, -1.9], hello: '🐸 Hoppy the frog is your friend now! Ribbit!' }, parrot: { home: [868, 0, -2.4], hello: '🦜 Kiwi the parrot is your friend now! Hello, hello!' }, pig: { home: [-448, 0, -2.4], hello: '🐷 Truffle the piglet is your friend now! Oink oink!' }, seal: { home: [-584, .36, -2.3], hello: '🦭 Splash the seal is your friend now! Ar ar!' }, goat: { home: [494, 0, -2.4], hello: '🐐 Clover the goat is your friend now! Maa!' } };
  const PAL_EMOJI = { crab: '🦀', fox: '🦊', penguin: '🐧', robot: '🤖', frog: '🐸', parrot: '🦜', pig: '🐷', seal: '🦭', goat: '🐐' }, PAL_NAME = { crab: 'Pinchy', fox: 'Rusty', penguin: 'Pebble', robot: 'Bolt', frog: 'Hoppy', parrot: 'Kiwi', pig: 'Truffle', seal: 'Splash', goat: 'Clover' }, PAL_WHERE = { crab: 'at the beach', fox: 'in the woods', penguin: 'in the snow', robot: 'in Toy Town', frog: 'by the pond in the Lab Gardens', parrot: 'in the Art Plaza', pig: 'on the farm', seal: 'at the ocean pier', goat: 'on the Adventure Trail' };
  // (build 107) PETS FROM THE PLANETS join the same friends: befriended where they live (planet-life.js), then they can
  // follow her everywhere, like the Earth pals. At most 4 friends follow at once (to keep the game quick).
  const MAX_FOLLOW = 4;
  for (const k of LIFE_PETS) { const sp = LIFE[k]; PALS[k] = { home: null, planet: sp.planet === 'earth' ? null : sp.planet, hello: `${sp.emoji} ${sp.name} is your friend now!` }; PAL_EMOJI[k] = sp.emoji; PAL_NAME[k] = sp.name; PAL_WHERE[k] = sp.where; }
  const PW_CRAB = { stride: .3, stepH: .12, roll: .04 }, PW_PENGUIN = { face: true, stride: .3, stepH: .12, roll: .12 }, PW_OWN = { face: true, own: true }, PW_PAL = { face: true, stride: .3, stepH: .12, roll: .04 }, PW = {}; // (animation pass 5: how each kind steps; made once, so nothing is made per frame)
  function makePalMesh(kind) {
    if (LIFE[kind]) return creatureMesh(kind);
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    if (kind === 'crab') { const sh = new THREE.Mesh(new THREE.SphereGeometry(.38, 18, 12), mat('#ff5a3c', { r: .5 })); sh.scale.set(1.25, .62, 1); sh.position.y = .32; sh.castShadow = true; body.add(sh);
      for (const s2 of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .26, 6), mat('#ff5a3c')); st.position.set(s2 * .14, .62, .18); body.add(st); const e = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), mat('#ffffff')); e.position.set(s2 * .14, .77, .18); body.add(e); const pp = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), mat('#2b1d3d')); pp.position.set(s2 * .14, .78, .25); body.add(pp);
        const cl = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), mat('#ff7a5c', { r: .5 })); cl.scale.set(1, .7, .7); cl.position.set(s2 * .58, .38, .18); body.add(cl); g.userData['claw' + s2] = cl;
        for (let k = 0; k < 3; k++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.03, .025, .32, 6), mat('#e0432a')); leg.position.set(s2 * .42, .14, -.15 + k * .15); leg.rotation.z = s2 * .9; body.add(leg); } } }
    else if (kind === 'robot') { const b = new THREE.Mesh(W.rbox(.55, .5, .45, .1), mat('#9fb8d8', { r: .35, m: .4 })); b.position.y = .45; b.castShadow = true; body.add(b);
      const h = new THREE.Mesh(W.rbox(.45, .35, .4, .1), mat('#c9d8ec', { r: .35, m: .4 })); h.position.y = .9; body.add(h); const scr = new THREE.Mesh(W.rbox(.04, .2, .3, .03), mat('#3b82f6', { em: '#7fd3ff', ei: .8 })); scr.position.set(.23, .9, 0); body.add(scr);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .25, 6), mat('#666')); ant.position.y = 1.18; body.add(ant); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), mat('#ff4f6a', { em: '#ff4f6a', ei: .8 })); bulb.position.y = 1.32; body.add(bulb); g.userData.bulb = bulb;
      for (const s2 of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .08, 14), mat('#2b2d42')); w.rotation.x = Math.PI / 2; w.position.set(0, .14, s2 * .24); body.add(w); } }
    else if (kind === 'frog') { const b = new THREE.Mesh(new THREE.SphereGeometry(.32, 18, 12), mat('#4caf50', { r: .5 })); b.scale.set(1.2, .75, 1); b.position.y = .26; b.castShadow = true; body.add(b);
      for (const s2 of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.11, 12, 8), mat('#ffffff')); e.position.set(.16, .52, s2 * .16); body.add(e); const pp = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), mat('#2b1d3d')); pp.position.set(.24, .54, s2 * .16); body.add(pp); const lg = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), mat('#3e9142')); lg.scale.set(1.4, .5, .8); lg.position.set(-.18, .07, s2 * .26); body.add(lg); }
      const mouth = new THREE.Mesh(new THREE.TorusGeometry(.12, .02, 6, 16, Math.PI), mat('#2b1d3d')); mouth.rotation.set(Math.PI / 2, 0, Math.PI / 2); mouth.position.set(.37, .27, 0); body.add(mouth); }
    else if (kind === 'parrot') { const b = new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 12), mat('#2fbf4f', { r: .5 })); b.scale.set(1, 1.3, .9); b.position.y = .55; b.castShadow = true; body.add(b);
      const h = new THREE.Mesh(new THREE.SphereGeometry(.18, 16, 12), mat('#ff4f4f', { r: .5 })); h.position.set(.08, .93, 0); body.add(h); const bk = new THREE.Mesh(new THREE.ConeGeometry(.06, .16, 10), mat('#ffd23f')); bk.rotation.z = -Math.PI / 2; bk.position.set(.26, .9, 0); body.add(bk);
      for (const s2 of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), mat('#2b1d3d')); e.position.set(.18, .98, s2 * .1); body.add(e); const wg = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), mat('#3b82f6', { r: .5 })); wg.scale.set(.5, 1.2, .3); wg.position.set(-.04, .58, s2 * .24); body.add(wg); g.userData['wing' + s2] = wg; }
      const tl = new THREE.Mesh(new THREE.ConeGeometry(.08, .5, 8), mat('#ffd23f')); tl.rotation.z = Math.PI * .75; tl.position.set(-.25, .3, 0); body.add(tl); }
    else if (kind === 'penguin') { const b = new THREE.Mesh(new THREE.SphereGeometry(.34, 18, 12), mat('#2b2d42', { r: .6 })); b.scale.set(.9, 1.25, .9); b.position.y = .48; b.castShadow = true; body.add(b);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(.27, 16, 12), mat('#ffffff', { r: .7 })); belly.scale.set(.75, 1.15, .6); belly.position.set(.13, .44, 0); body.add(belly);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 10), mat('#ff9a1f')); beak.rotation.z = -Math.PI / 2; beak.position.set(.36, .74, 0); body.add(beak);
      for (const s2 of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), mat('#ffffff')); e.position.set(.27, .82, s2 * .11); body.add(e); const pp = new THREE.Mesh(new THREE.SphereGeometry(.028, 8, 6), mat('#2b1d3d')); pp.position.set(.31, .82, s2 * .11); body.add(pp);
        const ft = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat('#ff9a1f')); ft.scale.set(1.4, .4, .9); ft.position.set(.1, .04, s2 * .13); body.add(ft); const fl = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), mat('#2b2d42')); fl.scale.set(.5, 1.4, .3); fl.position.set(0, .5, s2 * .3); body.add(fl); g.userData['fl' + s2] = fl; } }
    else if (kind === 'goat') { const wt = '#f4efe6'; const b = new THREE.Mesh(new THREE.SphereGeometry(.32, 18, 12), mat(wt, { r: .85 })); b.scale.set(1.35, .95, .9); b.position.y = .55; b.castShadow = true; body.add(b); // (build 40) Clover the mountain goat
      const h = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), mat(wt, { r: .85 })); h.scale.set(1.2, 1, .9); h.position.set(.44, .82, 0); body.add(h); const sn = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 8), mat('#e8c9b8', { r: .7 })); sn.position.set(.62, .76, 0); body.add(sn);
      const beard = new THREE.Mesh(new THREE.ConeGeometry(.05, .18, 8), mat('#d9d2c4')); beard.rotation.x = Math.PI; beard.position.set(.56, .6, 0); body.add(beard);
      for (const s2 of [-1, 1]) { const horn = new THREE.Mesh(new THREE.ConeGeometry(.04, .2, 8), mat('#a8916f')); horn.position.set(.4, 1.02, s2 * .08); horn.rotation.z = .5; body.add(horn); const ear = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), mat('#e8dccb')); ear.scale.set(1.6, .5, .8); ear.position.set(.34, .9, s2 * .19); body.add(ear);
        const e = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), mat('#2b1d3d')); e.position.set(.58, .88, s2 * .09); body.add(e); }
      for (const [x, z] of [[.26, .14], [.26, -.14], [-.26, .14], [-.26, -.14]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.045, .04, .4, 8), mat(wt)); leg.position.set(x, .2, z); body.add(leg); const hoof = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .06, 8), mat('#5a4a3a')); hoof.position.set(x, .02, z); body.add(hoof); }
      const tail = new THREE.Mesh(new THREE.ConeGeometry(.05, .14, 8), mat(wt)); tail.rotation.z = 1.9; tail.position.set(-.44, .7, 0); body.add(tail); g.userData.tail = tail; }
    else if (kind === 'seal') { const gy = '#8f9fb3'; const b = new THREE.Mesh(new THREE.SphereGeometry(.32, 18, 12), mat(gy, { r: .35, cc: .6 })); b.scale.set(1.6, .8, .9); b.position.y = .28; b.castShadow = true; body.add(b); // (build 38) Splash the seal
      const h = new THREE.Mesh(new THREE.SphereGeometry(.24, 16, 12), mat(gy, { r: .35, cc: .6 })); h.position.set(.42, .58, 0); body.add(h); const sn = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 8), mat('#c9d3df', { r: .5 })); sn.position.set(.62, .52, 0); body.add(sn);
      const no = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), mat('#2b1d3d')); no.position.set(.71, .56, 0); body.add(no);
      for (const s2 of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), mat('#2b1d3d')); e.position.set(.56, .68, s2 * .1); body.add(e); const fl = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), mat('#7a8a9e')); fl.scale.set(1.2, .3, .7); fl.position.set(.1, .12, s2 * .3); body.add(fl); g.userData['fl' + s2] = fl; }
      const tail = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), mat('#7a8a9e')); tail.scale.set(.6, .3, 1.4); tail.position.set(-.55, .1, 0); body.add(tail); }
    else if (kind === 'pig') { const pk = '#ffa8c4'; const b = new THREE.Mesh(new THREE.SphereGeometry(.34, 18, 12), mat(pk, { r: .7 })); b.scale.set(1.3, 1, 1); b.position.y = .45; b.castShadow = true; body.add(b); // (build 35) Truffle the piglet
      const sn = new THREE.Mesh(new THREE.CylinderGeometry(.11, .12, .1, 14), mat('#ff86ac', { r: .6 })); sn.rotation.z = Math.PI / 2; sn.position.set(.47, .5, 0); body.add(sn);
      for (const s2 of [-1, 1]) { const ns = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), mat('#2b1d3d')); ns.position.set(.52, .5, s2 * .045); body.add(ns); const e = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), mat('#2b1d3d')); e.position.set(.38, .66, s2 * .13); body.add(e);
        const ear = new THREE.Mesh(new THREE.ConeGeometry(.09, .18, 10), mat('#ff86ac')); ear.position.set(.22, .82, s2 * .17); ear.rotation.x = s2 * .5; body.add(ear); }
      for (const [x, z] of [[.22, .16], [.22, -.16], [-.22, .16], [-.22, -.16]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .2, 8), mat(pk)); leg.position.set(x, .1, z); body.add(leg); }
      const tail = new THREE.Mesh(new THREE.TorusGeometry(.07, .022, 6, 14), mat('#ff86ac')); tail.position.set(-.46, .55, 0); body.add(tail); g.userData.curl = tail; }
    else { const b = new THREE.Mesh(new THREE.SphereGeometry(.32, 18, 12), mat('#ff8a3c', { r: .7 })); b.scale.set(1.35, .9, .9); b.position.y = .42; b.castShadow = true; body.add(b);
      const h = new THREE.Mesh(new THREE.SphereGeometry(.25, 18, 12), mat('#ff8a3c', { r: .7 })); h.position.set(.42, .7, 0); body.add(h); const sn = new THREE.Mesh(new THREE.ConeGeometry(.12, .25, 12), mat('#fff3e6', { r: .7 })); sn.rotation.z = -Math.PI / 2; sn.position.set(.68, .66, 0); body.add(sn);
      const no = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), mat('#2b1d3d')); no.position.set(.8, .67, 0); body.add(no);
      for (const s2 of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(.09, .22, 10), mat('#ff8a3c')); ear.position.set(.38, .95, s2 * .13); body.add(ear); const e = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), mat('#2b1d3d')); e.position.set(.6, .76, s2 * .1); body.add(e); }
      const tail = new THREE.Mesh(new THREE.SphereGeometry(.18, 14, 10), mat('#ff8a3c', { r: .7 })); tail.scale.set(1.6, .7, .7); tail.position.set(-.55, .55, 0); body.add(tail); g.userData.tail = tail;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat('#fff3e6')); tip.position.set(-.82, .6, 0); body.add(tip);
      for (const [x, z] of [[.25, .14], [.25, -.14], [-.25, .14], [-.25, -.14]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .25, 6), mat('#4a2a1a')); leg.position.set(x, .13, z); body.add(leg); } }
    g.userData.body = body; return g;
  }
  // a friend that follows you lives outside the streamed neighbourhoods (so it can travel everywhere with you)
  const followers = {};
  function setFollow(kind, on) {
    if (on || X.pals[kind]) { X.pals[kind] = { follow: on }; api.saveSoon(); }
    if (on && !followers[kind]) { const m = makePalMesh(kind); m.position.set(P.x - 2, 0, .9); scene.add(m); followers[kind] = { m, hop: 0 }; G.taps.push(m); m.traverse(o => { o.userData.tap = () => { setFollow(kind, false); say(`${PAL_EMOJI[kind]} ${PAL_NAME[kind]} will wait ${PAL_WHERE[kind]}!`); }; }); }
    if (!on && followers[kind]) { scene.remove(followers[kind].m); const i = G.taps.indexOf(followers[kind].m); if (i >= 0) G.taps.splice(i, 1); delete followers[kind]; }
  }
  G.setPalFollow = setFollow; G.followerMeshes = () => Object.values(followers).map(f => f.m); // (tests)
  for (const k of Object.keys(PALS)) if (X.pals[k] && X.pals[k].follow) setFollow(k, true);
  G.followerCount = () => Object.keys(followers).length;
  let petBubble = null; // (build 127) the bubble her first friend floats in on a spacewalk (made once, kept)
  function updateFollowers(dt, t) {
    if (P.layer === 'deep') { // (build 127) OPEN SPACE: her first friend floats beside her on a spacewalk (in a bubble of its own); the others wait
      const W = G.deepWalk; let first = true;
      for (const k of Object.keys(followers)) { const m = followers[k].m;
        if (first && W) { first = false; const yaw = W.yaw || 0, tx = W.pos.x - Math.cos(yaw) * 1.6 - Math.sin(yaw) * .8, tz = W.pos.z + Math.sin(yaw) * 1.6 - Math.cos(yaw) * .8, ty = W.pos.y + .6 + Math.sin(t * 1.6) * .25;
          if (m.position.distanceTo(W.pos) > 12) m.position.set(tx, ty, tz); // (never lost: if it is far behind, it pops right back beside her)
          m.position.x += (tx - m.position.x) * Math.min(1, dt * 2.5); m.position.y += (ty - m.position.y) * Math.min(1, dt * 2.5); m.position.z += (tz - m.position.z) * Math.min(1, dt * 2.5);
          m.rotation.y = yaw + Math.sin(t * .7) * .4; m.rotation.z = Math.sin(t * 1.1) * .15; m.visible = true;
          if (!petBubble) { petBubble = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: .2, roughness: .05, depthWrite: false })); petBubble.userData.dynamic = true; scene.add(petBubble); }
          petBubble.visible = true; petBubble.position.copy(m.position).add(new THREE.Vector3(0, .5, 0)); petBubble.scale.setScalar(.95 + Math.sin(t * 3) * .03);
          if (LIFE[k]) lifeAnimate(k, m, t, false); }
        else m.visible = false; }
      if (first && petBubble) petBubble.visible = false; return; }
    if (petBubble) petBubble.visible = false;
    let slot = 0; for (const k of Object.keys(followers)) { const f = followers[k], m = f.m; slot++; followLine.setRoom(1, slot - 1, roomOf(m, _gb, ROOM.pal));
      const out = (P.layer === '' || P.layer === 'space') && !G.playerHidden && !(P.ride && P.ride.type === 'rocket'), aboard = !!(P.ride && P.ride.type !== 'rocket') /* (build 120: on a ride — the Ferris wheel, the zip line, a plane — they wait on the ground and run after her when she gets off; they used to float in the air beside her) */, tx = out && !aboard ? P.x + followLine.off(1, slot - 1) /* (overlap pass) her place in the one line-up all her followers share (follow-line.js) */ : m.position.x, ty = out && !aboard ? (P.grounded || f.lastGround == null ? (f.lastGround = Math.max(P.layer === 'space' ? -50 : 0, P.y - .1)) : f.lastGround) /* (build 120: when she jumps they stay where she last stood; they used to rise into the air under her) */ : (aboard && P.layer === '' ? 0 : m.position.y); /* (build 107: they come along to the planets too, riding in the rocket with her) */ /* (build 48: pets wait on the ground while you fly off in the rocket) */
      if (Math.abs(tx - m.position.x) > 25) m.position.x = tx; // (after a jump somewhere else, it arrives with you)
      const dx = tx - m.position.x, pace = out && !aboard ? followLine.walk : 0, pw = k === 'crab' ? PW_CRAB : k === 'penguin' ? PW_PENGUIN : LIFE[k] ? PW_OWN : PW_PAL, playing = f.play > 0; if (playing) f.play -= dt; pw.react = playing ? f.play + .25 : 0; pw.turn = playing ? f.face : Math.abs(pace) > .5 ? (pace > 0 ? 0 : Math.PI) : out && Math.abs(dx) < .3 ? (P.x >= m.position.x ? 0 : Math.PI) /* (standing with her, it looks at her; it could stop with its back to her) */ : null; pw.hopH = .3; palWalk(m, m.position.x + dx * Math.min(1, dt * 3) + (Math.abs(dx) < 6 ? pace * dt : 0) /* (overlap pass) keeps pace with her, like the pets: it used to fall 2 m behind its place when she ran */, dt, pw); /* (animation pass 5: steps that match the ground they cover, and a turn-around over a few frames; they used to flip round in one frame and their hop switched on and off) */ m.position.y += (ty - m.position.y) * Math.min(1, dt * 6); m.position.z += (followLine.lane(1, slot - 1) - m.position.z) * Math.min(1, dt * 3);
      const moving = Math.abs(dx) > .3 || Math.abs(pace) > .5;
      if (k === 'crab') m.rotation.y = 0; if (k === 'parrot') { m.userData.body.position.y = .7 + Math.sin(t * 5) * .15; if (m.userData.wing1) { m.userData.wing1.rotation.x = Math.sin(t * 18) * .6; m.userData['wing-1'].rotation.x = -Math.sin(t * 18) * .6; } } if (m.userData.curl) m.userData.curl.rotation.y = t * 6; if (k === 'robot' && m.userData.bulb) m.userData.bulb.material.emissiveIntensity = .5 + Math.abs(Math.sin(t * 4)) * .8;
      if (playing && LIFE[k]) m.userData.body.position.y = Math.abs(Math.sin(t * 11)) * .3; // (build 41: playing with a friend) (animation pass 5: the toy pals turn to each other over a few frames and their play hops start from the ground and fade out; they used to snap round and drop)
      if (m.userData.tail) m.userData.tail.rotation.y = Math.sin(t * 6) * .4; if (LIFE[k]) lifeAnimate(k, m, t, moving); m.visible = (P.layer === '' || P.layer === 'in' || P.layer === 'space') && !(P.ride && P.ride.type === 'rocket'); }
    followLine.setCount(1, slot);
    // (build 41) PALS PLAY TOGETHER: when two or more friends follow you and you stand still for a moment, now and then two
    // friends next to each other turn to face each other and hop about, with a little burst of hearts and a giggle.
    const ks = Object.keys(followers); still = P.layer === '' && Math.abs(P.vx) < .3 && !P.ride ? still + dt : 0;
    if (ks.length >= 2 && still > 2.5 && (playAt -= dt) <= 0) { playAt = 9 + Math.random() * 6; const i = rnd(ks.length - 1), a = followers[ks[i]], b = followers[ks[i + 1]];
      const right = a.m.position.x < b.m.position.x; a.face = right ? 0 : Math.PI; b.face = right ? Math.PI : 0; a.play = b.play = 1.6;
      api.burst((a.m.position.x + b.m.position.x) / 2, 1.1, (a.m.position.z + b.m.position.z) / 2, ['#ff8fc8', '#ffd1ec', '#fff'], 10, 1.6); Sound.giggle(); disc('palsplay', `💖 ${PAL_EMOJI[ks[i]]} and ${PAL_EMOJI[ks[i + 1]]} are playing together!`); }
  }
  let still = 0, playAt = 4;

  // ---------- gems (8 hidden around the new neighbourhoods; walk into one to collect it) ----------
  const gemObjs = [];
  for (const [id, x, y] of GEMS) { if (X.gems.includes(id)) continue; const s = physicalToy('💎', .8); s.position.set(x, y, 0); scene.add(s); gemObjs.push({ id, x, y, s }); }
  function updateGems(t) {
    for (let i = gemObjs.length - 1; i >= 0; i--) { const gm = gemObjs[i]; gm.s.position.y = gm.y + Math.sin(t * 3 + i) * .12; gm.s.rotation.z = Math.sin(t * 2 + i) * .2;
      if (Math.abs(P.x - gm.x) < .9 && P.layer === '' && P.y + .9 > gm.y - .8 && P.y < gm.y + .6) { scene.remove(gm.s); gemObjs.splice(i, 1); X.gems.push(gm.id); api.burst(gm.x, gm.y, 0, ['#9fe6ff', '#ffffff', '#c9a6ff'], 20, 3); Sound.twinkle(); Sound.chime();
        say(X.gems.length === GEMS.length ? '💎 You found ALL the gems! Amazing!' : `💎 A sparkly gem! ${X.gems.length} of ${GEMS.length}!`); disc('gem_' + gm.id); api.saveSoon(); } }
  }

  // =================== 🌉 ADVENTURE TRAIL ===================
  builders.trail = c => [
    ...familyParts(c, 'trail'),
    // (stage 17) bridge handrails, cliff strata, a waterfall with mist and a lookout deck
    () => { G.trailDetail = buildTrailDetail({ add: c.add }); },
    // a stream across the path, with a wooden bridge (walk across, or splash through the water)
    () => { const stream = makeSea(10.2, 13.6, 10, 14), w = stream.mesh; w.position.set(450, .035, -5.35); /* (build 62: ends at z 1.6, clear of the track) (build 64: as wide as the bridge, so no water shows on the path beside it) */ c.add(w); /* (build 60: the stream stops before the train track, z up to 2.3) */ /* (build 54: the stream ripples) */
      for (const x of [446.5, 449.5, 452.5]) c.block(x, 0, -6, 1.1, .3, 1.1, '#9a9a9a', { r: .4 }); /* (build 64: stepping stones further upstream, not under the railing) */
      { const b = makeBatch(), bx = new THREE.BoxGeometry(1, 1, 1); for (let i = 0; i < 20; i++) b.put(bx, 445.25 + i * .5, .07, 0, i % 2 ? '#a8703f' : '#bf8650', [.47, .12, 3.05]); for (const z of [-1.45, 1.45]) b.put(bx, 450, .14, z, '#8a5a2a', [10.1, .1, .14]); c.add(b.mesh(shinyMat())); } /* (build 64: a planked wooden bridge with edge beams, one mesh; it was a flat brown slab) */ for (const z of [-1.6]) { for (let x = 445.5; x <= 454.5; x += 1.5) c.cyl(x, 0, z, .07, .07, 1, '#8a5a2a'); c.block(450, .95, z, 10, .12, .14, '#b07a4a', { r: .05 }); } /* (build 62: one railing at the back; the front one stood over the track on screen) */
      let splash = 0; return (dt, t) => { if (Math.abs(P.x - 450) < 60) stream.update(t); const inW = P.layer === '' && P.x > 444 && P.x < 456 && P.y < 1.5; if (inW && Math.abs(P.vx) > 1 && (splash -= dt) < 0) { splash = .35; c.burst(P.x, .3, 1.5, ['#9fe6ff', '#ffffff'], 4, 1.4); } if (inW) disc('stream', 'A little stream with a wooden bridge!'); }; },
    // climbing rocks up to a lookout with a telescope
    () => { const RK = [[474, 477, 1.2], [478.5, 481.5, 2.4], [483, 486.5, 3.6]]; c.add(boulders(RK.map(([a, b, y]) => [(a + b) / 2, 0, -2.05, b - a, y, 1.8]))); for (const [a, b, y] of RK) c.plat(a, b, y, { z: -1.9 }); /* (build 124: the steps stand just behind her path, so she walks in front of them, never through them; she steps back onto them as she climbs) */
      const tele = new THREE.Group(); tele.position.set(485.6, 3.6, -1.8); c.add(tele);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(.16, .24, 1.2, 20), mat('#ffd23f', { r: .4 })); tube.rotation.z = 1.1; tube.position.y = 1.1; tube.castShadow = true; tele.add(tube);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .9, 8), mat('#7a5230')); leg.position.y = .45; tele.add(leg);
      c.tap(tele, () => { if (P.y < 3) { c.say('🔭 Climb the rocks to look through the telescope!'); return; } c.disc('lookout'); c.say('🔭 What a view! I can see so far away!'); c.burst(485.6, 5, -1, ['#ffd23f', '#fff', '#9fe6ff'], 24, 3); Sound.chime(); }, 485.6); },
    // (build 118) THE ZIP LINE: from a wooden tower beside the lookout rocks, a long cable down over the treasure chests to a
    //  soft landing mat. Hold ▶ to zoom, ◀ to slow down; ▲ lifts your legs for the high stars, ▼ stretches down for the low
    //  ones; JUMP lets go (you float down gently). Five stars to catch on the way.
    () => { const T0 = new THREE.Vector3(489, 8.2, -1), T1 = new THREE.Vector3(528.5, 2.9, -1), D = T1.clone().sub(T0), b = makeBatch(), bx = new THREE.BoxGeometry(1, 1, 1), cy = new THREE.CylinderGeometry(1, 1, 1, 8);
      for (const [x, z] of [[487.2, -.2], [490.2, -.2], [487.2, -2], [490.2, -2]]) b.put(cy, x, 3.6, z, '#8a5a2a', [.13, 7.2, .13]);          // the tower's four legs
      b.put(bx, 488.7, 4.7, -1.1, '#bf8650', [3.4, .2, 2.2]); // the platform (one rock-step above the lookout)
      b.put(bx, 488.7, 5.75, -2.15, '#a8703f', [3.4, .1, .1]); b.put(bx, 488.7, 7.4, -2.15, '#e8902a', [3.8, .2, .4]); b.put(cy, 489, 8.4, -1, '#d8e0ea', [.09, .5, .09]);
            b.put(cy, T1.x + .3, 1.6, -1, '#d8e0ea', [.12, 3.2, .12]); b.put(cy, 529.5, .12, 0, '#7fe0a0', [1.9, .24, 1.9]); b.put(cy, 529.5, .26, 0, '#b8f5c8', [1.6, .06, 1.6]); // low post and the soft landing mat
      b.put(cy, (T0.x + T1.x) / 2, (T0.y + T1.y) / 2, -1, '#ffffff', [.035, D.length(), .035], [0, 0, Math.atan2(-D.x, D.y)]);              // the cable
      c.add(b.mesh(shinyMat())); c.plat(486.5, 490.9, 4.8, { z: -1.1 });                                                                   // the platform
      const handle = new THREE.Mesh(new THREE.TorusGeometry(.3, .06, 6, 16), mat('#ff4f6a', { r: .3 })); handle.userData.dynamic = true; c.add(handle);
      const home = () => { handle.position.copy(T0); handle.position.y -= .45; }; home();
      const starG = new THREE.OctahedronGeometry(.32, 0);
      const stars = [[.18, 1], [.34, -1], [.5, 1], [.66, -1], [.82, 1]].map(([f, hi]) => { const sb = makeBatch(); sb.put(starG, 0, 0, 0, '#ffd23f', [1, 1.3, 1]); const m = sb.mesh(shinyMat()); /* (build 118: the shared paint: no new shader) */ m.userData.dynamic = true; const p = T0.clone().addScaledVector(D, f); m.position.set(p.x, p.y - .8 + hi * .55, -1); c.add(m); return { m, f, hi, got: false }; });
      let R = null, floatDown = false, ready = 0;
      const start = () => { if (P.layer !== '' || P.ride || Math.abs(P.x - 489) > 2.2 || P.y < 4.5) { if (!P.ride) c.say('🪜 Climb up the tower beside the lookout rocks, then grab the zip line!'); return; }
        c.disc('zipline', '🪢 The zip line! Climb the tower and grab the handle!'); c.say('🪢 Hold on! ▶ to zoom, ◀ to slow down, ▲ ▼ to catch the stars, the flag to let go!'); Sound.whoosh && Sound.whoosh();
        R = { type: 'zipline', t: 0, noExit: true, stick: true, f: 0, v: .035, lift: 0, n: 0 }; R.getOff = () => { if (R) R.letGo = true; }; P.ride = R; P.vx = P.vy = 0; for (const q of stars) { q.got = false; q.m.visible = true; } };
      c.tap(handle, start, 489, { y: 4.8, icon: '🪢', label: 'Zip line', action: 'Zip!', disc: 'zipline' });
      return (dt, t) => { for (const q of stars) if (!q.got) q.m.rotation.y = t * 2;
        if (floatDown) { if (P.ride || P.grounded || P.layer !== '') floatDown = false; else P.vy = Math.max(P.vy, -3); }
        if (!R) return; if (P.ride !== R) { R = null; home(); return; }
        const st = api.stick ? api.stick() : { x: 0, y: 0 }; dt = Math.min(dt, .1); R.t += dt;
        R.v += ((st.x > .3 ? .075 : st.x < -.3 ? .018 : .04) - R.v) * Math.min(1, dt * 2); R.f = Math.min(1, R.f + R.v * dt);                 // (▶ zoom, ◀ slow; it never stops)
        R.lift += ((st.y > .3 ? .9 : st.y < -.3 ? -.9 : 0) - R.lift) * Math.min(1, dt * 6);
        handle.position.copy(T0).addScaledVector(D, R.f); handle.position.y -= .45; P.x = handle.position.x; P.y = handle.position.y - 1.45 + R.lift * .6; /* (build 120: her hands on the handle; it was a metre above her head) */ P.z = -1; P.facing = 1; P.vx = R.v * D.x;
        if (Math.random() < dt * (4 + R.v * 80)) c.burst(handle.position.x, handle.position.y + .3, -1, ['#ffffff', '#ffd23f'], 1, .8);
        for (const q of stars) if (!q.got && Math.abs(q.f - R.f) < .03 && Math.abs((P.y + 1.1) - q.m.position.y) < .45) { q.got = true; q.m.visible = false; R.n++; Sound.tone(520 + R.n * 70, .15, 'sine', .07, 1.5); c.burst(q.m.position.x, q.m.position.y, -1, ['#ffd23f', '#ffffff'], 10, 1.6); }
        if (R.f >= 1 || R.letGo) { const r = R; R = null; P.ride = null; P.z = 0; home();
          if (r.letGo) { P.vy = 0; P.grounded = false; floatDown = true; c.say('🪂 You let go! Float down gently...'); }
          else { P.y = .3; P.x = 530; P.vy = 0; P.grounded = true; c.burst(529.5, 1, 0, RB, 18, 2.4); Sound.boing(); c.say(r.n === 5 ? '🌟 WOW! All five stars on the zip line!' : `🪢 What a zip! You caught ${NUM[r.n] || r.n} star${r.n === 1 ? '' : 's'}! Climb up again!`); if (r.n === 5) c.disc('zipstars', '🌟 Catch all five stars on the zip line!'); } } }; },
    // (build 185) THE GOLDEN KEYS: the treasure chests are locked now; three golden keys hide on the trail (on top of the lookout
    //  rocks, on the bridge over the stream, deep in the crystal cave); she walks into one to pick it up (a jingle; it floats
    //  over her head); a locked chest with a key in hand opens; a used key goes back to its hiding place a little later.
    () => { const KX = [[485, 4.5, -1.9], [450, 1.3, -.2], [541, 1.1, -1.8]], held = [], kb = makeBatch(), cy = new THREE.CylinderGeometry(1, 1, 1, 10);
      kb.put(new THREE.TorusGeometry(.22, .07, 8, 18), 0, .42, 0, '#ffd23f'); kb.put(cy, 0, 0, 0, '#ffd23f', [.06, .6, .06]); kb.put(new THREE.BoxGeometry(1, 1, 1), .1, -.2, 0, '#ffd23f', [.18, .07, .06]); kb.put(new THREE.BoxGeometry(1, 1, 1), .1, -.08, 0, '#ffd23f', [.14, .07, .06]);
      const kg = kb.geometry(), km = mat('#ffd23f', { r: .25, m: .7 });
      const keys = KX.map(([x, y, z]) => { const m = new THREE.Mesh(kg, km); m.position.set(x, y, z); m.userData.dynamic = true; c.add(m); return { m, x, y, z, state: 'here', back: 0 }; });
      G.trailKeys = { get carried() { return keys.filter(k => k.state === 'carried').length; }, keys,
        use() { const k = keys.find(q => q.state === 'carried'); if (!k) return false; k.state = 'used'; k.back = 6; k.m.visible = false; return true; } };
      let told = false;
      return (dt, t) => { let n = 0; for (const k of keys) {
          if (k.state === 'here') { k.m.rotation.y = t * 2; k.m.position.y = k.y + Math.sin(t * 2 + k.x) * .12;
            if (P.layer === '' && Math.abs(P.x - k.x) < .9 && Math.abs(P.y + .6 - k.y) < 1.3) { k.state = 'carried'; Sound.chime(); c.burst(k.x, k.y, k.z, ['#ffd23f', '#ffffff'], 12, 1.6);
              c.say(told ? '🔑 Another golden key!' : '🔑 A golden key! Take it to a treasure chest!', true); told = true; c.disc('trailkey', '🔑 A golden key!'); } }
          else if (k.state === 'carried') { k.m.visible = true; k.m.position.set(P.x - .3 + n * .35, P.y + 2.4 + Math.sin(t * 3 + n) * .08, P.z || 0); k.m.rotation.y = t * 2; n++; }
          else if (k.state === 'used' && (k.back -= dt) <= 0) { k.state = 'here'; k.m.visible = true; k.m.position.set(k.x, k.y, k.z); } } }; },
    // three treasure chests: tap to open, a surprise pops out
    () => { const toys = ['🧸', '🎈', '🍭', '👑', '🦄', '🌟', '🎁', '🐣', '🪀', '🍓'];
      return [500, 512, 524].map(x => { const g = new THREE.Group(); g.position.set(x, 0, -2.2); c.add(g);
        const box = new THREE.Mesh(W.rbox(1.4, .8, .9, .12), mat('#b5651d', { r: .6 })); box.position.y = .4; box.castShadow = true; g.add(box);
        const band = new THREE.Mesh(W.rbox(1.45, .14, .95, .05), mat('#ffd23f', { r: .3, m: .6 })); band.position.y = .55; g.add(band);
        const lid = new THREE.Group(); lid.position.set(0, .8, -.45); g.add(lid); const lm = new THREE.Mesh(W.rbox(1.4, .3, .9, .12), mat('#c87a2a', { r: .6 })); lm.position.set(0, .15, .45); lm.castShadow = true; lid.add(lm);
        let open = 0, want = 0, prize = null, pt = 0;
        c.tap(g, () => { if (want) return; if (G.trailKeys && !G.trailKeys.use()) { Sound.tone(220, .15, 'triangle', .05, 1.2); c.say('🔑 Locked! Find a golden key: on the lookout rocks, on the bridge, in the crystal cave!', true); return; } want = 1; Sound.chime(); if (G.trailKeys) c.say('🔑 Click! The key opens the chest!'); X.chests++; c.disc('chest', '🎁 A treasure chest! What is inside?'); const e = pick(toys); prize = physicalToy(e, .01); prize.position.set(0, .9, 0); g.add(prize); pt = 0; c.say(`${e} A surprise!`); c.burst(x, 1.4, -2.2, ['#ffd23f', '#fff', '#ff9fd8'], 18, 3); api.saveSoon(); }, x);
        return (dt) => { open += ((want ? 1 : 0) - open) * Math.min(1, dt * 6); lid.rotation.x = -open * 1.9; if (prize) { pt += dt; prize.position.y = .9 + Math.min(1, pt) * 1.2; prize.scale.setScalar(Math.min(1, pt * 2) * 1.1); if (pt > 4) { g.remove(prize); prize = null; want = 0; } } };
      }).reduce((a, f) => (dt => { a && a(dt); f(dt); })); },
    // a crystal cave: walk through, tap the crystals to make them glow
    () => { // (a back wall and an overhanging roof: the camera can still see you inside)
      // (gfx) the cave is ONE matte shaded mesh (it was 4 plain boxes and 8 separate stalactites): the same wall, roof and side
      // walls, built of big rough-cut stones in three purples with dark feet, paler roof slabs, and stalactites with pale tips
      c.shaded((put, b) => { const ROCK = ['#6a5a7a', '#75648a', '#5f506f'], o = { r: .16, side: .78, under: .5 };
        [[2.6, 3.4, 2.2, 3, 2.8], [3.6, 2.4, 3.2, 2.2, 2.6], [2.2, 3, 3.6, 2.8, 2.4]].forEach((row, j) => { let x = 532; row.forEach((w, i) => { put(x + w / 2, j * 1.4, -4.4, w, 1.4, 1.2, ROCK[(i + j * 2) % 3], { ...o, ao: j ? .08 : .34 }); x += w; }); });
        [3.2, 3.9, 3.3, 3.6].forEach((w, i, a) => { const x = 532 + a.slice(0, i).reduce((n, v) => n + v, 0); put(x + w / 2, 3.7, -2.6, w, .7, 3.6, i % 2 ? '#86739a' : '#7d6a8f', { ...o, r: .14, topCol: '#a495b8', ao: 0 }); });
        for (const x of [532.5, 545.5]) [[0, 2], [2, 1.8]].forEach(([y, h], k) => put(x, y, -2.8, 1, h, 2.4, ROCK[k + (x > 540 ? 1 : 0)], { ...o, ao: k ? .08 : .34 }));
        const tip = new THREE.Color('#c9bfe0'), root = new THREE.Color('#7a6a8c');
        for (let x = 533.5; x < 545; x += 1.6) { const h = .8 + (x % 3) * .2, cg = new THREE.ConeGeometry(.22, h, 8); b.put(cg, x, 3.3, -1.4 - (x % 2), (px, py, pz, nx, ny, nz, out) => out.copy(root).lerp(tip, Math.min(1, Math.max(0, (3.7 - py) / h))), 1, [Math.PI, 0, 0]); cg.dispose(); }
      }, true, true);
      const crystals = [534, 536.5, 539, 541.5, 544].map((x, i) => { const m = mat(RB[i + 2], { r: .2, em: RB[i + 2], ei: .05 }).clone(); const cr = new THREE.Mesh(new THREE.OctahedronGeometry(.45, 0), m); cr.scale.y = 1.8; cr.position.set(x, 1.1 + (i % 2) * .5, -2.4); c.add(cr); return { cr, m, on: false, x }; });
      for (const k of crystals) c.tap(k.cr, () => { k.on = !k.on; k.m.emissiveIntensity = k.on ? 1.6 : .05; Sound.withMusic(() => Sound.tone(NOTE[crystals.indexOf(k) + 2] * 2, .5, 'sine', .05, 1)); c.burst(k.x, 1.5, -2.2, [k.m.color.getStyle(), '#fff'], 8, 2);
        if (crystals.every(q => q.on)) { c.disc('cave', '✨ The whole cave is glowing!'); c.say('✨ The whole cave is glowing! You lit every crystal!'); } else c.say(k.on ? '💎 Glow!' : '💤 Sleepy crystal.'); }, k.x);
      return (dt, t) => { for (const k of crystals) k.cr.rotation.y = t * .6 + k.x; if (P.layer === '' && P.x > 533 && P.x < 545) c.disc('cavewalk', '🪨 A secret crystal cave! Tap the crystals!'); }; },
    // (build 40) Clover the mountain goat waits on the trail (the only neighbourhood without a pal)
    () => { const pal = palAtHome(c, 'goat'); return (dt, t) => { pal && pal(dt, t); }; },
  ];

  // =================== 🧸 TOY TOWN ===================
  builders.toytown = c => [
    ...familyParts(c, 'toytown'),
    () => lifeHere(c, [['chalkgreen', 587, -4.2]]), // The daughter's green chalk creature: a resident who plays copycat.
    () => palAtHome(c, 'robot'), // (build 32) Bolt the toy robot waits here
    () => tunnelMouth(c, 612.4, -3.4, 'woods') /* (build 62: centred in the gap between the houses at 606 and 619) */, // (build 32) a secret tunnel to the Whispering Woods
    // toy houses behind
    () => { const list = []; for (let i = 0; i < 9; i++) list.push([554 + i * 13, -8.5, 5, 4 + (i % 3), 4, ['#ffd9e6', '#ffe9b8', '#cfe9ff', '#d9f5d0', '#e8dcff', '#ffe0c8'][i % 6], RB[(i + 3) % 8]]); c.add(toyHouses(list)); /* (build 53: real little houses, all nine in one mesh) */
      let puff = 0; return dt => { if (Math.abs(P.x - 608) > 75) return; puff -= dt; if (puff < 0) { puff = .5; const i = Math.floor(Math.random() * 9), x = 554 + i * 13 + (i % 2 ? 1 : -1) * 1.4; c.burst(x, 4 + (i % 3) + 3.3, -9, ['#ffffff', '#e6e6ee'], 1, .5); } }; }, // (a little smoke from the chimneys)
    // a musical floor: every tile plays a note
    () => { const tiles = NOTE.map((f, i) => { const m = mat(RB[i], { r: .3, em: RB[i], ei: .05 }).clone(); const t = new THREE.Mesh(W.rbox(1.9, .08, 3, .04), m); t.position.set(557 + i * 2, .04, 0); t.receiveShadow = true; c.add(t); return { m, x: 557 + i * 2 }; });
      let last = -1; return dt => { for (const k of tiles) k.m.emissiveIntensity = Math.max(.05, k.m.emissiveIntensity - dt * 2.5);
        const i = P.layer === '' && P.y < .4 ? Math.floor((P.x - 556) / 2) : -1;
        if (i >= 0 && i < 8 && i !== last) { Sound.withMusic(() => Sound.tone(NOTE[i], .4, 'triangle', .07, 1)); tiles[i].m.emissiveIntensity = 1.4; c.burst(tiles[i].x, .3, 0, [RB[i], '#fff'], 4, 1.2); c.disc('musicfloor', '🎵 A musical floor! Every step plays a note!'); }
        last = i >= 0 && i < 8 ? i : -1; }; },
    // the block tower (build 186, hands-on): a block swings on the crane hook; she taps the button (or the block) when it is over
    //  the tower; a good drop stacks, a miss just tumbles off ("try again", no losing); seven blocks: a cheer, then CRASH!
    () => { c.block(582, 0, -2.2, 3, .2, 3, '#ffffff', { r: .1 }); const btn = c.cyl(578.6, 0, -1.55, .45, .5, .5, '#ff4f9a', { m: { em: '#ff4f9a', ei: .3 } });
      const blocks = [], hook = new THREE.Group(), HY = 9, SW = 1.9; hook.userData.dynamic = true; c.add(hook);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1, 6), mat('#5a4a3a')); cord.position.y = HY + 3.2; cord.scale.y = 5.6; hook.add(cord);
      let next = null, ph = 0, tumble = 0, topX = 582, misses = 0, best = 0;
      const load = () => { next = new THREE.Mesh(W.rbox(1.4, .7, 1.4, .12), mat(RB[blocks.length % 8], { r: .4 })); next.position.set(0, HY, 0); hook.add(next); };
      const drop = () => { if (tumble || !next) return; const x = hook.position.x, b = next; hook.remove(b); next = null; b.castShadow = true; b.position.set(x, HY, -2.2);
        const on = !blocks.length || Math.abs(x - topX) < .95; b.userData = { vy: 0, on, top: .2 + blocks.length * .7, vx: on ? 0 : Math.sign(x - topX) * 1.5, t: 0 }; c.add(b);
        if (on) { blocks.push(b); topX = x; } else { falling.push(b); misses++; } Sound.click(); c.disc('tower', '🧱 Drop the block when it is over the tower!'); setTimeout(() => { if (!tumble && !next) load(); }, 500); };
      const falling = []; load();
      c.tap(btn, drop, 578.6, { icon: '🧱', label: 'Block tower', action: 'Drop!', disc: 'tower' });
      G.toyTower = { get hookX() { return hook.position.x; }, get topX() { return topX; }, get n() { return blocks.length; }, get misses() { return misses; }, get best() { return best; }, get ready() { return !!next && !tumble; }, drop };
      return (dt, t) => { dt = Math.min(dt, .1); const near = Math.abs(P.x - 582) < 40; hook.visible = near;
        ph += dt * (1.1 + blocks.length * .06); hook.position.set(582 + Math.sin(ph) * SW, 0, -2.2);
        for (const b of blocks) { const u = b.userData; if (tumble) { b.position.x += u.vx * dt; b.position.y = Math.max(.35, b.position.y + u.vy * dt); u.vy -= 20 * dt; b.rotation.z += u.vx * dt * .5; continue; }
          if (b.position.y > u.top + .35) { u.vy -= 25 * dt; b.position.y = Math.max(u.top + .35, b.position.y + u.vy * dt);
            if (b.position.y <= u.top + .35) { const n = blocks.indexOf(b) + 1; Sound.tone(300 + n * 40, .1, 'sine', .06, .8); best = Math.max(best, n);
              if (n >= 7) { tumble = 1; c.say('🧱 SEVEN blocks! What a tall tower! Wobble wobble... CRASH!'); c.burst(topX, 5.5, -2.2, RB, 20, 3); for (const q of blocks) { q.userData.vx = (Math.random() - .5) * 6; q.userData.vy = 4 + Math.random() * 4; } Sound.giggle(); c.disc('towercrash'); }
              else c.say(n === 1 ? '🧱 Plonk! Now drop the next one on top!' : `🧱 ${NUM[n] || n} blocks! Wait for it to swing over the tower...`); } }
          else b.rotation.z = Math.sin(t * 3 + blocks.indexOf(b)) * .02 * blocks.length; }
        for (let i = falling.length - 1; i >= 0; i--) { const b = falling[i], u = b.userData; u.t += dt; u.vy -= 25 * dt; b.position.x += u.vx * dt; b.position.y = Math.max(.35, b.position.y + u.vy * dt); b.rotation.z -= u.vx * dt;
          if (b.position.y <= .35 && !u.said) { u.said = 1; Sound.boing(); c.say('🧱 Whoops! It missed the tower. Tap when the block is right over it!'); }
          if (u.t > 2.2) { c.remove(b); falling.splice(i, 1); } }
        if (tumble && (tumble += dt) > 3.5) { for (const b of blocks) c.remove(b); blocks.length = 0; tumble = 0; topX = 582; if (!next) load(); } }; },
    // the bounce park: three trampolines, the last one is super bouncy (a gem floats up high)
    () => { for (const [x, b] of [[592, 11], [597, 12.5], [602, 14]]) { c.cyl(x, 0, 0, .95, 1.05, .35, '#2fa8ff'); c.cyl(x, .35, 0, .85, .85, .06, '#9fe6ff', { m: { em: '#2fa8ff', ei: .3 } }); c.plat(x - .95, x + .95, .41, { pad: true, step: true, bounce: b, onLand: () => c.disc('bouncepark', '🦘 Boing! Bounce from one to the next!') }); } },
    // (build 161, every activity hands-on) THE BALL CANNON: she aims it herself. Standing by it, ▲ ▼ tilt the barrel up and
    //  down, and a dotted line shows where the ball will fly; tap the cannon (or 🐾) to fire. Through the hoop: SWISH! A miss
    //  bounces off the backboard or the ground (try again). Three swishes: a cheer.
    () => { const CX = 616, can = new THREE.Group(); can.position.set(CX, 0, -2); c.add(can); const piv = new THREE.Group(); piv.position.y = 1; can.add(piv); const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 1.6, 20), mat('#5b6cff', { r: .4 })); barrel.position.y = .4; barrel.castShadow = true; piv.add(barrel); for (const s2 of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .2, 20), mat('#ffd23f')); wh.rotation.x = Math.PI / 2; wh.position.set(0, .45, s2 * .45); can.add(wh); }
      const HX = 624.4, HY = 3.5; c.cyl(625, 0, -2, .1, .1, 3.6, '#ffffff'); const ring = new THREE.Mesh(new THREE.TorusGeometry(.6, .07, 10, 30), mat('#ff4f9a')); ring.rotation.x = Math.PI / 2; ring.position.set(HX, HY, -2); c.add(ring); c.block(625.15, 3.4, -2, .1, 1.4, 1.6, '#ffffff', { r: .05 });
      const V = 10.96, GR = 12; let ang = .7, swish = 0; const balls = [];
      const dotM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 }), dotG = new THREE.SphereGeometry(.07, 8, 6), dots = []; for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(dotG, dotM); d.visible = false; d.userData.dynamic = true; c.add(d); dots.push(d); }
      const tip = () => [CX + Math.cos(ang) * .8, 1 + Math.sin(ang) * .8];
      const fire = () => { const [x0, y0] = tip(); const b = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), mat(pick(RB))); b.position.set(x0, y0, -2); b.userData = { t: 0, vx: V * Math.cos(ang), vy: V * Math.sin(ang), done: false, a: ang }; c.add(b); balls.push(b); Sound.boing(); c.disc('cannon', '🏀 Aim the cannon with ▲ ▼ and fire it into the hoop!'); };
      c.tap(can, fire, CX, { icon: '🏀', label: 'Ball cannon', action: 'Fire!', disc: 'cannon' });
      return (dt, t) => { dt = Math.min(dt, .1); const near = P.layer === '' && !P.ride && Math.abs(P.x - CX) < 3;
        if (near && api.stick) { const st = api.stick(); if (Math.abs(st.y) > .3) ang = Math.max(.35, Math.min(1.35, ang + Math.sign(st.y) * dt * .5)); }
        piv.rotation.z = -(Math.PI / 2 - ang);
        // the dotted aim line (where the ball will fly)
        const [x0, y0] = tip(); for (const [i, d] of dots.entries()) { const tt = (i + 1) * .09, x = x0 + V * Math.cos(ang) * tt, y = y0 + V * Math.sin(ang) * tt - GR * tt * tt / 2; d.visible = near && y > 0 && x < 625; d.position.set(x, y, -2); }
        for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i], u = b.userData; u.t += dt; const px = b.position.x, py = b.position.y; u.vy -= GR * dt; b.position.x += u.vx * dt; b.position.y += u.vy * dt;
          if (!u.done && px < HX && b.position.x >= HX && u.vy < 0) { const y = py + (b.position.y - py) * (HX - px) / (b.position.x - px); if (Math.abs(y - HY) < .5) { u.done = true; u.vx *= .15; swish++; Sound.chime(); c.burst(HX, HY, -2, ['#ffd23f', '#fff'], 14, 2.5);
            c.say(swish === 3 ? '🏀 SWISH! Three baskets! You are a super shooter!' : swish % 5 === 0 ? `🏀 Swish! ${swish} baskets!` : '🏀 Swish!'); if (swish === 3) c.disc('cannon3'); } }
          if (b.position.x > 625 && b.position.y > 2.7 && b.position.y < 4.1 && u.vx > 0) { u.vx = -u.vx * .4; Sound.click(); if (!u.done) { u.done = true; c.say(u.a < .88 ? '🏀 Bonk! Off the board. A little higher with ▲!' : '🏀 Bonk! Off the board. A little lower with ▼!'); } }
          if (b.position.y < .28) { b.position.y = .28; u.vy = Math.abs(u.vy) * .45; u.vx *= .7; if (!u.done) { u.done = true; c.say(u.a < .88 ? '🏀 Too low! Aim a little higher with ▲!' : '🏀 Too high! Aim a little lower with ▼!'); } } /* (the ball reaches the hoop's height only around the middle of the barrel's swing: below it, higher; above it, lower) */
          if (u.t > 3) { c.remove(b); balls.splice(i, 1); } } }; },
    // (build 43) A REAL SEESAW: stand on either end and it rocks you up and down (a teddy friend rides the other end).
    // Press JUMP as your end rises for a super bounce. A gem floats above the high end.
    () => { const SZ = -1.5; /* (build 120: behind the path, so she walks past it instead of through the plank; on it, she steps back onto it) */ c.cyl(638, 0, SZ, .25, .35, .7, '#ff9a2e'); const pivot = new THREE.Group(); pivot.position.set(638, .8, SZ); c.add(pivot);
      const plank = new THREE.Mesh(W.rbox(6, .18, 1.2, .08), mat('#ffc21c', { r: .5 })); plank.castShadow = true; pivot.add(plank);
      for (const s2 of [-1, 1]) { const seat = new THREE.Mesh(W.rbox(.7, .12, 1.1, .05), mat('#ff4f9a', { r: .5 })); seat.position.set(s2 * 2.6, .15, 0); pivot.add(seat); const hd = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .7, 8), mat('#ffffff')); hd.position.set(s2 * 2.2, .45, 0); pivot.add(hd); }
      const teddy = c.toy('🧸', 1, 0, 0, 0); let ph = 0, on = 0, side = 0, rides = 0;
      const endY = (sd, a) => .8 + .24 + Math.sin(a) * 2.6 * sd; // (height of the seat at side sd: -1 left, 1 right; a positive tilt lifts the right end)
      return dt => {
        const near = P.layer === '' && !P.ride && Math.abs(P.x - 638) > .6 && Math.abs(P.x - 638) < 3.2 && P.z > SZ - .6 && P.z < .8;
        const sd = Math.sign(P.x - 638), a0 = pivot.rotation.z;
        if (!on && near && P.vy <= 0 && P.y <= endY(sd, a0) + .35 && Math.abs(a0 + sd * .34) < .06) { on = 1; side = sd; rides++; ph = side < 0 ? Math.PI / 2 : -Math.PI / 2; /* (starts from the low end, where you stepped on) */ c.disc('seesaw', '🎢 Up and down on the seesaw! Jump at the top for a big bounce!'); Sound.boing(); }
        if (on) { if (!near || Math.sign(P.x - 638) !== side || P.vy > .5) { on = 0; P.groundZ = 0; if (P.vy > .5 && Math.sin(pivot.rotation.z) * side > .2) { P.vy += 5; Sound.whoosh ? Sound.whoosh() : Sound.boing(); c.say('🚀 Super bounce!'); } }
          else { ph += dt * 2.6; pivot.rotation.z = Math.sin(ph) * .34; P.y = endY(side, pivot.rotation.z); P.groundZ = SZ; P.vy = 0; P.grounded = true; P.jumps = 0; if (Math.abs(Math.cos(ph)) > .99 && Math.sin(pivot.rotation.z) * side < 0) Sound.tone(300, .05, 'triangle', .03, 1); } }
        else { const want = near ? -sd * .34 : 0; pivot.rotation.z += (want - pivot.rotation.z) * Math.min(1, dt * 4); } // (the near end dips down to the ground so you can step on)
        const tx = 638 - (on ? side : 1) * 2.6 * Math.cos(pivot.rotation.z); teddy.position.set(tx, .8 + .7 + Math.sin(pivot.rotation.z) * 2.6 * -(on ? side : 1), SZ); }; },
    // (build 119) THE PAPER-PLANE GLIDER: climb the giant toy blocks at the end of Toy Town, hop on the big paper plane and
    //  glide back over the town. ▲ pulls up (slower), ▼ dives (faster), nothing held = a gentle glide down; catch the stars at
    //  different heights; land anywhere soft (the musical floor plays you in), or JUMP to hop off and float down.
    () => { const b = makeBatch(), bx = new THREE.BoxGeometry(1, 1, 1), STEPS = [[664.6, 667.8, 1.2], [661.4, 664.6, 2.4], [658.2, 661.4, 3.6], [655, 658.2, 4.8]]; /* (3.2 m wide, like the lookout rocks: easy hops) */
      STEPS.forEach(([a, z2, y], i) => { b.put(bx, (a + z2) / 2, y / 2, -1.9, RB[(i * 2 + 1) % 8], [z2 - a, y, 1.6]); b.put(bx, (a + z2) / 2, y - .02, -1.09, '#ffffff', [z2 - a - .2, .06, .06]); });  // the toy-block stairs (build 124: just behind her path, so she walks in front of them, never through them; she steps back onto each block as she hops up)
      c.add(b.mesh(shinyMat())); for (const [a, z2, y] of STEPS) c.plat(a, z2, y, { z: -1.8 });
      const PL = (() => { const pb = makeBatch(), cn = new THREE.ConeGeometry(1, 1, 4); pb.put(bx, -.1, 0, 0, '#ffffff', [2.6, .14, .3]); pb.put(cn, 1.55, 0, 0, '#ffffff', [.22, .7, .16], [0, 0, -Math.PI / 2]); /* (a paper plane: a long body, a pointed nose, V wings, a pink tail) */
        for (const k of [-1, 1]) { pb.put(bx, -.15, .18, k * .75, '#f4faff', [2.3, .04, 1.3], [k * .32, 0, 0]); pb.put(bx, -.15, .21, k * 1.05, '#5aa8ff', [2, .045, .16], [k * .32, 0, 0]); }
        pb.put(bx, -1.2, .32, 0, '#ff9fc8', [.5, .5, .05]); return pb.mesh(shinyMat()); })();
      const plane = new THREE.Group(); plane.add(PL); PL.rotation.y = Math.PI; plane.userData.dynamic = true; c.add(plane); const home = () => { plane.position.set(656.4, 4.95, -1.8); plane.rotation.set(0, 0, 0); }; home();
      const starG = new THREE.OctahedronGeometry(.32, 0), stars = [[638, 7.6], [626, 4.4], [612, 8.2], [598, 5], [586, 3], [574, 6.4]].map(([x, y]) => { const sb = makeBatch(); sb.put(starG, 0, 0, 0, '#ffd23f', [1, 1.3, 1]); const m = sb.mesh(shinyMat()); m.userData.dynamic = true; m.position.set(x, y, -1.1); c.add(m); return { m, got: false }; });
      let R = null, floatDown = false; const pull = makePull({ farX: 14, farY: 3.5, speed: 1.3, dir: -1 }), spot = (q, p) => { if (q.got) return false; p.x = q.m.position.x; p.y = q.m.position.y - .7; };
      const start = () => { if (P.layer !== '' || P.ride || Math.abs(P.x - 656.6) > 2.2 || P.y < 4.5) { if (!P.ride) c.say('🧱 Climb up the giant toy blocks, then hop on the paper plane!'); return; }
        c.disc('glider', '✈️ The paper plane! Climb the toy blocks and fly over Toy Town!'); c.say('✈️ Wheee! ▲ to fly up, ▼ to dive, catch the stars, the flag to hop off!'); Sound.whoosh && Sound.whoosh();
        R = { type: 'glider', t: 0, noExit: true, stick: true, x: 656.4, y: 6.2, v: 3.5, n: 0 }; R.getOff = () => { if (R) R.hop = true; }; P.ride = R; P.vx = P.vy = 0; for (const q of stars) { q.got = false; q.m.visible = true; } };
      c.tap(plane, start, 656.6, { y: 4.8, icon: '✈️', label: 'Paper plane', action: 'Fly!', disc: 'glider' });
      return (dt, t) => { for (const q of stars) if (!q.got) q.m.rotation.y = t * 2;
        if (floatDown) { if (P.ride || P.grounded || P.layer !== '') floatDown = false; else P.vy = Math.max(P.vy, -3); }
        if (!R) return; if (P.ride !== R) { R = null; home(); return; }
        const st = api.stick ? api.stick() : { x: 0, y: 0 }; dt = Math.min(dt, .1); R.t += dt; const up = st.y > .3, dn = st.y < -.3;
        R.v += ((up ? 3.6 : dn ? 9 : 6) - R.v) * Math.min(1, dt * 1.5); const vy = up ? 1.6 : dn ? -3.4 : -.9;               // (▲ climbs and slows, ▼ dives and speeds up)
        R.x -= R.v * dt; R.y = Math.min(11, R.y + (vy + pull(stars, spot, R.x, R.y, 0, st.y, dt).y) * dt); const pitch = up ? -.25 : dn ? .3 : .06;
        plane.position.set(R.x, R.y, -1.8); plane.rotation.z += (pitch - plane.rotation.z) * Math.min(1, dt * 4); plane.rotation.x = Math.sin(R.t * 2) * .06;
        P.x = R.x; P.y = R.y + .1; P.z = -1.8; P.facing = -1; P.vx = -R.v;
        if (Math.random() < dt * 8) c.burst(R.x + 1.3, R.y, -1.1, ['#ffffff', '#cfefff'], 1, .6);
        for (const q of stars) if (!q.got && Math.abs(q.m.position.x - R.x) < 1.2 && Math.abs(q.m.position.y - (R.y + .7)) < 1.5) { q.got = true; q.m.visible = false; R.n++; Sound.tone(520 + R.n * 70, .15, 'sine', .07, 1.5); c.burst(q.m.position.x, q.m.position.y, -1.1, ['#ffd23f', '#ffffff'], 10, 1.6); }
        const landed = R.y <= .35 || R.x < 557;
        if (landed || R.hop) { const r = R; R = null; P.ride = null; P.z = 0; home();
          if (r.hop) { P.vy = 0; P.grounded = false; floatDown = true; c.say('🪂 You hopped off! Float down gently...'); }
          else { P.y = Math.max(0, r.y); P.vy = 0; P.grounded = P.y < .4; if (!P.grounded) floatDown = true; c.burst(P.x, .8, 0, RB, 16, 2.2); Sound.boing(); c.say(r.n === 6 ? '🌟 WOW! All six stars on the paper plane!' : `✈️ What a flight! You caught ${NUM[r.n] || r.n} star${r.n === 1 ? '' : 's'}! Fly again from the toy blocks!`); if (r.n === 6) c.disc('gliderstars', '🌟 Catch all six stars on the paper plane!'); } } }; },
    // catch the balloons floating up from the basket
    () => { c.cyl(651.5, 0, -2.4, .9, .7, .8, '#c87a2a', { r: .8 }); /* (build 64: in the gap between the houses; at 656 the balloons rose up a house wall) */ const list = []; const spawn = b => { b.position.set(650 + Math.random() * 3, .8, -2.4 + Math.random() * .8); b.rotation.z = 0; b.userData.v = .8 + Math.random() * .6; };
      for (let i = 0; i < 6; i++) { const b = physicalToy('🎈', 1); spawn(b); b.position.y = Math.random() * 8; c.add(b); list.push(b); c.tap(b, () => { if (b.userData.pop) return; b.userData.pop = 1; Sound.pop ? Sound.pop() : Sound.click(); X.balloons++; c.burst(b.position.x, b.position.y, b.position.z, RB, 10, 2.5); c.disc('balloons', '🎈 Pop! Catch the balloons as they float up!'); if (X.balloons % 10 === 0) c.say(`🎈 ${X.balloons} balloons caught!`); setTimeout(() => { b.userData.pop = 0; spawn(b); }, 400); b.position.y = -20; api.saveSoon(); }); }
      return dt => { for (const b of list) { if (b.userData.pop) continue; b.position.y += b.userData.v * dt; b.position.x += Math.sin(b.position.y * 1.3) * dt * .3; if (b.position.y > 10) spawn(b); } }; },
    // (stage 5) toy-box spill, giant balls and spinning tops along the path
    () => { G.toyTownDetail = buildToyTownDetail({ add: c.add }); },
  ];

  // =================== 🔬 LAB GARDENS ===================
  builders.labgarden = c => [
    ...familyParts(c, 'labgarden'),
    () => lifeHere(c, [['drawingscribble', 754, -3.6]]),
    () => { const flowers = [-1, 0, 1].map(dx => c.toy('🌷', .7, 676 + dx * .7, .55, -2)); let grown; flowers.forEach(f => { f.visible = false; });
      return () => { const events = world.adventures?.events || []; const next = (events.includes('learn_count') && events.includes('learn_plant')) || world.adventures?.completed?.includes('science') === true; if (next === grown) return; grown = next; flowers.forEach(f => { f.visible = grown; }); };
    },
    () => palAtHome(c, 'frog'), // (build 32) Hoppy the frog waits by the pond
    // greenhouse domes behind: raised onto the drum walls and ribs the detail builder adds (stage 9), and now
    // really glazed, so the raised beds and tall planting inside are visible through the panes
    () => { const pane = new THREE.MeshPhysicalMaterial({ color: '#eafcff', roughness: .05, metalness: 0, transparent: true, opacity: .26, clearcoat: 1, clearcoatRoughness: .08, side: THREE.DoubleSide, depthWrite: false });
      for (const x of [682, 724, 766]) { const d = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), pane); d.position.set(x, .92, -11); d.scale.y = .8; d.renderOrder = 3; c.add(d);
        /* (build 157, the family's request) GO INTO THE GREENHOUSE: its door (🐾, or tap the door or the glass) takes her into the greenhouse room (rooms.js) */ const goIn = () => { if (P.ride || P.layer !== '') return; rooms.enter('greenhouse', x); }; const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.9, .3), new THREE.MeshBasicMaterial({ visible: false })); door.position.set(x, .95, -5.9); c.add(door);
        c.tap(door, goIn, x, { icon: '🚪', label: 'Greenhouse', action: 'Go inside!', hintY: 2.6 }); c.tap(d, goIn); } },
    // (stage 9) planter beds, greenhouse walls/ribs/doors, edging fences and the potting bench
    () => { G.labGardenDetail = buildLabGardenDetail({ add: c.add }); },
    // a colour-changing pond: tap the water, it changes colour, a fish jumps
    () => { const cols = [['blue', '#3b82f6'], ['pink', '#ff7ac8'], ['green', '#3cc45a'], ['purple', '#9b5cf6'], ['orange', '#ff9a1f'], ['yellow', '#ffd23f']]; const m = mat('#3b82f6', { r: .15, cc: .6 }).clone();
      const pond = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, .08, 40), m); pond.position.set(676, .03, -3.8); pond.scale.set(.7, 1, .7); /* (build 157, the family's picture: it ran into the greenhouse's front and across its door; now beside it, smaller) */ c.add(pond); const rim = new THREE.Mesh(new THREE.TorusGeometry(3, .25, 10, 40), mat('#b5ab9e', { r: .8 })); rim.rotation.x = Math.PI / 2; rim.position.set(676, .1, -3.8); rim.scale.set(.7, .7, 1); c.add(rim);
      const fish = c.toy('🐟', .9, 676, -1, -3.8); let k = 0, jt = 9;
      c.tap(pond, () => { k = (k + 1) % cols.length; m.color.set(cols[k][1]); c.say(`🎨 The pond is ${cols[k][0]}!`); jt = 0; Sound.tone(500 + k * 60, .3, 'sine', .05, 1.3); c.burst(676, .4, -3.8, [cols[k][1], '#fff'], 12, 2); c.disc('pond', '🎨 A magic pond! Tap it to change its colour!'); }, 676);
      return dt => { jt += dt; const j = Math.min(1, jt / 1.2); fish.position.set(675 + j * 2, j < 1 ? Math.sin(j * Math.PI) * 1.6 : -1, -3.8); }; },
    // the bubble fountain (build 184: POP THE BUBBLES: each tap blows ten bubbles that drift slowly over the path; she runs and
    //  jumps into them to pop them (a pop and a sparkle each); ten pops: "Pop pop pop! You popped ten bubbles!" and a party)
    () => { c.cyl(698, 0, -2.2, .8, 1, .7, '#9fe6ff'); const sp = c.cyl(698, .7, -2.2, .15, .2, 1, '#ffffff'); const bubbles = []; let pops = 0; const F = { get pops() { return pops; }, get n() { return bubbles.length; }, bubbles }; G.labBubbles = F;
      c.tap(sp.parent ? sp : sp, () => { for (let i = 0; i < 10; i++) { const b = c.toy('🫧', .5 + Math.random() * .5, 698, 1.8, -2.2); b.userData = { vx: (Math.random() - .5) * 1.6, vy: .3 + Math.random() * .4, t: 0, ph: Math.random() * 6 }; bubbles.push(b); } Sound.whoosh ? Sound.whoosh() : Sound.click(); c.say('🫧 Bubbles! Jump and pop them!'); c.disc('fountain', '🫧 The bubble fountain! Tap it for bubbles!'); }, 698);
      return (dt, t) => { for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i], u = b.userData; u.t += dt; b.position.x += (u.vx + Math.sin(t * 1.3 + u.ph) * .3) * dt; b.position.y = Math.min(b.position.y + u.vy * dt, 4.2 + Math.sin(t + u.ph) * .3); b.position.z += (-.2 - b.position.z) * Math.min(1, dt * .6);
          if (P.layer === '' && Math.abs(P.x - b.position.x) < .9 && Math.abs(P.y + 1 - b.position.y) < 1.3 && Math.abs(b.position.z) < 1) { c.burst(b.position.x, b.position.y, b.position.z, ['#ffffff', '#bfefff', '#ffd6f0'], 8, 1.3); Sound.pop ? Sound.pop() : Sound.tone(900, .06, 'sine', .05, 1.4); c.remove(b); bubbles.splice(i, 1); pops++;
            if (pops === 10) { c.say('🫧 Pop pop pop! You popped ten bubbles!', true); c.disc('bubblepop', '🫧 Bubble popper!'); c.burst(P.x, P.y + 2, 0, ['#9fe6ff', '#ffd6f0', '#ffffff', '#ffd23f'], 24, 2.2); } continue; }
          if (u.t > 14) { c.remove(b); bubbles.splice(i, 1); } } }; },
    // light and shadow: tap the lamp and a new shadow animal appears on the wall
    () => { c.block(712, 0, -4.55, 6.5, 4.6, .2, '#a15cff', { r: .12 }); c.block(712, .2, -4.4, 6, 4.2, .3, '#fffaf0', { r: .1 }); /* (build 64: a purple frame) */ const lamp = new THREE.Group(); lamp.position.set(709, 0, -1.4); c.add(lamp); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.2, 10), mat('#5b6cff')); pole.position.y = 1.1; lamp.add(pole); const head = new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 12), mat('#fff6b0', { em: '#ffe36e', ei: 1 })); head.position.y = 2.3; lamp.add(head);
      const animals = [['🐰', 'bunny'], ['🐦', 'bird'], ['🐶', 'dog'], ['🦋', 'butterfly'], ['🐢', 'turtle'], ['🦖', 'dinosaur']]; let k = 0; const sh = c.sign('🐰', 2.6, 712.4, 2.4, -4.2, true); /* (build 64: a bunny shadow shows from the start: the wall was blank) */
      c.tap(lamp, () => { k = (k + 1) % animals.length; sh.material = emojiMat(animals[k][0], true); sh.visible = true; c.say(`🔦 A ${animals[k][1]} shadow!`); Sound.twinkle(); c.disc('shadow', '🔦 Tap the lamp to make shadow animals!'); }, 709);
      return (dt, t) => { if (sh.visible) sh.position.x = 712.4 + Math.sin(t * 1.5) * .3; }; },
    // (build 45) THE SPACE ROCKET on its launch pad: tap it (or PAW) and pick a planet to fly to
    () => { const X = 693, RZ = -4.2, /* (build 48: it stood on top of the bubble fountain at 698, so PAW there blew bubbles instead) (build 64: 686 → 693 and further back: its pad sat on the colour pond and on the path) */ pad = c.cyl(X, 0, RZ, 2.2, 2.4, .35, '#9a9aa6', { r: .6, m: .3 }); const rk = new THREE.Group(); rk.position.set(X, .35, RZ); c.add(rk);
      // (build 49) the same smooth rocket as on the planets: a curved hull, swept fins, a framed window, an engine bell.
      // It is merged into ONE mesh with painted colours (one draw call instead of seven).
      { const b = makeBatch(); for (const [g2, c2, x, y, z, s3, rot] of rocketParts()) b.put(g2, x, y - .42, z, c2, s3, rot); const hull = b.mesh(shinyMat()); hull.castShadow = true; rk.add(hull); }
      const win = new THREE.Mesh(rocketGlass(), mat('#9fe6ff', { em: '#9fe6ff', ei: .5 })); win.position.set(0, 3.18, .72); win.scale.z = .6; rk.add(win);
      for (const s2 of [-1, 1]) c.cyl(X + s2 * 2.6, 0, RZ, .12, .12, 4, '#ff9a2e');
      api.registerRocket && api.registerRocket('earth', rk, win, X, '', .35);
      c.tap(rk, () => api.rocket && api.rocket(), X, { icon: '🚀', label: 'Space rocket', action: 'Get in the rocket', disc: 'rocketmenu' }); c.tap(pad, () => api.rocket && api.rocket());
      return (dt, t) => { win.material.emissiveIntensity = .4 + Math.sin(t * 3) * .2; }; },
    // the rocket: press the big button
    () => { const rk = new THREE.Group(); rk.position.set(730, 0, -2.6); c.add(rk); const body = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 2.6, 24), mat('#ffffff', { r: .3 })); body.position.y = 1.7; body.castShadow = true; rk.add(body); const nose = new THREE.Mesh(new THREE.ConeGeometry(.5, 1, 24), mat('#ff4f9a')); nose.position.y = 3.5; rk.add(nose); for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(W.rbox(.12, .8, .7, .04), mat('#2fa8ff')); const a = i * 2.09; f.position.set(Math.cos(a) * .55, .6, Math.sin(a) * .55); f.rotation.y = -a; rk.add(f); } const win = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 10), mat('#9fe6ff', { em: '#9fe6ff', ei: .5 })); win.position.set(0, 2.2, .45); rk.add(win);
      c.cyl(730, 0, -2.6, 1.2, 1.3, .2, '#9a9a9a'); const btn = c.cyl(727, 0, -1.55, .45, .5, .5, '#ff4f9a', { m: { em: '#ff4f9a', ei: .3 } }); let flying = 0;
      c.tap(btn, () => { if (flying || R) return; flying = .001; Sound.whoosh ? Sound.whoosh() : Sound.boing(); c.say('🚀 3... 2... 1... Blast off!'); c.disc('rocket', '🚀 Press the button to launch the rocket!'); }, 727);
      // (build 142) RIDE THE ROCKET: tap the rocket itself and she climbs on. Each JUMP pumps it (up to three: the more pumps,
      //  the higher it flies); ▲ (or a little wait) launches. Up it goes past three stars, then the parachute opens and she
      //  steers it down with ◀ ▶ to catch two side stars, landing softly; the rocket glides back onto its pad.
      const chute = (() => { const b = makeBatch(); const dome = new THREE.SphereGeometry(1.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); ['#ff4f9a', '#ffd23f', '#2fa8ff'].forEach((col, i) => b.put(new THREE.SphereGeometry(1.8, 6, 8, i * Math.PI * 2 / 3, Math.PI * 2 / 3, 0, Math.PI / 2), 0, 0, 0, col)); dome.dispose();
        const cyl = new THREE.CylinderGeometry(1, 1, 1, 6); for (const a of [0, 1.57, 3.14, 4.71]) b.put(cyl, Math.cos(a) * .9, -1.1, Math.sin(a) * .9, '#ffffff', [.02, 2.3, .02], [Math.sin(a) * .38, 0, -Math.cos(a) * .38]);
        const m = b.mesh(shinyMat()); m.position.y = 6; m.visible = false; rk.add(m); return m; })();
      const RSG = new THREE.OctahedronGeometry(.34, 0), rstars = [[730, 6.5], [730, 11.5], [730, 16.5], [726, 11], [733, 6]].map(([x, y]) => { const sb = makeBatch(); sb.put(RSG, 0, 0, 0, '#ffd23f', [1, 1.3, 1]); const m = sb.mesh(shinyMat()); m.userData.dynamic = true; m.position.set(x, y, -1.6); m.visible = false; c.add(m); return { m, got: false }; });
      const TOPS = [8.5, 13.5, 18.5]; let R = null, floatDown = false;
      const ride = () => { if (flying || P.layer !== '' || P.ride || Math.abs(P.x - 730) > 3 || P.y > 1) return;
        R = { type: 'rocketride', t: 0, noExit: true, stick: true, phase: 'pump', pumps: 0, idle: 0, x: 730, y: 0, vy: 0, n: 0 };
        R.onJump = () => { if (!R) return; if (R.phase === 'pump') { if (R.pumps < 3) { R.pumps++; R.idle = 0; Sound.tone(220 + R.pumps * 110, .2, 'square', .04, 1.5); c.burst(730, .5, -2.2, ['#9fe6ff', '#ffffff'], 6 + R.pumps * 3, 1.5); c.say(['💦 Pump!', '💦 Pump, pump!', '💦 Full power! Here we go...'][R.pumps - 1]); } } }; R.getOff = () => { if (R) R.hop = true; };
        P.ride = R; P.vx = P.vy = 0; for (const q of rstars) { q.got = false; q.m.visible = true; }
        c.disc('rocketride', '🚀 Ride the rocket! Pump it with JUMP, then fly up and float down!'); c.say('🚀 All aboard! Press JUMP to pump it up: the more you pump, the higher you fly! ▲ to launch!'); };
      c.tap(body, ride, 730, { y: 2.4, icon: '🚀', label: 'Rocket ride', action: 'Climb on!', disc: 'rocketride' });
      const old = dt => { if (!flying) return; flying += dt; const t = flying; rk.position.y = t < 3 ? t * t * 3 : t < 7 ? 27 - (t - 3) * 6.7 : 0; if (t < 3 && Math.random() < .6) c.burst(730, rk.position.y, -2.6, ['#ffd23f', '#ff9a2e', '#ffffff'], 2, 1.5); if (t >= 7) { flying = 0; rk.position.y = 0; Sound.boing(); c.say('🚀 The rocket is home again!'); } };
      return (dt, tt) => { old(dt); if (floatDown) { if (P.ride || P.grounded || P.layer !== '') floatDown = false; else P.vy = Math.max(P.vy, -3); } for (const q of rstars) if (!q.got && q.m.visible) q.m.rotation.y = tt * 2;
        if (!R) { if (rk.position.x !== 730 && !flying) { rk.position.x += (730 - rk.position.x) * Math.min(1, dt * 2); if (Math.abs(rk.position.x - 730) < .02) rk.position.x = 730; } return; }
        if (P.ride !== R) { R = null; chute.visible = false; rk.position.y = 0; for (const q of rstars) q.m.visible = false; return; }
        dt = Math.min(dt, .1); R.t += dt; const st = api.stick ? api.stick() : { x: 0, y: 0 };
        if (R.phase === 'pump') { R.idle += dt; if ((R.pumps && (st.y > .3 || R.idle > 2.5)) || (!R.pumps && st.y > .3)) { if (!R.pumps) R.pumps = 1; R.phase = 'up'; R.top = TOPS[R.pumps - 1]; R.vy = Math.sqrt(2 * 14 * R.top); Sound.whoosh ? Sound.whoosh() : Sound.boing(); c.say('🚀 3... 2... 1... Blast off!'); } }
        else if (R.phase === 'up') { R.vy -= 14 * dt; R.y = Math.max(0, R.y + R.vy * dt); if (Math.random() < .7) c.burst(R.x, R.y, -2.6, ['#9fe6ff', '#ffffff', '#ffd23f'], 2, 1.5); if (R.vy <= 0) { R.phase = 'chute'; R.t = 0; chute.visible = true; Sound.chime(); c.say('🪂 The parachute! ◀ ▶ to steer and catch the stars!'); } }
        else { R.x = Math.max(721, Math.min(739, R.x + (st.x > .3 ? 3.2 : st.x < -.3 ? -3.2 : 0) * dt)); R.y = Math.max(0, R.y - 1.6 * dt); chute.rotation.z = (st.x > .3 ? -.12 : st.x < -.3 ? .12 : 0); }
        rk.position.set(R.x, R.y, -2.6); P.x = R.x; P.y = R.y + .2; P.z = -1.75; P.facing = 1; P.vx = 0; P.vy = 0;
        for (const q of rstars) if (!q.got && Math.abs(q.m.position.x - R.x) < 1.2 && Math.abs(q.m.position.y - (R.y + 1.2)) < 1.4) { q.got = true; q.m.visible = false; R.n++; Sound.tone(520 + R.n * 80, .15, 'sine', .07, 1.5); c.burst(q.m.position.x, q.m.position.y, -1.6, ['#ffd23f', '#ffffff'], 10, 1.6); }
        if ((R.phase === 'chute' && R.y <= 0) || R.hop) { const r = R; R = null; P.ride = null; P.z = 0; chute.visible = false; rk.position.y = 0; for (const q of rstars) q.m.visible = false;
          if (r.hop) { P.y = r.y + .2; P.vy = 0; P.grounded = false; floatDown = true; c.say('🪂 You hopped off! Float down gently...'); }
          else { P.y = 0; P.vy = 0; P.grounded = true; Sound.boing(); c.burst(P.x, .8, 0, ['#ffd23f', '#ff4f9a', '#2fa8ff'], 16, 2.2); c.say(r.n === 5 ? '🌟 WOW! All five rocket stars!' : `🚀 What a flight! You caught ${NUM[r.n] || r.n} star${r.n === 1 ? '' : 's'}!`); if (r.n === 5) c.disc('rocketstars', '🌟 Catch all five stars on the rocket ride!'); } } }; },
    // water jets: press the button, fountains splash up
    () => { const jets = [742, 744, 746, 748, 750].map(x => { c.cyl(x, 0, -2.6, .25, .3, .15, '#9a9a9a'); const j = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, 1, 12), mat('#9fe6ff', { r: .1, cc: .6 })); j.position.set(x, 0, -2.6); j.scale.y = .01; c.add(j); return j; });
      const btn = c.cyl(740, 0, -1.55, .45, .5, .5, '#2fa8ff', { m: { em: '#2fa8ff', ei: .3 } }); let on = 0;
      c.tap(btn, () => { on = 4; c.say('💦 Splash! Water fountains!'); Sound.whoosh ? Sound.whoosh() : Sound.click(); c.disc('jets', '💦 Press the blue button for water fountains!'); }, 740);
      return (dt, t) => { on = Math.max(0, on - dt); jets.forEach((j, i) => { const h = on ? 2 + Math.sin(t * 6 + i) * 1.2 : .01; j.scale.y += (h - j.scale.y) * Math.min(1, dt * 8); j.position.y = j.scale.y / 2; if (on && Math.random() < .2) c.burst(742 + i * 2, j.scale.y, -2.6, ['#9fe6ff', '#ffffff'], 1, 1); }); }; },
    // the magnet crane (build 187, hands-on): she drives it. The magnet rides along the arm above her as she walks; a tap (or 🐾)
    //  lowers it onto the thing below: metal (the can, the key, the bell) sticks and is carried, the apple and the teddy do not;
    //  carry a metal thing to the bucket and tap again: CLANG! All three in the bucket: a cheer, and they go back out to play again.
    () => { const AY = 4.4, Z = -3.2, BX = 760.2, HOME = 765.6; c.cyl(758.6, 0, Z, .2, .25, 4.6, '#ffc21c'); c.block(765.3, AY, Z, 13.4, .35, .35, '#ffc21c', { r: .1 });
      const mg = c.toy('🧲', 1.1, HOME, 3.4, Z), rope = c.cyl(HOME, 0, Z, .035, .035, 1, '#5a4a3a'); mg.userData.dynamic = rope.userData.dynamic = true;
      const hang = () => { const bot = mg.position.y + .45, L = Math.max(.05, AY - bot); rope.scale.y = L; rope.position.set(mg.position.x, bot + L / 2, Z); }; hang();
      const noShadow = o => o.traverse(q => { q.castShadow = false; }); /* (small things on the ground: their shadows hardly show, and each one costs a draw call) */ noShadow(c.toy('🪣', 1.4, BX, .55, Z));
      const items = [['🥫', 762.4, 1, 'the can'], ['🍎', 764.3, 0, 'The apple'], ['🔑', 766.2, 1, 'the key'], ['🧸', 768.1, 0, 'The teddy'], ['🔔', 770, 1, 'the bell']].map(([e, x, metal, name]) => { const m = c.toy(e, .9, x, .45, Z); m.userData.dynamic = true; noShadow(m); return { m, x, x0: x, metal, name, e, state: 'ground' }; });
      let mx = HOME, act = null, held = null, binned = 0;
      const go = () => { if (act) return; c.disc('magnet2', '🧲 The magnet crane! Walk under a metal thing and tap to pick it up!'); Sound.tone(200, .4, 'sawtooth', .02, 1.5);
        if (held) { act = { t: 0, low: Math.abs(mx - BX) < 1.3 ? 1.9 : 1.25, drop: true }; return; }
        const it = items.find(q => q.state === 'ground' && Math.abs(q.x - mx) < .9); act = { t: 0, low: 1.25, it }; };
      c.tap(mg, go, HOME, { icon: '🧲', label: 'Magnet crane', action: 'Down!', disc: 'magnet2' }); for (const q of items) c.tap(q.m, go);
      G.labMagnet = { get x() { return mx; }, get held() { return held && held.e; }, get binned() { return binned; }, get busy() { return !!act; }, items, go };
      return dt => { dt = Math.min(dt, .1);
        if (!act) { const near = P.layer === '' && !P.ride && Math.abs(P.x - 765) < 8; const want = near ? Math.max(BX, Math.min(770.5, P.x)) : held ? mx : HOME; mx += Math.sign(want - mx) * Math.min(Math.abs(want - mx), dt * 4); }
        let y = 3.4;
        if (act) { act.t += dt; const k = act.t < .6 ? act.t / .6 : act.t < .9 ? 1 : Math.max(0, 1 - (act.t - .9) / .6); y = 3.4 - k * (3.4 - act.low);
          if (act.t >= .6 && !act.hit) { act.hit = 1;
            if (act.drop) { const q = held; held = null;
              if (Math.abs(mx - BX) < 1.3) { q.state = 'bin'; binned++; q.m.position.set(BX + (binned - 2) * .3, .9, Z); Sound.tone(700, .25, 'square', .04, 1.2); c.burst(BX, 1.4, Z, ['#c0c8d8', '#ffffff'], 12, 2);
                if (binned === 3) { Sound.giggle(); c.burst(BX, 2, Z, ['#ffd23f', '#ff4f9a', '#5aa8ff', '#fff'], 24, 3); c.say('🧲 CLANG! All the metal things are in the bucket! Super crane driver!'); c.disc('magnetall', '🧲 Put all the metal things in the bucket!');
                  setTimeout(() => { for (const r of items) { r.state = 'ground'; r.x = r.x0; r.m.position.set(r.x, .45, Z); } binned = 0; }, 3000); }
                else c.say(`🧲 CLANG! ${q.name[0].toUpperCase() + q.name.slice(1)} is in the bucket. Find more metal things!`); }
              else { q.state = 'ground'; q.x = mx; q.m.position.set(mx, .45, Z); Sound.click(); c.say('🧲 Plop! Carry the metal things to the bucket 🪣!'); } }
            else if (!act.it) { Sound.click(); c.say('🧲 Nothing there! Walk under a thing, then tap.'); }
            else if (act.it.metal) { held = act.it; held.state = 'held'; Sound.tone(900, .15, 'square', .03, 1); c.say(`🧲 Click! ${act.it.name[0].toUpperCase() + act.it.name.slice(1)} is metal, so it sticks! Take it to the bucket 🪣!`); }
            else { Sound.boing(); c.say(`🧲 ${act.it.name} does not stick. It is not metal.`); } }
          if (act.t > 1.5) act = null; }
        mg.position.set(mx, y, Z); hang(); if (held) held.m.position.set(mx, y - .8, Z); }; },
  ];

  // =================== 🖍️ ART PLAZA ===================
  builders.artplaza = c => [
    ...familyParts(c, 'artplaza'),
    // (stage 10) the gallery yard: painted paving, planters, easels, a drying rack and bunting
    () => { G.artPlazaDetail = buildArtPlazaDetail({ add: c.add }); },
    () => lifeHere(c, [['chalkpink', 827, -2.7]]), // The daughter's pink chalk creature: tap to twirl and dance.
    () => { const frame = c.toy('🖼️', 1.3, 798, 2, -2);
      // (build 274) the gallery frame hung empty in the air: it now stands on a wooden easel with a little painting in it
      for (const s of [-1, 1]) c.block(798 + s * .42, 0, -2.18, .1, 1.42, .1, '#b07a4a', { r: .03 });
      c.block(798, 0, -2.6, .1, 1.5, .1, '#9a6a3e', { r: .03 }); c.block(798, 1.3, -2.02, 1.2, .08, .26, '#b07a4a', { r: .03 });
      c.block(798, 1.6, -1.8, .8, .8, .03, '#9fdcff'); c.block(798, 1.6, -1.77, .8, .28, .03, '#6fd07a'); c.block(798.2, 2.1, -1.77, .18, .18, .03, '#ffd23f', { r: .09 });
      c.tap(frame, () => api.gallery?.(), 798, { icon: '🖼️', label: 'Gallery', action: 'Open gallery', disc: 'gallery' }); },
    // the sticker wall: tap anywhere on it to stick a picture there (they're remembered)
    () => { const STK = ['⭐', '❤️', '🌈', '🦄', '🐱', '🌸', '🚀', '🍦', '🐞', '🌙', '🎈', '🦋'];
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const draw = () => { g.fillStyle = '#fffaf2'; g.fillRect(0, 0, 1024, 512); for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 16; xx++) { g.fillStyle = ['#ffe3f1', '#e3f3ff', '#fff4c9', '#e6ffe9'][(xx + yy) % 4]; g.beginPath(); g.arc(32 + xx * 64 + (yy % 2) * 32, 32 + yy * 64, 18, 0, 7); g.fill(); } /* (build 64: soft polka dots, so the wall is never blank) */ g.lineWidth = 18; g.strokeStyle = '#ff9fd2'; g.strokeRect(9, 9, 1006, 494); g.font = '72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [u, v, i] of X.stickers) g.fillText(STK[i % STK.length], u * 1024, (1 - v) * 512); tex.needsUpdate = true; };
      draw(); const wallM = new THREE.MeshBasicMaterial({ map: tex }); wallM.userData.own = true; const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), wallM); wall.position.set(804, 3.4, -4.3); c.add(wall); c.block(804, 0, -4.5, 12.6, 6.8, .3, '#ffffff', { r: .1 });
      c.tap(wall, h => { if (!h || !h.uv) { Sound.click(); return; } const i = rnd(STK.length); X.stickers.push([+h.uv.x.toFixed(3), +h.uv.y.toFixed(3), i]); if (X.stickers.length > 80) X.stickers.shift(); draw(); Sound.pop ? Sound.pop() : Sound.click(); c.disc('stickers', '⭐ The sticker wall! Tap to add stickers. They stay there!'); api.saveSoon(); }); },
    // spin art: tap the wheel, it spins and paint splats fly onto it
    () => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); for (let n = 0; n < 26; n++) { const a = n * 2.39, r = 20 + (n * 37 % 90); g.fillStyle = RB[n % RB.length]; g.beginPath(); g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 9 + n % 12, 5 + n % 7, a, 0, 7); g.fill(); } /* (build 64: some paint from the start, not a plain white disc) */ const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .12, 40), [mat('#ffffff'), Object.assign(new THREE.MeshBasicMaterial({ map: tex }), { userData: { own: true } }), mat('#ffffff')]); disk.position.set(820, 1.3, -2.2); disk.rotation.x = 1.25; c.add(disk); { const rim = new THREE.Mesh(new THREE.TorusGeometry(1.62, .09, 10, 48), mat('#ff4f9a', { r: .4 })); rim.rotation.x = 1.25 - Math.PI / 2; rim.position.copy(disk.position); c.add(rim); disk.userData.rim = rim; } c.cyl(820, 0, -2.6, .2, .3, 1.2, '#a15cff');
      let spin = 0;
      c.tap(disk, () => { spin = 2.5; const col = pick(RB); for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, r = Math.random() * 100; g.fillStyle = col; g.beginPath(); g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 10 + Math.random() * 18, 6 + Math.random() * 10, a, 0, 7); g.fill(); } tex.needsUpdate = true; Sound.twinkle(); c.say('🎨 Whirl! Spin art!'); c.disc('spinart', '🎨 Spin art! Tap the wheel to splash paint!'); }, 820);
      return dt => { spin = Math.max(0, spin - dt); disk.rotation.y += dt * (1 + spin * 8); }; },
    // the instrument circle: a big drum, bells and a xylophone
    () => {
    // (build 183) FOLLOW THE LIGHTS: the big drum starts a little song; a glowing star hops over the xylophone bar to play next;
    //  she taps that bar and the star hops on; eight notes and the song is played: a party and the whole tune again. A wrong bar
    //  just plays its own note (there is no losing). One star mesh.
    const song = (() => { const TUNE = [0, 2, 4, 2, 4, 5, 4, 7], star = c.sph(843, 1.8, -2.2, .28, '#ffd23f', { m: { m: .4 } }); star.visible = false; star.userData.dynamic = true; let k = -1;
      const put = () => { star.position.set(843 + TUNE[k] * .55, 1.75, -2.2); };
      return { get k() { return k; }, star,
        start() { if (k >= 0) return; k = 0; star.visible = true; put(); c.say('🎶 Follow the lights! Tap the bar with the star!', true); },
        tapped(i) { if (k < 0 || i !== TUNE[k]) return; k++; if (k < TUNE.length) { put(); return; }
          k = -1; star.visible = false; c.disc('xylosong', '🎶 You played a song!'); c.say('🎶 You played a whole song! Bravo!', true); c.burst(845, 2.5, -2.2, RB, 26, 2.4);
          TUNE.forEach((n, q) => setTimeout(() => Sound.withMusic(() => Sound.tone(NOTE[n] * 2, .35, 'triangle', .07, 1)), 400 + q * 260)); },
        tick(t) { if (k >= 0) star.position.y = 1.75 + Math.abs(Math.sin(t * 4)) * .3; } }; })();
      const drum = c.cyl(834, 0, -2, .9, .9, 1.1, '#ff4f9a'); c.cyl(834, 1.1, -2, .92, .92, .06, '#fffaf0');
      c.tap(drum, () => { Sound.withMusic(() => { Sound.tone(110, .3, 'sine', .12, .5); Sound.noise && Sound.noise(.12, 200, 900, .05); }); drum.scale.y = .9; setTimeout(() => { drum.scale.y = 1; }, 120); c.disc('drum', '🥁 Boom! The big drum!'); song.start(); }, 834);
      [0, 1, 2].forEach(i => { const b = c.sph(838.5 + i * 1.1, 2.4, -2.4, .35, '#ffd23f', { m: { m: .6 } }); c.cyl(838.5 + i * 1.1, 0, -2.4, .05, .05, 2.1, '#9a9a9a'); c.tap(b, () => { Sound.withMusic(() => Sound.bell ? Sound.bell([784, 988, 1175][i], .06) : Sound.tone(880, .8, 'sine', .05, 1)); c.disc('bells', '🔔 Ding! Tap the bells!'); }); });
      NOTE.forEach((f, i) => { const bar = c.block(843 + i * .55, .8 - i * .03, -2.2, .45, .12, 1.4 - i * .08, RB[i], { r: .04 }); c.tap(bar, () => { song.tapped(i); Sound.withMusic(() => Sound.tone(f * 2, .5, 'triangle', .07, 1)); c.burst(843 + i * .55, 1.1, -2.2, [RB[i], '#fff'], 4, 1.2); c.disc('xylo2', '🎶 A rainbow xylophone!'); }); });
      c.block(845, 0, -2.2, 4.8, .7, 1.2, '#9a6a3a', { r: .1 }); G.xyloSong = song; return (dt, t) => song.tick(t); },
    // (build 141) THE PAINT-POT BALLOON: tap it (between the sticker wall and the spin art) and it floats her up over the plaza,
    //  drifting along to the far end. ▲ climbs, ▼ sinks, JUMP hops off (she floats down gently). Six paint drops float at
    //  different heights; each one she catches sings a note, and all six paint a big rainbow across the sky.
    () => { const BX = 813, END = 899, ZB = -1.8, sph = new THREE.SphereGeometry(1, 18, 12), cy = new THREE.CylinderGeometry(1, 1, 1, 16), PAINT = ['#ff4f6a', '#ff9a2e', '#ffd23f', '#5fd36a', '#4fb0ff', '#b07cff'];
      const bal = new THREE.Group(); bal.userData.dynamic = true; c.add(bal);
      { const b = makeBatch();
        PAINT.forEach((col, i) => b.put(new THREE.SphereGeometry(1, 4, 12, i * Math.PI / 3, Math.PI / 3), 0, 3.4, 0, col, [1.7, 1.95, 1.7])); // the envelope: six coloured wedges
        b.put(sph, 0, 1.75, 0, '#ffffff', [.35, .25, .35]);
        b.put(cy, 0, .45, 0, '#ffffff', [.75, .9, .75]); b.put(cy, 0, .92, 0, '#4fb0ff', [.8, .1, .8]); // the paint-pot basket and its rim
        for (let i = 0; i < 5; i++) b.put(sph, Math.cos(i * 1.26) * .74, .7 - (i % 2) * .15, Math.sin(i * 1.26) * .74, PAINT[i], [.12, .22, .12]); // paint drips down the pot
        for (const [dx, dz] of [[.6, .6], [-.6, .6], [.6, -.6], [-.6, -.6]]) b.put(cy, dx * .9, 1.4, dz * .9, '#8a6a4a', [.025, 1, .025]); // ropes
        bal.add(b.mesh(shinyMat())); }
      const home = () => { bal.position.set(BX, 0, ZB); bal.rotation.set(0, 0, 0); }; home();
      const dropG = new THREE.SphereGeometry(.38, 14, 10); dropG.scale(1, 1.25, 1);
      const drops = [[829, 6.5], [842, 9.5], [855, 5.5], [868, 8.5], [880, 6], [892, 10]].map(([x, y], i) => { const db = makeBatch(); db.put(dropG, 0, 0, 0, PAINT[i]); db.put(sph, -.12, .18, .3, '#ffffff', .09); const m = db.mesh(shinyMat()); m.userData.dynamic = true; m.position.set(x, y, -1.1); c.add(m); return { m, got: false, y }; });
      const rb = (() => { const b = makeBatch(); PAINT.forEach((col, i) => b.put(new THREE.TorusGeometry(15 - i * .7, .36, 6, 40, Math.PI), 856, 3, -14, col)); const m = b.mesh(shinyMat()); m.visible = false; c.add(m); return m; })();
      let R = null, floatDown = false; const pull = makePull({ farX: 9, farY: 4, speed: 1.1, dir: 1 }), spot = (q, p) => { if (q.got) return false; p.x = q.m.position.x; p.y = q.m.position.y - 1.4; };
      const start = () => { if (P.layer !== '' || P.ride || Math.abs(P.x - BX) > 2.6 || P.y > 1) return;
        c.disc('paintballoon', '🎈 The paint-pot balloon! Float over Art Plaza and catch the paint drops!'); c.say('🎈 Up we go! ▲ to go higher, ▼ to go lower, catch the paint drops! Tap the flag to hop off.'); Sound.whoosh && Sound.whoosh();
        R = { type: 'paintballoon', t: 0, noExit: true, stick: true, x: BX, y: 0, n: 0 }; R.getOff = () => { if (R) R.hop = true; }; P.ride = R; P.vx = P.vy = 0; for (const q of drops) { q.got = false; q.m.visible = true; } };
      c.tap(bal, start, BX, { y: 3, icon: '🎈', label: 'Paint balloon', action: 'Float up!', disc: 'paintballoon' });
      return (dt, t) => { for (const [i, q] of drops.entries()) if (!q.got) { q.m.position.y = q.y + Math.sin(t * 1.5 + i) * .25; q.m.rotation.y = t; }
        if (floatDown) { if (P.ride || P.grounded || P.layer !== '') floatDown = false; else P.vy = Math.max(P.vy, -3); }
        if (!R) { bal.rotation.z = Math.sin(t * .8) * .03; return; } if (P.ride !== R) { R = null; home(); return; }
        dt = Math.min(dt, .1); R.t += dt; const st = api.stick ? api.stick() : { x: 0, y: 0 }, up = st.y > .3, dn = st.y < -.3;
        if (R.x >= END) R.y = Math.max(0, R.y - 2.4 * dt); // (the far end: down she comes, gently)
        else if (R.t < 2.5) R.y = Math.min(5.5, R.y + 2.4 * dt); // (lift-off)
        else { R.x = Math.min(END, R.x + 2.4 * dt); R.y = Math.max(3, Math.min(11, R.y + ((up ? 2 : dn ? -2 : 0) + pull(drops, spot, R.x, R.y, 0, st.y, dt).y) * dt)); /* (it stays at its height when she lets go) */ }
        bal.position.set(R.x, R.y, ZB); bal.rotation.z = Math.sin(R.t * 1.3) * .05;
        P.x = R.x; P.y = R.y + .55; P.z = ZB + .9; P.facing = 1; /* (in front of the basket, holding on: easy to see) */ P.vx = 0; P.vy = 0;
        for (const [i, q] of drops.entries()) if (!q.got && Math.abs(q.m.position.x - R.x) < 1.4 && Math.abs(q.m.position.y - (R.y + 1.4)) < 1.6) { q.got = true; q.m.visible = false; R.n++; Sound.tone([523, 587, 659, 698, 784, 880][i], .3, 'triangle', .07, 1.5); c.burst(q.m.position.x, q.m.position.y, -1.1, [PAINT[i], '#ffffff'], 14, 2); }
        const landed = R.x >= END && R.y <= 0;
        if (landed || R.hop) { const r = R; R = null; P.ride = null; P.z = 0; home();
          if (r.hop) { P.y = r.y + .55; P.vy = 0; P.grounded = false; floatDown = true; c.say('🪂 You hopped off! Float down gently...'); }
          else { P.y = 0; P.vy = 0; P.grounded = true; Sound.boing(); c.burst(P.x, .8, 0, RB, 16, 2.2); }
          if (r.n === 6) { rb.visible = true; Sound.chime(); c.say('🌈 All six paint drops! You painted a RAINBOW across the sky!'); c.disc('paintrainbow', '🌈 Catch all six paint drops on the paint-pot balloon!'); }
          else if (!r.hop) c.say(`🎈 What a ride! You caught ${NUM[r.n] || r.n} paint drop${r.n === 1 ? '' : 's'}! Ride again from the paint balloon!`); } }; },
    // the light mixer (build 188, hands-on): three coloured lamps shine on a white statue. A floating paint blob over it shows a
    //  colour to make ("Can you make yellow? Mix two lights!"); she switches the lamps on and off until the statue matches: a
    //  cheer, and the blob asks for the next colour. All four mixed colours: "You are a colour scientist!" Any lamp still plays
    //  and names its colour (there is no losing).
    () => { const statue = c.sph(860, 1.6, -2.8, 1.1, '#ffffff', { m: { r: .5, em: '#000000', ei: 1 } }); const sm = statue.material = statue.material.clone(); c.cyl(860, 0, -2.8, .7, .8, .6, '#e6e0f0');
      const L = [['red', '#ff2a2a', 856.5], ['green', '#2aff4a', 860], ['blue', '#2a5aff', 863.5]], on = [0, 0, 0];
      const NAMES = { '000': 'no light', '100': 'red', '010': 'green', '001': 'blue', '110': 'yellow', '101': 'pink', '011': 'light blue', '111': 'white' }, name = () => NAMES[on.join('')];
      const blob = c.sph(860, 3.7, -2.8, .42, '#ffffff', { m: { r: .4, em: '#000000', ei: 1 } }); const bm = blob.material = blob.material.clone(); blob.userData.dynamic = true;
      const ORDER = ['110', '101', '011', '111', '100', '010', '001'], MIXES = ['110', '101', '011', '111']; let ti = 0, made = new Set(), wait = 0;
      const show = () => { const k = ORDER[ti]; bm.color.setRGB(+k[0] * .5 + .15, +k[1] * .5 + .15, +k[2] * .5 + .15); bm.emissive.setRGB(+k[0] * .7, +k[1] * .7, +k[2] * .7); };
      const ask = () => { const k = ORDER[ti], n = k.split('').filter(x => x === '1').length; c.say(`💡 Can you make ${NAMES[k]}? ${n === 3 ? 'Turn on all the lights!' : n === 2 ? 'Mix two lights!' : 'Just one light!'}`); };
      show(); let asked = false;
      const tapLamp = i => { on[i] = 1 - on[i]; sm.emissive.setRGB(on[0] * .9, on[1] * .9, on[2] * .9); Sound.tone(400 + i * 120, .2, 'sine', .05, on[i] ? 1.4 : .7); c.disc('lightmix', '💡 Mix coloured lights on the statue!');
        if (wait) return; const k = on.join('');
        if (k === ORDER[ti]) { made.add(k); Sound.chime(); c.burst(860, 2.8, -2.8, ['#ff2a2a', '#2aff4a', '#2a5aff', '#ffffff'], 18, 2.5);
          const all = MIXES.every(m => made.has(m)); c.say(all && !G.lightMix.scientist ? '🌈 You made all the mixed colours! You are a colour scientist!' : `🌈 Yes! You made ${NAMES[k]}!`); if (all && !G.lightMix.scientist) { G.lightMix.scientist = true; Sound.giggle(); c.disc('colourscientist', '🌈 Mix every colour with the lamps!'); }
          wait = 2.2; do ti = (ti + 1) % ORDER.length; while (ORDER[ti] === k); }
        else if (!asked) { asked = true; ask(); }
        else c.say(on.reduce((a, b) => a + b, 0) >= 2 ? `💡 Mixed light makes ${name()}!` : `💡 ${name()}!`); };
      L.forEach(([n, col, x], i) => { const b = c.cyl(x, 0, -1.55, .45, .5, .5, col, { m: { em: col, ei: .2 } }); c.tap(b, () => tapLamp(i), x); });
      c.tap(blob, () => { Sound.twinkle(); ask(); asked = true; });
      G.lightMix = { on, get target() { return ORDER[ti]; }, get made() { return made.size; }, get waiting() { return wait > 0; }, scientist: false, tap: tapLamp };
      return (dt, t) => { blob.position.y = 3.7 + Math.sin(t * 2) * .15; blob.rotation.y = t; if (wait > 0 && (wait -= Math.min(dt, .1)) <= 0) { wait = 0; show(); asked = true; ask(); } }; },
    // a hungry friend: tap the bowl to feed it, tap the friend to pet it
    () => { const f = new THREE.Group(); f.position.set(876, 0, -2.2); c.add(f); const body = new THREE.Mesh(new THREE.SphereGeometry(.8, 24, 16), mat('#ffb3dc', { r: .7 })); body.position.y = .8; body.castShadow = true; f.add(body);
      for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), mat('#ffffff')); e.position.set(s * .28, 1.05, .66); f.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), mat('#2b1d3d')); p.position.set(s * .28, 1.05, .8); f.add(p); const ear = new THREE.Mesh(new THREE.ConeGeometry(.2, .45, 12), mat('#ff8fc8')); ear.position.set(s * .45, 1.55, 0); ear.rotation.z = -s * .4; f.add(ear); }
      const bowl = c.cyl(879, 0, -1.8, .5, .35, .3, '#5b6cff'); let eat = 0, pet = 0;
      c.tap(f, () => { pet = 1; Sound.giggle(); c.say('💖 Hee hee! It loves being petted!'); c.disc('petfriend', '💖 Tap the friend to pet it!'); c.burst(876, 2, -2.2, ['#ff7ad9', '#fff'], 8, 1.5); }, 876);
      c.tap(bowl, () => { if (eat) return; eat = .001; api.event?.({ type: 'activity', id: 'feed_friend' }); c.say('🍪 Yum yum! Thank you for feeding me!'); c.disc('feedfriend', '🍪 Tap the bowl to feed your friend!'); }, 879, { icon: '🍪', label: 'Hungry friend', action: 'Feed friend', disc: 'feedfriend' });
      return (dt, t) => { pet = Math.max(0, pet - dt); f.rotation.z = Math.sin(t * 20) * .08 * pet; body.scale.y = 1 + Math.sin(t * 3) * .03; if (eat) { eat += dt; const k = eat < 1 ? eat : eat < 3 ? 1 : Math.max(0, 4 - eat); f.position.x = 876 + k * 2.2; f.position.y = Math.abs(Math.sin(eat * 8)) * .2 * (eat < 1 || eat > 3 ? 1 : 0); if (eat > 1 && eat < 3 && Math.random() < .1) { Sound.tone(300, .06, 'square', .02, .7); c.burst(879, 1, -1.8, ['#ff7ad9'], 2, 1); } if (eat > 4) { eat = 0; f.position.set(876, 0, -2.2); } } }; },
    // hide and seek: the little friend hides behind one of the bushes
    () => { const bushes = [888, 891.5, 895].map(x => { const b = c.sph(x, .9, -2.6, 1, '#4caf50', { m: { r: .9 } }); b.scale.set(1.1, .9, .8); return b; }); const kid = c.toy('🐣', 1.1, 888, -2, -3.4); let hide = rnd(3), found = 0;
      bushes.forEach((b, i) => c.tap(b, () => { b.userData.w = 1; Sound.tone(300 + i * 80, .1, 'sine', .04, 1); if (found) return; if (i === hide) { found = 1; kid.position.set(bushes[i].position.x, 2.2, -3); Sound.giggle(); c.say('🐣 Peekaboo! You found me!'); c.disc('hideseek', '🐣 Hide and seek! Tap the bushes to find the chick!'); setTimeout(() => { found = 0; hide = rnd(3); kid.position.y = -2; c.say('🙈 I am hiding again!'); }, 3000); } else c.say(pick(['🌿 Not here!', '🌿 Rustle rustle... nobody!'])); }));
      return (dt, t) => { for (const b of bushes) { b.userData.w = Math.max(0, (b.userData.w || 0) - dt * 2); b.rotation.z = Math.sin(t * 25) * .1 * b.userData.w; } if (found) kid.position.y = 2.2 + Math.abs(Math.sin(t * 6)) * .3; }; },
    // Kiwi the parrot waits here to be befriended
    () => palAtHome(c, 'parrot'),
    // (build 62b: the rainbow 🏠 portal is gone: the family asked; the 🏠 button and the map take you home)
  ];

  // a pal waiting at home (inside its neighbourhood): tap it three times to make friends
  function palAtHome(c, kind) {
    if (followers[kind]) return null; const m = makePalMesh(kind), [x, y, z] = PALS[kind].home; m.position.set(x, y, z); m.userData.pal = kind; c.add(m); let taps = 0;
    c.tap(m, () => { if (followers[kind]) return; taps++; boingIt(m); Sound.giggle(); if (X.pals[kind]) { c.remove(m); setFollow(kind, true); say(`${PAL_EMOJI[kind]} ${PAL_NAME[kind]} is coming with you!`); return; }
      if (taps < 3) say(taps === 1 ? `${PAL_EMOJI[kind]} ${{ crab: 'Snap snap', fox: 'Yip', penguin: 'Squeak', robot: 'Beep boop', frog: 'Ribbit', parrot: 'Squawk', pig: 'Oink oink', seal: 'Ar ar', goat: 'Maa' }[kind]}! Hello!` : `${PAL_EMOJI[kind]} ${PAL_NAME[kind]} likes you! One more tap!`);
      else { c.remove(m); setFollow(kind, true); disc('pal_' + kind); say(PALS[kind].hello); c.burst(x, 1.5, z, ['#ff8fc8', '#fff', '#ffd23f'], 24, 3); Sound.chime(); } }, x);
    const upd = (dt, t) => { if (!m.parent) return; m.userData.bt = Math.max(0, (m.userData.bt || 0) - dt); PW.face = kind === 'fox'; PW.react = m.userData.bt; PW.stride = .2; PW.stepH = .05; PW.roll = kind === 'crab' ? .08 : .05; PW.hopH = .22; palWalk(m, x + Math.sin(t * .9) * (kind === 'crab' ? 1.5 : .6), dt, PW); /* (animation pass 5: steps instead of sliding, the fox turns round over a few frames, and each tap is a bouncy hello) */ }; upd.mesh = m; return upd;
  }
  const boingIt = o => { o.userData.bt = 1; };
  // (build 32) SECRET TUNNELS: a cave mouth half-hidden behind bushes; tap it (or PAW next to it) and you whoosh through
  // the hill to the tunnel at the other side of the world (a shortcut; the place you arrive at is built at once)
  const TUNNELS = { woods: { x: -232, back: 'toytown' }, toytown: { x: 612.4, back: 'woods' } };
  // (build 146, the family's request) THE SECRET TUNNELS ARE REAL TUNNELS: the mouth shows a bright little picture of where
  //  it leads (no black hole). Walk into it (or tap it) and she is in the tunnel: a long rocky passage, lit by lamps, cut
  //  open toward us like a dollhouse so she is always seen; she walks through it to the light at the other end and comes out
  //  at the far side. Walking back out the way she came takes her back. (The two ends are far apart in the world, so the
  //  tunnel is a 40 m walk of its own.)
  const rooms = initRooms({ G, P, scene, Sound, say, disc, world, compile: g => api.compile && api.compile(g), travelTo: (...a) => api.travelTo(...a), snap: () => api.snap && api.snap(), stick: () => api.stick ? api.stick() : { x: 0, y: 0 }, saveSoon: () => api.saveSoon && api.saveSoon(), burst: (...a) => api.burst && api.burst(...a) }); G.rooms = rooms; // (build 149) real rooms inside the igloo and the lighthouse
  const TUN0 = -5000, TUNLEN = 40; let tunnel = null, tun = null;
  const tunnelArt = to => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); const sky = g.createLinearGradient(0, 0, 0, 256); sky.addColorStop(0, '#9fd8ff'); sky.addColorStop(1, '#fff6e0'); g.fillStyle = sky; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#7fd06a'; g.fillRect(0, 170, 256, 86);
    if (to === 'woods') for (let i = 0; i < 6; i++) { const x = 20 + i * 44; g.fillStyle = '#7a5236'; g.fillRect(x - 5, 110, 10, 70); g.fillStyle = ['#2f9a4a', '#3fbf5a', '#1f7a3a'][i % 3]; g.beginPath(); g.arc(x, 100, 34, 0, Math.PI * 2); g.fill(); }
    else { const C = ['#ff4f6a', '#ffd23f', '#4fb0ff', '#5fd36a', '#b07cff']; for (let i = 0; i < 9; i++) { g.fillStyle = C[i % 5]; g.fillRect(14 + (i % 5) * 46, 172 - 40 - Math.floor(i / 5) * 40, 40, 40); } g.fillStyle = '#ff4f8a'; g.beginPath(); g.arc(200, 70, 22, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(200, 92); g.lineTo(196, 140); g.stroke(); }
    g.fillStyle = '#fff6b0'; g.beginPath(); g.arc(210, 40, 18, 0, Math.PI * 2); g.fill(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  function buildTunnel() {
    tunnel = new THREE.Group(); tunnel.position.set(TUN0, 0, 0); scene.add(tunnel); const b = makeBatch(), box = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 10, 8);
    b.put(box, TUNLEN / 2, -.1, -.6, '#6a5a4a', [TUNLEN + 4, .2, 5]); b.put(box, TUNLEN / 2, 2.2, -3.1, '#7a6a5a', [TUNLEN + 4, 4.6, .4]); // the floor and the back wall
    for (let i = 0; i < 9; i++) b.put(box, TUNLEN / 2, 4.3 + Math.sin((i + .5) / 9 * Math.PI) * .2, -2.9 + i * .3, '#6a5a4a', [TUNLEN + 4, .35, .35], [Math.cos((i + .5) / 9 * Math.PI) * .6, 0, 0]); // the arched roof (open toward us)
    for (let i = 0; i < 40; i++) b.put(sph, (i * 7.3) % (TUNLEN + 2) - 1, (i * 1.7) % 3.6 + .2, -2.85, ['#8a7a6a', '#5a4a3a', '#9a8a7a'][i % 3], [.4 + (i % 3) * .2, .3 + (i % 2) * .2, .2]); // rocks in the walls
    for (let x = 3; x < TUNLEN; x += 5) { b.put(box, x, 2.6, -2.85, '#8a5a3a', [.12, .6, .12]); b.put(sph, x, 3, -2.75, '#ffd76a', .18); } // lamps
    for (let x = 1; x < TUNLEN; x += 1.2) b.put(box, x, .02, -.4, '#8a7a6a', [.6, .04, 1.6]); // a stepping-stone path
    tunnel.add(b.mesh(shinyMat())); box.dispose(); sph.dispose();
    const glowM = new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: .35, depthWrite: false }); for (let x = 3; x < TUNLEN; x += 5) { const gl = new THREE.Mesh(new THREE.CircleGeometry(.9, 16), glowM); gl.position.set(x, 3, -2.6); tunnel.add(gl); }
    for (const [x, end] of [[-1.6, 0], [TUNLEN + 1.6, 1]]) { const pic = new THREE.Mesh(new THREE.CircleGeometry(2.1, 32), new THREE.MeshBasicMaterial({ map: null, toneMapped: false })); pic.position.set(x, 2, -.8); pic.rotation.y = end ? -Math.PI / 2 : Math.PI / 2; tunnel.add(pic); tunnel.userData[end ? 'endPic' : 'startPic'] = pic; }
  }
  const tunEnds = {}, endArt = to => tunEnds[to] || (tunEnds[to] = tunnelArt(to)); // (mobile review: the two tunnel-end pictures are painted once and reused; before, every trip through the tunnel painted and uploaded two new 256 px textures and never freed the old ones)
  function enterTunnel(from) { const to = TUNNELS[from].back; if (!tunnel) buildTunnel(); tunnel.visible = true; tun = { from, to };
    tunnel.userData.endPic.material.map = endArt(to); tunnel.userData.endPic.material.needsUpdate = true; tunnel.userData.startPic.material.map = endArt(from); tunnel.userData.startPic.material.needsUpdate = true;
    world.flash = 1; G.outsideX = TUNNELS[from].x + 2.4; P.layer = 'tunnel'; G.tunnelBounds = [TUN0 - 1, TUN0 + TUNLEN + 1]; G.roomCam = { x0: TUN0 - 2.2, x1: TUN0 + TUNLEN + 2.2, y0: -.2, y1: 4.7, z: 1.9 }; /* (build 149: the camera goes into the tunnel with her) */ P.x = TUN0 + 1; P.y = 0; P.z = 0; P.vx = 0; P.vy = 0; P.grounded = true; P.facing = 1; P.ride = null; api.snap && api.snap();
    Sound.whoosh ? Sound.whoosh() : Sound.click(); disc('tunnel', '🕳️ A secret tunnel! Walk through it to the other side!'); say('🕳️ Into the secret tunnel! Walk to the light at the end!'); }
  function updateTunnel() { if (!tun) return; if (P.layer !== 'tunnel') { tun = null; G.roomCam = null; if (tunnel) tunnel.visible = false; return; }
    if (P.x > TUN0 + TUNLEN) { const dest = TUNNELS[tun.to]; tun = null; G.roomCam = null; tunnel.visible = false; api.travelTo(dest.x + 2.4, '🕳️', 'the other end of the secret tunnel'); }
    else if (P.x < TUN0 - .5) { const back = TUNNELS[tun.from]; tun = null; G.roomCam = null; tunnel.visible = false; api.travelTo(back.x + 2.4, '🕳️', 'back out of the tunnel'); } }
  function tunnelMouth(c, x, z, to) {
    const rock = c.sph(x, 0, z, 1.9, '#8a7f74', { m: { r: .95, cc: 0 } }); rock.scale.set(1.2, .9, .7);
    const pic = new THREE.Mesh(new THREE.CircleGeometry(.95, 28), new THREE.MeshBasicMaterial({ map: tunnelArt(to), toneMapped: false })); pic.position.set(x, .9, z + 1.48); c.add(pic); /* (build 150: well in front of the rock: its bulge reached z+1.33 at the bottom) */ // (where it leads: a bright little picture of the far side)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, .12, 10, 32), mat('#6a5a4a', { r: .9, cc: 0 })); ring.position.set(x, .9, z + 1.48); c.add(ring); /* (build 150, the family's picture: the stone disc behind the picture was at the very same depth, so on the phone the two flickered through each other: now a stone RING frames it, nothing behind it) */
    for (const dx of [-1.6, 1.6]) { const b = c.sph(x + dx, .5, z + 1.1, .7, '#3f8f4a', { m: { r: .9 } }); b.scale.y = .8; }
    const go = () => { if (P.ride || P.layer !== '') return; enterTunnel(TUNNELS[to].back); }; // (this mouth's own end: TUNNELS[to].back; it leads to `to`)
    c.tap(rock, go, x, { icon: '🕳️', label: 'Secret tunnel', action: 'Into the tunnel!', disc: 'tunnel' }); c.tap(pic, go);
  }

  // =================== 🏖️ SUNNY SEASIDE (x -150 to -20) ===================
  builders.seaside = c => [
    ...familyParts(c, 'seaside'),
    // (stage 11) parasols, towels, beach balls, dune grass and driftwood along the sand
    () => { G.seasideDetail = buildSeasideDetail({ add: c.add }); },
    () => lifeHere(c, [['drawingblue', -123, -3.7]]),
    // the ice cream stand: tap the tubs to stack scoops, tap the cone to eat it
    () => { // (gfx) the counter and its two roof poles are one shaded mesh (they were 3): the same counter, with pink candy stripes on the front, a pale pink top and a pink foot board
      c.shaded((put, b) => { put(-35, 0, -3.4, 3.4, 1.1, 1.2, '#ffffff', { r: .14, topCol: '#ffe3f1', ao: .2 });
        for (let i = 0; i < 4; i++) put(-36.275 + i * .85, .2, -2.8, .425, .72, .03, '#ff9fd0', { r: .012, flat: true }); put(-35, 0, -2.8, 3.3, .16, .05, '#ff7ac8', { r: .02, flat: true });
        const cy = new THREE.CylinderGeometry(.07, .07, 2.6, 8); for (const x of [-36.6, -33.4]) b.put(cy, x, 1.3, -3.4, '#f4f4f4'); cy.dispose(); });
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.2, 4).rotateY(Math.PI / 4), mat('#ff7ac8')); roof.position.set(-35, 3.2, -3.4); roof.scale.z = .6; /* (build 48: turned in its shape, then squashed: straight, not crooked) */ c.add(roof);
      const flav = [['strawberry', '#ff8fb8'], ['vanilla', '#fff3d6'], ['mint', '#9ff0c8'], ['chocolate', '#8a5a3a']]; const cone = new THREE.Mesh(new THREE.ConeGeometry(.28, .8, 16), mat('#e8b06a', { r: .7 })); cone.rotation.x = Math.PI; cone.position.set(-35, 1.6, -2.5); c.add(cone); const scoops = [];
      // (build 189, hands-on) ORDERS: a picture bubble beside the stand shows the ice cream a friend wants (one scoop, then two,
      //  then three); she taps the tubs to build it, bottom scoop first. A wrong flavour is just named ("That is mint! The order
      //  wants strawberry.") and not added (there is no losing). Just right: "Here you go!", a party, and a new order.
      const ob = new THREE.Group(); ob.position.set(-31.6, 2.4, -3.2); ob.userData.dynamic = true; c.add(ob);
      const bub = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat('#ffffff', { r: .6 })); bub.scale.set(.75, 1.05, .2); bub.position.y = .35; ob.add(bub);
      const oc = new THREE.Mesh(new THREE.ConeGeometry(.16, .45, 12), mat('#e8b06a', { r: .7 })); oc.rotation.x = Math.PI; oc.position.set(0, -.25, .2); ob.add(oc);
      const os = [0, 1, 2].map(k => { const m = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 10), mat('#ffffff', { r: .7 }).clone()); m.position.set(0, .07 + k * .24, .22); ob.add(m); return m; });
      let order = [], served = 0;
      const newOrder = () => { const n = Math.min(3, 1 + served); order = Array.from({ length: n }, () => Math.floor(Math.random() * flav.length)); os.forEach((m, k) => { m.visible = k < n; if (k < n) m.material.color.set(flav[order[k]][1]); }); };
      const sayOrder = () => c.say(`🍦 A friend wants ${order.map(i => flav[i][0]).join(', then ')}! Look at the picture.`);
      newOrder();
      flav.forEach(([n, col], i) => { const tub = c.cyl(-36.3 + i * .85, 1.1, -3.1, .3, .3, .3, col, { r: .6 }); c.tap(tub, () => { c.disc('icecream', '🍦 The ice cream stand! Make the ice cream in the picture.');
        if (scoops.length >= order.length) { c.say('🍦 That one is ready! Tap the cone to give it to your friend!'); return; }
        const want = order[scoops.length]; if (i !== want) { Sound.tone(260, .12, 'triangle', .04, 1); c.say(`🍦 That is ${n}! The picture wants ${flav[want][0]}.`); return; }
        const sc = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 12), mat(col, { r: .7 })); sc.position.set(-35, 2.1 + scoops.length * .42, -2.5); c.add(sc); scoops.push(sc); Sound.pop ? Sound.pop() : Sound.click();
        if (scoops.length === order.length) { served++; Sound.chime(); c.burst(-35, 2.6, -2.5, ['#ff8fb8', '#fff', '#9ff0c8'], 16, 2.5); c.say(served === 3 ? '🍦 Just right! Three ice creams! You are a super ice cream maker!' : '🍦 Just right! Here you go! Tap the cone to give it to your friend!'); if (served === 3) c.disc('icecream3', '🍦 Make three ice creams just like the pictures!'); }
        else c.say(`🍦 ${n}! Now ${flav[order[scoops.length]][0]}!`); }); });
      c.tap(bub, () => { Sound.twinkle(); sayOrder(); });
      c.tap(cone, () => { if (!scoops.length) { sayOrder(); return; } const done = scoops.length === order.length; for (const sc of scoops) c.remove(sc); c.say(done ? '😋 Yum! Your friend loves it! Here is a new order.' : `😋 Yum! ${scoops.length} scoop${scoops.length > 1 ? 's' : ''}!`); Sound.giggle(); c.burst(-35, 2.4, -2.5, ['#ff8fb8', '#fff', '#9ff0c8'], 16, 2.5); scoops.length = 0; if (done) newOrder(); }, -35);
      G.iceCream = { get order() { return order.slice(); }, get scoops() { return scoops.length; }, get served() { return served; }, flav };
      return (dt, t) => { ob.visible = Math.abs(P.x + 35) < 30; if (ob.visible) ob.position.y = 2.4 + Math.sin(t * 2) * .08; }; },
    // the sandcastle: tap the sand pile and the castle grows; when it's finished a wave washes it away to build again
    () => { const pile = c.sph(-50, 0, -2.6, 1.1, '#e9cf98', { m: { r: .95, cc: 0 } }); pile.scale.y = .45; const parts = []; let stage = 0, wash = 0;
      const PART = [[0, .5, 0, 1.8, 1, 1.4], [-.9, .9, .6, .5, 1.8, .5], [.9, .9, .6, .5, 1.8, .5], [-.9, .9, -.6, .5, 1.8, .5], [.9, .9, -.6, .5, 1.8, .5], [0, 1.6, 0, .9, 1.2, .9]];
      c.tap(pile, () => { if (wash) return; if (stage < PART.length) { const [x, y, z, w, h, d] = PART[stage]; const b = c.block(-50 + x, y - .5, -2.6 + z, w, h, d, '#e3c98f', { r: .08 }); parts.push(b); stage++; Sound.tone(300 + stage * 60, .12, 'triangle', .05, 1.1); c.burst(-50, 1, -2.6, ['#e3c98f', '#fff'], 6, 1.5); c.say(stage === PART.length ? '🏰 Your sandcastle is finished! Here comes a wave!' : '🪣 Pat pat! It is growing!'); c.disc('sandcastle', '🏰 Tap the sand to build a sandcastle!'); if (stage === PART.length) { const fl = c.toy('🚩', .7, -50, 3.4, -2.6); parts.push(fl); wash = .001; } } }, -50);
      return dt => { if (!wash) return; wash += dt; if (wash > 3) { for (const p2 of parts) { p2.position.y -= dt * 2; } if (wash > 4.5) { for (const p2 of parts) c.remove(p2); parts.length = 0; stage = 0; wash = 0; c.say('🌊 Whoosh! The wave washed it away. Build it again!'); } } }; },
    // crabs scuttling sideways on the beach (tap them: they dance), and Pinchy, who wants to be your friend
    () => { const crabs = [[-60, -1.6], [-70, -3.2], [-76, -1.8]].map(([x, z], i) => { const m = makePalMesh('crab'); m.scale.setScalar(.75); m.position.set(x, 0, z); c.add(m); c.tap(m, () => { m.userData.dance = 1.5; Sound.tone(900, .05, 'square', .03, 1); Sound.tone(900, .05, 'square', .03, 1, .1); c.say('🦀 Snap snap! A crab dance!'); c.disc('crabs', '🦀 Crabs! Tap them to see them dance.'); }); return { m, x, ph: i * 2 }; });
      const pal = palAtHome(c, 'crab');
      return (dt, t) => { for (const k of crabs) { const d = k.m.userData.dance || 0; k.m.userData.dance = Math.max(0, d - dt); const F = (PW.face = false, PW.react = d, PW.stride = .2, PW.stepH = .035, PW.roll = .09, PW.hopH = .2, palWalk(k.m, k.x + Math.sin(t * .7 + k.ph) * 2.2, dt, PW)); k.m.rotation.y = Math.sin(t * 20) * .5 * F; /* (animation pass 5: scuttling steps; the dance swings in and out) */ } pal && pal(dt, t); }; },
    // seashells half-buried in the sand: tap to collect them (each is remembered)
    () => { X.shells = X.shells || []; const SH = [['s1', -84, -1.2], ['s2', -91, -3], ['s3', -104, -1.6], ['s4', -122, -2.6], ['s5', -129, -1.3], ['s6', -140, -2.4]];
      for (const [id, x, z] of SH) { if (X.shells.includes(id)) continue; const sp = c.toy(pick(['🐚', '🐚', '🦪']), .7, x, .3, z); c.tap(sp, () => { if (!sp.parent) return; c.remove(sp); X.shells.push(id); Sound.twinkle(); c.burst(x, .5, z, ['#ffd1e0', '#fff'], 10, 2); c.say(X.shells.length === SH.length ? '🐚 You found all six shells!' : `🐚 A pretty shell! ${X.shells.length} of ${SH.length}!`); c.disc('shells', '🐚 Seashells! Find all six on the beach.'); api.event?.({ type: 'activity', id: 'beach_clue' }); api.saveSoon(); }); } },
    () => { const clue = c.toy('🐚', .85, -106, .55, -1.4); c.tap(clue, () => { api.event?.({ type: 'activity', id: 'beach_clue' }); Sound.twinkle(); c.say('🐚 A shell clue! Look for the red cross at Ocean Pier. Dig there for treasure!'); }, -106, { icon: '🐚', label: 'Shell clue', action: 'Look at shell', disc: 'shells' }); },
    // the lighthouse: steps up to the balcony (a gem waits there); tap the lamp to make the light spin
    () => { const shell = [c.cyl(-95, 0, -5.2, 1.5, 1.8, 7, '#ffffff', { seg: 28 })]; for (let k = 0; k < 3; k++) shell.push(c.cyl(-95, 1 + k * 2.2, -5.2, 1.55 + (2 - k) * .1, 1.6 + (2 - k) * .1, .7, '#ff4f6a', { seg: 28 })); const top = c.cyl(-95, 7, -5.2, 1.1, 1.1, 1.2, '#fff6b0', { m: { em: '#ffe36e', ei: .6 } }); const roof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.2, 20), mat('#ff4f6a')); roof.position.set(-95, 8.8, -5.2); c.add(roof);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(14, .5, .5), mat('#fff6b0', { em: '#fff3a0', ei: .9 })); beam.position.set(-95, 7.6, -5.2); beam.visible = false; c.add(beam);
      for (const [a, b, y] of [[-89, -87.4, 1.1], [-91.4, -89.8, 2.2], [-93.8, -92.2, 3.3], [-97.6, -92.6, 4.4]]) c.plat(a, b, y, { z: -1.6 });
      // (gfx) the four wooden steps are one shaded mesh (they were 4 floating boxes): the same steps, each made of three planks, standing on two thin posts
      c.shaded(put => { for (const [a, b, y] of [[-89, -87.4, 1.1], [-91.4, -89.8, 2.2], [-93.8, -92.2, 3.3], [-97.6, -92.6, 4.4]]) {
        for (let i = 0; i < 3; i++) put((a + b) / 2, y - .25, -2.3 + i * .4, b - a, .3, .4, i % 2 ? '#a87444' : '#9a6a3a', { r: .05, topCol: i % 2 ? '#c08a56' : '#b27c4a', ao: 0, under: .5 });
        for (const x of [a + .14, b - .14]) put(x, 0, -2.3, .12, y - .25, .12, '#7a5236', { plain: true, ao: .3 }); } });
      let spin = 0; c.tap(top, () => { spin = 6; beam.visible = true; Sound.tone(110, 1.2, 'sawtooth', .03, 1); c.say('💡 The lighthouse light is shining for the boats!'); c.disc('lighthouse', '💡 Tap the lighthouse lamp! Climb the steps for a gem.'); }); /* (build 155, the family's report "you can't enter the lighthouse": the lamp and the door were both 🐾 targets at the very same spot, and 🐾 took the lamp: now 🐾 is the door; the lamp is tapped) */
      // (build 149, the family's request: "like walking into an actual house") GO INSIDE THE LIGHTHOUSE: the red door takes her
      //  into the tower's own room (rooms.js): round windows on the sea and stairs climbing up to the great lamp at the top
      const ldoor = c.block(-95, 0, -3.45, 1, 1.8, .14, '#c8102e', { r: .1 }); c.sph(-94.7, .9, -3.36, .06, '#ffd23f');
      const goIn = () => { if (P.ride || P.layer !== '') return; rooms.enter('lighthouse', -95); };
      c.tap(ldoor, goIn, -95, { icon: '🚪', label: 'Lighthouse', action: 'Go inside!', hintY: 2.4, need: () => P.y < 1 }); for (const m of shell) c.tap(m, goIn); /* (build 155) tapping anywhere on the tower goes in too (she taps the tower, not the little door) */
      return dt => { if (spin > 0) { spin -= dt; beam.rotation.y += dt * 2; if (spin <= 0) beam.visible = false; } }; },
    // the little boat: ring the bell on the pier and it sails across the sea and back
    () => { // (gfx) the jetty is a shaded mesh of 16 planks in two browns between two side beams (it was one plain box of the same size)
      c.shaded(put => { for (let i = 0; i < 16; i++) put(-115, .15, -9.75 + i * .5, 1.96, .3, .5, i % 2 ? '#a87444' : '#9a6a3a', { r: .045, topCol: i % 2 ? '#c08a56' : '#b27c4a', ao: 0, under: .5 });
        for (const s of [-1, 1]) put(-115 + s * 1.04, .15, -6, .12, .3, 8, '#7a5236', { r: .04, ao: 0 }); });
      const bellPost = c.cyl(-115, 0, -2.2, .06, .06, 1.6, '#9a6a3a'); const bell = c.sph(-115, 1.7, -2.2, .25, '#ffd23f', { m: { m: .6 } });
      const boat = new THREE.Group(); boat.position.set(-115, 0, -12.6); /* (build 62: moored clear of the pier's end, not in its boards) */ c.add(boat); const hull = new THREE.Mesh(boatHull(3, .75, 1.05), mat('#ff7a5c')); hull.position.y = -.05; { const rim = new THREE.Mesh(W.rbox(2.6, .1, 1.3, .05), mat('#ffffff')); rim.position.y = .74; boat.add(rim); } hull.castShadow = true; boat.add(hull); const mast = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.4, 8), mat('#9a6a3a')); mast.position.y = 1.6; boat.add(mast); const sail = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.9, 3), mat('#ffffff')); sail.position.set(.35, 1.7, 0); sail.scale.z = .1; boat.add(sail);
      const gull = flyingBird(1.3); gull.position.set(-115, 4, -12.6); c.add(gull); let trip = 0; /* (build 144: a real flying gull circles the boat) */
      const go = () => { if (trip) return; trip = .001; Sound.bell ? Sound.bell(880, .06) : Sound.chime(); c.say('⛵ Ding ding! The boat is sailing!'); c.disc('boat', '⛵ Ring the bell on the pier and the boat sails away!'); };
      const board = () => { if (G.sail) { Sound.bell ? Sound.bell(880, .06) : Sound.chime(); G.sail('home'); } else go(); }; c.tap(bell, board, -115, { icon: '⛵', label: 'Sailboat', action: 'Sail the ocean!', disc: 'ocean' }); c.tap(boat, board); /* (build 147, the family's report: tapping the bell only sent the empty boat away: now the bell, the boat and 🐾 all put her in the boat and sail) */ /* (build 145, the family's request) tap the boat: she climbs in and sails the open ocean to the islands */
      return (dt, t) => { boat.rotation.z = Math.sin(t * 1.4) * .06; boat.position.y = Math.sin(t * 1.1) * .08; gull.userData.fly(boat.position.x + Math.sin(t * .8) * 3, 4.2 + Math.sin(t * 1.6) * .5, boat.position.z - 1 + Math.cos(t * .8) * 2.2, Math.min(dt, .1));
        if (trip) { trip += dt; const k = trip < 6 ? trip / 6 : trip < 12 ? 1 - (trip - 6) / 6 : 0; boat.position.x = -115 - Math.sin(k * Math.PI / 2) * 22; boat.position.z = -12.6 - Math.sin(k * Math.PI) * 6; boat.rotation.y = trip < 6 ? Math.PI : 0; if (trip > 12) { trip = 0; boat.position.set(-115, 0, -11); boat.rotation.y = 0; } } }; },
    // (build 153, the family's request: every activity hands-on) THE KITE: tap it (or 🐾) and she takes the kite string (a spool
    //  in her hand, a string up to the kite). RUN along the beach and the wind lifts the kite higher and higher; stop, and it
    //  slowly drifts down (it never crashes). Running toward the town, the kite climbs past the three stars over the beach (low, middle, high): all three,
    //  "Your kite touched all three stars!" Tap the kite again to put it back on its pole (or just walk far away).
    () => { const KX = -132, kite = c.toy('🪁', 1.2, KX, 1.2, -2.6); c.cyl(KX, 0, -2.6, .05, .05, .8, '#9a6a3a');
      const spool = new THREE.Group(); { const sb = makeBatch(), cy = new THREE.CylinderGeometry(1, 1, 1, 12); sb.put(cy, 0, 0, 0, '#ffd23f', [.12, .16, .12], [Math.PI / 2, 0, 0]); sb.put(cy, 0, 0, 0, '#ff4f6a', [.08, .2, .08], [Math.PI / 2, 0, 0]); cy.dispose(); spool.add(sb.mesh(shinyMat())); }
      const line = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); line.visible = false; c.add(line);
      const starG = new THREE.OctahedronGeometry(.42, 0), STARS = [[-125, 4.5], [-116, 7.2], [-102, 9.8]].map(([x, y]) => { const sb = makeBatch(); sb.put(starG, 0, 0, 0, '#ffd23f', [1, 1.3, 1]); const m = sb.mesh(shinyMat()); m.userData.dynamic = true; m.position.set(x, y, -3.6); c.add(m); return { m, x, y, got: false }; });
      let hold = false, k = { x: KX, y: 1.2, h: 0 }, n = 0; const from = new THREE.Vector3(), to = new THREE.Vector3(), dir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
      const putBack = () => { hold = false; if (G.holding === spool) G.hold(null); line.visible = false; kite.position.set(KX, 1.2, -2.6); kite.rotation.set(0, 0, 0); for (const q of STARS) { q.got = false; q.m.visible = true; } n = 0; };
      const take = () => { if (hold) { putBack(); c.say('🪁 The kite goes back on its pole.'); return; } if (P.layer !== '' || P.ride || Math.abs(P.x - KX) > 4) return; hold = true; k = { x: KX, y: 1.2, h: 0 }; G.hold(spool); line.visible = true; Sound.whoosh ? Sound.whoosh() : Sound.click();
        c.say('🪁 You have the kite! RUN along the beach and the wind lifts it up high! Touch the three stars!'); c.disc('kite', '🪁 Take the kite and run to make it fly!'); };
      c.tap(kite, take, KX, { icon: '🪁', label: 'Kite', action: 'Fly the kite!', disc: 'kite' });
      return (dt, t) => { for (const [i, q] of STARS.entries()) if (!q.got) { q.m.rotation.y = t * 1.5; q.m.position.y = q.y + Math.sin(t * 1.4 + i) * .2; }
        if (!hold) { kite.position.set(KX, 1.2, -2.6); return; }
        if (P.layer !== '' || P.ride || P.x < -175 || P.x > -55 || G.holding !== spool) { putBack(); return; }
        dt = Math.min(dt, .1); const run = Math.abs(P.vx) > 1.2;
        k.h = Math.max(0, Math.min(1, k.h + (run ? Math.abs(P.vx) / 30 : -.07) * dt)); // the further she runs, the higher it climbs (30 m: as high as it goes); standing still, it drifts down slowly
        const ty = 2.2 + k.h * 7.8, tx = P.x - (P.facing || 1) * (3 + k.h * 3);
        k.x += (tx - k.x) * Math.min(1, dt * 1.5); k.y += (ty - k.y) * Math.min(1, dt * 1.2);
        kite.position.set(k.x + Math.sin(t * 1.3) * .5 * k.h, k.y + Math.sin(t * 2.1) * .3 * k.h, -3.6); kite.rotation.z = Math.sin(t * 2) * .35 * (.3 + k.h);
        spool.updateWorldMatrix(true, false); spool.getWorldPosition(from); to.copy(kite.position);
        line.position.addVectors(from, to).multiplyScalar(.5); line.scale.y = Math.max(.01, from.distanceTo(to)); dir.copy(to).sub(from); if (dir.lengthSq() > 1e-6) line.quaternion.setFromUnitVectors(UP, dir.normalize());
        for (const [i, q] of STARS.entries()) if (!q.got && Math.abs(q.m.position.x - kite.position.x) < 1.8 && Math.abs(q.m.position.y - kite.position.y) < 1.5) { q.got = true; q.m.visible = false; n++; Sound.tone([659, 784, 988][i], .3, 'triangle', .07, 1.5); c.burst(q.m.position.x, q.m.position.y, -3.6, ['#ffd23f', '#ffffff'], 14, 2);
          c.say(n < 3 ? `🪁 Your kite touched a star! ${NUM[n]}!` : '🪁 Your kite touched all three stars! What a flyer!'); if (n === 3) { c.disc('kitestars'); Sound.chime(); } } }; },
    // seagulls flying over the beach (tap one: squawk!)
    () => { const gulls = [0, 1, 2].map(i => { const g2 = flyingBird(1.5); g2.position.set(-60 - i * 30, 6, -6); c.add(g2); c.tap(g2, () => { Sound.tone(1200, .12, 'sawtooth', .02, .6); Sound.tone(1000, .12, 'sawtooth', .02, .6, .15); c.say('🕊️ Squawk! A seagull!'); c.disc('gulls'); }); return { g2, i }; });
      return (dt, t) => { for (const { g2, i } of gulls) { const a = t * (.11 + i * .015) + i * 2.1; /* (build 144) a big loop over the beach and out over the sea, rising and dipping */ g2.userData.fly(-85 + Math.sin(a) * 50, 6.5 + Math.sin(a * 3 + i) * 1.2 + i * .6, -9 + Math.cos(a) * 3.5, Math.min(dt, .1)); } }; },
  ];

  // =================== 🌲 WHISPERING WOODS (x -272 to -150) ===================
  // (build 117) creatures of planet-life.js living in a district (the district's kit stands in for a planet's)
  const lifeHere = (c, spots) => { const fns = [], who = id2 => LIFE[id2.replace(/^(pet|pal)_/, '')];
    populate({ P, G, X: 0, layer: '', add: c.add, U: fns, Sound, say: c.say, disc: id => disc(id), api: { burst: api.burst },
      tapIt: (o, fn, x, id2) => c.tap(o, fn, x, id2 ? { disc: id2, icon: who(id2)?.emoji || '🌲', label: who(id2)?.name } : {}) }, spots);
    return (dt, t) => { for (const f of fns) f(dt, t); }; };
  builders.woods = c => [
    () => tunnelMouth(c, -232, -4.4, 'toytown'), // (build 32) a secret tunnel to Toy Town
    // (stage 12) real trees, a fern understory and a cleared campfire circle
    () => { G.woodsDetail = buildWoodsDetail({ add: c.add }); },
    // the campfire: tap the fire for flames; tap the marshmallow to toast it golden
    () => { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const st = c.sph(-165 + Math.cos(a) * .9, .15, -2.6 + Math.sin(a) * .9, .25, '#9a9a9a', { m: { r: .9 } }); st.scale.y = .6; } const logs = [0, 1.2].map(r => { const lg = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1.4, 8), mat('#7a4a2a')); lg.rotation.set(Math.PI / 2, r, 0); lg.position.set(-165, .15, -2.6); c.add(lg); return lg; });
      const fire = c.toy('🔥', 1.4, -165, .9, -2.6); fire.visible = false; let lit = 0, toast2 = 0;
      const mm = c.sph(-163.6, 1.2, -2.2, .18, '#ffffff', { m: { r: .8 } }); mm.material = mm.material.clone(); c.cyl(-163.1, .6, -2.2, .02, .02, 1.6, '#9a6a3a');
      for (const lg of logs) c.tap(lg, () => { lit = lit ? 0 : 1; fire.visible = !!lit; Sound.noise && Sound.noise(.6, 200, 900, .04); c.say(lit ? '🔥 Whoosh! A cosy campfire!' : '💨 The fire goes out.'); c.disc('campfire', '🔥 Tap the logs to light the campfire!'); }, -165);
      c.tap(mm, () => { if (!lit) { c.say('🔥 Light the fire first, then toast the marshmallow!'); return; } toast2++; mm.material.color.set(toast2 === 1 ? '#f5d38a' : toast2 === 2 ? '#c98a3a' : '#ffffff'); c.say(toast2 === 1 ? '🍡 Toasty and golden!' : toast2 === 2 ? '😋 Yum! A perfect marshmallow!' : '🍡 A fresh marshmallow!'); if (toast2 > 2) toast2 = 0; Sound.giggle(); c.disc('marshmallow'); });
      return (dt, t) => { if (lit) { fire.scale.setScalar(1.3 + Math.sin(t * 10) * .12); if (Math.random() < dt * 6) c.burst(-165, 1.4, -2.6, ['#ffb23f', '#ff6a2a'], 1, 1); } }; },
    // the hollow log: tap it and a different woodland animal peeks out each time
    () => { const lg = new THREE.Mesh(new THREE.CylinderGeometry(.7, .75, 3, 18), mat('#7a4a2a', { r: .9 })); lg.rotation.z = Math.PI / 2; lg.position.set(-180, .7, -2.8); c.add(lg); const holeEnd = new THREE.Mesh(new THREE.CircleGeometry(.5, 18), mat('#3a2a1a', { r: 1 })); holeEnd.rotation.y = Math.PI / 2; holeEnd.position.set(-178.48, .7, -2.8); c.add(holeEnd); // (a closed log with a dark hole: no double-sided shader needed)
      const who = c.toy('🦔', 1, -178.4, .7, -2.8); who.visible = false; const ANI = [['🦔', 'a hedgehog'], ['🐰', 'a bunny'], ['🐿️', 'a squirrel'], ['🦉', 'an owl'], ['🐸', 'a frog'], ['🦡', 'a badger']]; let k = -1, show = 0;
      c.tap(lg, () => { k = (k + 1) % ANI.length; setToySymbol(who, ANI[k][0]); groundToy(who); who.visible = true; show = 2.5; Sound.giggle(); c.say(`🪵 Peekaboo! It's ${ANI[k][1]}!`); c.disc('log', '🪵 Who is in the hollow log? Tap it to see!'); }, -180);
      return (dt, t) => { if (show > 0) { show -= dt; const w = Math.min(1, (2.5 - show) * 3); who.position.x = -178.4 + w * .9; who.position.y = who.userData.groundY + (w < 1 ? Math.abs(Math.sin(t * 14)) * .12 : 0); if (show <= 0) who.visible = false; } }; }, /* (build 144: it stands and hops on the ground, not in the air) */
    // A sound clue always has matching pictures, so the search works with sound off.
    () => { /* (build 64: a little birdhouse on a post, not a floating ear picture) */ const listen = new THREE.Group(); listen.position.set(-187, 0, -2.2); c.add(listen);
      { const b = makeBatch(); b.put(new THREE.CylinderGeometry(.07, .09, 1.5, 10), 0, .75, 0, '#8a5a3a'); b.put(W.rbox(.6, .6, .5, .08), 0, 1.75, 0, '#ffd9a8');
        b.put(new THREE.ConeGeometry(.55, .4, 4).rotateY(Math.PI / 4), 0, 2.25, 0, '#ff7a9a', [1, 1, .85]); b.put(new THREE.CylinderGeometry(.12, .12, .02, 20), 0, 1.8, .26, '#3a2a1a', 1, [Math.PI / 2, 0, 0]);
        b.put(new THREE.CylinderGeometry(.025, .025, .22, 6), 0, 1.6, .32, '#8a5a3a', 1, [Math.PI / 2, 0, 0]); listen.add(b.mesh(shinyMat())); } /* (one mesh) */ const owl = c.toy('🦉', 1.2, -201, 2.2, -3); owl.visible = false; let listening = world.adventures?.events.includes('woods_listen') || false;
      /* (build 144, the family's report: the little owl pictures were too small to see) big owl pictures on posts along the path; after the owl call they light up one after another, pointing the way */ const owlSigns = [-190, -194, -198].map(x => { c.cyl(x, 0, -2, .06, .07, 1.3, '#8a5a3a'); return c.sign('🦉', 1.05, x, 1.75, -1.95); });
      c.tap(listen, () => { listening = true; api.event?.({ type: 'activity', id: 'woods_listen' }); Sound.tone(420, .3, 'sine', .05, 1); Sound.tone(340, .4, 'sine', .05, 1, .4); c.say('🦉 Hoo hoo! Follow the owl pictures to the hidden owl!'); }, -187, { icon: '👂', label: 'Owl call', action: 'Listen', disc: 'woods_listen' });
      const reveal = () => { if (!listening) { c.say('🏠 Tap the little birdhouse, then follow the owl pictures!'); return; } owl.visible = true; api.event?.({ type: 'activity', id: 'woods_found' }); Sound.giggle(); c.say('🦉 You found the owl! Hoo hoo!'); };
      const hiding = c.sph(-201, .8, -3, .8, '#3f8f4a', { m: { r: .9 } }); c.tap(hiding, reveal, -201, { icon: '🦉', label: 'Hidden owl', action: 'Find owl', disc: 'woods_found' }); c.tap(owl, reveal);
      return (dt, t) => { const on = listening && !owl.visible; owlSigns.forEach((sg, i) => { const k = on ? Math.max(0, Math.sin(t * 3 - i * 1.1)) : 0; sg.scale.setScalar(1 + k * .25); sg.position.y = 1.75 + k * .15; }); }; },
    // the berry bush (build 190, hands-on): she takes the basket (tap it, or 🐾), taps the bush (a shake) and a berry falls out
    //  somewhere along the path; she runs under it to catch it in the basket. A berry that lands just waits on the path to be
    //  picked up (walk into it with the basket), so there is no losing. Six berries: a berry party, and the bush grows more.
    () => { const BX = -195, KX = -192.4; const bush = c.sph(BX, .9, -3, 1.1, '#3f8f4a', { m: { r: .9 } }); bush.scale.set(1.3, .9, .9); bush.userData.dynamic = true;
      const berries = []; for (let i = 0; i < 6; i++) { const q = c.sph(-195.8 + (i % 3) * .8, 1.2 + Math.floor(i / 3) * .5, -2.2, .13, '#c2185b', { m: { r: .4 } }); q.userData.dynamic = true; q.userData.home = q.position.clone(); q.userData.st = 'bush'; berries.push(q); }
      const basket = c.cyl(KX, 0, -2, .5, .4, .5, '#c8925a', { r: .8 }); basket.userData.dynamic = true;
      const hand = new THREE.Mesh(new THREE.CylinderGeometry(.32, .26, .32, 14), basket.material); hand.position.set(0, .05, .1);
      let n = 0, air = 0, shake = 0, told = false; const holding = () => G.holding === hand;
      const putBack = () => { if (holding()) G.hold(null); basket.visible = true; };
      const take = () => { if (holding()) { putBack(); c.say('🧺 The basket goes back.'); return; } if (P.layer !== '' || P.ride) return; G.hold(hand); basket.visible = false; Sound.click(); c.say('🧺 You have the basket! Tap the bush to shake down a berry, then catch it!'); c.disc('berries', '🧺 Take the basket and catch the berries!'); };
      const grow = () => { for (const q of berries) { q.userData.st = 'bush'; q.visible = true; q.position.copy(q.userData.home); } n = 0; };
      const catchIt = (q, how) => { if (how === 'Caught it!') air++; q.userData.st = 'got'; q.visible = false; n++; Sound.tone(500 + n * 60, .12, 'triangle', .05, 1.2); c.burst(q.position.x, q.position.y, q.position.z, ['#c2185b', '#ffffff'], 6, 1.2);
        if (n === 6) { Sound.giggle(); c.burst(P.x, 2, 0, ['#c2185b', '#7b1fa2', '#ffd23f', '#fff'], 20, 3); c.say('🧺 Six berries in the basket! A berry party! Yummy!'); c.disc('berries6', '🧺 Catch all six berries!'); setTimeout(grow, 2500); }
        else c.say(`🫐 ${['', 'One', 'Two', 'Three', 'Four', 'Five'][n]}! ${how}`); };
      c.tap(basket, take, KX, { icon: '🧺', label: 'Berry basket', action: 'Take the basket', disc: 'berries' });
      c.tap(bush, () => { shake = .5; Sound.tone(300, .1, 'triangle', .04, .8); const q = berries.find(r => r.userData.st === 'bush');
        if (!q) { if (berries.every(r => r.userData.st === 'got')) return; c.say('🫐 The berries are on the path. Pick them up!'); return; }
        const u = q.userData; u.st = 'fall'; u.vy = 3; u.tx = BX + (Math.random() < .5 ? -1 : 1) * (1 + Math.random() * 2.2); u.vx = (u.tx - q.position.x) / 1.1; u.vz = (0 - q.position.z) / 1.1;
        if (!holding()) c.say('🫐 A berry fell! Take the basket 🧺 to catch them!'); }, BX);
      G.woodBerries = { get holding() { return holding(); }, get n() { return n; }, get air() { return air; }, berries, take };
      return dt => { dt = Math.min(dt, .1); if (shake > 0) { shake -= dt; bush.rotation.z = Math.sin(shake * 40) * .06 * shake * 2; } else bush.rotation.z = 0;
        if (holding() && (Math.abs(P.x - BX) > 25 || P.layer !== '')) putBack(); else if (!holding() && !basket.visible && G.holding !== hand) basket.visible = true;
        for (const q of berries) { const u = q.userData;
          if (u.st === 'fall') { u.vy -= 6 * dt; q.position.x += u.vx * dt; q.position.z += u.vz * dt; q.position.y += u.vy * dt; if (Math.abs(q.position.x - u.tx) < .05) u.vx = 0; if (Math.abs(q.position.z) < .05) u.vz = 0;
            if (holding() && Math.abs(q.position.x - P.x) < .8 && q.position.y > P.y + .4 && q.position.y < P.y + 1.9 && u.vy < 0) { catchIt(q, 'Caught it!'); continue; }
            if (q.position.y <= .13) { q.position.y = .13; u.st = 'ground'; Sound.tone(220, .06, 'sine', .03, 1); } }
          else if (u.st === 'ground' && P.layer === '' && P.y < .6 && Math.abs(q.position.x - P.x) < .6) { if (holding()) catchIt(q, 'Picked it up!'); else if (!told) { told = true; c.say('🫐 Take the basket 🧺 to pick up berries!'); } } } }; },
    // leaf piles on the path: run through them and the leaves fly everywhere
    () => { const piles = [-207, -212, -217].map(x => { const p2 = c.sph(x, 0, 0, .9, pick(['#e8902a', '#d9682a', '#f2b23a']), { m: { r: .9 } }); p2.scale.y = .35; return { p2, x, t: 0 }; });
      return (dt) => { for (const q of piles) { q.t = Math.max(0, q.t - dt); if (q.t <= 0 && P.layer === '' && Math.abs(P.x - q.x) < 1 && P.y < .8 && Math.abs(P.vx) > 1) { q.t = 2; c.burst(q.x, .5, 0, ['#e8902a', '#d9682a', '#f2b23a', '#8a5a2a'], 22, 3.5); Sound.whoosh ? Sound.whoosh() : Sound.click(); c.disc('leaves', '🍂 Crunch! Run through the leaf piles!'); } q.p2.scale.y = .35 * (q.t > 0 ? .4 + (2 - q.t) * .3 : 1); } }; },
    // the creek: stepping logs across (jump from log to log), with a gem on the tall one
    () => { const w = new THREE.Mesh(new THREE.BoxGeometry(7, .05, 13.3), mat('#4fb3ff', { r: .15, cc: .6 })); w.position.set(-226, .02, -4.35); c.add(w); /* (build 60: the creek stops before the train track; it used to run over the rails) */
      for (const [x, y] of [[-223.5, .5], [-226, 1.0], [-228.5, .5]]) { c.cyl(x, 0, -.4, .45, .5, y, '#8a5a2a', { r: .9 }); c.plat(x - .5, x + .5, y, { z: -.4, step: true, stepMax: .6, onLand: () => c.disc('logs', '🪵 Hop across the stepping logs!') }); } },
    // (build 159, every activity hands-on) THE FIREFLY JAR: tap it (or 🐾) and six fireflies fly out and drift along the
    //  woods path, glowing. She catches each one by walking or jumping into it (or tapping it): it zips back into the jar,
    //  and the jar glows brighter. All six: "the jar glows like a lantern!" Tap the jar again and they fly out for another go.
    () => { const JX = -240, jar = c.cyl(JX, .6, -2.4, .35, .35, .8, '#cfefff', { m: { r: .1, cc: .6 } }); jar.material = jar.material.clone(); jar.material.emissive = new THREE.Color('#fff58a'); jar.material.emissiveIntensity = 0; c.block(JX, 0, -2.4, 1, .6, 1, '#9a6a3a', { r: .1 });
      const flyM = mat('#fff58a', { em: '#fff58a', ei: 2 }), flies = [-253, -248, -244, -235, -231, -226].map((hx, i) => { const f = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), flyM); f.visible = false; f.userData.dynamic = true; c.add(f); return { f, hx, hy: 1 + (i % 3) * .6, ph: i * 1.3, st: 'jar', t: 0, i }; });
      let caught = 0, flying = false;
      const release = () => { if (flying) return; flying = true; caught = 0; jar.material.emissiveIntensity = 0; for (const q of flies) { q.st = 'out'; q.t = 0; q.f.visible = true; q.f.position.set(JX, 1, -2.4); } Sound.twinkle(); c.say('✨ Out fly the fireflies! Catch them: walk or jump into them, or tap them!'); c.disc('fireflies', '✨ Let the fireflies out and catch them again!'); };
      const catchOne = q => { if (q.st !== 'out') return; q.st = 'home'; q.t = 0; q.from = q.f.position.clone(); caught++; Sound.tone(880 + caught * 90, .15, 'sine', .05, 1.5); c.burst(q.f.position.x, q.f.position.y, q.f.position.z, ['#fff58a', '#ffffff'], 8, 1.4);
        c.say(caught < 6 ? `✨ You caught a firefly! ${NUM[caught]}!` : '✨ You caught all six fireflies! The jar glows like a lantern!'); if (caught === 6) { flying = false; c.disc('fireflyjar'); Sound.chime(); } };
      c.tap(jar, release, JX, { icon: '✨', label: 'Firefly jar', action: 'Let the fireflies out!', disc: 'fireflies' }); for (const q of flies) c.tap(q.f, () => catchOne(q));
      return (dt, t) => { for (const q of flies) { q.t += dt;
          if (q.st === 'out') { const k = Math.min(1, q.t / 1.5), x = q.hx + Math.sin(t * .9 + q.ph) * 1.6, y = q.hy + Math.sin(t * 1.7 + q.ph) * .35, z = -.6 + Math.sin(t * 1.1 + q.ph) * .5; q.f.position.set(JX + (x - JX) * k, 1 + (y - 1) * k, -2.4 + (z + 2.4) * k);
            q.f.scale.setScalar(.8 + Math.abs(Math.sin(t * 6 + q.ph)) * .6); if (k >= 1 && Math.abs(P.x - q.f.position.x) < .8 && q.f.position.y > P.y - .2 && q.f.position.y < P.y + 1.9 && P.layer === '') catchOne(q); }
          else if (q.st === 'home') { const k = Math.min(1, q.t / .6); q.f.position.set(q.from.x + (JX - q.from.x) * k, q.from.y + (.75 - q.from.y) * k + Math.sin(k * Math.PI) * 1.2, q.from.z + (-2.4 - q.from.z) * k); if (k >= 1) { q.st = 'jar'; } }
          else if (q.f.visible) { q.f.position.set(JX + Math.sin(t * 3 + q.ph) * .18, .7 + ((q.i * .13 + t * .2) % .5), -2.4 + Math.cos(t * 3 + q.ph) * .18); q.f.scale.setScalar(.55); } }
        const want = caught / 6 * 1.4 * (.85 + Math.sin(t * 3) * .15); jar.material.emissiveIntensity += (want - jar.material.emissiveIntensity) * Math.min(1, dt * 4); }; },
    // paw prints on the path lead to the fox den, where Rusty the fox cub lives
    () => { for (let i = 0; i < 8; i++) { const pr = c.sign('🐾', .45, -247 - i * 1.6, .03, (i % 2) * .4 - .2);  }
      const den = c.sph(-263, 0, -4.4, 2, '#8a6a4a', { m: { r: .95 } }); den.scale.set(1.3, .7, 1); const hole = c.sph(-263, .4, -2.7, .7, '#3a2a1a', { m: { r: 1 } }); hole.scale.set(1, .8, .3);
      const pal = palAtHome(c, 'fox'); c.tap(den, () => { c.say(X.pals.fox ? '🦊 This is Rusty\'s den!' : '🦊 Somebody lives here... tap the little fox to say hello!'); Sound.click(); });
      return (dt, t) => { pal && pal(dt, t); }; },
    // (build 117) THE WOODS ARE ALIVE: woodland friends and pets to befriend (planet-life.js), built and freed with the woods;
    //  15 m apart, so at most two are on screen at once (three in view measured slower)
    () => lifeHere(c, [['shroomy', -160, -5.6], ['hedgehog', -175, -5.6], ['puffball', -190, -5.6], ['ladybug', -205, -5.4], ['otterpup', -220, -5.6], ['raccoonkit', -235, -5.6], ['twiggy', -250, -5.6], ['fawn', -268, -6.8]]),
  ];

  // =================== ❄️ FROSTY PEAKS (x -404 to -272) ===================
  builders.frosty = c => [
    ...familyParts(c, 'frosty'),
    // (stage 13) snow-capped ridgeline, drifts, snow-loaded pines and an ice arch
    () => { G.frostyDetail = buildFrostyDetail({ add: c.add }); },
    () => lifeHere(c, [['drawingteal', -288, -3.6]]),
    // the sledding hill: climb the snowy steps, tap the sled at the top and whoosh down the other side
    () => { const hill = c.sph(-328, -2.2, -5.5, 8, '#f3f8ff', { m: { r: .9, cc: 0 } }); hill.scale.set(1, .9, .55);
      for (const [a, b, y] of [[-318.5, -320.5, 1.2], [-321, -323, 2.4], [-323.5, -325.5, 3.6], [-326, -331, 4.8]]) { c.plat(Math.min(a, b), Math.max(a, b), y, { z: -1.9 }); } /* (build 62: icy blue steps, not grey boxes against the snow) */
      // (gfx) the four ice steps are one shaded mesh (they were 4 plain boxes), the same sizes: stacked ice blocks in two blues with soft courses, snow on top, a snow lip over the front
      c.shaded(put => { for (const [a, b, y] of [[-318.5, -320.5, 1.2], [-321, -323, 2.4], [-323.5, -325.5, 3.6], [-326, -331, 4.8]]) { const x = (a + b) / 2, w = Math.abs(b - a);
        for (let y0 = 0, k = 0; y0 < y - .01; y0 += 1.2, k++) for (let i = 0, n = Math.round(w / 2); i < n; i++) put(x - w / 2 + w / n * (i + .5), y0, -2.0, w / n, 1.2, 1.6, (k + i) % 2 ? '#a9d2f0' : '#b9dcf5', { r: .1, topCol: '#f6fbff', ao: y0 ? .1 : .26, side: .8, bands: .4, bandK: .05 });
        put(x, y - .12, -1.19, w - .1, .12, .1, '#f6fbff', { r: .045, ao: 0 }); } }); /* (build 124: the steps stand just behind her path, so she walks in front of them, never through them; she steps back onto them as she climbs) */
      const sled = new THREE.Group(); sled.position.set(-330, 4.8, -1.9); c.add(sled); const base = new THREE.Mesh(W.rbox(1.3, .18, .7, .08), mat('#ff4f6a')); base.position.y = .25; sled.add(base); for (const z of [-.3, .3]) { const run = new THREE.Mesh(W.rbox(1.5, .06, .06, .03), mat('#ffd23f', { m: .5 })); run.position.set(0, .08, z); sled.add(run); }
      const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-331, 5.4, -1.9), new THREE.Vector3(-334, 4.6, -1.4), new THREE.Vector3(-338, 2.6, -.6), new THREE.Vector3(-342, 1, -.2), new THREE.Vector3(-346, .6, 0)]);
      chute(c, mat, path, '#cfe9ff', '#ffffff'); /* (build 125) the icy run the sled slides down */
      c.tap(sled, () => { if (P.y < 4.3) { c.say('🛷 Climb up the snowy steps to the sled!'); return; } api.startSlide(path); c.disc('sled', '🛷 Wheee! Sledding down the hill!'); c.say('🛷 Wheee!'); }, -330, { y: 4.8, hintY: 1.4 }); }, // (build 49: PAW works at the top: the sled sits 4.8 m up, and PAW only reaches things near her height)
    // build a snowman: each tap adds a part, then a carrot nose and a hat
    () => { const pile = c.sph(-300, 0, -2.6, .9, '#ffffff', { m: { r: .9, cc: 0 } }); pile.scale.y = .4; const parts = []; let k = 0;
      const STEPS = [() => c.sph(-297, .8, -2.6, .8, '#ffffff', { m: { r: .9, cc: 0 } }), () => c.sph(-297, 2, -2.6, .6, '#ffffff', { m: { r: .9, cc: 0 } }), () => c.sph(-297, 2.95, -2.6, .45, '#ffffff', { m: { r: .9, cc: 0 } }),
        () => { const n = new THREE.Mesh(new THREE.ConeGeometry(.09, .5, 10), mat('#ff8a1f')); n.rotation.z = -Math.PI / 2; n.position.set(-296.5, 2.95, -2.2); n.rotation.y = -.6; c.add(n); return n; }, () => c.toy('🎩', .8, -297, 3.55, -2.6)];
      if (world.adventures?.events?.includes('snow_built')) { for (const build of STEPS) parts.push(build()); k = STEPS.length; }
      const roll = c.sph(-302, .35, -1.5, .35, '#ffffff', { m: { r: .9, cc: 0 } });
      // (build 160, every activity hands-on) ROLL THE SNOWBALLS: tap the little snowball (or 🐾) and she pushes it along the
      //  snow: the further she rolls it, the bigger it grows. Big enough, she pushes it to the snowman and it goes on: the big
      //  bottom, then the middle, then the head (then tap the snowman for the carrot nose and the hat). Tapping the snow pile
      //  still builds it quickly too.
      const SIZES = [.8, .6, .45]; let pushing = false, rr = .25, told = false;
      const home = () => { pushing = false; rr = .35; roll.scale.setScalar(1); roll.position.set(-302, .35, -1.5); };
      c.tap(roll, () => { api.event?.({ type: 'activity', id: 'snow_rolled' }); Sound.boing(); if (k >= 3) { c.say('⛄ The snowman has all its snowballs! Tap it for a carrot nose and a hat!'); return; } if (P.layer !== '' || P.ride) return; pushing = true; rr = .25; told = false;
        c.say(['⚪ Roll the snowball along the snow! It grows bigger and bigger! Make a BIG one for the bottom!', '⚪ Now roll a middle-sized snowball!', '⚪ Now a little one for the head!'][k]); c.disc('snowroll'); }, -302, { icon: '⚪', label: 'Snowball', action: 'Roll snowball', disc: 'snow_rolled' });
      c.tap(pile, () => { if (k < STEPS.length) { parts.push(STEPS[k]()); k++; Sound.tone(400 + k * 70, .12, 'sine', .05, 1.2); c.say(['⛄ A big snowball!', '⛄ Now the middle!', '⛄ And the head!', '🥕 A carrot nose!', '🎩 A hat! Hello, Mister Snowman!'][k - 1]); c.disc('snowman', '⛄ Tap the snow to build a snowman!'); if (k === STEPS.length) { api.event?.({ type: 'activity', id: 'snow_built' }); Sound.giggle(); c.burst(-297, 3.5, -2.6, ['#ffffff', '#9fe6ff'], 20, 3); } }
        else { for (const q of parts) c.remove(q); parts.length = 0; k = 0; c.say('☀️ The sun melted the snowman! Build a new one!'); } }, -300, { icon: '⛄', label: 'Snow friend', action: 'Build snow friend', disc: 'snowman' });
      return dt => { if (!pushing) return; if (P.layer !== '' || P.ride || P.x < -335 || P.x > -285) { home(); return; }
        const f = P.facing || 1, want = SIZES[Math.min(2, k)]; if (Math.abs(P.vx) > 1 && P.grounded) { rr = Math.min(want, rr + Math.abs(P.vx) * dt * .045); roll.rotation.z -= P.vx * dt / Math.max(.3, rr); }
        roll.scale.setScalar(rr / .35); roll.position.set(P.x + f * (rr + .45), rr, -.7);
        if (rr >= want && !told) { told = true; Sound.tone(660, .15, 'sine', .05, 1.3); c.say('⛄ Big enough! Push it to the snowman!'); }
        if (rr >= want - .001 && Math.abs(roll.position.x + 297) < 1.4 && k < 3) { parts.push(STEPS[k]()); k++; Sound.tone(400 + k * 70, .15, 'sine', .05, 1.2); c.burst(-297, 1 + k * .8, -2.6, ['#ffffff', '#9fe6ff'], 14, 2);
          c.say(['⛄ The big bottom snowball!', '⛄ The middle snowball!', '⛄ The head! Now tap the snowman for a carrot nose and a hat!'][k - 1]); c.disc('snowman'); if (k === 3) c.disc('snowrolled3'); home(); } }; },
    // (build 144, the family's request: really throw snowballs) SNOWBALL TOSS: tap the snow pile and she scoops and packs a
    //  snowball (it grows in her hand). Then tap the target exactly where you want it to go: the snowball flies there and
    //  leaves a splat. The middle is a bullseye! The splats melt away after a while.
    () => { const TX = -312, TY = 2, TZ = -3.95; c.cyl(TX, 0, -4, .08, .08, 2, '#9a6a3a'); const rings = [[1, '#ff4f6a', 0], [.6, '#ffffff', .05], [.25, '#ff4f6a', .1]].map(([r, col, dz]) => { const m = c.cyl(TX, TY + dz * .1, TZ + dz, r, r, .12, col); m.rotation.x = Math.PI / 2; return m; });
      const pile = c.sph(-306.5, 0, -1.6, .55, '#ffffff', { m: { r: .9, cc: 0 } }); pile.scale.y = .5;
      const ballM = mat('#ffffff', { r: .9, cc: 0 }), held = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), ballM); held.scale.setScalar(.01);
      let st = 'none', t0 = 0, hits = 0; const flying = [], splats = [];
      const make = () => { if (st === 'ready') { throwAt(null); return; } /* (build 148: 🐾 again throws it at the middle of the target) */ if (st !== 'none' || P.layer !== '' || Math.abs(P.x + 306.5) > 4) return; st = 'make'; t0 = 0; G.hold(held); held.scale.setScalar(.05); Sound.noise ? Sound.noise(.5, 300, 1200, .04) : Sound.click(); c.say('❄️ Scoop, pat, pat... making a snowball!'); };
      const throwAt = h => { if (st === 'none') { c.say('❄️ Make a snowball first: tap the snow pile!'); return; } if (st !== 'ready') return;
        const from = new THREE.Vector3(); held.getWorldPosition(from); G.hold(null); st = 'none';
        const to = h ? h.point.clone() : new THREE.Vector3(TX, TY, TZ + .12); to.z = TZ + .14; const b = new THREE.Mesh(held.geometry, ballM); b.scale.setScalar(.22); b.position.copy(from); c.add(b); flying.push({ b, from, to, t: 0 }); Sound.whoosh ? Sound.whoosh() : Sound.click(); };
      c.tap(pile, make, -306.5, { icon: '⚪', label: 'Snow pile', action: 'Make a snowball', disc: 'snowball' }); for (const r of rings) c.tap(r, throwAt);
      return dt => {
        if (st !== 'none' && (P.layer !== '' || Math.abs(P.x + 306.5) > 12 || G.holding !== held)) { st = 'none'; if (G.holding === held) G.hold(null); }
        if (st === 'make') { t0 += dt; held.scale.setScalar(.05 + Math.min(1, t0 / .9) * .17); if (t0 >= .9) { st = 'ready'; Sound.tone(520, .1, 'sine', .05, 1.2); c.say('❄️ A snowball! Now tap the target where you want to throw it!'); } }
        for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt; const k = Math.min(1, f.t / .7); f.b.position.lerpVectors(f.from, f.to, k); f.b.position.y += Math.sin(k * Math.PI) * 1.6;
          if (k >= 1) { c.remove(f.b); flying.splice(i, 1); hits++; const d = Math.hypot(f.to.x - TX, f.to.y - TY), where = d < .3 ? 0 : d < .65 ? 1 : 2;
            const sp = c.cyl(f.to.x, f.to.y, f.to.z + .02, .16, .16, .03, '#ffffff'); sp.rotation.x = Math.PI / 2; sp.scale.set(1.4, 1, 1.1); splats.push({ m: sp, life: 6 });
            Sound.tone([880, 520, 300][where], .18, 'square', .03, .6); c.burst(f.to.x, f.to.y, f.to.z + .2, where ? ['#ffffff', '#dff3ff'] : ['#ffd23f', '#ffffff', '#ff4f6a'], where ? 12 : 26, 2);
            c.disc('snowball'); if (!where) c.disc('bullseye'); // (no separate note: what she hears is what happened, BULLSEYE included)
            c.say(['🌟 BULLSEYE! Right in the middle!', '❄️ Splat! Close to the middle!', '❄️ Splat! On the target!'][where] + (hits % 5 === 0 ? ` ${NUM[5]} snowballs!` : '')); } }
        for (let i = splats.length - 1; i >= 0; i--) { const sp = splats[i]; sp.life -= dt; if (sp.life < 1) sp.m.scale.setScalar(Math.max(.01, sp.life) * 1.2); if (sp.life <= 0) { c.remove(sp.m); splats.splice(i, 1); } } }; },
    // the frozen pond: step on the ice and you glide along (slippery!)
    () => { const ice = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .06, 48), mat('#bfe6ff', { r: .08, cc: .8 })); ice.scale.set(7.2, 1, 2.68); /* (build 64: an oval pond, not a hard-edged rectangle) */ ice.position.set(-361, .03, -1.22); /* (build 62: ends at the path's front edge, never past it) */ /* (build 60: the pond stops before the train track) */ ice.receiveShadow = true; c.add(ice); let glide = 0, was = false;
      return dt => { const keys = api.getKeys(), on = P.layer === '' && P.grounded && P.y < .3 && P.x > -368 && P.x < -354 && !P.ride, held = keys.left || keys.right;
        if (on && Math.abs(P.vx) > 1 && held) glide = P.vx; if (on && !held && Math.abs(glide) > .3) { P.x = Math.max(-367.5, Math.min(-354.5, P.x + glide * dt)); glide *= Math.max(0, 1 - dt * .7); if (!was) { c.say('⛸️ Wheee! Slippery ice!'); c.disc('ice', '⛸️ Slide across the frozen pond!'); } was = true; } else if (!on) { glide = 0; was = false; } }; },
    // the igloo: tap it, it glows warm inside
    () => { const ig = c.sph(-380, 0, -4.4, 2.4, '#f3f8ff', { m: { r: .6, cc: 0 } }); ig.scale.y = .8; const door = c.sph(-380, 0, -2.3, .9, '#cfe3f7', { m: { r: .6, cc: 0 } }); door.scale.set(1, 1.1, .8); const glow = c.sph(-380, .2, -2.05, .55, '#ffcf6a', { m: { em: '#ffb23f', ei: .05 } }); glow.material = glow.material.clone(); let warm = 0;
      // (build 149, the family's request: "like walking into an actual house") GO INSIDE THE IGLOO: the round door takes her into
      //  the igloo's own room (rooms.js): ice-block walls, a crackling fire, hot cocoa and a sleepy baby penguin. The door glows warm.
      const goIn = () => { if (P.ride || P.layer !== '') return; rooms.enter('igloo', -380); c.disc('igloo', '🏠 Go inside the igloo!'); };
      c.tap(door, goIn, -380, { icon: '🚪', label: 'Igloo', action: 'Go inside!', hintY: 2.4 }); c.tap(ig, goIn);
      return (dt, t) => { glow.material.emissiveIntensity = .9 + Math.sin(t * 5) * .2; }; },
    // the northern lights (build 191, hands-on): three glowing ice drums on the path, green, blue and pink. She jumps up onto a
    //  drum: it rings a note and its own colour of light starts dancing in the sky (for 15 s; jump again to keep it going). All
    //  three dancing together: "The whole sky is dancing!" and the star on the pole sparkles. The star still says what to do.
    () => { c.cyl(-345, 0, -3.4, .07, .07, 2.6, '#c9a6ff'); const star = c.toy('🌟', 1, -345, 3, -3.4); star.userData.dynamic = true;
      const COL = [['#3cf0b5', 'green', 523], ['#7a7cff', 'blue', 659], ['#ff7ad9', 'pink', 784]], DX = [-341.2, -345, -348.8], DH = .7;
      const rib = COL.map(([col], k) => { const r = new THREE.Mesh(new THREE.BoxGeometry(60, 4, .2), mat(col, { em: col, ei: .9 })); r.position.set(-340, 26 + k * 2, -70); r.visible = false; r.userData.dynamic = true; c.add(r); return r; });
      const on = [0, 0, 0]; let whole = false, shows = 0;
      const drums = COL.map(([col, name, f], k) => { const d = c.cyl(DX[k], 0, -.9, .62, .66, DH, col, { m: { r: .2, em: col, ei: .15 } }); d.material = d.material.clone(); d.userData.dynamic = true;
        c.plat(DX[k] - .62, DX[k] + .62, DH, { z: -.9, onLand: () => { const was = on[k] > 0; on[k] = 15; rib[k].visible = true; d.material.emissiveIntensity = .9; d.scale.y = .85; Sound.tone(f, .5, 'sine', .06, 1.2); c.burst(DX[k], DH + .3, -.9, [col, '#ffffff'], 10, 2);
          c.disc('aurora', '🌌 Jump on the ice drums to make the northern lights!');
          if (on.every(v => v > 0)) { if (!whole) { whole = true; shows++; Sound.twinkle(); Sound.chime(); c.say('🌌 All three colours! The whole sky is dancing!'); c.burst(-345, 3.4, -3.4, ['#3cf0b5', '#7a7cff', '#ff7ad9', '#fff'], 20, 3); c.disc('aurora3', '🌌 Light all three northern lights at once!'); } }
          else if (!was) c.say(`🌌 ${name[0].toUpperCase() + name.slice(1)} lights! ${on.filter(v => v > 0).length === 1 ? 'Jump on the other drums too!' : 'One more drum!'}`); } });
        return d; });
      c.tap(star, () => { Sound.twinkle(); c.say('🌌 Jump up on the three ice drums to light up the sky!'); }, -345);
      G.aurora = { get on() { return on.map(v => v > 0); }, get shows() { return shows; }, DX, DH };
      return (dt, t) => { dt = Math.min(dt, .1); for (let k = 0; k < 3; k++) { const d = drums[k]; d.scale.y += (1 - d.scale.y) * Math.min(1, dt * 8);
          if (on[k] > 0) { on[k] -= dt; const r = rib[k]; r.rotation.z = Math.sin(t * .6 + k) * .15; r.position.y = 26 + k * 2.2 + Math.sin(t * .9 + k * 2) * 1.5; if (on[k] <= 0) { r.visible = false; d.material.emissiveIntensity = .15; whole = false; } } }
        if (whole) star.rotation.y = t * 3; }; },
    // Pebble the penguin waits by the igloo; little penguins waddle about
    () => { const pens = [-366, -386].map(x => { const m = makePalMesh('penguin'); m.scale.setScalar(.8); m.position.set(x, 0, -3.4); c.add(m); c.tap(m, () => { m.userData.flap = 1.2; Sound.tone(1000, .08, 'sine', .04, 1.3); c.say('🐧 Squeak squeak! A happy penguin!'); c.disc('penguins'); }); return { m, x }; });
      const pal = palAtHome(c, 'penguin');
      return (dt, t) => { for (const q of pens) { const f = q.m.userData.flap || 0; q.m.userData.flap = Math.max(0, f - dt); const F = (PW.face = true, PW.react = f, PW.stride = .22, PW.stepH = .04, PW.roll = .13, PW.hopH = .2, palWalk(q.m, q.x + Math.sin(t * .5 + q.x) * 1.6, dt, PW)); /* (animation pass 5: they waddle the way they go, and a tap is a flapping hop that fades) */ if (q.m.userData['fl-1']) { q.m.userData['fl-1'].rotation.x = Math.sin(t * 20) * .8 * F; q.m.userData.fl1.rotation.x = -Math.sin(t * 20) * .8 * F; } } pal && pal(dt, t); }; },
    // gently falling snow around you while you're here (a small pool of flakes that follows the camera)
    () => { const flakes = []; for (let i = 0; i < 28; i++) { const f = c.toy('❄️', .25 + Math.random() * .2, 0, 0, 0); f.userData.o = [Math.random() * 30 - 15, Math.random() * 10, -Math.random() * 8 + 1]; flakes.push(f); }
      return (dt, t) => { const here = P.x > -406 && P.x < -270; for (const f of flakes) f.visible = here; if (!here) return; /* (build 35: snow only falls in Frosty Peaks, not on the farm next door) */ for (const f of flakes) { const o = f.userData.o; o[1] -= dt * .9; if (o[1] < 0) o[1] += 10; f.position.set(P.x + o[0] + Math.sin(t + o[2]) * .4, o[1], o[2]); } }; },
  ];

  // =================== 🚜 HAPPY FARM (x -536 to -404) — build 35 ===================
  // Every activity is picture + sound + spoken words only, and teaches something small: counting (eggs, carrots, apples,
  // ducklings), colours (the rainbow sheep), animal names and sounds (the barn), growing (seed → sprout → carrot).
  const COLOURS = [['#ff6fae', 'pink'], ['#4fa8ff', 'blue'], ['#ffd23f', 'yellow'], ['#3cc46e', 'green'], ['#a15cff', 'purple'], ['#ff8a1f', 'orange'], ['#ffffff', 'white']];
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
  builders.farm = c => [
    ...familyParts(c, 'farm'),
    // (stage 14) fenced paddock, crop rows, round bales and a barn cupola
    () => { G.farmDetail = buildFarmDetail({ add: c.add }); },
    () => lifeHere(c, [['drawingwave', -486, -4.5]]),
    // the red barn: tap the doors and an animal comes out to say hello (a different one each time)
    () => { // (gfx) the barn body, its white eave board and the hayloft door are one shaded mesh (they were 3): the same 7 x 4.2 x 4 m body, with plank lines, white corner boards, a white frame round the doorway and a dark inside behind the sliding doors
      c.shaded((put, hb) => { put(-420, 0, -5.6, 7, 4.2, 4, '#d8443c', { r: .12, ao: .22 }); put(-420, 4.2, -3.55, 7.2, .25, .2, '#ffffff', { r: .05, ao: 0 });
        for (const s of [-1, 1]) { put(-420 + s * 3.33, 0, -3.6, .3, 4.2, .1, '#ffffff', { r: .03, ao: .15 }); for (const dx of [1.95, 2.55]) put(-420 + s * dx, .05, -3.6, .035, 4.1, .03, '#b23229', { r: .01, flat: true }); }
        for (const dx of [-1.25, 1.25]) put(-420 + dx, 2.9, -3.6, .035, 1.25, .03, '#b23229', { r: .01, flat: true });
        put(-420, 0, -3.6, 3.1, 2.76, .03, '#4a1f1c', { r: .01, flat: true }); put(-420, 2.76, -3.6, 3.5, .14, .04, '#ffffff', { r: .015, flat: true }); for (const s of [-1, 1]) put(-420 + s * 1.68, 0, -3.6, .14, 2.76, .04, '#ffffff', { r: .015, flat: true });
        const bx = new THREE.BoxGeometry(1, 1, 1); hb.put(bx, -420, 2.95, -3.55, '#8a2a24', [1.5, 1.05, .12]); hb.put(bx, -420, 2.95, -3.47, '#ffffff', [1.6, .1, .06]); hb.put(bx, -420, 2.95, -3.47, '#ffffff', [.1, 1.1, .06]); bx.dispose(); }); /* a real hayloft door with a white cross, instead of the little door picture that floated on the wall */
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5, 2.2, 4).rotateY(Math.PI / 4), mat('#8a2a24', { r: .8 })); roof.scale.z = .62; /* (build 48: the barn roof was crooked, like the house's was) */ roof.position.set(-420, 5.3, -5.6); c.add(roof);
      const rails = [], doors = [-1, 1].map(s2 => { const d = c.block(-420 + s2 * .8, 0, -3.5, 1.6, 2.8, .16, '#b8322c', { r: .08 }); rails.push(c.block(-420 + s2 * .8, 1.4, -3.4, 1.4, .14, .06, '#ffffff', { r: .02 })); return d; }); /* (build 124: each door's white rail slides with its door, so the animal never stands behind a rail floating in the doorway) */
      const who = c.toy('🐴', 1.4, -420, 1.1, -3.1); who.visible = false; const ANI = [['🐴', 'a horse', 'Neigh!', 520], ['🐄', 'a cow', 'Moo!', 140], ['🐐', 'a goat', 'Maa!', 600], ['🐑', 'a sheep', 'Baa!', 480], ['🐓', 'a rooster', 'Cock-a-doodle-doo!', 900]]; let k = -1, show = 0;
      const open = () => { k = (k + 1) % ANI.length; setToySymbol(who, ANI[k][0]); who.position.z = -3.4; groundToy(who); who.visible = true; show = 4.2; Sound.tone(ANI[k][3], .25, 'sawtooth', .025, .7); Sound.tone(ANI[k][3] * .8, .3, 'sawtooth', .02, .7, .25); c.say(`${ANI[k][0]} ${ANI[k][2]} It's ${ANI[k][1]}!`); c.disc('barn', '🏚️ Tap the barn doors: who lives inside?'); };
      c.tap(doors[0], open, -420); c.tap(doors[1], open); c.tap(who, open);
      return (dt, t) => { if (show > 0) { show -= dt; const o = Math.min(1, (4.2 - show) * 3, show * 3), w = Math.min(1, (4.2 - show) / 1.2, show / 1.2); doors[0].position.x = -420.8 - o * 1.4; doors[1].position.x = -419.2 + o * 1.4; rails[0].position.x = doors[0].position.x; rails[1].position.x = doors[1].position.x;
        /* (build 144) it WALKS out on the ground, step by step (a little waddle), says hello, and walks back in: it no longer floats */ const walking = w < 1; who.position.z = -3.4 + w * 2.2; who.position.y = who.userData.groundY + (walking ? Math.abs(Math.sin(t * 12)) * .08 : 0); who.rotation.z = walking ? Math.sin(t * 12) * .1 : 0; who.rotation.y = show < 1.2 ? Math.PI : 0; if (show <= 0) { who.visible = false; who.rotation.y = 0; } } }; },
    // the hen house: tap the hen and she lays an egg in the basket; count to five and the chicks hatch
    () => { // (gfx) the hen house body is a shaded mesh (same size) with plank lines, a white-framed little doorway and white corner boards
      c.shaded(put => { put(-432, 0, -4.4, 2.6, 1.8, 2, '#f2c27a', { r: .1, ao: .26 }); for (const y of [.5, .95, 1.4]) put(-432, y, -3.4, 2.44, .03, .03, '#d9a55c', { r: .01, flat: true });
        put(-432.6, .12, -3.4, .62, .8, .05, '#ffffff', { r: .02, flat: true }); put(-432.6, .12, -3.39, .46, .7, .05, '#6b4a2a', { r: .02, flat: true });
        for (const s of [-1, 1]) put(-432 + s * 1.24, 0, -3.4, .12, 1.8, .06, '#ffffff', { r: .02, ao: .15 }); });
      const rf = new THREE.Mesh(new THREE.ConeGeometry(2, 1, 4).rotateY(Math.PI / 4), mat('#d8443c')); rf.scale.z = .7; /* (build 48: straight coop roof) */ rf.position.set(-432, 2.3, -4.4); c.add(rf);
      const hen = groundToy(c.toy('🐔', 1.1, -431, .7, -2.6)); /* (build 144: on the ground) */ c.cyl(-433.4, 0, -2.4, .55, .45, .45, '#c8925a', { r: .8 }); const eggs = []; const chicks = []; let hatch = 0;
      c.tap(hen, () => { if (hatch) return; const n = eggs.length; const e = c.sph(-433.6 + (n % 3) * .22, .55 + Math.floor(n / 3) * .14, -2.4 + (n % 2) * .1, .11, '#fff6e6', { m: { r: .6 } }); e.scale.y = 1.25; eggs.push(e); Sound.pop ? Sound.pop() : Sound.click(); hen.position.y = 1;
        c.say(`🥚 ${NUM[eggs.length]}!`); c.disc('eggs', '🐔 Tap the hen! Count her eggs.'); if (eggs.length === 5) { hatch = .001; c.say('🥚 Five eggs! Crack crack... the chicks are hatching!'); } }, -431);
      return (dt, t) => { hen.position.y += (.7 - hen.position.y) * Math.min(1, dt * 6); hen.rotation.z = Math.sin(t * 3) * .08;
        if (hatch) { hatch += dt; if (hatch > 1.5 && eggs.length) { for (const e of eggs) c.remove(e); eggs.length = 0; for (let i = 0; i < 5; i++) chicks.push(c.toy('🐥', .5, -433.4, .3, -2.2)); Sound.giggle(); c.burst(-433.4, .6, -2.2, ['#ffe36e', '#fff'], 16, 2); }
          chicks.forEach((ch, i) => { ch.position.x = -433.4 - Math.sin(t * 2 + i) * (1 + i * .4); ch.position.z = -1.6 + Math.cos(t * 1.6 + i * 1.3) * .5; ch.position.y = .3 + Math.abs(Math.sin(t * 9 + i)) * .12; });
          if (hatch > 9) { for (const ch of chicks) c.remove(ch); chicks.length = 0; hatch = 0; } } }; },
    // Truffle the piglet lives by the mud puddle; little piglets splash in it
    () => { const mud = c.cyl(-446, 0, -3.6, 2.2, 2.2, .06, '#7a5236', { r: .2, cc: .5 }); mud.scale.z = .55; const pigs = [-444.6, -447.6].map((x, i) => { const m = makePalMesh('pig'); m.scale.setScalar(.7); m.position.set(x, 0, -3.8); c.add(m); c.tap(m, () => { m.userData.sp = 1.2; Sound.tone(220, .12, 'sawtooth', .03, .8); Sound.tone(180, .14, 'sawtooth', .03, .8, .13); c.say('🐷 Oink oink! Splish splash in the mud!'); c.burst(m.position.x, .3, -3.6, ['#7a5236', '#a07a56'], 10, 2.2); c.disc('mud', '🐷 The piglets love the mud! Tap them.'); }); return { m, x, i }; });
      const pal = palAtHome(c, 'pig');
      return (dt, t) => { for (const q of pigs) { const sp = q.m.userData.sp || 0; q.m.userData.sp = Math.max(0, sp - dt); PW.face = true; PW.react = sp; PW.stride = .3; PW.stepH = .05; PW.roll = .07; PW.hopH = .25; palWalk(q.m, q.x + Math.sin(t * .6 + q.i * 2) * .8, dt, PW); /* (animation pass 5: trotting steps, a turn-around over a few frames, a splashy hop that starts from the mud) */ if (q.m.userData.curl) q.m.userData.curl.rotation.y = t * 5; } pal && pal(dt, t); }; },
    // the rainbow sheep: tap her and her fluffy wool changes colour (and she says the colour)
    () => { const sheep = new THREE.Group(); sheep.position.set(-457, 0, -2.6); c.add(sheep); const wool = new THREE.Mesh(new THREE.SphereGeometry(.7, 18, 12), mat('#ffffff', { r: .95, cc: 0 })); wool.scale.set(1.35, .95, 1); wool.position.y = 1; wool.castShadow = true; sheep.add(wool);
      const puffs = [[-.6, 1.3], [0, 1.55], [.6, 1.3]].map(([x, y]) => { const p2 = new THREE.Mesh(new THREE.SphereGeometry(.38, 14, 10), wool.material); p2.position.set(x, y, 0); sheep.add(p2); return p2; });
      const head = new THREE.Mesh(new THREE.SphereGeometry(.32, 14, 10), mat('#3b2b30', { r: .8 })); head.position.set(1.05, 1.15, 0); sheep.add(head); for (const s2 of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), mat('#ffffff')); e.position.set(1.3, 1.25, s2 * .12); sheep.add(e); const lg = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .6, 8), mat('#3b2b30')); lg.position.set(.5, .3, s2 * .3); sheep.add(lg); const lg2 = lg.clone(); lg2.position.x = -.5; sheep.add(lg2); }
      let k = -1, bounce = 0;
      c.tap(sheep, () => { k = (k + 1) % COLOURS.length; const m2 = mat(COLOURS[k][0], { r: .95, cc: 0 }); wool.material = m2; puffs.forEach(p2 => { p2.material = m2; }); bounce = 1; Sound.tone(480, .2, 'sawtooth', .02, .7); c.say(`🐑 Baa! Now I am ${COLOURS[k][1]}!`); c.burst(-457, 1.8, -2.6, [COLOURS[k][0], '#fff'], 14, 2.4); c.disc('sheep', '🐑 Tap the sheep to change the colour of her wool!'); }, -457);
      return (dt, t) => { bounce = Math.max(0, bounce - dt * 1.5); sheep.position.y = Math.abs(Math.sin(bounce * 9)) * bounce * .5; head.rotation.z = Math.sin(t * 1.5) * .1; }; },
    // the haystack: climb the bales and bounce on the top (a gem floats above it)
    () => { c.add(hayBales([[-464, 0, 3], [-466, 1, 3], [-467.5, 2, 2.2]].map(([x, y, w]) => [x, y, -2.05, w, 1, 1.6]))); /* (build 124: the steps stand just behind her path, so she walks in front of them, never through them; she steps back onto them as she climbs) */ /* (build 54: tied straw bales, one mesh) */ c.sph(-467.5, 2.95, -2.05, .9, '#f0d070', { m: { r: .95, cc: 0 } }).scale.set(1.15, .55, .85); /* (build 125: a straw mound sitting on the top bale; it hung off the side like a flat floating disc) */
      c.plat(-465.5, -462.5, 1, { z: -1.9, step: true, stepMax: 1.05 }); c.plat(-467.5, -464.5, 2, { z: -1.9, step: true, stepMax: 1.05 }); c.plat(-468.6, -466.4, 3.05, { z: -1.9, pad: true, bounce: 12.5, onLand: () => c.disc('hay', '🌾 Boing! Bounce on the haystack!') }); },
    // the vegetable patch: tap a mound to plant a seed, again for a sprout, again for a carrot, then pull it up
    () => { let pulled = 0; for (let i = 0; i < 4; i++) { const x = -476 - i * 1.6; const mound = c.sph(x, 0, -2.2, .55, '#8a5a3a', { m: { r: .95, cc: 0 } }); mound.scale.y = .35; let st2 = 0; const leaf = c.sph(x, .3, -2.2, .15, '#3cc46e', { m: { r: .7 } }); leaf.scale.set(.6, 1.6, .6); leaf.visible = false; const car = c.toy('🥕', .8, x, .9, -2.2); car.visible = false;
        c.tap(mound, () => { st2++; if (st2 === 1) { api.event?.({ type: 'activity', id: 'seed_planted' }); c.say('🌱 Plant a seed!'); Sound.tone(500, .08, 'sine', .04, 1); leaf.visible = true; leaf.scale.set(.3, .5, .3); }
          else if (st2 === 2) { c.say('🌿 It is growing!'); leaf.scale.set(.7, 1.8, .7); Sound.tone(600, .08, 'sine', .04, 1); }
          else if (st2 === 3) { c.say('🥕 A carrot! Tap again to pull it up!'); car.visible = true; car.position.y = .45; Sound.tone(760, .1, 'sine', .04, 1); }
          else { api.event?.({ type: 'activity', id: 'carrot_harvest' }); pulled++; c.say(`🥕 Pop! ${NUM[Math.min(6, pulled)] || pulled} carrot${pulled > 1 ? 's' : ''}!`); Sound.pop ? Sound.pop() : Sound.click(); c.burst(x, .6, -2.2, ['#ff8a1f', '#3cc46e'], 10, 2); leaf.visible = false; car.visible = false; st2 = 0; if (pulled >= 4) pulled = 0; }
          c.disc('garden', '🥕 Plant a seed, watch it grow, and pull up a carrot!'); }, i === 0 ? -478 : undefined, { icon: '🥕', label: 'Vegetable patch', action: 'Grow a carrot', disc: 'garden' }); } },
    // the apple tree: tap it and an apple drops into the basket; count to five
    () => { c.cyl(-492, 0, -3.4, .35, .45, 2.6, '#7a4a2a', { r: .9 }); const crown = c.sph(-492, 3.6, -3.4, 2, '#3f9f4a', { m: { r: .9 } }); crown.scale.y = .8; const apples = []; for (let i = 0; i < 5; i++) { const a = c.sph(-493.2 + i * .6, 3 + (i % 2) * .5, -2, .17, '#e8352e', { m: { r: .4 } }); a.userData.home = a.position.clone(); apples.push(a); }
      c.cyl(-489.6, 0, -2, .55, .45, .45, '#c8925a', { r: .8 }); let n = 0; const falling = [];
      c.tap(crown, () => { const a = apples.find(q => !q.userData.down); if (!a) { apples.forEach(q => { q.userData.down = false; q.position.copy(q.userData.home); }); n = 0; c.say('🍎 New apples grew on the tree!'); return; } a.userData.down = true; falling.push({ a, t: 0, x0: a.position.x, y0: a.position.y }); n++; c.say(`🍎 ${NUM[n]}!`); Sound.tone(400 + n * 70, .1, 'triangle', .05, 1.2); c.disc('apples', '🍎 Tap the apple tree and count the apples!'); if (n === 5) setTimeout(() => c.say('🧺 Five apples in the basket!'), 900); }, -492);
      return dt => { for (let i = falling.length - 1; i >= 0; i--) { const f = falling[i]; f.t += dt; const k = Math.min(1, f.t / .7); f.a.position.set(f.x0 + (-489.6 - f.x0) * k, f.y0 + (.55 - f.y0) * k * k + Math.sin(k * Math.PI) * .6, -2); if (k >= 1) falling.splice(i, 1); } }; },
    // the windmill: its sails turn slowly; tap it and they whizz round
    () => { c.cyl(-503, 0, -5.4, 1.1, 1.5, 6.5, '#f3e6cf', { seg: 16 }); const cap = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.4, 16), mat('#d8443c')); cap.position.set(-503, 7.2, -5.4); c.add(cap);
      const hub = new THREE.Group(); hub.position.set(-503, 5.8, -4.1); c.add(hub); for (let i = 0; i < 4; i++) { const sail = new THREE.Mesh(W.rbox(.7, 3.4, .08, .05), mat('#ffffff', { r: .7 })); sail.position.y = 1.8; const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2; arm.add(sail); hub.add(arm); }
      let fast = 0; c.tap(hub, () => { fast = 5; Sound.whoosh ? Sound.whoosh() : Sound.click(); c.say('🌬️ Whoosh! The windmill spins in the wind!'); c.disc('windmill', '🌬️ Tap the windmill to make it spin!'); }, -503);
      return dt => { fast = Math.max(0, fast - dt); hub.rotation.z += dt * (.4 + fast * 1.6); }; },
    // the duck pond (build 192, hands-on): the three ducklings have wandered off along the farm (by the windmill, under the apple
    //  tree, by the tractor field), peeping. She walks up to one and it waddles after her in a line; she leads them back to the
    //  pond and each one hops in by its mother ("One duckling home!"). All three: they swim round in a line behind her, and a
    //  party. A tap on the mother duck asks for help (and, once they are all home, sends them off to play again).
    () => { const PX = -514, PZ = -3.8; const pond = c.cyl(PX, 0, PZ, 2.6, 2.6, .05, '#4fb3ff', { r: .15, cc: .6 }); pond.scale.z = .6; const mom = c.toy('🦆', 1, PX, .45, PZ); mom.userData.dynamic = true;
      const LOST = [[-504.6, -1.7], [-497.6, -1.5], [-520.8, -1.5]];
      const kids = LOST.map(([x, z], i) => { const m = c.toy('🐤', .5, x, .3, z); m.userData.dynamic = true; return { m, i, st: 'lost', x, z, hx: x, hz: z }; });
      let swim = 0, party = 0, last = P.x, dir = 1;
      const homeCount = () => kids.filter(k => k.st === 'home').length;
      c.tap(mom, () => { Sound.tone(700, .1, 'square', .02, .7); Sound.tone(650, .1, 'square', .02, .7, .12); c.disc('ducks', '🦆 Find the lost ducklings and lead them home to their mother!');
        if (homeCount() === 3) { swim = 0; for (const k of kids) { k.st = 'lost'; k.x = k.hx; k.z = k.hz; } c.say('🦆 Quack! Off they go to play! Can you find them again?'); }
        else c.say(`🦆 Quack quack! My ducklings ran off! ${homeCount() ? 'Find the others' : 'Find them'} and bring them home!`); }, PX);
      c.tap(pond, () => { c.say('💧 Splash!'); Sound.pop ? Sound.pop() : Sound.click(); c.burst(PX, .3, -3.6, ['#9fdcff', '#fff'], 10, 2); });
      for (const k of kids) c.tap(k.m, () => { Sound.tone(1400, .06, 'sine', .03, 1.2); c.say(k.st === 'lost' ? '🐤 Peep peep! Walk up to me and I will follow you!' : '🐤 Peep!'); });
      G.farmDucks = { get states() { return kids.map(k => k.st); }, get home() { return homeCount(); }, kids, PX };
      return (dt, t) => { dt = Math.min(dt, .1); if (Math.abs(P.x - last) > .02) dir = Math.sign(P.x - last); last = P.x;
        swim = Math.max(0, swim - dt); const sp = swim > 0 ? 1.3 : .3, a = t * sp; mom.position.set(PX + Math.cos(a) * 1.7, .45, PZ + Math.sin(a) * .9);
        const free = P.layer === '' && !P.ride, far = Math.abs(P.x - PX) > 40; let n = 0;
        for (const k of kids) {
          if (k.st === 'lost') { k.m.position.set(k.x + Math.sin(t * 1.3 + k.i) * .3, .3 + Math.abs(Math.sin(t * 6 + k.i)) * .06, k.z); k.m.rotation.y = Math.sin(t + k.i);
            if (free && Math.abs(P.x - k.x) < 1.2 && P.y < 1) { k.st = 'follow'; Sound.tone(1500, .08, 'sine', .04, 1.2); c.say(kids.filter(q => q.st === 'follow').length > 1 ? '🐤 Peep! Another duckling follows you!' : '🐤 Peep peep! A duckling follows you! Lead it home to the pond!'); c.disc('ducklings', '🐤 Find the lost ducklings!'); } }
          else if (k.st === 'follow') { n++; const tx = P.x - dir * (.7 + n * .65), tz = .55; k.m.position.x += (tx - k.m.position.x) * Math.min(1, dt * 4); k.m.position.z += (tz - k.m.position.z) * Math.min(1, dt * 4); k.m.position.y = .3 + Math.abs(Math.sin(t * 9 + k.i)) * .08; k.m.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
            if (far || !free && P.layer !== '') { k.st = 'lost'; k.x = k.hx; k.z = k.hz; }
            else if (Math.abs(P.x - PX) < 3) { k.st = 'home'; Sound.tone(900, .1, 'square', .02, .8); c.burst(PX, .4, PZ, ['#9fdcff', '#fff'], 8, 1.5); const h = homeCount();
              if (h === 3) { swim = 10; Sound.giggle(); c.burst(PX, 1.5, PZ, ['#ffd23f', '#9fdcff', '#fff'], 20, 3); c.say('🦆 All three ducklings are home! Quack quack! Thank you!'); c.disc('ducklings3', '🦆 Bring all three ducklings home!'); }
              else c.say(`🦆 ${['', 'One', 'Two'][h]} duckling${h > 1 ? 's' : ''} home! ${3 - h === 1 ? 'One more to find!' : 'Two more to find!'}`); } }
          else { const b = a - (k.i + 1) * .45; k.m.position.set(PX + Math.cos(b) * 1.7, .3 + Math.abs(Math.sin(t * 6 + k.i)) * .05, PZ + Math.sin(b) * .9); } } }; },
    // (build 152, the family's request: every activity hands-on) THE TRACTOR: tap it and she climbs into the driver's seat.
    //  ◀ ▶ drive it along the field (the wheels turn, puffs from the pipe); drive up to each of the four pumpkins and it
    //  scoops it into the trailer (pop! one, two, three, four). All four: "You harvested all the pumpkins!". JUMP hops off,
    //  and the tractor rolls back home; the pumpkins grow back for next time.
    () => { const tr = new THREE.Group(); tr.position.set(-524, 0, -4.1); /* (build 64: further from the fence, which crossed it on screen) */ c.add(tr); const bd = new THREE.Mesh(W.rbox(2, .9, 1.2, .15), mat('#3cc46e', { r: .4 })); bd.position.y = .9; bd.castShadow = true; tr.add(bd); const cab = new THREE.Mesh(W.rbox(.9, 1, 1.1, .1), mat('#ffd23f', { r: .4 })); cab.position.set(-.4, 1.75, 0); tr.add(cab);
      const wheels = []; for (const [x, r] of [[-.6, .6], [.7, .38]]) for (const z of [-.65, .65]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .3, 16), mat('#2b2d42', { r: .9 })); w.rotation.x = Math.PI / 2; w.position.set(x, r, z); tr.add(w); wheels.push(w); }
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .6, 8), mat('#666')); pipe.position.set(.6, 1.6, 0); tr.add(pipe);
      const trailer = new THREE.Group(); trailer.position.set(-1.9, 0, 0); tr.add(trailer); { const tb = makeBatch(), bx = new THREE.BoxGeometry(1, 1, 1), cy = new THREE.CylinderGeometry(1, 1, 1, 12);
        tb.put(bx, 0, .75, 0, '#c8343a', [1.5, .12, 1.1]); for (const [x, z, w, d] of [[0, .53, 1.5, .1], [0, -.53, 1.5, .1], [-.72, 0, .1, 1.1]]) tb.put(bx, x, 1.02, z, '#e84a4f', [w, .45, d]); tb.put(bx, .95, .7, 0, '#555', [.5, .08, .08]);
        for (const z of [-.6, .6]) tb.put(cy, 0, .35, z, '#2b2d42', [.35, .2, .35], [Math.PI / 2, 0, 0]); trailer.add(tb.mesh(shinyMat())); bx.dispose(); cy.dispose(); }
      const pkG = new THREE.SphereGeometry(.42, 14, 10); pkG.scale(1, .8, 1);
      const pkMesh = () => { const pb = makeBatch(), st = new THREE.CylinderGeometry(.05, .07, .22, 6); pb.put(pkG, 0, .34, 0, '#ff8a1e'); pb.put(st, 0, .72, 0, '#3f8f4a'); st.dispose(); const m = pb.mesh(shinyMat()); m.userData.dynamic = true; return m; };
      const PK = [-527.5, -519, -514, -509.5].map(x => { const m = pkMesh(); m.position.set(x, 0, -5.4); c.add(m); return { m, x, got: false }; });
      const inCart = [0, 1, 2, 3].map(i => { const m = pkMesh(); m.scale.setScalar(.62); m.position.set(-.35 + (i % 2) * .55, .78, i < 2 ? -.22 : .22); m.visible = false; trailer.add(m); return m; });
      const HOME = -524, X0 = -528, X1 = -508; let R = null, flying = [];
      const home = () => { tr.position.x = HOME; tr.rotation.y = 0; for (const q of PK) { q.got = false; q.m.visible = true; q.m.position.set(q.x, 0, -5.4); } for (const m of inCart) m.visible = false; };
      const start = () => { if (P.layer !== '' || P.ride || P.y > 1) return; R = { type: 'tractor', t: 0, noExit: true, stick: true, x: tr.position.x, v: 0, n: 0 }; R.getOff = () => { if (R) R.hop = true; }; P.ride = R; P.vx = P.vy = 0;
        Sound.tone(90, .8, 'sawtooth', .03, 1); c.say('🚜 Vroom! You are driving the tractor! ◀ ▶ to drive. Scoop up the four pumpkins! Tap the flag to hop off.'); c.disc('tractor', '🚜 Drive the tractor and scoop up the pumpkins!'); };
      c.tap(tr, start, HOME, { icon: '🚜', label: 'Tractor', action: 'Drive the tractor!', disc: 'tractor' });
      return (dt, t) => {
        for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt; const k = Math.min(1, f.t / .5); const tx = tr.position.x - 1.9 * (tr.rotation.y ? -1 : 1); f.m.position.set(f.x + (tx - f.x) * k, Math.sin(k * Math.PI) * 1.6 + k * .8, -5.4 + (-4.1 + 5.4) * k); if (k >= 1) { f.m.visible = false; inCart[f.i].visible = true; flying.splice(i, 1); } }
        if (!R) { bd.position.y = .9 + Math.sin(t * 20) * .01; return; } if (P.ride !== R) { R = null; home(); return; }
        dt = Math.min(dt, .1); R.t += dt; const st = api.stick ? api.stick() : { x: 0, y: 0 }, want = Math.abs(st.x) > .25 ? Math.sign(st.x) * 4.5 : 0;
        R.v += (want - R.v) * Math.min(1, dt * 3); R.x = Math.max(X0, Math.min(X1, R.x + R.v * dt)); if ((R.x <= X0 || R.x >= X1) && R.v) R.v = 0;
        tr.position.x = R.x; if (Math.abs(R.v) > .2) { tr.rotation.y = R.v > 0 ? 0 : Math.PI; for (const w of wheels) w.rotation.y += R.v * dt * 2; bd.position.y = .9 + Math.sin(t * 30) * .02; if (Math.random() < dt * 6) c.burst(R.x + (R.v > 0 ? .6 : -.6), 2, -4.1, ['#cccccc', '#ffffff'], 1, .6); }
        const f = tr.rotation.y ? -1 : 1; P.x = R.x - .4 * f; P.y = 1.25; P.z = -3.2; P.facing = f; P.vx = P.vy = 0;
        for (const [i, q] of PK.entries()) if (!q.got && Math.abs(q.x - R.x) < 1.3) { q.got = true; R.n++; flying.push({ m: q.m, x: q.x, t: 0, i: R.n - 1 }); Sound.tone([392, 494, 587, 784][R.n - 1], .25, 'triangle', .07, 1.4); c.burst(q.x, .8, -5.4, ['#ff8a1e', '#ffd23f', '#ffffff'], 12, 2);
          c.say(R.n < 4 ? `🚜 ${NUM[R.n]}! Into the trailer!` : '🚜 Four pumpkins! You harvested all the pumpkins! Hooray!'); if (R.n === 4) { c.disc('pumpkins'); Sound.chime(); } }
        if (R.hop) { R = null; P.ride = null; P.z = 0; P.y = 1.25; P.vy = 3; P.grounded = false; c.say('🚜 Hop! Thank you, tractor!'); setTimeout(home, 1500); } }; },
    // cows grazing in the far field (tap one: moo!)
    () => { const cows = [[-438, -9], [-485, -10], [-510, -9.5]].map(([x, z]) => { const s = c.toy('🐄', 1.8, x, .9, z); c.tap(s, () => { Sound.tone(140, .5, 'sawtooth', .03, .6); c.say('🐄 Moooo!'); c.disc('cows'); }); return { s, x }; });
      // (gfx) the long white paddock fence is ONE shaded mesh (it was 44: 42 posts and 2 rails, each drawn on its own): the same posts and rails, now with shaded sides, a little cap on every post and a grey foot
      c.shaded(put => { for (let x = -410; x > -534; x -= 3) { put(x, 0, -7, .14, 1, .14, '#ffffff', { r: .03, ao: .4, side: .8 }); put(x, 1, -7, .2, .05, .2, '#ffffff', { plain: true, ao: 0, side: .82 }); }
        for (const y of [.7, .35]) put(-472, y, -7, 124, .12, .08, '#ffffff', { plain: true, ao: 0, top: 1.1, under: .62 }); });
      return (dt, t) => { for (const q of cows) q.s.position.x = q.x + Math.sin(t * .15 + q.x) * 1.5; }; },
  ];

  // =================== 🌊 OCEAN PIER (x -668 to -536) — build 38 ===================
  // Picture + sound + voice only: counting (fish, coins), colours (fish), sea-creature names (tide pool), high and low
  // notes (musical buoys), cause and effect (whistle → dolphin, dig → treasure, tap → whale spout).
  const FISH = [['🐟', 'a blue fish'], ['🐠', 'a yellow fish'], ['🐡', 'a puffer fish'], ['🐟', 'another blue fish'], ['🐠', 'a stripy fish']];
  builders.pier = c => [
    ...familyParts(c, 'pier'),
    // (stage 15) deck planking, pilings with rope, cleats, bait shack and lamps
    () => { G.pierDetail = buildPierDetail({ add: c.add }); },
    // the sea behind the pier (one shared-material plane), a foam line and the wooden pier going out over the water
    () => { const pierSea = makeSea(134, 40, 56, 14), sea = pierSea.mesh; sea.position.set(-602, .02, -26); c.add(sea); /* (build 61: soft grassy headlands hide the sea's straight ends) */ for (const hx of [-671, -533]) { const hd = c.sph(hx, -1.2, -28, 1, '#7fcf7a', { m: { r: .95, cc: 0 } }); hd.scale.set(9, 2.6, 22); hd.castShadow = false; }
      const foam = new THREE.Mesh(new THREE.PlaneGeometry(134, .8, 1, 1), mat('#ffffff', { r: .6, cc: 0 })); foam.rotation.x = -Math.PI / 2; foam.position.set(-602, .03, -6.2); c.add(foam);
// (gfx) the pier's deck and its 8 posts are ONE shaded mesh (they were 9): the same deck, made of 24 planks in two browns between two side beams, on round posts that are dark and wet at the water
      c.shaded((put, b) => { for (let i = 0; i < 24; i++) put(-560, .5, -16.75 + i * .5, 2.76, .25, .5, i % 2 ? '#bd8654' : '#b07a4a', { r: .04, topCol: i % 2 ? '#d09a66' : '#c48c58', ao: 0, under: .5 });
        for (const s of [-1, 1]) put(-560 + s * 1.44, .5, -11, .12, .25, 12, '#8a5c3a', { r: .04, ao: 0 });
        const cy = new THREE.CylinderGeometry(.14, .14, .8, 10), dry = new THREE.Color('#7a5236'), wet = new THREE.Color('#4a3020'); for (const z of [-6, -10, -14, -17]) for (const dx of [-1.3, 1.3]) b.put(cy, -560 + dx, .4, z, (px, py, pz, nx, ny, nz, out) => out.copy(py < .3 ? wet : dry)); cy.dispose(); });
      return (dt, t) => { foam.position.z = -6.2 + Math.sin(t * .8) * .3; pierSea.update(t); }; },
    // (build 144, the family's request: really fish) FISHING: tap the rod on its stand and she takes it (it is in her hand).
    //  Tap the water where you want to cast: the bobber flies out on its line and lands there. Wait... when the bobber dips
    //  and splashes (and the voice says "A bite!"), tap quickly to reel it in: the catch flies into the bucket. Too slow, and
    //  the fish swims away: cast again. Tap the stand to put the rod back (or just walk away).
    () => { const RX = -552, WZ0 = -6.5; c.cyl(RX, 0, -3.2, .06, .06, 1.6, '#7a5236');
      const rodGeo = () => { const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.CylinderGeometry(.025, .04, 2.4, 8), mat('#3b2b30')); r.position.set(.55, 1.05, 0); r.rotation.z = -.5; g.add(r); const reel = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .08, 12), mat('#ffd23f', { m: .5 }) /* (build 148: the family's picture: a black square by the fishing stand; the reel's metalness was an object, not a number) */); reel.rotation.x = Math.PI / 2; reel.position.set(.08, .1, .06); g.add(reel); return g; };
      const rackRod = rodGeo(); rackRod.position.set(RX - .2, .6, -3.25); rackRod.rotation.y = -Math.PI / 2; c.add(rackRod);
      const hand = rodGeo(); hand.scale.setScalar(.8); hand.position.set(-.3, -.5, 0); const handG = new THREE.Group(); handG.add(hand); const TIP = new THREE.Vector3(1.15, 2.1, 0); // (the rod tip, in the rod's own space)
      const bob = c.sph(RX, .15, WZ0, .14, '#ff4f6a', { m: { r: .4 } }); bob.visible = false;
      const line = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1, 4), new THREE.MeshBasicMaterial({ color: '#f4f4f4' })); line.visible = false; c.add(line);
      const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 200), new THREE.MeshBasicMaterial({ visible: false })); water.rotation.x = -Math.PI / 2; water.position.set(RX, .08, -106.5); /* (build 148, the family's report: a tap on the sea further out missed the small water patch and walked her away, so the rod went back: now the whole sea out to the horizon catches the tap) */ c.add(water);
      const bucket = c.cyl(-550, 0, -2.2, .4, .32, .55, '#4fa8ff', { r: .5 });
      let st = 'idle', t0 = 0, wait = 0, n = 0, fishCount = 0, catchCycle = 0; const caught = [], from = new THREE.Vector3(), to = new THREE.Vector3(), tip = new THREE.Vector3(), dir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
      const tipWorld = () => { hand.updateWorldMatrix(true, false); return tip.copy(TIP).applyMatrix4(hand.matrixWorld); };
      const take = () => { if (st === 'hold') { cast(null); return; } if (st === 'bite') { reel(); return; } if (st !== 'idle') return; /* (build 148, the family's report: pressing 🐾 again put the rod back: now 🐾 casts it, and reels in a bite) */ if (P.layer !== '' || Math.abs(P.x - RX) > 4) return; st = 'hold'; rackRod.visible = false; G.hold(handG); Sound.click(); c.say('🎣 You have the fishing rod! Tap the water to cast it out!'); c.disc('fishing', '🎣 Take the fishing rod, cast it into the water and catch a fish!'); };
      const put = () => { st = 'idle'; rackRod.visible = true; if (G.holding === handG) G.hold(null); bob.visible = line.visible = false; };
      const cast = h => { if (st !== 'hold') return; to.set(h ? Math.max(RX - 11, Math.min(RX + 11, h.point.x)) : P.x + 1.5, .1, h ? Math.max(-16, Math.min(WZ0, h.point.z)) : -9); from.copy(tipWorld()); st = 'fly'; t0 = 0; bob.visible = line.visible = true; Sound.whoosh ? Sound.whoosh() : Sound.click(); };
      const reel = () => { if (st !== 'bite') return; st = 'reel'; t0 = 0; from.copy(bob.position); Sound.tone(660, .1, 'square', .03, 1.2); };
      c.tap(rackRod, take, RX, { icon: '🎣', label: 'Fishing rod', action: 'Take the rod', disc: 'fishing' }); Object.defineProperty(G.interact[G.interact.length - 1], 'action', { get: () => st === 'idle' ? 'Take the rod' : st === 'bite' ? 'Reel it in!' : 'Cast the line' }); c.tap(water, h => { if (st === 'hold') cast(h); else if (st === 'bite') reel(); else if (st === 'idle') c.say('🎣 Take the fishing rod from its stand first!'); }); c.tap(bob, reel);
      c.tap(bucket, () => { c.say(fishCount ? `🪣 ${NUM[Math.min(6, fishCount)]} fish in the bucket!` : '🪣 The bucket is empty. Catch a fish!'); });
      const land = () => { const kind = api.catch?.() ?? ['fish', 'boot', 'shell', 'bottle'][catchCycle++ % 4]; const fishIndex = n % FISH.length; const [e, name] = kind === 'fish' ? FISH[fishIndex] : ({ boot: ['🥾', 'an old boot'], shell: ['🐚', 'a shiny shell'], bottle: ['📜', 'a message bottle with a treasure clue'] }[kind] || FISH[fishIndex]);
        if (kind === 'fish') { fishCount++; api.event?.({ type: 'activity', id: 'fish_caught' }); api.event?.({ type: 'sea', id: ['bluefish', 'yellowfish', 'puffer', 'bluefish', 'yellowfish'][fishIndex] }); } n++;
        const f = c.toy(e, .7, bob.position.x, .6, bob.position.z); caught.push({ f, t: 0, x: bob.position.x, z: bob.position.z }); if (caught.length > 5) c.remove(caught.shift().f); Sound.pop ? Sound.pop() : Sound.click(); c.say(`${e} ${NUM[Math.min(6, n)]}! You caught ${name}!`); c.burst(bob.position.x, .4, bob.position.z, ['#9fdcff', '#fff'], 14, 2.2);
        if (n === 5) setTimeout(() => { for (const q of caught) c.remove(q.f); caught.length = 0; n = 0; fishCount = 0; c.say('🌊 The fish swim home. Your other finds go in the beach basket!'); }, 2500); };
      return (dt, t) => {
        if (st !== 'idle' && (P.layer !== '' || Math.abs(P.x - RX) > 9 || G.holding !== handG)) put(); // (she walked away: the rod goes back on its stand)
        if (st !== 'idle') { const tw = tipWorld();
          if (st === 'hold') { bob.position.copy(tw).y -= .5; bob.visible = line.visible = true; }
          else if (st === 'fly') { t0 += dt; const k = Math.min(1, t0 / .7); bob.position.lerpVectors(from, to, k); bob.position.y += Math.sin(k * Math.PI) * 2.2; if (k >= 1) { st = 'wait'; wait = 1.6 + Math.random() * 2; c.burst(to.x, .15, to.z, ['#9fdcff', '#ffffff'], 6, 1); Sound.tone(300, .1, 'sine', .04, .8); c.say('🎣 Plop! Now wait... watch the bobber!'); } }
          else if (st === 'wait') { bob.position.y = .12 + Math.sin(t * 2.5) * .04; wait -= dt; if (wait <= 0) { st = 'bite'; t0 = 0; Sound.tone(880, .12, 'square', .04, 1.4); c.say('🐟 A bite! Quick, tap to reel it in!'); } }
          else if (st === 'bite') { t0 += dt; bob.position.y = -.08 + Math.sin(t * 22) * .07; if (Math.random() < dt * 12) c.burst(bob.position.x, .1, bob.position.z, ['#9fdcff', '#ffffff'], 2, 1.2); if (t0 > 3) { st = 'hold'; c.say('🐟 Oh! It swam away. Cast again!'); } }
          else if (st === 'reel') { t0 += dt; const k = Math.min(1, t0 / .6); bob.position.lerpVectors(from, tw, k); if (k >= 1) { st = 'hold'; land(); } }
          line.position.addVectors(tw, bob.position).multiplyScalar(.5); line.scale.y = tw.distanceTo(bob.position); line.quaternion.setFromUnitVectors(UP, dir.copy(bob.position).sub(tw).normalize()); }
        for (const q of caught) { q.t += dt; const k = Math.min(1, q.t / .8); q.f.position.set(q.x + (-550 - q.x) * k, .6 + Math.sin(k * Math.PI) * 1.8 + .2 * k, q.z + (-2.2 - q.z) * k); } }; },
    // the tide pool: tap the rocks and a sea creature appears (and is named)
    () => { for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const r = c.sph(-566 + Math.cos(a) * 1.3, .1, -3 + Math.sin(a) * .8, .38, '#8a7f74', { m: { r: .9 } }); r.scale.y = .55; } const pool = c.cyl(-566, 0, -3, 1.05, 1.05, .08, '#5fc0f0', { r: .1, cc: .7 }); pool.scale.z = .62;
      const who = c.toy('⭐', .8, -566, .45, -3); who.visible = false; const SEA = [['⭐', 'a starfish'], ['🐌', 'a sea snail'], ['🦀', 'a little crab'], ['🐙', 'an octopus'], ['🦐', 'a shrimp'], ['🪼', 'a jellyfish']]; let k = -1, show = 0;
      const peek = () => { k = (k + 1) % SEA.length; setToySymbol(who, SEA[k][0]); who.visible = true; show = 3; api.event?.({ type: 'activity', id: 'tide_found' }); api.event?.({ type: 'sea', id: ['starfish', 'snail', 'crab', 'octopus', 'shrimp', 'jellyfish'][k] }); Sound.twinkle(); c.say(`${SEA[k][0]} Look! It's ${SEA[k][1]}!`); c.disc('tidepool', '🌊 Tap the tide pool to find sea creatures!'); };
      c.tap(pool, peek, -566, { icon: '🐙', label: 'Tide pool', action: 'Look in pool', disc: 'tidepool' }); c.tap(who, peek);
      return (dt, t) => { if (show > 0) { show -= dt; who.position.y = .45 + Math.min(1, (3 - show) * 3) * .4 + Math.sin(t * 4) * .05; if (show <= 0) who.visible = false; } }; },
    // musical buoys: five floating buoys play low to high notes
    () => { const buoys = RB.slice(0, 5).map((col, i) => { const x = -574 - i * 2.2; const b = c.sph(x, .35, -7.5, .45, col, { m: { r: .4, cc: .6 } }); b.scale.y = .8; const tp = c.cyl(x, .6, -7.5, .06, .06, .5, '#ffffff'); c.tap(b, () => { Sound.withMusic(() => Sound.tone(NOTE[i * 1 + 1], .35, 'sine', .07, 1)); b.userData.hop = .5; c.burst(x, .9, -7.5, [col, '#fff'], 6, 1.5); c.say(['🎵 Low!', '🎵', '🎵', '🎵', '🎵 High!'][i]); c.disc('buoys', '🎵 Tap the buoys to play music, from low to high!'); }, i === 2 ? -578.4 : undefined); return { b, tp, i }; });
      return (dt, t) => { for (const q of buoys) { q.b.userData.hop = Math.max(0, (q.b.userData.hop || 0) - dt); const y = .35 + Math.sin(t * 1.6 + q.i) * .08 + q.b.userData.hop * .6; q.b.position.y = y; q.tp.position.y = y + .25; } }; },
    // Splash the seal waits on a rock by the water
    () => { const rock = c.sph(-584, 0, -2.4, 1, '#8a7f74', { m: { r: .9 } }); rock.scale.set(1.7, .55, 1.15); const pal = palAtHome(c, 'seal'); /* (build 144, the family's report: the seal hovered above its rock) it lies ON the rock: its height follows the rock's rounded top wherever it wiggles */
      const top = x => .55 * Math.sqrt(Math.max(0, 1 - ((x + 584) / 1.7) ** 2)); return (dt, t) => { if (!pal) return; pal(dt, t); const m = pal.mesh; if (m.parent) m.position.y = top(m.position.x) - .06; }; },
    // stacked crates (a gem waits on top) next to the dolphin show
    () => { c.add(crates([[-594.5, 0, 2], [-596.5, 1, 2], [-598, 2, 1.6]].map(([x, y, w]) => [x, y, -2.0, w, 1, 1.4]))); /* (build 124: the steps stand just behind her path, so she walks in front of them, never through them; she steps back onto them as she climbs) */ /* (build 54: planked crates, one mesh) */ c.plat(-595.5, -593.5, 1, { z: -1.9, step: true, stepMax: 1.05 }); c.plat(-597.5, -595.5, 2, { z: -1.9, step: true, stepMax: 1.05 }); c.plat(-598.8, -597.2, 2.98, { z: -1.9, onLand: () => c.disc('crates', '📦 You climbed the crates!') }); },
    // (build 154, the family's pictures: "the lighthouse is still gone" — taken here at Ocean Pier, where there was none) THE
    //  OCEAN PIER LIGHTHOUSE: a tall striped lighthouse on the shore beside the crates, its lamp glowing; tap the lamp and its
    //  beam sweeps over the sea; the red door takes her inside, into the lighthouse room (the stairs up to the great lamp).
    () => { const LX = -601, LZ = -4.6; c.cyl(LX, 0, LZ, 1.95, 2.1, .5, '#8a8f98', { seg: 24 }); /* a rocky base on the shore */
      const tower = [c.cyl(LX, .5, LZ, 1.5, 1.8, 7, '#ffffff', { seg: 28 })]; for (let k = 0; k < 3; k++) tower.push(c.cyl(LX, 1.5 + k * 2.2, LZ, 1.55 + (2 - k) * .1, 1.6 + (2 - k) * .1, .7, '#ff4f6a', { seg: 28 }));
      c.cyl(LX, 7.5, LZ, 1.6, 1.6, .2, '#2b2d42', { seg: 24 }); const lamp = c.cyl(LX, 7.7, LZ, 1.1, 1.1, 1.2, '#fff6b0', { m: { em: '#ffe36e', ei: .8 } });
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.2, 20), mat('#ff4f6a')); roof.position.set(LX, 9.5, LZ); c.add(roof); c.sph(LX, 10.15, LZ, .16, '#ffd23f');
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.cyl(LX + Math.cos(a) * 1.55, 7.7, LZ + Math.sin(a) * 1.55, .03, .03, .55, '#2b2d42', { cast: false }); } // the balcony railing
      for (const y of [3.3, 5.5]) { const w = c.sph(LX, y, LZ + 1.66, .28, '#7fd0ff', { m: { r: .2 } }); w.scale.z = .3; } // little round windows
      const door = c.block(LX, .5, LZ + 1.72, .95, 1.75, .14, '#c8102e', { r: .1 }); c.sph(LX + .3, 1.4, LZ + 1.82, .06, '#ffd23f');
      const beam = new THREE.Mesh(new THREE.BoxGeometry(16, .5, .5), mat('#fff6b0', { em: '#fff3a0', ei: .9 })); beam.position.set(LX, 8.3, LZ); beam.visible = false; c.add(beam);
      let spin = 0; c.tap(lamp, () => { spin = 6; beam.visible = true; Sound.tone(110, 1.2, 'sawtooth', .03, 1); c.say('💡 The pier lighthouse is shining for the boats!'); c.disc('pierlighthouse'); });
      const goIn = () => { if (P.ride || P.layer !== '') return; rooms.enter('lighthouse', LX); };
      c.tap(door, goIn, LX, { icon: '🚪', label: 'Lighthouse', action: 'Go inside!', hintY: 2.4, need: () => P.y < 1 }); for (const m of tower) c.tap(m, goIn); /* (build 155) tap the tower to go in */
      return dt => { if (spin > 0) { spin -= dt; beam.rotation.y += dt * 2; if (spin <= 0) beam.visible = false; } }; },
    // the dolphin show (build 193, hands-on): the dolphin is her copycat. While she walks along this stretch of the pier it swims
    //  beside her in the sea; every time she JUMPS, it leaps too. Three hoops hang over the water: jump right by a hoop and the
    //  dolphin leaps through it ("Through the hoop!"). All three hoops: a splash party. The whistle still makes it leap, and
    //  tells her the game.
    () => { const DZ = -9, HY = 2.6, HX = [-598, -606, -614]; c.cyl(-606, 0, -3, .06, .06, 1.4, '#ffffff'); const wh = c.toy('📯', .8, -606, 1.7, -3);
      const hoopG = new THREE.TorusGeometry(1.2, .1, 10, 32), hoopM = mat('#ff4f9a', { r: .4 });
      const hoops = HX.map(x => { const h = new THREE.Mesh(hoopG, hoopM); h.position.set(x, HY, DZ); c.add(h); return h; });
      const dol = c.toy('🐬', 1.6, -606, -.15, DZ); dol.userData.dynamic = true;
      let dx = -606, face = 1, leap = 0, lx = 0, jumps = 0, wasUp = false; const got = new Set(); let party = false;
      const startLeap = () => { if (leap) return; leap = .001; lx = dx - face * 1.6; jumps++; /* (the leap is centred on where she jumped: jump by a hoop and the dolphin crosses it at the top of its arc) */ Sound.tone(1400, .15, 'sine', .04, 1.3); Sound.tone(1700, .12, 'sine', .04, 1.2, .15); api.event?.({ type: 'sea', id: 'dolphin' }); };
      c.tap(wh, () => { c.disc('dolphin', '🐬 Jump and the dolphin jumps with you!'); startLeap(); c.say('🐬 Wheee! Now YOU jump, and the dolphin jumps too! Jump by a hoop!'); }, -606);
      for (const h of hoops) c.tap(h, () => { c.say('🐬 Stand by the hoop and JUMP! The dolphin jumps through it!'); });
      G.pierDolphin = { get x() { return dx; }, get leaping() { return leap > 0; }, get hoops() { return [...got]; }, get jumps() { return jumps; }, HX };
      return (dt, t) => { dt = Math.min(dt, .1); const near = P.layer === '' && !P.ride && P.x < -592 && P.x > -620;
        if (!leap) { const want = near ? P.x : -606; const d = want - dx; if (Math.abs(d) > .05) face = Math.sign(d); dx += Math.sign(d) * Math.min(Math.abs(d), dt * 7);
          dol.position.set(dx, -.15 + Math.sin(t * 3) * .08, DZ); dol.rotation.set(0, face > 0 ? 0 : Math.PI, Math.sin(t * 3) * .1);
          const up = P.vy > 3 && !P.grounded; if (near && up && !wasUp) { startLeap(); c.disc('dolphin', '🐬 Jump and the dolphin jumps with you!'); } wasUp = up; }
        else { leap += dt; const k = Math.min(1, leap / 1.4), px = dx; dx = lx + face * 3.2 * k; const y = -.15 + Math.sin(k * Math.PI) * 3.2;
          dol.position.set(dx, y, DZ); dol.rotation.set(0, face > 0 ? 0 : Math.PI, (.9 - k * 1.8));
          HX.forEach((hx, i) => { if (!got.has(i) && (px - hx) * (dx - hx) <= 0 && Math.abs(y - HY) < 1.1) { got.add(i); Sound.chime(); c.burst(hx, HY, DZ, ['#ff4f9a', '#9fdcff', '#fff'], 14, 2.4);
            if (got.size === 3 && !party) { party = true; Sound.giggle(); c.say('🐬 All three hoops! What a clever dolphin! Splash party!'); c.disc('dolphin3', '🐬 Make the dolphin jump through all three hoops!'); setTimeout(() => { got.clear(); party = false; }, 8000); }
            else if (got.size < 3) c.say(`🐬 Through the hoop! ${3 - got.size === 1 ? 'One more hoop!' : 'Two more hoops!'}`); } });
          if (k >= 1) { c.burst(dx, .2, DZ, ['#9fdcff', '#fff'], 14, 2.6); Sound.tone(300, .2, 'sine', .03, .6); leap = 0; wasUp = true; } } }; },
    // treasure dig: tap the ✖ in the sand three times; a chest pops up full of coins (count them)
    () => { const x0 = -620; const mark = c.sign('❌', .7, x0, .05, -2.4); const mound = c.sph(x0, 0, -2.4, .6, '#e9cf98', { m: { r: .95, cc: 0 } }); mound.scale.y = .25; const chest = new THREE.Group(); chest.position.set(x0, -1, -2.4); c.add(chest);
      const box = new THREE.Mesh(W.rbox(1, .6, .7, .08), mat('#8a5a2a', { r: .6 })); box.position.y = .3; chest.add(box); const lid = new THREE.Mesh(W.rbox(1.04, .2, .74, .08), mat('#ffd23f', { r: .3, m: .5 })); lid.position.y = .7; chest.add(lid); let digs = 0, up = 0;
      const dig = () => { if (up) return; digs++; Sound.tone(220 + digs * 40, .1, 'triangle', .05, .8); c.burst(x0, .4, -2.4, ['#e9cf98', '#d9b878'], 8, 2); mound.scale.y = .25 + digs * .12; c.say(['', '⛏️ Dig!', '⛏️ Dig dig!', '💰 Treasure!'][digs]); c.disc('treasure', '❌ X marks the spot! Tap it to dig for treasure.');
        if (digs >= 3) { api.event?.({ type: 'activity', id: 'treasure_dug' }); up = .001; digs = 0; let k = 0; const coin = () => { k++; c.burst(x0, 1.2, -2.4, ['#ffd23f', '#fff3a6'], 6, 2); Sound.tone(900 + k * 80, .08, 'square', .025, 1.2); c.say(`🪙 ${NUM[k]}!`); if (k < 5) setTimeout(coin, 500); else setTimeout(() => c.say('🪙 Five gold coins! Hooray!'), 500); }; setTimeout(coin, 900); } };
      c.tap(mark, dig, x0, { icon: '❌', label: 'Treasure spot', action: 'Dig', disc: 'treasure' }); c.tap(mound, dig); c.tap(box, dig); c.tap(lid, dig);
      return dt => { if (!up) { chest.position.y += (-1 - chest.position.y) * Math.min(1, dt * 4); return; } up += dt; chest.position.y += (0 - chest.position.y) * Math.min(1, dt * 4); lid.rotation.x = -Math.min(1.1, up * 1.5); lid.position.z = -Math.min(.3, up * .4); if (up > 7) { up = 0; lid.rotation.x = 0; lid.position.z = 0; mound.scale.y = .25; } }; },
    // the sailboat: tap it, toot toot, and it sails a loop on the sea
    () => { const boat = new THREE.Group(); boat.position.set(-636, 0, -12); c.add(boat); const hull = new THREE.Mesh(boatHull(3.4, .85, 1.15), mat('#4fa8ff')); hull.position.y = -.05; { const rim = new THREE.Mesh(W.rbox(3, .1, 1.42, .05), mat('#ffffff')); rim.position.y = .84; boat.add(rim); } hull.castShadow = true; boat.add(hull); const mast = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.8, 8), mat('#7a5236')); mast.position.y = 1.8; boat.add(mast);
      const sail = new THREE.Mesh(new THREE.ConeGeometry(1, 2.2, 3), mat('#ffffff')); sail.position.set(.4, 1.9, 0); sail.scale.z = .1; boat.add(sail); const flag = new THREE.Mesh(W.rbox(.5, .3, .04, .02), mat('#ff4f9a')); flag.position.set(.25, 3.2, 0); boat.add(flag); let trip = 0;
      const go = () => { if (trip) return; trip = .001; Sound.tone(300, .3, 'square', .03, 1); Sound.tone(300, .3, 'square', .03, 1, .4); c.say('⛵ Toot toot! Off we sail!'); c.disc('sailboat', '⛵ Tap the sailboat and it sails around!'); };
      const board = () => { if (G.sail) { Sound.tone(300, .3, 'square', .03, 1); Sound.tone(300, .3, 'square', .03, 1, .4); c.disc('sailboat'); G.sail('home', -634); } else go(); }; /* (build 151, the family's report: "sailing on the boat still isn't working": this was the Ocean Pier sailboat, which only sailed a loop by itself. Now tapping it (or 🐾) puts her in a boat out on the open ocean; coming home brings her back to the pier) */
      c.tap(boat, board, -636, { icon: '⛵', label: 'Sailboat', action: 'Sail the ocean!', disc: 'ocean' });
      return (dt, t) => { boat.rotation.z = Math.sin(t * 1.3) * .05; flag.rotation.y = Math.sin(t * 6) * .3; if (!trip) return; trip += dt; const a = Math.min(1, trip / 10) * Math.PI * 2; boat.position.set(-636 + Math.sin(a) * 9, Math.sin(t * 1.1) * .08, -12 - (1 - Math.cos(a)) * 5); boat.rotation.y = -a; if (trip > 10) { trip = 0; boat.position.set(-636, 0, -12); boat.rotation.y = 0; } }; },
    // the friendly whale: tap its back and a big water spout shoots up
    () => { /* (build 64: a real friendly whale: blue, with a pale belly line, eyes and a tail fluke out of the water; it was a flat grey blob) */
      const back = new THREE.Group(); back.position.set(-650, -.35, -16); c.add(back); let spout = 0;
      { const b = makeBatch(); b.put(new THREE.SphereGeometry(2.4, 28, 18), 0, 0, 0, '#5b9be6', [1.7, .72, .85]); b.put(new THREE.SphereGeometry(2.4, 24, 12), .3, -.55, .1, '#cfe7ff', [1.55, .4, .8]);
        for (const z of [-.95, .95]) { b.put(new THREE.SphereGeometry(.2, 14, 10), 3, .45, z, '#ffffff'); b.put(new THREE.SphereGeometry(.11, 12, 8), 3.12, .47, z * 1.08, '#1d1d2b'); }
        back.add(b.mesh(shinyMat()));
        const tail = new THREE.Group(); tail.position.set(-3.9, .4, 0); tail.rotation.z = .5; back.add(tail); const tb = makeBatch();
        for (const z of [-.55, .55]) tb.put(new THREE.SphereGeometry(.7, 16, 10), 0, .3, z, '#5b9be6', [.45, .18, 1], [z * .6, 0, 0]);
        tb.put(new THREE.CylinderGeometry(.22, .35, 1, 12), 0, -.2, 0, '#5b9be6'); tail.add(tb.mesh(shinyMat())); back.userData.tail = tail; } /* (two meshes: body, and the tail that waves) */
      c.tap(back, () => { spout = 1.4; api.event?.({ type: 'sea', id: 'whale' }); Sound.noise ? Sound.noise(.6, 300, 1400, .05) : Sound.whoosh(); c.say('🐳 Whoosh! The whale says hello!'); c.disc('whale', '🐳 Tap the whale and it spouts water!'); }, -650);
      return (dt, t) => { back.position.y = -.35 + Math.sin(t * .7) * .12; back.userData.tail.rotation.x = Math.sin(t * 1.1) * .15; if (spout > 0) { spout -= dt; if (Math.random() < dt * 30) c.burst(-650.6, 1 + Math.random() * 3, -16, ['#cfefff', '#ffffff'], 2, 1.2); } }; },
  ];

  // =================== 🎈 BALLOON HILLS (x -800 to -668) — build 49 ===================
  // Picture + sound + voice only: up and down (the balloon), loop the loop (kites), counting hops (goats), loud and soft
  // (the echo), long tubes play low notes and short tubes high notes (wind chimes), blow and watch (dandelions), and a
  // grassy hill to climb and slide down.
  builders.hills = c => [
    ...familyParts(c, 'hills'),
    // (stage 16) moored balloons, bunting, wildflower drifts and terrace shelves
    () => { G.hillsDetail = buildHillsDetail({ add: c.add }); },
    () => lifeHere(c, [['drawinglonglegs', -789, -3.5]]),
    // rolling green hills behind (a few big shared-material bumps) and a soft lawn colour
    () => { for (const [x, z, r, sy, col] of [[-690, -22, 16, .45, '#8fd88a'], [-722, -26, 20, .55, '#7fcf7a'], [-756, -21, 15, .5, '#9be096'], [-788, -25, 18, .5, '#86d482']]) { const h = c.sph(x, -3, z, r, col, { m: { r: .95, cc: 0 } }); h.scale.y = sy; h.castShadow = false; } },
    // the hot-air balloon: tap the burner, the balloon puffs up into the sky and floats back down
    () => { const X = -684, bal = new THREE.Group(); bal.position.set(X, 0, -4.2); c.add(bal);
      const basket = new THREE.Mesh(W.rbox(1.4, 1, 1.4, .12), mat('#b5793c', { r: .8 })); basket.position.y = .5; basket.castShadow = true; bal.add(basket);
      const env = new THREE.Mesh(new THREE.SphereGeometry(1.9, 24, 16), mat('#ff5a8a', { r: .35, cc: .6 })); env.position.y = 4.4; env.scale.y = 1.15; env.castShadow = true; bal.add(env);
      RB.slice(1, 5).forEach((col, i) => { const band = new THREE.Mesh(new THREE.TorusGeometry(1.9 * Math.cos((i - 1.5) * .32), .14, 8, 32), mat(col)); band.rotation.x = Math.PI / 2; band.position.y = 4.4 + (i - 1.5) * .7; bal.add(band); });
      for (const [dx, dz] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.4, 6), mat('#7a5236')); rope.position.set(dx * 1.1, 2.1, dz * 1.1); rope.rotation.z = -dx * .35; rope.rotation.x = dz * .35; bal.add(rope); }
      let up = 0, flights = 0;
      const go = () => { if (up) return; up = .001; flights++; Sound.whoosh(); Sound.tone(160, .8, 'sawtooth', .03, 1.4); c.burst(X, 2.2, -4.2, ['#ffd23f', '#ff9a2e', '#ffffff'], 16, 2); c.say(flights % 2 ? '🎈 Whoosh! Up, up, up goes the balloon!' : '🎈 Up high! Now gently down again.'); c.disc('balloon', '🎈 Tap the hot-air balloon and it floats up into the sky!'); api.event?.({ type: 'activity', id: 'balloon_up' }); };
      // (build 162, every activity hands-on) FLY THE HOT-AIR BALLOON: standing next to it, a tap (or 🐾) puts her in the basket.
      //  HOLD ▲ to fire the burner (flames, a roar) and the balloon rises; let go and it stays there; ▼ brings it down; ◀ ▶ drift with the wind.
      //  Three stars float at different heights (low, middle, high). Back on the ground, JUMP hops out. (Tapped from further
      //  away, it floats up and down by itself, as before.)
      const flame = new THREE.Mesh(new THREE.ConeGeometry(.22, .7, 10), new THREE.MeshBasicMaterial({ color: '#ffb23f', toneMapped: false })); flame.position.y = 2.1; flame.visible = false; bal.add(flame);
      const sg = new THREE.OctahedronGeometry(.4, 0), STARS = [[-688, 4], [-680, 7.5], [-672, 10.5]].map(([x, y]) => { const sb = makeBatch(); sb.put(sg, 0, 0, 0, '#ffd23f', [1, 1.3, 1]); const m = sb.mesh(shinyMat()); m.userData.dynamic = true; m.position.set(x, y, -3.4); m.visible = false; c.add(m); return { m, x, y, got: false }; });
      let R = null; const pull = makePull({ farX: 7, farY: 3.5, speed: 1 }), spot = (q, p) => { if (q.got) return false; p.x = q.x; p.y = q.y - 2.5; };
      const board = () => { if (R || up || P.layer !== '' || P.ride) return; if (Math.abs(P.x - X) > 3.5) { go(); return; } R = { type: 'hotair', t: 0, noExit: true, stick: true, x: X, y: 0, vy: 0, n: 0, wasUp: false };
        R.getOff = () => { if (R) R.hop = true; }; R.onJump = () => { if (R) c.say('🔥 Hold ▲ to fire the burner and go up!'); }; P.ride = R; P.vx = P.vy = 0; for (const q of STARS) { q.got = false; q.m.visible = true; }
        Sound.whoosh(); c.say('🎈 Into the basket! HOLD ▲ to fire the burner and fly up! ◀ ▶ to drift. Catch the three stars!'); c.disc('balloon', '🎈 Fly the hot-air balloon yourself!'); api.event?.({ type: 'activity', id: 'balloon_up' }); };
      c.tap(bal, board, X, { icon: '🎈', label: 'Hot-air balloon', action: 'Fly the balloon!', disc: 'balloon' });
      return (dt, t) => { const bob = Math.sin(t * 1.2) * .08;
        if (R) { if (P.ride !== R) { R = null; bal.position.set(X, 0, -4.2); flame.visible = false; for (const q of STARS) q.m.visible = false; if (G.balloonCam) { G.camLift = 0; G.camPull = 0; G.balloonCam = false; } return; }
          dt = Math.min(dt, .1); R.t += dt; const st = api.stick ? api.stick() : { x: 0, y: 0 }, burn = st.y > .3;
          const sink = st.y < -.3, h = pull(STARS, spot, R.x, R.y, st.x, st.y, dt); /* (let go and it stays up there; ▼ comes down) */
          R.vy += ((burn ? 2.4 : sink ? -1.6 : 0) - R.vy) * Math.min(1, dt * (burn ? 1.5 : 2.5)); R.y = Math.max(0, Math.min(12, R.y + (R.vy + (R.y > .2 ? h.y : 0)) * dt)); if (R.y <= 0) R.vy = Math.max(0, R.vy); if (R.y > 1.5) R.wasUp = true;
          if (R.y > .2) R.x = Math.max(-700, Math.min(-666, R.x + ((Math.abs(st.x) > .3 ? Math.sign(st.x) * 2.2 : 0) + h.x) * dt));
          flame.visible = burn; flame.scale.set(1, .8 + Math.random() * .5, 1); if (burn && Math.random() < dt * 10) Sound.tone(80 + Math.random() * 30, .1, 'sawtooth', .015, 1);
          bal.position.set(R.x, R.y + bob * (R.y > .2 ? 1 : 0), -4.2); bal.rotation.y = Math.sin(R.t * .5) * .2;
          P.x = R.x; P.y = R.y + 1; P.z = -3.4; P.facing = 1; P.vx = P.vy = 0;
          G.camLift = Math.min(6, R.y * .5); G.camPull = 1; G.balloonCam = true;
          for (const [i, q] of STARS.entries()) { if (!q.got) { q.m.rotation.y = t * 1.5; if (Math.abs(q.x - R.x) < 2 && Math.abs(q.y - (R.y + 2.5)) < 2.2) { q.got = true; q.m.visible = false; R.n++; Sound.tone([659, 784, 988][i], .3, 'triangle', .07, 1.5); c.burst(q.x, q.y, -3.4, ['#ffd23f', '#ffffff'], 14, 2); c.say(R.n < 3 ? `🎈 A star! ${NUM[R.n]}!` : '🎈 All three stars! What a balloon pilot!'); if (R.n === 3) c.disc('balloonstars'); } } }
          if (R.y <= 0 && R.wasUp && !R.landed) { R.landed = true; Sound.tone(300, .2, 'sine', .04, .8); c.say('🎈 A soft landing! Tap the flag to hop out, or ▲ to fly again.'); } if (R.y > .5) R.landed = false;
          if (R.hop) { const high = R.y > .5; P.y = R.y + 1; R = null; P.ride = null; P.z = 0; P.vy = high ? 0 : 3; P.floaty = high; /* (off up in the air: she floats down) */ P.grounded = false; flame.visible = false; for (const q of STARS) q.m.visible = false; const lx = bal.position.x; setTimeout(() => { bal.position.set(X, 0, -4.2); }, 1200); void lx; if (G.balloonCam) { G.camLift = 0; G.camPull = 0; G.balloonCam = false; } c.say('🎈 Thank you, balloon!'); }
          return; }
        if (!up) { bal.position.y = bob; return; } up += dt; const k = Math.min(1, up / 9), h = Math.sin(k * Math.PI) * 5.5; /* (stays on screen) */ bal.position.y = h + bob; bal.rotation.y = Math.sin(up * .6) * .4; { const near = Math.abs(P.x - X) < 10 && !P.ride && P.layer === ''; if (near) { G.camLift = h * .22; G.camPull = 1; G.balloonCam = true; } else if (G.balloonCam) { G.camLift = 0; G.camPull = 0; G.balloonCam = false; } } /* (the camera looks up with the balloon while you watch) */ if (up < 2.5 && Math.random() < dt * 12) c.burst(X, bal.position.y + 2.4, -4.2, ['#ffd23f', '#ff9a2e'], 2, 1.2); if (k >= 1) { up = 0; bal.rotation.y = 0; if (G.balloonCam) { G.camLift = 0; G.camPull = 0; G.balloonCam = false; } } }; },
    // kites on long strings: tap one and it loops the loop
    () => { const X = -696; c.cyl(X, 0, -2.6, .08, .1, 1.2, '#7a5236'); const kites = [['#ff4f9a', -1.4, 4.4], ['#2fa8ff', 1.4, 5.4]] /* (low enough to stay on screen) */.map(([col, dx, h], i) => { const k = new THREE.Group(); c.add(k); const sail = new THREE.Mesh(new THREE.ConeGeometry(.8, 1.6, 4), mat(col)); sail.scale.z = .12; k.add(sail); const cross = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.4, 6), mat('#ffffff')); cross.rotation.z = Math.PI / 2; k.add(cross);
        for (let j = 0; j < 4; j++) { const bow = c.sph(0, 0, 0, .1, RB[(j + i * 2) % 8]); g2(bow, k, 0, -1 - j * .35); }
        const str = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1, 4), mat('#ffffff')); c.add(str); return { k, str, dx, h, loop: 0, i }; });
      function g2(m, parent, x, y) { m.parent && m.parent.remove(m); parent.add(m); m.position.set(x, y, 0); }
      const loop = q => { if (q.loop) return; q.loop = .001; Sound.whoosh(); c.say(q.i ? '🪁 The blue kite loops the loop!' : '🪁 Whee! The pink kite does a loop!'); c.disc('kites', '🪁 Tap a kite and it loops the loop!'); api.event?.({ type: 'activity', id: 'kite_loop' }); };
      kites.forEach(q => c.tap(q.k, () => loop(q))); // (the post below gets the PAW: it loops whichever kite is resting)
      const post = c.cyl(X, 1.2, -2.6, .16, .16, .2, '#ffd23f'); c.tap(post, () => loop(kites.find(q => !q.loop) || kites[0]), X, { icon: '🪁', label: 'Kites', action: 'Loop a kite', disc: 'kites' });
      const A = new THREE.Vector3(), B = new THREE.Vector3();
      return (dt, t) => { for (const q of kites) { let x = X + q.dx + Math.sin(t * .8 + q.i * 2) * .8, y = q.h + Math.sin(t * 1.3 + q.i) * .4, rz = Math.sin(t * 1.1 + q.i) * .25; if (q.loop) { q.loop += dt; const a = Math.min(1, q.loop / 1.6) * Math.PI * 2; x += Math.sin(a) * 1.6; y += (1 - Math.cos(a)) * 1.6; rz = -a; if (q.loop > 1.6) q.loop = 0; }
          q.k.position.set(x, y, -6); q.k.rotation.z = rz; A.set(X, 1.3, -2.6); B.set(x, y - .6, -6); q.str.position.copy(A).add(B).multiplyScalar(.5); q.str.scale.y = A.distanceTo(B); q.str.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); } }; },
    // the grassy hill: climb the steps, tap the rainbow mat at the top and slide down the other side
    () => { const hill = c.sph(-713, -3.2, -5.2, 8.5, '#86d482', { m: { r: .95, cc: 0 } }); hill.scale.set(1, .95, .55);
      for (const [a, b, y] of [[-704.5, -706.5, 1.2], [-707, -709, 2.4], [-709.5, -711.5, 3.6], [-712, -716, 4.8]]) { c.plat(Math.min(a, b), Math.max(a, b), y, { z: -1.9 }); }
      // (gfx) the four wooden steps are one shaded mesh (they were 4 plain boxes), the same sizes: log-cabin courses in two browns, a grassy top, and darker end posts
      c.shaded(put => { for (const [a, b, y] of [[-704.5, -706.5, 1.2], [-707, -709, 2.4], [-709.5, -711.5, 3.6], [-712, -716, 4.8]]) { const x = (a + b) / 2, w = Math.abs(b - a);
        for (let y0 = 0, k = 0; y0 < y - .01; y0 += .4, k++) put(x, y0, -2.0, w, .4, 1.6, k % 2 ? '#b97c4c' : '#c98b5a', { r: .09, topCol: y0 + .5 > y ? '#8fd67f' : null, ao: y0 ? 0 : .3, side: .8 });
        for (const s of [-1, 1]) put(x + s * (w / 2 - .12), 0, -1.19, .16, y - .06, .06, '#8f5c36', { r: .025, ao: .2 }); } }); /* (build 124: the steps stand just behind her path, so she walks in front of them, never through them; she steps back onto them as she climbs) */ /* (build 62: wooden steps up the hill; green boxes in front of the green hill looked like broken scenery) */
      const matG = new THREE.Group(); matG.position.set(-715, 4.8, -1.9); c.add(matG); RB.slice(0, 6).forEach((col, i) => { const st = new THREE.Mesh(W.rbox(1.4, .1, .16, .04), mat(col)); st.position.set(0, .06, -.4 + i * .16); matG.add(st); });
      const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-716, 5.4, -1.9), new THREE.Vector3(-719, 4.6, -1.4), new THREE.Vector3(-723, 2.6, -.6), new THREE.Vector3(-727, 1, -.2), new THREE.Vector3(-731, .6, 0)]);
      chute(c, mat, path, '#ff8fc8', '#ffffff'); /* (build 125) the slide down the hill */
      c.tap(matG, () => { if (P.y < 4.3) { c.say('🌈 Climb up the grassy steps to the rainbow mat!'); return; } api.startSlide(path); c.disc('hillslide', '🌈 Wheee! Sliding down the grassy hill!'); c.say('🌈 Wheee!'); api.event?.({ type: 'activity', id: 'hill_slide' }); }, -715, { y: 4.8, hintY: 1.4 }); },
    // the mountain goat (build 194, hands-on): CLIMB WITH THE GOAT. The four boulders are steps she can jump up onto (just behind
    //  her path, like the toy-block stairs); the goat always waits one rock above her ("Your turn! Jump up!"). On the top rock
    //  they stand together: a bell rings, "You climbed to the top with the goat!" When she climbs down, the goat goes back to the
    //  bottom rock. A tap on the goat still makes it hop (and says the game).
    () => { const X = -738, RZ = -3.4, ROCKS = [[-736, .6], [-738.4, 1.4], [-740.8, 2.3], [-743, 3.3]]; c.add(boulders(ROCKS.map(([x, h]) => [x, 0, RZ, 2, h, 1.6]))); /* (build 54: lumpy mossy boulders, one mesh) */
      ROCKS.forEach(([x, h]) => c.plat(x - .95, x + .95, h, { z: RZ + .6 }));
      const goat = c.toy('🐐', 1.1, ROCKS[0][0], ROCKS[0][1] + .55, RZ); goat.userData.dynamic = true; let at = 0, hop = 0, from = 0, top = false, climbs = 0, said = -1, down = 0;
      const herRock = () => { if (P.layer !== '' || P.ride || !P.grounded) return -2; for (let i = ROCKS.length - 1; i >= 0; i--) { const [x, h] = ROCKS[i]; if (Math.abs(P.x - x) < .96 && Math.abs(P.y - h) < .08) return i; } return P.y < .1 ? -1 : -2; };
      const hopTo = i => { if (hop || i === at) return; from = at; at = i; hop = .001; Sound.boing(); };
      const go = () => { c.disc('goats', '🐐 Climb the rocks with the goat!'); api.event?.({ type: 'activity', id: 'goat_hop' }); if (hop) return; const r = herRock(); hopTo(r >= 0 ? Math.min(3, r + 1) : at >= ROCKS.length - 1 ? 0 : at + 1); c.say(r >= 0 || Math.abs(P.x - X) < 6 ? '🐐 Maa! Climb up the rocks with me! Jump up!' : `🐐 Hop! ${NUM[at][0].toUpperCase() + NUM[at].slice(1)}!`); };
      c.tap(goat, go, X, { icon: '🐐', label: 'Mountain goat', action: 'Climb with the goat', disc: 'goats' });
      G.hillGoat = { get at() { return at; }, get her() { return herRock(); }, get top() { return top; }, get climbs() { return climbs; }, ROCKS, RZ };
      return (dt, t) => { const r = herRock();
        if (r >= 0 && !hop) { const want = Math.min(3, r + 1); if (want !== at) hopTo(want);
          if (r !== said) { said = r; if (r === 3) { if (!top) { top = true; climbs++; Sound.chime(); Sound.tone(1320, .6, 'sine', .05, 1.5, .2); c.burst(ROCKS[3][0], ROCKS[3][1] + 1.5, RZ, ['#ffd23f', '#ffffff', '#8fd88a'], 18, 2.6); c.say('🔔 Ding! You climbed to the top with the goat! Maa!'); c.disc('goattop', '🐐 Climb to the top of the rocks with the goat!'); } }
            else c.say(['🐐 Maa! Your turn! Jump up to me!', '🐐 Up, up! Jump to my rock!', '🐐 One more! Jump up to the top!'][r]); } }
        if (r === -1) { said = -1; if (top || at !== 0) { down += dt; if (down > 2 && !hop) { top = false; down = 0; hopTo(0); } } } else down = 0;
        if (!hop) { const off = top && at === 3 ? .55 : 0; goat.position.set(ROCKS[at][0] - off, ROCKS[at][1] + .55 + Math.abs(Math.sin(t * 2)) * .05, RZ); return; }
        hop += Math.min(dt, .1); const k = Math.min(1, hop / .55), [x0, y0] = ROCKS[from], [x1, y1] = ROCKS[at]; goat.position.x = x0 + (x1 - x0) * k; goat.position.y = y0 + (y1 - y0) * k + .55 + Math.sin(k * Math.PI) * 1.2; goat.rotation.y = x1 < x0 ? -.6 : .6; if (k >= 1) hop = 0; }; },
    // the echo rocks: tap the big rock and hear your hello come back, softer and softer
    () => { const X = -752, rock = c.sph(X, 0, -4, 2.6, '#9a9087', { m: { r: .9 } }); rock.scale.set(1.3, 1, .8); const cave = c.sph(X, .2, -2.05, 1, '#3b3340', { m: { r: 1 } }); cave.scale.set(1, 1, .25);
      let t0 = 0;
      const go = () => { if (t0) return; t0 = .001; c.say('🪨 Hello! ...hello ...hello'); [0, .55, 1.1, 1.65].forEach((d, i) => Sound.tone(523 - i * 2, .32, 'sine', .07 * Math.pow(.5, i), 1.25, d)); c.disc('echo', '🪨 Tap the big rock and listen to the echo!'); api.event?.({ type: 'activity', id: 'echo' }); };
      c.tap(rock, go, X, { icon: '🪨', label: 'Echo rock', action: 'Say hello', disc: 'echo' }); c.tap(cave, go);
      return dt => { if (!t0) return; t0 += dt; cave.scale.x = 1 + Math.max(0, Math.sin(t0 * 11)) * .08 * Math.max(0, 1 - t0 / 2); if (t0 > 2.2) { t0 = 0; cave.scale.x = 1; } }; },
    // wind chimes: long tubes sing low, short tubes sing high
    () => { const X = -763; c.cyl(X - 2.2, 0, -3, .08, .08, 3.6, '#7a5236'); c.cyl(X + 2.2, 0, -3, .08, .08, 3.6, '#7a5236'); const bar = c.block(X, 3.5, -3, 4.8, .16, .16, '#7a5236', { r: .05 });
      const PITCH = [NOTE[0], NOTE[2], NOTE[4], NOTE[5], NOTE[7]]; // (longest tube: lowest note)
      const rings = [], tubes = [1.9, 1.6, 1.3, 1, .75].map((len, i) => { const x = X - 1.6 + i * .8, g = new THREE.Group(); g.position.set(x, 3.45, -3); c.add(g); const tube = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, len, 12), mat(RB[i], { r: .25, m: .6 })); tube.position.y = -len / 2 - .15; g.add(tube); const str = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .15, 4), mat('#ffffff')); str.position.y = -.07; g.add(str);
        const ring = (quiet) => { g.userData.sw = 1; Sound.withMusic(() => Sound.bell(PITCH[i], .06)); c.burst(x, 3.4 - len, -2.8, [RB[i], '#ffffff'], 5, 1.2); if (!quiet) c.say(i === 0 ? '🔔 The long one sings low!' : i === 4 ? '🔔 The short one sings high!' : '🔔'); c.disc('chimes', '🔔 Long chimes sing low, short chimes sing high!'); };
        rings.push(ring); c.tap(g, () => ring()); return g; });
      c.tap(bar, () => { rings.forEach((ring, i) => setTimeout(() => ring(true), i * 220)); c.say('🔔 Low to high: ding, ding, ding!'); api.event?.({ type: 'activity', id: 'chimes' }); }, X, { icon: '🔔', label: 'Wind chimes', action: 'Ring them', disc: 'chimes' });
      return (dt, t) => { for (const g of tubes) { g.userData.sw = Math.max(0, (g.userData.sw || 0) - dt * .8); g.rotation.z = Math.sin(t * 6 + g.position.x) * .25 * g.userData.sw + Math.sin(t * 1.3 + g.position.x) * .03; } }; },
    // dandelion puffs: tap one and its seeds blow away on the wind; it grows back
    () => { const X = -777, puffs = [-2.4, -1.2, 0, 1.2, 2.4].map((dx, i) => { const x = X + dx, z = -2.6 - (i % 2) * .7; c.cyl(x, 0, z, .03, .03, .9 + (i % 3) * .15, '#6cbf5a'); const h = .9 + (i % 3) * .15, ball = c.sph(x, h + .25, z, .3, '#ffffff', { m: { r: .9, cc: 0 } }); return { ball, x, z, h, gone: 0 }; });
      const blow = q => { if (q.gone) return; q.gone = 4; Sound.whoosh(); for (let k = 0; k < 4; k++) setTimeout(() => c.burst(q.x + k * .4, q.h + .3 + k * .15, q.z, ['#ffffff', '#f4f4ff'], 6, 1.6), k * 120); c.say('💨 Whoosh! The seeds fly away on the wind!'); c.disc('dandelion', '💨 Tap the fluffy dandelions and the seeds blow away!'); api.event?.({ type: 'activity', id: 'dandelion' }); };
      puffs.forEach(q => c.tap(q.ball, () => blow(q))); c.tap(c.add(new THREE.Group()), () => blow(puffs.find(q => !q.gone) || puffs[0]), X, { icon: '💨', label: 'Dandelions', action: 'Blow the seeds', disc: 'dandelion' }); // (PAW: the next fluffy one)
      return dt => { for (const q of puffs) { if (q.gone > 0) { q.gone = Math.max(0, q.gone - dt); const k = q.gone > 3 ? 0 : Math.min(1, (3 - q.gone) / 3); q.ball.scale.setScalar(Math.max(.05, k)); } } }; },
    () => lifeHere(c, [['unicornfoal', -748, -5.6]]), // (build 117) Sparkle the unicorn foal lives on Balloon Hills
  ];

  // ---------- per frame ----------
  function update(dt, t, camX) {
    stream(camX); updateSkyGate(); updateTunnel(); rooms.update(dt, t);
    if (camX > EXP.x0 - 30 || camX < -10) updateGems(t); // (build 30: gems on both sides of the world)
    for (const st of S) if (st.state === 'ready' && st.updates) for (const u of st.updates) u(dt, t);
    updateFollowers(dt, t);
    if (G.sea && camX < 0) { if (camX > -190) seaW.update(t); G.sea.position.y = .02 + Math.sin(t * .8) * .04; G.foam.position.z = -8.2 + Math.sin(t * .8) * .35; }
  }
  // (build 31) the pets panel
  const palList = () => Object.keys(PALS).map(k => ({ kind: k, emoji: PAL_EMOJI[k], pic: PET_PICS[k] || null, planet: PALS[k].planet || 'earth', found: !!X.pals[k], follow: !!(X.pals[k] && X.pals[k].follow) }));
  const befriend = k => { const on = Object.keys(followers).length < MAX_FOLLOW; X.pals[k] = { follow: on }; if (on) setFollow(k, true); api.saveSoon(); return on; };
  const isPal = k => !!X.pals[k];
  const togglePal = k => { if (!X.pals[k]) return null; const on = !X.pals[k].follow; if (on && Object.keys(followers).length >= MAX_FOLLOW) return `🐾 ${MAX_FOLLOW} friends are with you already! Send one home first.`; setFollow(k, on); return on ? `${PAL_EMOJI[k]} ${PAL_NAME[k]} is coming with you!` : `${PAL_EMOJI[k]} ${PAL_NAME[k]} will wait ${PAL_WHERE[k]}!`; };
  const palHint = k => PALS[k].planet ? `Somebody is waiting to be your friend ${PAL_WHERE[k]}! Fly there in the rocket and tap them.` : `Somebody is waiting to be your friend ${PAL_WHERE[k]}! Tap them three times.`;
  // (build 30) after the save is loaded: hide the gems already found and bring back the friends who follow you
  function restored() {
    for (let i = gemObjs.length - 1; i >= 0; i--) if (X.gems.includes(gemObjs[i].id)) { scene.remove(gemObjs[i].s); gemObjs.splice(i, 1); }
    for (const k of Object.keys(PALS)) setFollow(k, !!(X.pals[k] && X.pals[k].follow));
    for (const k of Object.keys(PALS)) if (X.pals[k] && !X.pals[k].follow) X.pals[k] = { follow: false };
  }
  const stats = () => S.map(s => `${s.d.id}:${s.state}`).join(' ');
  return { pictureSign, palList, togglePal, palHint, befriend, isPal, _followers: () => Object.keys(followers), _X: () => X, update, buildNow, restored, stats, districts: DISTRICTS, gemsFound: () => X.gems.length, gemsTotal: GEMS.length, _S: S };
}
