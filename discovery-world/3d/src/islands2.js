// ===================================================================
// islands2.js (build 156, the family's request: "create more islands"): three more islands of the open ocean, each reached
// by boat (ocean.js), each a normal place of the planets engine (its landing ground here, its areas in PLANET_EXTRA):
//   🌋 VOLCANO ISLAND: black sand, a big smoking volcano behind; a warm bubbling hot spring; a lava-rock climb up to a
//      lookout (tap the telescope: the volcano puffs rainbow smoke) and the rock slide back down; the geyser that shoots
//      her up high to a star.
//   🐢 TURTLE BEACH: turtle nests (tap one: baby turtles hatch and waddle to the sea, one, two, three); a ride on the big
//      sea turtle's back along the shore, past starfish stars; a sandcastle she builds tower by tower.
//   💎 TREASURE COVE: an old wrecked boat and a treasure map (tap it: three red crosses appear); dig at each cross (tap
//      three times) and a chest pops up; the third is the big treasure; tide-pool stepping stones and a lookout rock.
// Everything is batched in the shared paint (a few meshes per area); no new shaders.
// ===================================================================
import { makeMemory } from './ridehelp.js'; // (an early press is remembered)
import * as THREE from 'three';
import * as K from './spacekit.js';
import { pathRide, star } from './upside.js';
import { toy } from './creatures.js';
import { rideTo } from './jupiter-world.js';
import { buildVolcanoCoaster } from './volcano-coaster.js';
import { LAGOON, VOLCANO } from './volcano-course.js';
import { conchWave, tidePoolPeek, beachBall } from './expansion-next.js';

const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), SPH = new THREE.SphereGeometry(1, 14, 10), CONE = new THREE.ConeGeometry(1, 1, 14), LEAF = new THREE.SphereGeometry(1, 8, 6);
const LOW = new THREE.SphereGeometry(1, 6, 4); // (build 275) a low-poly round shape for small or far beach things (about 40 triangles)
for (const g of [BOX, CYL, SPH, CONE, LEAF, LOW]) g.userData.shared = true;
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
// (gfx, whole-game review: "the volcano stairs are plain flat blocks") LAVA-ROCK BLOCKS that read as 3D at no cost per frame:
//  a finely divided box (so the grain and the dark foot show in its painted colours), an ash-grey top, darker sides, a
//  lighter worn band along the top edge of the front and a dark seam at its left edge, so each step reads on its own even
//  seen straight on. All of it goes into the area's existing batch (the same shared material, no extra draw call), at
//  exactly the block's old size. (Checked in the browser: thin lava cracks on the fronts looked like scattered sticks, so
//  they were taken out.)
const RBOX = new THREE.BoxGeometry(1, 1, 1, 3, 6, 2); RBOX.userData.shared = true;
function lavaRock(b, x, y0, z, w, h, d, c) {
  b.put(RBOX, x, y0 + h / 2, z, K.shadeFn(c, y0, y0 + h, { topCol: '#8a7e78', top: 1.05, side: .7, ao: .6, noise: .14 }), [w, h, d]);
  b.put(BOX, x, y0 + h - .07, z, '#9a8c84', [w + .04, .17, d + .04]); // the worn lighter band along its top edge (1.5 cm above the step: her feet stay on it)
  b.put(BOX, x - w / 2 + .03, y0 + h / 2, z + d / 2 + .006, '#2a2428', [.06, h, .02]); // a dark seam where it meets the next block
}
const palm = (b, x, z, h = 5) => { b.put(CYL, x, h / 2, z, '#a07a4a', [.22, h, .22], [0, 0, .1]); for (let i = 0; i < 6; i++) b.put(LEAF, x + .3 + Math.cos(i) * 1.2, h + .1, z + Math.sin(i), '#4fcf6a', [1.4, .2, .45], [0, i, -.35]); };
const kitOf = c => ({ add: c.add, Sound: c.Sound, api: c.api, tapIt: c.tapIt, U: c.U, P: c.P, G: c.G, say: c.say, disc: id => c.api.discover && c.api.discover(id) });

// (build 165, the family's report: "they don't even look like turtles") A REAL TURTLE: a domed shell with a rim and a pattern of
//  plates on top, a pale belly, a head on a neck with big friendly eyes, pink cheeks and a smile, four flippers that paddle,
//  a little tail. One batched mesh for the body, the flippers separate so they can move. Facing +x, about 2 m long at size 1.
function turtleModel(size = 1, shell = '#4a8a3a', plate = '#7ab84a', skin = '#8fcf6a') {
  const g = new THREE.Group(), b = K.makeBatch();
  b.put(SPH, 0, .28, 0, '#e8d89a', [1.05, .22, .78]);                                  // the belly
  b.put(SPH, 0, .4, 0, '#2f6a2a', [1.2, .42, .9]);                                    // the shell's rim
  b.put(SPH, 0, .46, 0, shell, [1.12, .5, .82]);                                       // the domed shell
  for (const x of [-.42, 0, .42]) b.put(SPH, x, .92, 0, plate, [.27, .07, .22]);      // the plates down the middle
  for (const sx of [-.5, -.17, .17, .5]) for (const sz of [-1, 1]) b.put(SPH, sx, .78, sz * .42, plate, [.22, .07, .18], [sz * .45, 0, 0]); // and down the sides
  b.put(SPH, 1.02, .42, 0, skin, [.26, .2, .22]);                                      // the neck
  b.put(SPH, 1.36, .55, 0, skin, [.36, .3, .3]);                                       // the head
  for (const z of [-.14, .14]) { b.put(SPH, 1.6, .68, z, '#ffffff', .1); b.put(SPH, 1.68, .69, z, '#1a1a24', .055); b.put(SPH, 1.71, .72, z + .02, '#ffffff', .018); b.put(SPH, 1.58, .53, z * 1.7, '#ff9fb8', .05); } // big eyes and pink cheeks
  b.put(new THREE.TorusGeometry(.08, .016, 4, 10, Math.PI), 1.69, .52, 0, '#2a1a1a', 1, [0, Math.PI / 2, Math.PI]); // a smile
  b.put(CONE, -1.18, .38, 0, skin, [.1, .3, .1], [0, 0, Math.PI / 2]);                 // the tail
  const body = b.mesh(K.shinyMat()); g.add(body);
  const fb = K.makeBatch(); fb.put(SPH, 0, 0, 0, skin, [.5, .07, .22]); const fg = fb.geometry(), flips = [];
  for (const [x, z, sc] of [[.55, .82, 1], [.55, -.82, 1], [-.72, .66, .65], [-.72, -.66, .65]]) { const m = new THREE.Mesh(fg, K.shinyMat()); m.position.set(x, .3, z); m.scale.setScalar(sc); m.rotation.y = z > 0 ? -.45 : .45; g.add(m); flips.push(m); }
  g.scale.setScalar(size); g.userData.flips = flips;
  g.userData.paddle = t => { for (const [i, m] of flips.entries()) { m.rotation.x = Math.sin(t * 5 + (i % 2) * Math.PI) * .45; m.rotation.z = Math.sin(t * 5 + (i < 2 ? 0 : 1.5)) * .25; } };
  return g;
}
// a sandy start by the sea, then the island's own ground; sea along the back
function* ground(c, sand, land, hills = 6, dig = null) {
  const { matte, X, PW, MID, props } = c;
  const H = yield* K.terrainSteps(matte, { cx: MID, wNear: PW + 100, nx: 180, nz: 60,
    height: (x, z) => (K.fbm2(x * .05, z * .05, 3) - .5) * .5 + K.sstep(-12, -40, z) * K.fbm2(x * .03 + 3, z * .03, 3) * hills - (dig ? dig(x, z) : 0),
    color: (x, z, h, ny, o) => { const s = K.sstep(X + 16, X + 4, x); K.ramp(land, .3 + K.fbm2(x * .2, z * .2, 3) * .5, o); if (s > 0) o.lerp(K.col(sand), s); o.multiplyScalar(.85 + .2 * ny); } });
  props.put(BOX, X - 30, -.05, -6, '#2f8fd8', [60, .1, 40]); // the sea behind her boat
  return H;
}

// =================== 🌋 VOLCANO ISLAND ===================
export function* volcanoLanding(c) {
  const { props, X, MID, add, U, P, say, Sound, api } = c, k = kitOf(c);
  // (build 164) the island's ground has the LAGOON dug into it (the coaster dives into it); THE VOLCANO itself is the coaster's
  //  hollow volcano (volcano-coaster.js), built with the island
  const dig = (x, z) => { const d = Math.hypot(x - (X + LAGOON.cx), z - LAGOON.cz) / (LAGOON.r + 4); return d < 1 ? (LAGOON.depth + 2) * (1 - d * d) : 0; };
  const H = yield* ground(c, '#3a3540', ['#4a4450', '#5a6a4a', '#6a7a4a'], 4, dig); yield;
  c.G.volcanoX = X + VOLCANO.cx; const glow = { scale: { setScalar() { } } };
  for (const x of [X + 3, X + 12]) palm(props, x, -5);
  for (let i = 0; i < 30; i++) props.put(SPH, X + 18 + i * 10 + (i % 3) * 2, .3, -4 - (i % 4) * 2, ['#2a2630', '#3a3540', '#4a4450'][i % 3], [.9, .5, .7]); // lava rocks
  // THE HOT SPRING (x +28 to +36): warm water, steam; walk in or tap it
  props.put(CYL, X + 32, -.02, -1.6, '#7fd0e8', [3.6, .1, 2.2]); for (let i = 0; i < 10; i++) props.put(SPH, X + 32 + Math.cos(i * .63) * 3.7, .15, -1.6 + Math.sin(i * .63) * 2.3, '#4a4450', .35);
  let told = false; const soak = () => { Sound.whoosh && Sound.whoosh(); api.burst(X + 32, .6, -1.6, ['#ffffff', '#bfe8ff'], 14, 1.6); say('♨️ A warm hot spring! The volcano warms the water. Ahhh! Jump and pop the bubbles!'); k.disc('hotspring'); };
  c.G.interact.push({ x: X + 32, y: 0, layer: 'space', icon: '♨️', action: 'Warm hot spring', hintY: 2, run: soak });
  // (build 201, hands-on) THE BUBBLE SPRING: big warm bubbles rise from the bottom of the hot spring, wobble up and pop at the
  //  top. She jumps up into one to pop it herself (a pop and a sparkle); five popped: a rainbow steam cloud ("You popped five
  //  bubbles!"). Three small meshes in the shared shiny material (no new shaders), only moved when she is near.
  { const SX = X + 32, SZ = -1.2, bb = K.makeBatch(); bb.put(SPH, 0, 0, 0, '#bfe8ff', 1); bb.put(SPH, -.28, .3, .5, '#ffffff', .22); const bGeo = bb.geometry(), bMat = K.shinyMat();
    const bubbles = [0, 1, 2].map(n => { const m = new THREE.Mesh(bGeo, bMat); m.userData.dynamic = true; m.visible = false; add(m); const b = { m, t: -n * 1.1, x: SX, r: .45 }; c.tapIt(m, () => { if (m.visible) pop(b, true); }, SX); return b; });
    let popped = 0, party = 0;
    const respawn = b => { b.t = 0; b.x = SX - 2.4 + Math.random() * 4.8; b.r = .4 + Math.random() * .15; b.m.scale.setScalar(b.r); b.m.visible = true; };
    const pop = (b, mine) => { b.m.visible = false; b.t = -.6 - Math.random() * .8; Sound.pop ? Sound.pop() : Sound.click && Sound.click(); api.burst(b.m.position.x, b.m.position.y, SZ, mine ? ['#ffffff', '#bfe8ff', '#ffd23f'] : ['#ffffff', '#e8f4ff'], mine ? 10 : 4, mine ? 1.8 : 1);
      if (!mine) return; popped++; k.disc('springbubble');
      if (popped >= 5) { popped = 0; party = 4; Sound.chime && Sound.chime(); say('🫧 You popped FIVE bubbles! A rainbow steam cloud!'); k.disc('springbubbles5'); }
      else say(`🫧 Pop! ${['', 'One', 'Two', 'Three', 'Four'][popped]}!${popped === 1 ? ' Jump into the bubbles to pop them!' : ''}`); };
    c.G.springBubbles = { bubbles, get popped() { return popped; }, get party() { return party > 0; }, SX, SZ };
    U.push((dt, t) => { dt = Math.min(dt, .1); const near = P.layer === 'space' && Math.abs(P.x - SX) < 14;
      if (party > 0) { party -= dt; if (Math.random() < dt * 14) api.burst(SX + (Math.random() - .5) * 5, 1 + Math.random() * 3, SZ, ['#ff4f6a', '#ffd23f', '#4fb0ff', '#3fc65a', '#b07cff'], 3, 2); }
      for (const b of bubbles) { if (!near) { b.m.visible = false; continue; } b.t += dt; if (b.t < 0) continue; if (!b.m.visible) respawn(b);
        const y = .1 + b.t * 1.05; b.m.position.set(b.x + Math.sin(b.t * 3 + b.r * 9) * .25, y, SZ); b.m.scale.set(b.r * (1 + Math.sin(b.t * 7) * .06), b.r * (1 - Math.sin(b.t * 7) * .06), b.r);
        if (Math.abs(P.x - b.m.position.x) < b.r + .45 && Math.abs(P.y + .55 - y) < b.r + .5 && y > 1.7) pop(b, true); /* (above her head, out of reach while she stands (bubbles are up to 0.55 m across): she jumps to reach it) */
        else if (y > 3.4) pop(b, false); } });
  }
  U.push((dt, t) => { if (Math.random() < dt * 4) api.burst(X + 31 + Math.random() * 2, .4, -1.6, ['#ffffff', '#e8f4ff'], 1, .8); glow.scale.setScalar(1 + Math.sin(t * 2) * .05);
    if (Math.random() < dt * 1.5) api.burst(X + VOLCANO.cx + (Math.random() - .5) * 8, VOLCANO.h + 2, VOLCANO.cz, ['#bfbfc8', '#e8e8f0', '#9a9aa8'], 2, 3);
    const inSpring = P.layer === 'space' && Math.abs(P.x - (X + 32)) < 3 && P.y < .5; if (inSpring && !told) { told = true; soak(); } if (!inSpring) told = false; });
  // three lava-rock stepping stones with stars (x +50 to +66)
  const sb = K.makeBatch(); for (const [j, x] of [X + 50, X + 56, X + 62].entries()) { sb.put(CYL, x, (.6 + j * .7) / 2, -1, '#3a3540', [1.3, .6 + j * .7, 1.1]); c.G.platforms.push({ a: x - 1.3, b: x + 1.3, y: .6 + j * .7, layer: 'space', z: -1, step: true, stepMax: .8 }); star(k, sb, x, 1.9 + j * .7, 'lavastar' + j); }
  add(sb.mesh(K.shinyMat()));
  return H;
}
function lookout(k) { // area 2: THE LAVA-ROCK CLIMB, THE LOOKOUT and THE ROCK SLIDE
  const s = k.s0, b = K.makeBatch(), P = k.P;
  for (let j = 0; j < 10; j++) { const x = s + 10 + j * 1.6, y = .7 * (j + 1); lavaRock(b, x, 0, -1.2, 1.6, y, 2, j % 2 ? '#6e6268' : '#5e545a'); k.plat(x - .8, x + .8, y, { z: -1.2, step: true, stepMax: .8 }); } // (gfx: shaded lava rock, was flat '#4a4450'/'#3a3540' boxes)
  const TOP = 7, tx = s + 27; lavaRock(b, tx + 2, 0, -1.2, 5, TOP, 2.4, '#5e545a'); k.plat(s + 25.2, tx + 4.5, TOP, { z: -1.2, step: true, stepMax: .8 });
  b.put(CYL, tx + 1, TOP + .6, -1.6, '#8a5a3a', [.06, 1.2, .06]); b.put(CYL, tx + 1, TOP + 1.25, -1.6, '#ffd23f', [.14, .7, .14], [0, 0, 1.2]); // the telescope
  // THE ROCK SLIDE: a smooth grey chute from the lookout back down to the ground
  const sp = [[tx + 4.5, TOP], [tx + 9, TOP - 2.4], [tx + 15, 2.2], [tx + 21, .1]];
  for (let i = 0; i < 24; i++) { const u = i / 23, a = Math.floor(u * 3), f = u * 3 - a, p0 = sp[Math.min(3, a)], p1 = sp[Math.min(3, a + 1)]; b.put(BOX, p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f - .25, -1.3, '#8a8f98', [1.2, .2, 1.6]); }
  let rumble = 0; const look = () => { rumble = 4; k.Sound.tone(60, 1.4, 'sawtooth', .04, .8); k.disc && k.disc('volcanolook'); telescope(k, b, tx + 1, TOP); };
  k.G.interact.push({ x: tx + 1, y: TOP, layer: 'space', icon: '🔭', action: 'Look at the volcano', hintY: 2.4, run: look }); { const hit = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ visible: false })); hit.scale.set(1, 1.6, 1); hit.position.set(tx + 1, TOP + 1, -1.6); k.add(hit); k.tapIt(hit, look); }
  // (build 259) THE FORK IN THE ROCK SLIDE: partway down, a second chute curls up into a JUMP RAMP. Hold ▲ as she reaches
  //  the fork and she takes the ramp: it throws her up through the air, through a star, and down onto the end of the slide;
  //  let go and she stays on the low chute as before. Both ways is a discovery. The ramp is part of the area's batch (no new
  //  mesh); the star is one small mesh in the island stars' paint, shown only while she slides.
  const FK = [tx + 9, TOP - 2.4], RAMP = [FK, [tx + 10.8, TOP - 2.5], [tx + 12.2, TOP - 1.6]], AIR = [[tx + 12.2, TOP - 1.6], [tx + 14.6, TOP + .4], [tx + 17.4, 2.6], [tx + 21, .1]];
  for (let i = 0; i < 6; i++) { const u = i / 5, a = u < .5 ? 0 : 1, f = u < .5 ? u * 2 : u * 2 - 1, p0 = RAMP[a], p1 = RAMP[a + 1], y = p0[1] + (p1[1] - p0[1]) * f; b.put(BOX, p0[0] + (p1[0] - p0[0]) * f, y - .25, -2.3, '#a0a6ae', [.9, .2, 1.2], [0, 0, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])]); }
  b.put(BOX, tx + 12.1, (TOP - 1.9) / 2, -2.3, '#4a4450', [.3, TOP - 1.9, .3]); b.put(BOX, tx + 10.4, (TOP - 2.7) / 2, -2.3, '#4a4450', [.3, TOP - 2.7, .3]); // (the ramp's two rock legs)
  let rStar = null; const SR = { ramp: 0, low: 0, star: 0 };
  let sliding = false; const slide = () => { if (sliding || P.ride) return; sliding = true; k.Sound.whoosh && k.Sound.whoosh(); k.say('🌋 The rock slide! Hold ▲ for the jump ramp!', true);
    if (!rStar) { rStar = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), toy('#ffd23f', { em: '#ffb000', ei: .8 })); rStar.scale.set(.35, .35, .12); rStar.position.set(tx + 14.6, TOP + 1.2, -2.3); rStar.userData.dynamic = true; k.add(rStar); }
    rStar.visible = true; let starGot = false;
    const end = way => { sliding = false; rStar.visible = false; SR[way]++; k.disc && k.disc('rockslide'); if (SR.ramp && SR.low) k.disc && k.disc('rockslideboth'); };
    pathRide(k, sp.slice(0, 2), { z: -1.3, speed: 8, done: () => { const st = k.api.stick ? k.api.stick() : { y: 0 };
      if (st.y > .3) { k.Sound.boing && k.Sound.boing(); k.say('🛝 Up the ramp! WHEEE!', true);
        const R = pathRide(k, [...RAMP, ...AIR.slice(1)], { z: -2.3, speed: 9, done: () => { P.z = 0; end('ramp'); } }); R.ramp = true;
        k.U.push((dt, t) => { if (starGot || !sliding || !rStar.visible) return; rStar.rotation.y = t * 3; if (Math.abs(P.x - rStar.position.x) < 1 && Math.abs(P.y + .8 - rStar.position.y) < 1.3) { starGot = true; rStar.visible = false; SR.star++; k.Sound.chime(); k.api.burst(rStar.position.x, rStar.position.y, -2.3, ['#ffd23f', '#ffffff'], 14, 3); k.disc && k.disc('rockslidestar'); } }); }
      else pathRide(k, sp.slice(1), { z: -1.3, speed: 8, done: () => end('low') }); } }); };
  k.G.rockSlide = { tx, TOP, FK, get sliding() { return sliding; }, SR, get star() { return rStar && { vis: rStar.visible, pos: rStar.position.toArray() }; } };
  k.G.interact.push({ x: tx + 4, y: TOP, layer: 'space', icon: '🛝', action: 'Rock slide!', hintY: 2.4, run: slide });
  k.U.push((dt, t) => { if (!sliding && P.grounded && !P.ride && Math.abs(P.y - TOP) < .15 && P.x > tx + 3.6 && P.vx > .5) slide();
    if (rumble > 0) { rumble -= dt; if (Math.random() < dt * 20) k.api.burst((k.G.volcanoX || s) + (Math.random() - .5) * 10, VOLCANO.h + 3, VOLCANO.cz, ['#ff4f6a', '#ffd23f', '#4fb0ff', '#3fc65a', '#b07cff'], 3, 4); } });
  star(k, b, s + 18, 6.4, 'climbstar'); star(k, b, tx + 12, 4.6, 'slidestar');
  littleCrater(k, s + 74);
  telescope(k, b, tx + 1, TOP); // (build 220: builds the three hidden things, in their own mesh)
  craterRim(k, b, s + 25.8, TOP);
  k.add(b.mesh(K.shinyMat()));
}
// (build 220) THE TELESCOPE, made hands-on (it used to only puff the smoke). Tapping it (or 🐾 🔭) still makes the volcano
// puff its rainbow smoke, and now she LOOKS THROUGH IT: the view zooms out over the island, ◀ ▶ ▲ ▼ aim it, and three
// things are hidden out there to spot (a real zoom: the view narrows to 16°): a lava lizard sunning on the volcano's slope, a rainbow fish leaping in the lagoon,
// and a cloud shaped like a whale. Holding the view on one finds it (a twinkle, a sparkle, its name); a soft tick gets
// faster as the view comes close. All three: a fact. JUMP stops looking. The three are one mesh in the shared paint, shown only while
// she looks (normal views draw nothing more); a round dark edge (one page element) makes it look like a telescope.
const SCOPE = { on: null };
function telescope(k, b, ex, TOP) {
  const P = k.P, S = k.Sound, G = k.G;
  if (!SCOPE.build || SCOPE.k !== k) { SCOPE.k = k; SCOPE.build = true; SCOPE.on = null; SCOPE.step = null; k.G.scope = SCOPE; k.U.push(dt => { if (SCOPE.on && SCOPE.step && SCOPE.step(dt)) SCOPE.step = null; });
    const VX = k.X + VOLCANO.cx, VZ = VOLCANO.cz, LX = k.X + LAGOON.cx, LZ = LAGOON.cz;
    SCOPE.E = new THREE.Vector3(ex, TOP + 1.5, -1.6);
    SCOPE.things = [
      { id: 'lizard', name: '🦎 A lava lizard, sunning itself on the warm volcano!', p: new THREE.Vector3(VX - 20, 25.8, VZ + 33.2) },
      { id: 'fish', name: '🐟 A rainbow fish, leaping out of the lagoon!', p: new THREE.Vector3(LX - 12, 9, LZ + 14) },
      { id: 'whale', name: '🐳 A cloud shaped like a whale, floating in the sky!', p: new THREE.Vector3(VX - 70, 62, VZ - 40) }];
    b = K.makeBatch(); // (their own mesh, shown only while she looks through the telescope: the island's views draw nothing more)
    const [lz, fi, wh] = SCOPE.things.map(t => t.p);
    const LO = new THREE.SphereGeometry(1, 8, 6), LOC = new THREE.ConeGeometry(1, 1, 8); // (low detail: they are only ever seen from far away; disposed below, once in the batch)
    // the lava lizard (3.4 m: big enough to see from the lookout through the telescope)
    b.put(LO, lz.x, lz.y, lz.z, '#ff6a2a', [1.7, .55, .7]); b.put(LO, lz.x + 1.7, lz.y + .25, lz.z, '#ff8a3a', [.6, .45, .5]); b.put(LOC, lz.x - 2.1, lz.y - .1, lz.z, '#ff6a2a', [.35, 1.6, .35], [0, 0, Math.PI / 2]);
    for (const [dx, c] of [[-.8, '#ffd23f'], [0, '#ffd23f'], [.8, '#ffd23f']]) b.put(LO, lz.x + dx, lz.y + .45, lz.z, c, [.25, .12, .25]);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) b.put(LO, lz.x + dx * .9, lz.y - .45, lz.z + dz * .6, '#d84a1a', [.25, .2, .25]);
    b.put(LO, lz.x + 2.05, lz.y + .45, lz.z + .3, '#ffffff', [.16, .16, .16]); b.put(LO, lz.x + 2.12, lz.y + .45, lz.z + .38, '#1a1a2a', [.08, .08, .08]);
    // the rainbow fish, mid-leap high over the lagoon (twice life-size for a leaping fish: it is far away), with a splash
    // ring and a fountain of drops under it
    const F = 2;
    for (const [i, c] of ['#ff4f6a', '#ffb23f', '#ffd23f', '#3fc65a', '#4fb0ff', '#b07cff'].entries()) b.put(LO, fi.x + (-1.25 + i * .5) * F, fi.y + Math.sin(i / 5 * Math.PI) * .5 * F, fi.z, c, [.42 * F, (.55 - Math.abs(i - 2.5) * .06) * F, .35 * F]);
    b.put(LOC, fi.x - 2 * F, fi.y + .1 * F, fi.z, '#b07cff', [.55 * F, .9 * F, .2 * F], [0, 0, Math.PI / 2]); b.put(LO, fi.x + 1.4 * F, fi.y + .25 * F, fi.z + .25 * F, '#1a1a2a', [.1 * F, .1 * F, .1 * F]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.put(LO, fi.x + Math.cos(a) * 3 - 2, .3, fi.z + Math.sin(a) * 1.6, '#e8f8ff', [.6, .4, .6]); }
    for (let i = 0; i < 7; i++) b.put(LO, fi.x - 2.6 + Math.sin(i) * .5, 1.2 + i * 1.05, fi.z, '#bfe8ff', [.35 - i * .02, .35, .35]);
    // the cloud whale
    for (const [dx, dy, r] of [[0, 0, 4.2], [-4, -.5, 3.4], [-7.5, -.2, 2.4], [4, -.3, 3.2], [1.5, 2.2, 3]]) b.put(LO, wh.x + dx, wh.y + dy, wh.z, '#ffffff', [r, r * .8, r * .8]);
    b.put(LO, wh.x - 10, wh.y + 1.2, wh.z, '#ffffff', [1.6, 1, .8]); b.put(LO, wh.x - 10, wh.y - .8, wh.z, '#ffffff', [1.6, 1, .8]); b.put(LO, wh.x + 5.2, wh.y + .4, wh.z + 2.6, '#3a4a6a', [.45, .45, .45]);
    LO.dispose(); LOC.dispose();
    SCOPE.mesh = b.mesh(K.shinyMat()); SCOPE.mesh.visible = false; SCOPE.mesh.userData.dynamic = true; k.add(SCOPE.mesh);
    return; }
  if (SCOPE.on || P.ride || P.layer !== 'space') return;
  const E = SCOPE.E, d0 = new THREE.Vector3(k.X + VOLCANO.cx, 40, VOLCANO.cz).sub(E), yaw0 = Math.atan2(d0.x, -d0.z), pit0 = Math.atan2(d0.y, Math.hypot(d0.x, d0.z));
  // (whole-game review) the 🐾 reaches the telescope from 3.2 m away, but looking stops when she is more than 2 m from the
  //  eyepiece: from 2 to 3.2 m it started and stopped at once (nothing seemed to happen). She now steps up to the eyepiece.
  if (Math.abs(P.x - E.x) > 3.5 || Math.abs(P.y - (E.y - 1.5)) > 3) { k.say('🔭 Climb up the lookout to look through the telescope!', true); return; } P.x = E.x;
  const R = { type: 'telescope', t: 0, noExit: true, stick: true, yaw: yaw0, pitch: pit0, hold: 0, tick: 0 }; P.ride = R; P.vx = P.vy = 0; SCOPE.on = R; SCOPE.mesh.visible = true;
  for (const t of SCOPE.things) t.got = false;
  let ring = document.getElementById('scopeRing'); if (!ring) { ring = document.createElement('div'); ring.id = 'scopeRing'; ring.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;background:radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0, rgba(0,0,0,0) 36vmin, rgba(10,8,20,.9) 40vmin)'; document.body.appendChild(ring); }
  ring.style.display = 'block';
  k.say('🔭 Look through the telescope! Move it with ◀ ▶ ▲ ▼. Can you find a lizard, a fish and a cloud whale? Tap the flag to stop looking.', true);
  const dir = new THREE.Vector3(), to = new THREE.Vector3();
  const stop = () => { SCOPE.mesh.visible = false; if (G.camOverride && G.camOverride.scope) G.camOverride = null; ring.style.display = 'none'; SCOPE.on = null; if (P.ride === R) { P.ride = null; P.vy = 0; P.grounded = true; } };
  R.getOff = () => { stop(); k.say('🔭 Tap the telescope to look again!', true); };
  const step = dt => { if (SCOPE.on !== R) return true; if (P.ride !== R || Math.abs(P.x - E.x) > 2) { stop(); return true; } dt = Math.min(dt, .1); R.t += dt;
    const st = k.api.stick ? k.api.stick() : { x: 0, y: 0 };
    R.yaw = Math.max(yaw0 - .9, Math.min(yaw0 + .9, R.yaw + st.x * .3 * dt)); R.pitch = Math.max(-.25, Math.min(.6, R.pitch + st.y * .22 * dt)); // (slow: the view is zoomed in)
    dir.set(Math.sin(R.yaw) * Math.cos(R.pitch), Math.sin(R.pitch), -Math.cos(R.yaw) * Math.cos(R.pitch));
    G.camOverride = { scope: true, fov: 16, pos: [E.x, E.y, E.z], look: [E.x + dir.x * 200, E.y + dir.y * 200, E.z + dir.z * 200] }; // (a real zoom: a narrow view from the telescope's eye)
    let near = 9, on = null; for (const t of SCOPE.things) { if (t.got) continue; const a = dir.angleTo(to.copy(t.p).sub(E)); if (a < near) { near = a; on = t; } }
    if (on && near < .3 && (R.tick -= dt) < 0) { R.tick = .15 + near * 2.5; S.tone(600 + (.3 - near) * 1200, .05, 'sine', .025, 1); } // (a soft tick, faster as she comes close)
    if (on && near < .075) { R.hold += dt; if (R.hold > .45) { on.got = true; R.hold = 0; S.twinkle ? S.twinkle() : S.chime(); k.api.burst(on.p.x, on.p.y + 1, on.p.z, ['#ffd23f', '#ffffff', '#4fb0ff'], 20, 3); k.disc('scope' + on.id);
      const n = SCOPE.things.filter(q => q.got).length;
      if (n < 3) k.say(on.name + (n === 1 ? ' Two more to find!' : ' One more to find!'), true);
      else { k.say(on.name + ' You found all three! A telescope makes faraway things look big and close. Sailors and astronomers use them!', true); k.disc('scopeall'); } } } else R.hold = 0;
    return false; };
  SCOPE.step = step; G.scope = SCOPE;
}
// (build 219) THE CRATER RIM WALK (ATTRACTIONS row 5: "a walk round the crater rim"). Beside the telescope on the lookout
// a little cable car waits (tap it, or 🐾 🚡): it carries her all the way up to the top of the big volcano. Up there she
// WALKS ROUND THE RIM with ◀ ▶ (the camera stands outside the rim and looks across the glowing crater with her), and six
// fire crystals sit round it: three she walks into, three float higher and need a JUMP. All six: the volcano puffs its
// rainbow smoke and a fact. Back at the cable car (or ▼ beside it) she rides down to the lookout. Nothing to read, no timer.
// The path, the stations and the cable are in the lookout's batch (no extra mesh); the cabin and the crystals are 7 small
// meshes in the shared shiny paint, the crystals shown only while she is up there.
function craterRim(k, b, sx, TOP) {
  const P = k.P, S = k.Sound, G = k.G, VX = k.X + VOLCANO.cx, VZ = VOLCANO.cz, RW = 13.2, HY = VOLCANO.h + .75, A0 = Math.PI / 2;
  const rimAt = a => new THREE.Vector3(VX + Math.cos(a) * RW, HY, VZ + Math.sin(a) * RW);
  const lo = new THREE.Vector3(sx, TOP + 3.1, -2.2), top = rimAt(A0).add(new THREE.Vector3(0, 3.1, 2.4)), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
  { const d = top.clone().sub(lo), L = d.length(); Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    b.add(CYL, M4.compose(lo.clone().addScaledVector(d, .5), Q, new THREE.Vector3(.05, L, .05)), '#2a2630'); }   // the cable
  for (const [p, h] of [[lo, TOP], [top, HY]]) { b.put(CYL, p.x - .9, h + 1.7, p.z, '#8a5a3a', [.12, 3.4, .12]); b.put(CYL, p.x + .9, h + 1.7, p.z, '#8a5a3a', [.12, 3.4, .12]); b.put(BOX, p.x, h + 3.45, p.z, '#ff4f2a', [2.3, .25, .5]); } // the two stations
  b.add(new THREE.RingGeometry(RW - 1.1, RW + 1.1, 48, 1), M4.makeRotationX(-Math.PI / 2).setPosition(VX, HY - .02, VZ), '#6a5e62'); // the path round the rim
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; b.put(SPH, VX + Math.cos(a) * (RW + 1.35), HY + .1, VZ + Math.sin(a) * (RW + 1.35), i % 2 ? '#3a3540' : '#4a4450', [.5, .3, .5]); } // its outer edge stones
  const cb = K.makeBatch(); cb.put(BOX, 0, -.9, 0, '#ffd23f', [1.3, 1.1, 1.2]); cb.put(BOX, 0, -.55, .61, '#bfe8ff', [.9, .45, .03]); cb.put(BOX, 0, -.25, 0, '#ff4f2a', [1.45, .14, 1.35]); cb.put(CYL, 0, .2, 0, '#2a2630', [.05, .8, .05]);
  const cabin = new THREE.Mesh(cb.geometry(), K.shinyMat()); cabin.userData.dynamic = true; cabin.position.copy(lo); k.add(cabin);
  const gemG = (() => { const q = K.makeBatch(); q.put(new THREE.OctahedronGeometry(1, 0), 0, 0, 0, '#ff6a1a', [.34, .5, .34]); q.put(new THREE.OctahedronGeometry(1, 0), 0, 0, 0, '#ffd23f', [.2, .3, .42]); return q.geometry(); })();
  const gems = [0, 1, 2, 3, 4, 5].map(i => { const a = A0 + (i + .5) * Math.PI / 3, hi = i % 2 === 1, m = new THREE.Mesh(gemG, K.shinyMat()); m.userData.dynamic = true; m.visible = false;
    const p = rimAt(a); m.position.set(p.x, HY + (hi ? 2.4 : .9), p.z); k.add(m); return { m, a, hi, got: false }; });
  let R = null, best = 0;
  const camAt = (pos, look) => { G.camOverride = { craterRim: true, pos, look }; };
  const end = () => { if (G.camOverride && G.camOverride.craterRim) G.camOverride = null; for (const g of gems) g.m.visible = false; cabin.position.copy(lo); R = null; };
  const land = () => { P.ride = null; P.x = sx + .6; P.y = TOP; P.z = 0; P.vy = 0; P.grounded = true; end(); S.chime(); };
  const go = () => { if (P.layer !== 'space' || P.ride || R) return;
    R = { type: 'craterrim', t: 0, noExit: true, stick: true, ph: 'up', u: 0, a: A0, hop: 0, hv: 0, walked: 0, all: false }; P.ride = R; P.vx = P.vy = 0;
    for (const g of gems) { g.got = false; g.m.visible = true; }
    S.chime(); k.say('🚡 Up, up, up to the top of the volcano!', true); k.disc('craterrimcar');
    R.getOff = land; R.onJump = () => { if (R.ph === 'walk' && R.hop === 0) { R.hv = 6.5; S.boing && S.boing(); } }; };
  k.U.push((dt, t) => { if (!R) return; if (P.ride !== R) { end(); return; } dt = Math.min(dt, .1); R.t += dt;
    const st = k.api.stick ? k.api.stick() : { x: 0, y: 0 };
    if (R.ph === 'up' || R.ph === 'down') { R.u = Math.min(1, R.u + dt / 9); const e = R.u * R.u * (3 - 2 * R.u), f = R.ph === 'up' ? e : 1 - e;
      cabin.position.lerpVectors(lo, top, f); P.x = cabin.position.x; P.y = cabin.position.y - 1.45; P.z = cabin.position.z; P.facing = 1;
      camAt([P.x + 3, P.y + 4 + f * 6, P.z + 14 + f * 6], [P.x, P.y + 1 - f * 3, P.z - 4]);
      if (R.u >= 1) { if (R.ph === 'up') { R.ph = 'walk'; R.u = 0; k.say('🌋 The top of the volcano! Walk round the crater with ◀ ▶. Find the six fire crystals! JUMP for the high ones!', true); }
        else { land(); k.say('🚡 Back down at the lookout! Tap the cable car to go up again!', true); } }
      return; }
    // walking round the rim: ▶ goes to her right as the camera sees it (the camera stands outside the rim, looking in)
    const v = st.x > .3 ? 1 : st.x < -.3 ? -1 : 0, da = -v * 3.2 / RW * dt; R.a += da; R.walked += Math.abs(da);
    if (R.hv || R.hop > 0) { R.hv -= 14 * dt; R.hop = Math.max(0, R.hop + R.hv * dt); if (R.hop === 0) R.hv = 0; }
    const p = rimAt(R.a); P.x = p.x; P.z = p.z; P.y = HY + R.hop; if (v) P.facing = v;
    const c = Math.cos(R.a), s2 = Math.sin(R.a); camAt([VX + c * (RW + 15), HY + 8, VZ + s2 * (RW + 15)], [VX + c * RW * .35, HY - 1, VZ + s2 * RW * .35]);
    cabin.position.copy(top);
    for (const g of gems) { if (g.got) continue; g.m.rotation.y += dt * 2;
      if (Math.hypot(P.x - g.m.position.x, P.z - g.m.position.z) < 1.1 && (!g.hi || R.hop > .6)) { g.got = true; g.m.visible = false; S.chime(); k.api.burst(g.m.position.x, g.m.position.y, g.m.position.z, ['#ff6a1a', '#ffd23f', '#ffffff'], 16, 2.2);
        const n = gems.filter(q => q.got).length; k.disc('craterrimgem');
        if (n < 6) k.say(`🔥 A fire crystal! ${NUM[n][0].toUpperCase() + NUM[n].slice(1)}!`, true);
        else { R.all = true; best = 6; k.say('🌋 All six fire crystals! RUMBLE... PUFF! A volcano\'s crater is the bowl at its top, where the hot lava comes up from deep inside the Earth!', true); k.disc('craterrimall');
          for (let j = 0; j < 30; j++) k.api.burst(VX + (Math.random() - .5) * 10, HY + 2 + Math.random() * 6, VZ + (Math.random() - .5) * 10, ['#ff4f6a', '#ffd23f', '#4fb0ff', '#3fc65a', '#b07cff'], 3, 4); S.tone(60, 1.4, 'sawtooth', .04, .8); } } }
    const atCar = Math.abs(Math.atan2(Math.sin(R.a - A0), Math.cos(R.a - A0))) < .12;
    if (atCar && R.hop === 0 && (st.y < -.5 || (R.all && R.walked > 1))) { R.ph = 'down'; R.u = 0; S.whoosh && S.whoosh(); k.say('🚡 Down we go!', true); } });
  k.tapIt(cabin, go); G.interact.push({ x: sx, y: TOP, layer: 'space', icon: '🚡', action: 'Up to the crater', disc: 'craterrimcar', hintY: 2.4, run: go }); // (🐾 beside the cabin on the lookout too)
  G.craterRim = { go, gems, sx, TOP, VX, VZ, RW, HY, A0, get ride() { return R; }, get best() { return best; } };
}
// (build 206) THE LITTLE CRATER: a small volcano right on the path, after the rock slide. She climbs the rocky steps to its rim
// and looks down into a crater of bubbling (pretend) lava. Three stepping stones cross it: hop from stone to stone to reach the
// far rim ("You crossed the crater!"). Miss a stone and the pretend lava bounces her back out, boing, onto the rim she came
// from, so she can try again. 🐾 on a rim makes the crater puff a ring of smoke. Its rocks are in the area's mesh; the lava is one
// glow mesh; lava bubbles are the usual sparkles, only made when she is near.
function littleCrater(k, cx) {
  const b = K.makeBatch(); // (its own mesh in the shared shiny material: drawn nearest-first, so the ground behind it is not shaded twice)
  const P = k.P, Z = -1.2, RIM = 4.2, LAVA = 2.9, IN = 4.5, STONES = [cx - 3, cx, cx + 3], SW = 1.2, ROCK = ['#6e6268', '#5e545a'];
  let from = 0, crossed = 0, bounced = 0, puffs = 0; const near = () => P.layer === 'space' && Math.abs(P.x - cx) < 16;
  for (const sd of [-1, 1]) {
    for (let j = 0; j < 6; j++) { const x = cx + sd * (13 - j * 1.4), y = .7 * (j + 1); lavaRock(b, x, 0, Z, 1.4, y, 2.2, ROCK[j % 2]); k.plat(x - .7, x + .7, y, { z: Z, step: true, stepMax: .8 }); } // (gfx: shaded lava rock)
    const rx = cx + sd * (IN + 1.15); lavaRock(b, rx, 0, Z, 2.3, RIM - .02, 2.4, '#5e545a'); b.put(BOX, rx, RIM + .06, Z, '#5a4a48', [2.3, .12, 2.4]);
    k.plat(rx - 1.15, rx + 1.15, RIM, { z: Z, step: true, stepMax: .8, onLand: () => rimLand(sd) }); k.G.solids.push({ a: sd < 0 ? cx - IN - .6 : cx + IN, b: sd < 0 ? cx - IN : cx + IN + .6, top: RIM, layer: 'space', key: 'craterrim' + sd }); // (its inner side is solid: from the crater she can't pass through the rock; the outer steps climb up as usual)
  }
  b.put(RBOX, cx, RIM / 2, Z - 1.5, K.shadeFn('#4a4248', 0, RIM, { ao: .5, noise: .14 }), [IN * 2, RIM, .8]); b.put(RBOX, cx, LAVA / 2 - .1, Z, K.shadeFn('#4a4248', 0, LAVA - .2, { ao: .5, noise: .14 }), [IN * 2, LAVA - .2, 2.4]); // the crater's back wall and floor (gfx: shaded)
  const ST = RIM - .3; for (const x of STONES) { b.put(CYL, x, (ST + LAVA) / 2, Z, '#5a5058', [SW * .9, ST - LAVA, .8]); b.put(CYL, x, ST - .1, Z, '#7a7068', [SW, .2, .9]);
    k.plat(x - SW, x + SW, ST, { z: Z, step: true, stepMax: .3 }); }
  b.add(new THREE.BoxGeometry(IN * 2, .2, 2.2, 18, 1, 4).translate(cx, LAVA - .1, Z), null, (px, py, pz, nx, ny, nz, o) => { K.ramp(['#ff4a10', '#ff9a1a', '#ffe06a'], .5 + Math.sin(px * 3.1 + pz * 5) * .35, o); }); // (the lava is part of the area's one mesh: no extra draw call)
  const lava = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ visible: false })); lava.scale.set(IN * 2, .6, 2.2); lava.position.set(cx, LAVA, Z); k.add(lava); // (its tap target)
  let popping = false; k.plat(cx - IN, cx + IN, LAVA, { z: Z, step: true, stepMax: .3, onLand: () => { if (popping || P.ride) return; popping = true; bounced++; const sd = from || -1, rx = cx + sd * (IN + 1.1);
    k.Sound.boing ? k.Sound.boing() : k.Sound.click(); k.api.burst(P.x, LAVA + .3, Z, ['#ff5a1a', '#ffd25a', '#ffffff'], 14, 2);
    k.say('🔥 Boing! The pretend lava bounces you back out! Hop on the stepping stones!', true); // (she is carried back up onto the rim she came from, whatever she presses)
    pathRide(k, [[P.x, LAVA], [(P.x + rx) / 2, RIM + 2.6], [rx, RIM + .05]], { z: Z, speed: 7, done: () => { popping = false; from = sd; P.y = RIM; P.vy = 0; P.grounded = true; } }); } });
  function rimLand(sd) { if (!from && crossed === 0) k.say('🌋 You climbed up to the crater! Look at the bubbling lava! Hop across on the stepping stones!', true); if (!from) from = sd; }
  const cross = sd => { crossed++; from = sd; k.Sound.chime(); k.api.burst(P.x, P.y + 1, Z, ['#ffd23f', '#ff7a4a', '#ffffff', '#3fc65a'], 24, 2.4); k.say(crossed === 1 ? '🌋 You crossed the crater on the stepping stones! Hooray!' : '🌋 Across the crater again!', true); k.disc && k.disc('craterrim'); };
  // (build 224) THE SMOKE RING JUMP (ATTRACTIONS row 5: 💨 was tap-and-watch). 💨 now also starts a game: a smoke ring puffs
  // up out of the lava under one stepping stone at a time and rises slowly; she hops onto that stone and JUMPS through it as it
  // rises past her ("Whoosh, through the smoke ring!"). A ring that floats away just puffs up again (no losing). Three rings,
  // one under each stone: a fact (real volcanoes, like Mount Etna, blow giant smoke rings).
  const ring = (() => { const rb = K.makeBatch(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rb.put(SPH, Math.cos(a) * .95, 0, Math.sin(a) * .95, i % 2 ? '#ffffff' : '#e8e4f0', [.3, .26, .3]); }
    const m = new THREE.Mesh(rb.geometry(), K.shinyMat()); m.receiveShadow = true; m.visible = false; m.userData.dynamic = true; k.add(m); return m; })(); // (shiny paint, receiving shadows like the rest: no new shader)
  const RG = { on: false, i: 0, y: 0, wait: 0, got: [false, false, false], hits: 0, rounds: 0 };
  const ringPuff = () => { RG.y = LAVA; RG.wait = 0; ring.position.set(STONES[RG.i], RG.y, Z); ring.scale.setScalar(.4); ring.visible = true; k.Sound.tone(90, .5, 'sawtooth', .03, .7); k.api.burst(STONES[RG.i], LAVA + .2, Z, ['#ffffff', '#e8e4f0'], 6, 1); };
  const ringStep = dt => { if (!RG.on) return; dt = Math.min(dt, .1);
    if (RG.wait > 0) { if ((RG.wait -= dt) <= 0) ringPuff(); return; }
    RG.y += dt * .6; ring.position.y = RG.y; ring.scale.setScalar(Math.min(1, ring.scale.x + dt * .8)); ring.rotation.y += dt * .6;
    const sx = STONES[RG.i]; // (through it: she is in the air, over that stone, and the ring is passing round her middle)
    if (!P.grounded && !P.ride && Math.abs(P.x - sx) < .95 && RG.y > P.y + .1 && RG.y < P.y + 1.3) { RG.got[RG.i] = true; RG.hits++; ring.visible = false; k.Sound.chime(); k.api.burst(sx, RG.y, Z, ['#ffffff', '#ffd23f', '#ff7a4a', '#9fe6ff'], 18, 2);
      const left = RG.got.filter(g => !g).length; k.disc && k.disc('smokering');
      if (!left) { RG.on = false; k.say('💨 Whoosh! Through all three smoke rings! Some real volcanoes, like Mount Etna, blow giant smoke rings into the sky!', true); k.disc && k.disc('smokeringall'); return; }
      RG.i = RG.got.indexOf(false); RG.wait = 1.6; k.say(`💨 Whoosh, through the smoke ring! ${left === 2 ? 'Two more' : 'One more'}! Hop to the next stone!`, true); return; }
    if (RG.y > RIM + 4.5) { ring.visible = false; RG.wait = 1.4; RG.rounds++; } }; // (floated away: it just puffs up again from the same stone)
  const puff = () => { puffs++; k.Sound.tone(70, 1, 'sawtooth', .04, .8); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; k.api.burst(cx + Math.cos(a) * 2.2, RIM + 1.4 + Math.sin(a) * .5, Z - .4, ['#ffffff', '#e8e4f0', '#ffd23f'], 2, 1.2); }
    k.disc && k.disc('craterpuff');
    if (RG.on) { k.say('💨 Rumble... PUFF! Hop onto the stone where the smoke ring comes up, and JUMP through it!', true); return; }
    RG.on = true; RG.got = [false, false, false]; RG.i = 0; RG.wait = 1.2; ring.visible = false;
    k.say('💨 Rumble... PUFF! Smoke rings are coming up out of the lava! Hop onto the stone where one comes up, and JUMP through it!', true); };
  k.G.interact.push({ x: cx - IN - 1.15, y: RIM, layer: 'space', icon: '💨', action: 'Crater puff', hintY: 2.2, run: puff }, { x: cx + IN + 1.15, y: RIM, layer: 'space', icon: '💨', action: 'Crater puff', hintY: 2.2, run: puff });
  k.tapIt(lava, puff);
  k.U.push(dt => { if (!near()) { if (RG.on && ring.visible) { ring.visible = false; RG.wait = 1; } return; } ringStep(dt);
    if (P.grounded && !P.ride && from) { const sd = Math.sign(P.x - cx); if (Math.abs(P.x - cx) > IN && sd === -from) cross(sd); else if (Math.abs(P.y) < .1 && Math.abs(P.x - cx) > 13.8) from = 0; } }); // (she landed on the far side of the crater: the rim, its steps or the ground)
  const cm = b.mesh(K.glowMat()); k.add(cm); // (unlit, with its light and shade painted in from each face's direction, like the Moon coaster: the cheapest to draw)
  { const g = cm.geometry, col = g.attributes.color, nor = g.attributes.normal; for (let i = 0; i < col.count; i++) { const ny = nor.getY(i), nz = nor.getZ(i), nx = nor.getX(i), lit = col.getX(i) > .9 && col.getY(i) > .3 && col.getZ(i) < .5 ? 1 : .55 + .38 * Math.max(0, ny) + .16 * Math.max(0, nz) + .06 * nx;
    col.setXYZ(i, col.getX(i) * lit, col.getY(i) * lit, col.getZ(i) * lit); } col.needsUpdate = true; } // (the lava stays bright)
  k.G.littleCrater = { cx, RIM, LAVA, IN, STONES, get from() { return from; }, get crossed() { return crossed; }, get bounced() { return bounced; }, get puffs() { return puffs; }, puff, lava, ring, rings: RG };
}
function geyser(k) { // area 3: THE GEYSER: tap it (or step on it) and it shoots her up high to a star
  const s = k.s0, b = K.makeBatch(), P = k.P, gx = s + 30;
  b.put(CYL, gx, .1, -1, '#4a4450', [1.4, .2, 1.4]); b.put(CYL, gx, .12, -1, '#7fd0e8', [.9, .2, .9]);
  for (let i = 0; i < 8; i++) b.put(SPH, gx + Math.cos(i * .8) * 1.6, .2, -1 + Math.sin(i * .8) * 1, '#3a3540', .35);
  let cool = 0; const blow = () => { if (cool > 0 || P.ride) return; cool = 2.5; k.Sound.whoosh && k.Sound.whoosh(); k.say('💦 WHOOSH! The geyser shoots you up high!', true); k.disc && k.disc('geyser');
    P.x = gx; P.y = Math.max(P.y, .3); pathRide(k, [[gx, .4], [gx, 7], [gx, 13], [gx + 1.2, 13.4]], { z: -1, speed: 9, done: () => { P.floaty = true; P.vy = 0; P.grounded = false; } }); }; // (up on the water jet, past the star; then she floats down gently)
  k.G.interact.push({ x: gx, y: 0, layer: 'space', icon: '💦', action: 'Geyser!', hintY: 2.4, run: blow });
  k.U.push((dt, t) => { cool = Math.max(0, cool - dt); if (Math.random() < (cool > 0 ? dt * 40 : dt * 3)) k.api.burst(gx + (Math.random() - .5) * .6, cool > 0 ? 2 + Math.random() * 10 : .4, -1, ['#ffffff', '#bfe8ff'], 2, cool > 0 ? 2 : .8);
    if (!cool && P.layer === 'space' && P.grounded && !P.ride && Math.abs(P.x - gx) < .7) blow(); });
  star(k, b, gx, 12, 'geyserstar'); for (const x of [s + 60, s + 75]) palm(b, x, -4);
  lavaRaft(k, b);
  k.add(b.mesh(K.shinyMat())); k.rocketSign(s + 100);
}
// (build 202) THE LAVA RAFT: a little stone raft on a glowing lava channel behind the path. Tap it (or 🐾 by the dock) and she
// floats along on it: hold ▶ to go faster, ◀ to go slower, and JUMP to hop. Three lava gems float above the lava: hop as she
// passes under one to catch it ("A lava gem! Two more!"); all three: "You caught all three lava gems!". Lava bubbles go blorp.
// The channel and the raft's rocks are in the area's existing meshes (one glow mesh added); the gems show only during the ride.
function lavaRaft(k, b) {
  const s = k.s0, P = k.P, S = k.Sound, X0 = s + 40, X1 = s + 92, Z = -2.6, L = X1 - X0, GU = [.3, .55, .8], GY = 1.75;
  const gb = K.makeBatch(); gb.put(BOX, (X0 + X1) / 2 + .5, .03, Z, '#ff6a1a', [L + 3, .06, 2]);
  for (let i = 0; i < 18; i++) gb.put(SPH, X0 + 1 + i * 3, .07, Z + (i % 2 ? .3 : -.35), i % 3 ? '#ffb23f' : '#ffd23f', [.7, .04, .3]); // (brighter swirls)
  const lava = gb.mesh(K.glowMat()); k.add(lava);
  for (let i = 0; i < 27; i++) b.put(SPH, X0 - 1 + i * 2, .1, Z - 1.15, ['#2a2630', '#3a3540'][i % 2], [.75, .22, .3]); // (a low rocky rim along the far side only: from the path she sees the lava and the raft)
  b.put(BOX, X0 - 2.2, .2, Z, '#6a5a50', [1.8, .4, 1.8]); // the little dock
  const rb = K.makeBatch(); rb.put(CYL, 0, .15, 0, '#5a5058', [1.1, .3, .75]); rb.put(CYL, 0, .32, 0, '#7a6a68', [.95, .06, .62]); for (const d of [-1, 1]) rb.put(SPH, d * .95, .25, 0, '#4a4450', [.25, .22, .45]);
  rb.put(CYL, -.7, .75, 0, '#8a5a3a', [.04, .9, .04]); rb.put(BOX, -.48, 1.05, 0, '#ff4f2a', [.42, .3, .03]); // (a little flag)
  const raft = new THREE.Mesh(rb.geometry(), K.shinyMat()); raft.userData.dynamic = true; raft.position.set(X0, 0, Z); k.add(raft);
  const gemG = (() => { const q = K.makeBatch(); q.put(new THREE.OctahedronGeometry(1, 0), 0, 0, 0, '#ff3f7a', [.32, .42, .32]); q.put(new THREE.OctahedronGeometry(1, 0), 0, 0, 0, '#ffd23f', [.18, .24, .36]); return q.geometry(); })();
  const gems = GU.map(u => { const m = new THREE.Mesh(gemG, K.shinyMat()); m.position.set(X0 + u * L, GY, Z); m.visible = false; m.userData.dynamic = true; k.add(m); return { m, u, got: false }; });
  let riding = false, last = null, best = 0;
  const go = () => { if (P.layer !== 'space' || P.ride || riding || Math.abs(P.x - X0) > 8) return; riding = true; for (const g of gems) { g.got = false; g.m.visible = true; }
    k.say('🌋 The lava raft! Hold ▶ to go faster, ◀ to go slower. JUMP to catch the lava gems!', true); k.disc('lavaraft');
    let u = 0, v = 3.5, hopV = 0, hopY = 0, blorp = 0; const early = makeMemory(1.1), again = makeMemory(.5);
    rideTo(k, 'lavaraft', (R, dt) => { dt = Math.min(dt, .1); const st = k.api.stick ? k.api.stick() : { x: 0 }; const want = st.x > .3 ? 7 : st.x < -.3 ? 1.5 : 3.5; v += (want - v) * Math.min(1, dt * 1.5);
        u = Math.min(1, u + v / L * dt); if (hopV || hopY > 0) { hopV -= 14 * dt; hopY = Math.max(0, hopY + hopV * dt); if (hopY === 0) hopV = again.use(R.t) ? 5.2 : 0; /* (pressed in the air: she hops again as she lands) */ }
        const x = X0 + u * L; raft.position.set(x, Math.sin(R.t * 2.2) * .04, Z); raft.rotation.z = Math.sin(R.t * 1.7) * .04;
        P.x = x; P.z = Z; P.y = .36 + hopY; P.facing = 1; R.u = u; R.hop = hopY;
        for (const g of gems) { if (g.got) { g.m.visible = false; continue; } g.m.rotation.y += dt * 2; g.m.position.y = GY + Math.sin(R.t * 3 + g.u * 9) * .1;
          if (Math.abs(x - g.m.position.x) < 1.3 && (hopY > .4 || early.has(R.t))) /* (a JUMP a moment too early counts: the gem comes to her) */ { g.got = true; S.chime(); k.api.burst(g.m.position.x, GY, Z, ['#ff3f7a', '#ffd23f', '#ffffff'], 16, 2.2); const n = gems.filter(q => q.got).length;
            k.say(n < 3 ? `💎 A lava gem! ${n === 1 ? 'Two more!' : 'One more!'}` : '💎 You caught all three lava gems! Hooray!', true); if (n === 3) k.disc('lavaraftgems'); } }
        if ((blorp -= dt) < 0) { blorp = .5 + Math.random() * .8; k.api.burst(x + 2 + Math.random() * 6, .15, Z + (Math.random() - .5) * .8, ['#ffb23f', '#ff6a1a', '#ffd23f'], 4, 1.4); S.tone(90 + Math.random() * 40, .12, 'sine', .03, .6); }
        return u >= 1; },
      () => { riding = false; const n = gems.filter(q => q.got).length; best = Math.max(best, n); last = { gems: n }; for (const g of gems) g.m.visible = false; raft.position.set(X0, 0, Z); raft.rotation.z = 0;
        P.x = X1 + 1.5; P.y = 0; P.z = 0; P.vy = 0; S.chime(); k.say(n === 3 ? '🌋 What a raft ride! Tap the raft to ride again!' : `🌋 What a raft ride! You caught ${['no', 'one', 'two'][n]} lava gem${n === 1 ? '' : 's'}. Tap the raft to try again!`, true); });
    P.ride.cue = () => hopY === 0 && gems.some(g => { const d = g.m.position.x - P.x; return !g.got && d > .2 && d < v * .8 + .6; }) ? 'jump' : null; /* (a gem is coming) */
    P.ride.onJump = () => { const t = P.ride ? P.ride.t : 0; early.press(t); if (hopY === 0) { hopV = 5.2; S.boing && S.boing(); } else again.press(t); }; };
  k.tapIt(raft, go, X0, 'lavaraftride');
  k.G.lavaRaft = { X0, X1, Z, gems, go, get riding() { return riding; }, get last() { return last; }, get best() { return best; }, raft };
}
export const volcanoworld = { all(k) { buildVolcanoCoaster(k); }, sections: [k => lookout(k), k => geyser(k)] }; // (build 164) THE VOLCANO ROLLER COASTER, built with the island

// =================== 🐢 TURTLE BEACH ===================
export function* turtleLanding(c) {
  const { props, X, add, U, say, Sound, api } = c, k = kitOf(c);
  // (build 165, the family's report: "the water isn't even visible") THE SEA along the whole beach: the sand slopes down under
  //  blue water from just behind the path, with a white foam line at the edge and waves rolling in
  const H = yield* ground(c, '#f0d8a0', ['#f0d8a0', '#e8cc90', '#d8e8a0'], 3, (x, z) => z < -4.4 ? Math.min(6, (-z - 4.4) * .7) + 3 * K.sstep(-12, -40, z) : 0); yield;
  { const sea = new THREE.Mesh(new THREE.PlaneGeometry(460, 130), new THREE.MeshBasicMaterial({ color: '#3fb4e8', transparent: true, opacity: .86 })); sea.rotation.x = -Math.PI / 2; sea.position.set(X + 180, .12, -69); add(sea);
    const foamM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 }), foam = new THREE.Mesh(new THREE.PlaneGeometry(460, .55), foamM); foam.rotation.x = -Math.PI / 2; foam.position.set(X + 180, .14, -4.6); add(foam);
    const waves = [0, 1, 2].map(n => { const w = new THREE.Mesh(new THREE.PlaneGeometry(460, .22), new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: .55 })); w.rotation.x = -Math.PI / 2; w.position.set(X + 180, .13, -9 - n * 5); add(w); return w; });
    U.push((dt, t) => { foam.position.z = -4.6 + Math.sin(t * 1.1) * .25; for (const [n, w] of waves.entries()) { const k2 = ((t * .15 + n / 3) % 1); w.position.z = -16 + k2 * 11; w.material.opacity = .55 * Math.sin(k2 * Math.PI); } }); }
  for (const [x, z] of [[X + 2, -3.6], [X + 14, -3.8], [X + 40, -3.9], [X + 70, -3.7]]) palm(props, x, z, 5 + (x % 3));
  // THE TURTLE NESTS (x +28, +44, +60): tap one and three baby turtles hatch; (build 221) she shoos the seagull, and they waddle down to the sea
  const babyM = new THREE.MeshStandardMaterial({ color: '#3f8f4a', roughness: .6 }), nests = [X + 28, X + 44, X + 60].map((x, i) => {
    props.put(SPH, x, 0, -2.2, '#e8cc90', [.9, .3, .7]); for (let j = 0; j < 3; j++) props.put(SPH, x - .3 + j * .3, .22, -2.2, '#ffffff', .14);
    const babies = [0, 1, 2].map(j => { const m = turtleModel(.32, '#3f7a3a', '#6aa84a', '#9fdf7a'); m.visible = false; m.userData.dynamic = true; add(m); return m; }); void babyM; /* (build 165: real little turtles) */
    return { x, i, babies, t: -1 }; });
  // (build 221) SHOO THE SEAGULL (ATTRACTIONS row 5: the nests were tap-and-watch). Now a hungry seagull swoops in as the
  // babies hatch and circles over them: they huddle by the nest until she JUMPS right under it, and off it flaps, squawking;
  // then the babies waddle down to the sea. All three nests: a fact. One gull, so one nest hatches at a time.
  const gull = (() => { const gb = K.makeBatch(); gb.put(SPH, 0, 0, 0, '#ffffff', [.42, .26, .26]); gb.put(SPH, .38, .14, 0, '#ffffff', [.2, .18, .18]); gb.put(CONE, .62, .12, 0, '#ffa23f', [.07, .22, .07], [0, 0, -Math.PI / 2]);
    gb.put(SPH, .5, .2, .1, '#1a1a2a', [.04, .04, .04]); gb.put(SPH, .5, .2, -.1, '#1a1a2a', [.04, .04, .04]); gb.put(CONE, -.5, .02, 0, '#e8e8f0', [.14, .3, .1], [0, 0, Math.PI / 2]);
    const g = new THREE.Group(), body = new THREE.Mesh(gb.geometry(), K.shinyMat()); body.receiveShadow = true; g.add(body); // (receiving shadows like every shiny-paint mesh: the same shader, no wait)
    const wb = K.makeBatch(); wb.put(SPH, 0, 0, .55, '#c8ccd8', [.24, .05, .55]); wb.put(SPH, 0, .01, .95, '#5a5e6a', [.14, .04, .2]); const wg = wb.geometry();
    g.wings = [1, -1].map(sd => { const w = new THREE.Mesh(wg, K.shinyMat()); w.receiveShadow = true; w.scale.z = sd; g.add(w); return w; });
    g.visible = false; g.userData.dynamic = true; add(g); return g; })();
  let hatched = 0, waiting = null, shoo = -1;
  const hatch = q => { if (q.t >= 0 || waiting) return; q.t = -.5; q.wait = true; waiting = q; Sound.twinkle ? Sound.twinkle() : Sound.chime(); say('🐢 Crack crack! Baby turtles! Oh no, a hungry seagull! JUMP under it to shoo it away!'); k.disc('turtlenest');
    gull.visible = true; gull.position.set(q.x + 8, 7, -2.2); };
  for (const q of nests) c.G.interact.push({ x: q.x, y: 0, layer: 'space', icon: '🥚', action: 'Turtle nest', hintY: 1.6, need: () => q.t === -1 && !waiting, run: () => hatch(q) });
  const P = c.P;
  U.push((dt, t) => {
    if (waiting) { const q = waiting, a = t * 1.6, tx = q.x + Math.cos(a) * 1.4, ty = 3 + Math.sin(t * 2.3) * .25, tz = -2.2 + Math.sin(a) * .6;
      gull.position.x += (tx - gull.position.x) * Math.min(1, dt * 2.5); gull.position.y += (ty - gull.position.y) * Math.min(1, dt * 2.5); gull.position.z = tz; gull.rotation.y = -a - Math.PI / 2;
      for (const [n, w] of gull.wings.entries()) w.rotation.x = (n ? -1 : 1) * Math.sin(t * 10) * .5;
      for (const [j, m] of q.babies.entries()) { m.visible = true; m.position.set(q.x - .35 + j * .35, .02 + Math.abs(Math.sin(t * 6 + j)) * .05, -2.2 + .5); m.rotation.set(0, Math.PI / 2, 0); } // (huddled by the nest)
      if (P.layer === 'space' && Math.abs(P.x - q.x) < 2.4 && P.y > 1) { // she jumped right under it: SHOO!
        waiting = null; q.wait = false; q.t = 0; shoo = 0; Sound.tone(900, .12, 'square', .03, .5); Sound.whoosh && Sound.whoosh(); api.burst(gull.position.x, gull.position.y, -2.2, ['#ffffff', '#e8e8f0'], 10, 2);
        k.disc('turtleshoo'); const n = ++hatched;
        if (n < 3) say(`🐦 Shoo, seagull! Go, little turtles, go! ${n === 1 ? 'Two more nests!' : 'One more nest!'}`);
        else { say('🐦 Shoo! All the baby turtles are safe in the sea! Baby sea turtles hatch at night and crawl to the sea all by themselves!'); k.disc('turtlehatch'); } } }
    if (shoo >= 0) { shoo += dt; gull.position.x += dt * 9; gull.position.y += dt * 6; for (const [n, w] of gull.wings.entries()) w.rotation.x = (n ? -1 : 1) * Math.sin(t * 16) * .7; gull.rotation.y = 0; if (shoo > 2.5) { shoo = -1; gull.visible = false; } }
    for (const q of nests) { if (q.t < 0) continue; q.t += dt; for (const [j, m] of q.babies.entries()) { const u = Math.max(0, Math.min(1, (q.t - j * .4) / 4)); m.visible = u < 1; m.position.set(q.x - .3 + j * .3 + Math.sin(q.t * 8 + j) * .08, u > .3 ? Math.max(-.08, .02 - (u - .3) * .3) : .02, -2.2 - u * 9); m.rotation.set(0, Math.PI / 2, Math.sin(q.t * 9 + j) * .12); m.userData.paddle(q.t * 1.6 + j); } } }); /* (heading down the sand to the sea, paddling, and into the water) */
  c.G.turtleNests = { nests: () => nests.map(q => ({ x: q.x, t: q.t, wait: !!q.wait })), gull, get waiting() { return !!waiting; }, get hatched() { return hatched; } };
  return H;
}
function turtleRide(k) { // area 2: THE BIG SEA TURTLE: she rides on its back along the shore, past starfish stars
  const s = k.s0, b = K.makeBatch(), P = k.P, tx = s + 10;
  // (build 165) THE BIG SEA TURTLE (a real turtle model, 3 m long) waits in the shallow water; she rides on its shell as it swims
  //  out through the sea and along the beach, paddling, bobbing on the waves, a wake of foam behind it
  const TZ = -6.4, turtle = turtleModel(1.55); turtle.position.set(tx, -.35, TZ); turtle.userData.dynamic = true; k.add(turtle);
  const path = [[tx, .95], [tx + 15, 1.15], [tx + 30, .9], [tx + 45, 1.2], [tx + 60, .95], [tx + 72, .95]];
  let riding = false; const ride = () => { if (riding || P.ride) return; riding = true; k.Sound.whoosh && k.Sound.whoosh(); k.say('🐢 Hop on the big sea turtle! Off we swim through the sea! Catch the starfish!', true);
    pathRide(k, path, { z: TZ, speed: 4.5, done: () => { riding = false; P.y = 0; P.z = 0; P.x = tx + 72; k.say('🐢 Thank you, big turtle! What a swim!', true); k.disc && k.disc('turtleride'); } }); };
  k.G.interact.push({ x: tx, y: 0, layer: 'space', icon: '🐢', action: 'Ride the turtle!', hintY: 2.4, run: ride }); k.tapIt(turtle, ride);
  k.U.push((dt, t) => { if (riding) { turtle.position.set(P.x - .2, -.4 + Math.sin(t * 2.4) * .06, TZ); turtle.rotation.set(Math.sin(t * 1.7) * .03, 0, Math.sin(t * 2) * .04); turtle.userData.paddle(t * 1.3); if (Math.random() < dt * 8 && k.api.burst) k.api.burst(P.x - 2.4, .15, TZ, ['#ffffff', '#dff6ff'], 2, .8); }
    else { turtle.position.set(tx, -.38 + Math.sin(t * 1.5) * .04, TZ); turtle.rotation.set(0, Math.sin(t * .4) * .15, 0); turtle.userData.paddle(t * .4); } });
  for (const [i, x] of [tx + 15, tx + 32, tx + 50].entries()) star(k, b, x, 2.5, 'starfish' + i);
  conchWave(k, b); // (helper/expand) the conch shell wave, x +170 to +190 (expansion-next.js)
  k.add(b.mesh(K.shinyMat()));
}
function sandcastle(k) { // area 3: THE SANDCASTLE, (build 222) CARRY THE SAND: fill the bucket at the wet sand, carry it to the castle, JUMP to pat it on
  // (ATTRACTIONS row 5: the sandcastle was tap-and-watch, a tap made it grow.) Now 🐾 at the wet sand by the water fills her
  // bucket; she carries it (it rides along beside her) to the castle, and a real JUMP there tips it out and pats it down: the
  // castle grows a part. Five trips: the walls, two towers, the big tower and the flag. Finished: a fact about wet sand.
  const s = k.s0, b = K.makeBatch(), P = k.P, cx = s + 30, wx = cx - 10, parts = [], sandM = new THREE.MeshStandardMaterial({ color: '#e8cc90', roughness: .9 });
  const add = (geo, x, y, z, col, sc) => { const m = new THREE.Mesh(geo, col === '#e8cc90' ? sandM : new THREE.MeshStandardMaterial({ color: col, roughness: .9 })); m.position.set(x, y, z); m.scale.set(...sc); m.visible = false; k.add(m); parts.push(m); };
  add(BOX, cx, .4, -2.6, '#e8cc90', [3, .8, 1.6]); for (const dx of [-1.4, 1.4]) { add(CYL, cx + dx, 1.1, -2.6, '#e8cc90', [.45, 1.4, .45]); } add(CYL, cx, 1.5, -2.6, '#e8cc90', [.6, 1.4, .6]); add(CONE, cx, 2.6, -2.6, '#ff4f6a', [.4, .7, .4]);
  const wet = new THREE.Mesh(SPH, new THREE.MeshStandardMaterial({ color: '#b8996a', roughness: .9 })); wet.scale.set(1.6, .25, .9); wet.position.set(wx, 0, -2.4); k.add(wet); // the dark wet sand by the water
  const bucket = new THREE.Group(), bm = new THREE.Mesh(CYL, new THREE.MeshStandardMaterial({ color: '#ff4f6a', roughness: .9 })); bm.scale.set(.32, .5, .32); bucket.add(bm);
  const full = new THREE.Mesh(CYL, sandM); full.scale.set(.28, .08, .28); full.position.y = .26; full.visible = false; bucket.add(full); bucket.userData.dynamic = true; k.add(bucket);
  const home = () => bucket.position.set(wx + 1.6, .25, -2.2); home();
  b.put(CYL, wx + 2.1, .3, -2.2, '#ffd23f', [.04, .6, .04]); // the spade, stuck in the sand
  let n = 0, carrying = false, air = false;
  const fill = () => { if (carrying || n >= parts.length) return; carrying = true; full.visible = true; k.Sound.tone ? k.Sound.tone(330, .12, 'triangle', .05, 1.1) : k.Sound.click(); k.api.burst(wx, .4, -2.2, ['#b8996a', '#e8cc90'], 8, 1.4);
    k.say(n === 0 ? '🪣 Scoop! A bucket of wet sand! Carry it to the sandcastle and JUMP to pat it on!' : '🪣 Scoop! Carry it to the castle and JUMP!', true); k.disc && k.disc('sandbucket'); };
  const pat = () => { carrying = false; full.visible = false; parts[n++].visible = true; k.Sound.tone ? k.Sound.tone(392 + n * 60, .15, 'triangle', .05, 1.2) : k.Sound.click(); k.api.burst(cx, 1, -2.6, ['#f0d8a0', '#ffffff'], 8, 1.4);
    if (n < parts.length) { k.say(`🏰 Pat pat! The sandcastle grows! ${NUM[n]}! Fill your bucket again!`, true); return; }
    k.api.burst(cx, 3, -2.6, ['#ff4f6a', '#ffd23f', '#3fc65a', '#4fb8ff', '#ffffff'], 26, 2.6); k.Sound.chime();
    k.say('🏰 Your sandcastle is finished! A flag on top! Wet sand sticks together because the water holds the little grains together. Dry sand just falls down!', true); k.disc && k.disc('sandcastle'); };
  k.G.interact.push({ x: wx, y: 0, layer: 'space', icon: '🪣', action: 'Fill the bucket', hintY: 1.8, need: () => !carrying && n < parts.length, run: fill }); k.tapIt(wet, fill, wx);
  k.U.push(() => { if (P.layer !== 'space') return;
    if (carrying) { bucket.position.set(P.x + .55, P.y + .55, (P.z || 0) + .35); const at = Math.abs(P.x - cx) < 2.6 && !P.ride;
      if (at && !P.grounded) air = true; else if (!at) air = false;
      if (at && air && P.grounded) { air = false; pat(); home(); } } }); // (a JUMP at the castle: she lands, and pats the sand on)
  for (const [i, x] of [s + 50, s + 64, s + 80].entries()) star(k, b, x, 1.4, 'shellstar' + i);
  k.add(b.mesh(K.shinyMat())); k.rocketSign(s + 100);
  k.G.sandcastle = { cx, wx, bucket, get n() { return n; }, get carrying() { return carrying; }, total: parts.length, parts };
}
export const turtleworld = { sections: [k => turtleRide(k), k => sandcastle(k)] };

// =================== 💎 TREASURE COVE ===================
export function* coveLanding(c) {
  const { props, X, U, say, Sound, add } = c, k = kitOf(c);
  const H = yield* ground(c, '#e8d4a0', ['#8a8070', '#9a9080', '#7a8a6a'], 8); yield;
  // (build 275, the whole-game review: the cove was bare sand with 26 big dark-grey rocks) A real beach now: warm sandstone
  // rocks (fewer, smaller), palm trees with coconuts along the back, shells and starfish on the sand, beach umbrellas with
  // towels, and a big pink seashell to listen to. All in the landing's one batch (no new shaders, no new draw calls).
  // (kept no heavier than the old cove: about 8,500 triangles against 7,300 for the old rocks; low-poly shapes, own light fronds)
  for (let i = 0; i < 16; i++) props.put(LEAF, X + 18 + i * 19 + (i % 3) * 4, .5, -7 - (i % 3) * 3, ['#b89c7a', '#a8906e', '#c4aa86'][i % 3], [1.7, 1.2, 1.4], [0, i, 0]); // sandstone rocks
  for (let i = 0; i < 9; i++) { const x = X + 8 + i * 35 + (i % 2) * 9, z = -10 - (i % 3) * 2.5, h = 4.6 + (i % 3) * .8;
    props.put(CYL, x, h / 2, z, '#a07a4a', [.22, h, .22], [0, 0, .1]);
    for (let j = 0; j < 6; j++) props.put(LOW, x + .3 + Math.cos(j) * 1.2, h + .1, z + Math.sin(j), j % 2 ? '#4fcf6a' : '#3fb85a', [1.4, .18, .45], [0, j, -.35]);
    for (const [cx, cz] of [[.25, .15], [-.1, .3]]) props.put(LOW, x + .35 + cx, h - .2, z + cz, '#6a4a2a', .2); } // palms with coconuts
  const SHELL = ['#ffc4d6', '#fff1dc', '#ffd0a0', '#e8b4ff'];
  for (let i = 0; i < 40; i++) { const x = X + 6 + i * 7.7 + (i * 37 % 5), z = -3.4 - (i * 13 % 7) * .55;
    if (i % 3) props.put(LOW, x, .08, z, SHELL[i % 4], [.36, .15, .26], [0, i, 0]); // a shell
    else for (let a = 0; a < 5; a++) { const r = a * 1.2566 + i; props.put(BOX, x + Math.cos(r) * .22, .05, z - Math.sin(r) * .22, ['#ff7a4a', '#ffb02e'][i % 2], [.42, .07, .13], [0, r, 0]); } } // a starfish
  for (const [j, ux] of [X + 58, X + 150, X + 236].entries()) { const col = ['#ff5a7a', '#3fa8ff', '#ffc21c'][j];
    props.put(CYL, ux, 1.3, -4.6, '#f2f2f2', [.06, 2.6, .06]); props.put(CONE, ux, 2.75, -4.6, col, [1.6, .55, 1.6]); props.put(SPH, ux, 3.05, -4.6, '#ffffff', .09);
    props.put(BOX, ux + 1.4, .03, -4.4, col, [1.1, .04, 2], [0, .2, 0]); props.put(BOX, ux + 1.4, .05, -4.4, '#ffffff', [1.12, .04, .25], [0, .2, 0]); } // umbrellas and towels
  // the big seashell: tap it (or 🐾) and she hears the sea
  const shellX = X + 92; props.put(LEAF, shellX, .45, -3, '#ffb0c8', [.9, .5, .7], [0, .4, 0]); props.put(CONE, shellX + .75, .4, -3, '#ffd6e4', [.35, .7, .35], [0, 0, -Math.PI / 2]);
  const shellHit = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ visible: false })); shellHit.scale.set(2.2, 1.2, 1.6); shellHit.position.set(shellX + .2, .5, -3); add(shellHit);
  let shellT = 0; const listen = () => { if (shellT > 0) return; shellT = 3; Sound.noise(1.4, 250, 900, .04); Sound.noise(1.6, 200, 700, .035, 1.3); Sound.bell(523, .02, 2.6); say('🐚 Shhh... listen! You can hear the sea inside the big shell!', true); k.disc('seashell'); };
  c.G.interact.push({ x: shellX, y: 0, layer: 'space', icon: '🐚', action: 'Listen to the shell', hintY: 1.6, run: listen }); c.tapIt(shellHit, listen);
  U.push(dt => { if (shellT > 0) shellT -= dt; });
  // the old wrecked boat on the sand, tipped over, and the TREASURE MAP on a post
  props.put(SPH, X + 24, .5, -4.2, '#8a5a3a', [3.4, 1.1, 1.3]); props.put(BOX, X + 24, 1.4, -4.2, '#a8743a', [5.6, .14, 1.9], [0, 0, .12]); props.put(CYL, X + 24.6, 2.8, -4.2, '#6a4a2a', [.1, 3, .1], [0, 0, .5]);
  props.put(CYL, X + 34, .7, -2, '#8a5a3a', [.08, 1.4, .08]); /* (whole-game review: the map post was at X + 30, the alien's spot, where 🐾 always greeted the alien) */
  const map = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: '#f3e0b0', roughness: .8 })); map.scale.set(1, .7, .05); map.position.set(X + 34, 1.6, -1.95); add(map);
  const xm = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: '#d8202a' })); xm.scale.set(.25, .05, .02); xm.position.set(X + 34.2, 1.6, -1.9); xm.rotation.z = .8; add(xm); const xm2 = xm.clone(); xm2.rotation.z = -.8; add(xm2);
  const read = () => { Sound.chime(); say('🗺️ A treasure map! Three red crosses mark the treasure. Walk along the cove and dig at each cross!'); k.disc('treasuremap'); c.G.coveMap = true; };
  c.G.interact.push({ x: X + 34, y: 0, layer: 'space', icon: '🗺️', action: 'Treasure map', hintY: 2.6, run: read }); c.tapIt(map, read);
  U.push((dt, t) => { map.rotation.y = Math.sin(t * 1.5) * .05; });
  return H;
}
function digs(k) { // area 2: DIG AT THE THREE CROSSES; (build 223) THE PARROT'S TREASURE HUNT
  // (ATTRACTIONS row 5: the digging was tap-and-watch, three taps on any cross.) Now the crosses are hidden: once she has read
  // the treasure map, a parrot flies out and hovers over the first hidden spot (its red cross appears, the parrot squawks when
  // she is far away). She digs there with ▼ (or 🐾), three digs: a chest pops up, and the parrot flies on to the next spot.
  // Digging anywhere else: "Not here! Follow the parrot!". The third is the big treasure; the parrot lands on it, happy.
  const s = k.s0, P = k.P, chestM = new THREE.MeshStandardMaterial({ color: '#b8742e', roughness: .6 }), goldM = new THREE.MeshBasicMaterial({ color: '#ffd23f' }), crossM = new THREE.MeshBasicMaterial({ color: '#d8202a' });
  let found = 0, cur = 0, out = false, wasDown = k.G.downTaps || 0, squawk = 0; const spots = [s + 20, s + 45, s + 70].map((x, i) => {
    const mound = new THREE.Mesh(SPH, new THREE.MeshStandardMaterial({ color: '#e8d4a0', roughness: .95 })); mound.scale.set(.8, .3, .6); mound.position.set(x, 0, -2.2); k.add(mound);
    const c1 = new THREE.Mesh(BOX, crossM); c1.scale.set(1, .04, .18); c1.position.set(x, .31, -2.2); c1.rotation.y = .8; k.add(c1); const c2 = c1.clone(); c2.rotation.y = -.8; k.add(c2); c1.visible = c2.visible = false; // (hidden until the parrot shows the way)
    const chest = new THREE.Group(); chest.position.set(x, -1, -2.2); k.add(chest); const cb = new THREE.Mesh(BOX, chestM); cb.scale.set(1, .6, .7); cb.position.y = .3; chest.add(cb); const lid = new THREE.Mesh(BOX, goldM); lid.scale.set(1.04, .12, .74); lid.position.y = .66; chest.add(lid); chest.visible = false;
    const q = { x, i, n: 0, open: false, chest, mound, c1, c2 }; return q; });
  const parrot = (() => { const pb = K.makeBatch(); pb.put(SPH, 0, 0, 0, '#2fbf5a', [.3, .36, .28]); pb.put(SPH, .1, .36, 0, '#ff3f4a', [.2, .2, .2]); pb.put(CONE, .3, .34, 0, '#ffd23f', [.07, .16, .07], [0, 0, -Math.PI / 2]);
    pb.put(SPH, .2, .42, .12, '#1a1a2a', [.04, .04, .04]); pb.put(SPH, .2, .42, -.12, '#1a1a2a', [.04, .04, .04]); pb.put(CONE, -.32, -.3, 0, '#3f7fff', [.1, .4, .08], [0, 0, 2.5]);
    const g = new THREE.Group(), body = new THREE.Mesh(pb.geometry(), K.shinyMat()); body.receiveShadow = true; g.add(body); // (shiny paint, receiving shadows like the rest: no new shader)
    const wb = K.makeBatch(); wb.put(SPH, 0, 0, .4, '#3f7fff', [.2, .05, .42]); wb.put(SPH, 0, .01, .72, '#ffd23f', [.12, .04, .14]); const wg = wb.geometry();
    g.wings = [1, -1].map(sd => { const w = new THREE.Mesh(wg, K.shinyMat()); w.receiveShadow = true; w.scale.z = sd; g.add(w); return w; });
    g.visible = false; g.userData.dynamic = true; k.add(g); return g; })();
  const show = q => { q.c1.visible = q.c2.visible = true; };
  const dig = q => { if (q.open) { k.say('💰 Shiny treasure!', true); return; }
    if (!out) { k.say('🗺️ Where is the treasure? Find the treasure map first, by the old boat!', true); return; }
    if (q !== spots[cur]) { k.Sound.tone(300, .1, 'square', .03, .6); k.say('🦜 Squawk! Not here! Follow the parrot!', true); return; }
    q.n++; k.Sound.click(); k.api.burst(q.x, .4, -2.2, ['#e8d4a0', '#c8b080'], 8, 1.6); q.mound.scale.y = .3 - q.n * .08;
    if (q.n < 3) { k.say(`⛏️ Dig, dig! ${NUM[q.n]}...`, true); return; } q.open = true; q.chest.visible = true; q.c1.visible = q.c2.visible = false; found++; cur++; k.Sound.chime(); k.api.burst(q.x, 1, -2.2, ['#ffd23f', '#ffffff', '#ff4f8a', '#9fe6ff'], 24, 2.6);
    if (cur < spots.length) show(spots[cur]);
    k.say(found < 3 ? `💰 A treasure chest! Gold coins! That is ${NUM[found]}. 🦜 Squawk! Follow the parrot to the next one!` : '💎 The BIG treasure! Gems and gold! You found all the treasure in the cove! 🦜 Squawk! Hooray!', true); k.disc && k.disc(found < 3 ? 'covechest' : 'covetreasure'); };
  for (const q of spots) { k.G.interact.push({ x: q.x, y: 0, layer: 'space', icon: '⛏️', action: 'Dig here!', hintY: 1.8, need: () => out && q === spots[cur], run: () => dig(q) }); k.tapIt(q.mound, () => dig(q)); }
  k.U.push((dt, t) => { for (const q of spots) if (q.open && q.chest.position.y < 0) q.chest.position.y = Math.min(0, q.chest.position.y + dt * 2);
    if (!out && k.G.coveMap) { out = true; show(spots[0]); parrot.visible = true; parrot.position.set(Math.min(P.x, spots[0].x - 4), 4, -1.6); k.Sound.tone(1200, .08, 'square', .03, .5); k.disc && k.disc('coveparrot'); }
    if (!out || P.layer !== 'space') return;
    const q = spots[Math.min(cur, spots.length - 1)], done = cur >= spots.length, tx = done ? q.x + .1 : q.x, ty = done ? .95 + Math.abs(Math.sin(t * 3)) * .05 : 2.4 + Math.sin(t * 2) * .2, tz = done ? -2.2 : -2 + Math.sin(t * 1.3) * .3;
    parrot.position.x += (tx - parrot.position.x) * Math.min(1, dt * 1.5); parrot.position.y += (ty - parrot.position.y) * Math.min(1, dt * 1.5); parrot.position.z = tz; parrot.rotation.y = tx < parrot.position.x - .3 ? Math.PI : 0;
    const flap = done ? .15 : .55; for (const [n, w] of parrot.wings.entries()) w.rotation.x = (n ? -1 : 1) * Math.sin(t * (done ? 4 : 12)) * flap;
    if (!done && Math.abs(P.x - q.x) > 10 && (squawk -= dt) < 0) { squawk = 4; k.Sound.tone(1300, .07, 'square', .025, .5); }
    const taps = k.G.downTaps || 0; // (▼ digs: one dig for each press, standing on the cross; presses are counted as they happen, so none is missed)
    if (taps > wasDown && !done && P.grounded && !P.ride && Math.abs(P.x - q.x) < 1.4) { wasDown++; dig(q); } else wasDown = taps; }); // (quick presses between two frames: one dig per frame until all are done)
  k.G.coveHunt = { spots: () => spots.map(q => ({ x: q.x, n: q.n, open: q.open, cross: q.c1.visible })), parrot, get cur() { return cur; }, get out() { return out; } };
}
function tidepools(k) { // area 3: tide-pool stepping stones and a lookout rock with a star on top
  const s = k.s0, b = K.makeBatch();
  b.put(BOX, s + 30, -.03, -1.6, '#5fc0f0', [20, .06, 4]);
  for (const [j, x] of [s + 22, s + 26, s + 30, s + 34, s + 38].entries()) { const y = .4 + (j % 2) * .2; b.put(CYL, x, y / 2, -1.2, '#8a8078', [1.1, y, 1]); k.plat(x - 1.1, x + 1.1, y, { z: -1.2, step: true, stepMax: .8 }); }
  for (let j = 0; j < 6; j++) { const x = s + 50 + j * 1.6, y = .7 * (j + 1); b.put(SPH, x, y - .5, -1.4, '#7a7068', [1.1, .6, 1.1]); k.plat(x - .8, x + .8, y, { z: -1.4, step: true, stepMax: .8 }); }
  star(k, b, s + 30, 1.8, 'tidestar'); star(k, b, s + 58, 5.8, 'lookoutstar');
  tidePoolPeek(k, b); // (helper/expand) the tide pool peek, x +288 to +304 (expansion-next.js)
  beachBall(k, b); // (helper/expand) the giant beach ball, x +183 to +242 (expansion-next.js)
  k.add(b.mesh(K.shinyMat())); k.rocketSign(s + 100);
}
export const coveworld = { sections: [k => digs(k), k => tidepools(k)] };
