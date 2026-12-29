// ===================================================================
// sun.js (build 126): THE SUN, a new rocket destination. The real Sun is a giant ball of super hot glowing gas with no
// ground at all, so here (clearly made-up, and the voice says so) magic golden platforms float safely high above its
// glowing surface. The place is 330 m long like the big planets: the landing area (space.js builds its ground, sky,
// prominences and Sunnies) and two areas built when she walks near them:
//   area 2: SUNSPOT BOUNCE PARK (giant sunspot trampolines, floating platforms, a secret bounce cloud, a twisty slide)
//           and the SOLAR FLARE COASTER (lift hill, big drop, a loop through a flare arch, a hill and home)
//   area 3: the SOLAR FLARE LAUNCH TOWER (gentle or BLAST mode; ▲ ▼ while riding), SOLAR WIND SURFING (a hoverboard
//           on two glowing wind streams: ▲ ▼ change stream, stars and rings to collect, the streams split and join),
//           and the SOLAR LIGHT LAB (rainbow prism, long and short shadows, a solar panel fan, ice that melts).
// Everything is pictures, sounds and the voice. Each area is a handful of meshes (batched), freed when she flies away.
// ===================================================================
import { makePull } from './ridehelp.js'; // (a gentle lean towards the nearest star while she steers)
import { quitter } from './getoff.js';
import * as THREE from 'three';
import { makeBatch, shinyMat, glowMat } from './spacekit.js';
import { toy } from './creatures.js';
import { buildSunCoaster } from './sun-coaster.js'; // (build 178) THE GIANT SUN COASTER

const CYL = new THREE.CylinderGeometry(1, 1, 1, 20), BALL = new THREE.SphereGeometry(1, 20, 14), BOX = new THREE.BoxGeometry(1, 1, 1);
CYL.userData.shared = BALL.userData.shared = BOX.userData.shared = true;
const GOLD = '#ffc83a', GOLD2 = '#ffb020', SPOT = '#7a2c10', RIM = '#ff8a2a';

/** a ride the place drives itself (main.js pauses walking while P.ride is set) */
function sunRide(k, type, step, done, o = {}) {
  const P = k.P, R = quitter({ type, t: 0, noExit: o.noExit ?? true, stick: true }); P.ride = R; P.vx = P.vy = 0;
  const f = dt => { if (P.ride !== R) return true; R.t += dt; if (R.quit || step(R, dt)) { if (P.ride === R) { P.ride = null; P.vy = 0; P.grounded = false; } done && done(R); return true; } };
  k.U.push(dt => { if (R.over) return; if (f(dt)) R.over = true; });
  return R;
}
const stick = k => (k.api.stick ? k.api.stick() : { x: 0, y: 0 });
const near = (k, x, d = 7) => k.P.layer === 'space' && !k.P.ride && Math.abs(k.P.x - x) < d;
/** a track or ribbon along a curve, as a tube */
const tube = (pts, r, seg) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8, false);

// ---------------- area 2: SUNSPOT BOUNCE PARK + SOLAR FLARE COASTER ----------------
function bouncePark(k, X0) {
  const P = k.P, b = makeBatch();
  // six giant sunspot trampolines climbing up and back down, each on a golden pillar (nothing floats unattached)
  const PADS = [[X0 + 8, .5, 2.3], [X0 + 15, 2.6, 2.1], [X0 + 22, 4.8, 2.1], [X0 + 29, 7, 2.1], [X0 + 36, 4.8, 2.2], [X0 + 43, 2.4, 2.4]];
  for (const [x, y, r] of PADS) {
    b.put(CYL, x, y / 2, -2.2, GOLD2, [.35, y, .35]);
    b.put(CYL, x, y + .05, -1.6, RIM, [r, .22, r * .8]); b.put(CYL, x, y + .17, -1.6, SPOT, [r * .78, .06, r * .62]); b.put(CYL, x, y + .21, -1.6, '#4a1606', [r * .42, .04, r * .34]);
    k.plat(x - r * .8, x + r * .8, y + .2, { pad: true, bounce: y > 6 ? 15 : 13 });
  }
  // floating golden stepping discs between them, and a high SECRET cloud with a super trampoline and a star
  const DISCS = [[X0 + 11.5, 6.5], [X0 + 25.5, 10], [X0 + 32.5, 11.5]];
  for (const [x, y] of DISCS) { b.put(CYL, x, y, -1.4, GOLD, [1.3, .3, 1.1]); b.put(CYL, x, y - 1.2, -1.4, '#ffe9a0', [.12, 2.2, .12]); b.put(BALL, x, y - 2.4, -1.4, '#fff3c0', .35); k.plat(x - 1.3, x + 1.3, y + .15, { step: true, stepMax: .3 }); }
  const SX = X0 + 40, SY = 15; b.put(BALL, SX, SY - .6, -1.6, '#fff6d8', [3.2, 1, 2.4]); b.put(BALL, SX - 2, SY - .4, -1.4, '#fff6d8', [1.6, .8, 1.4]); b.put(BALL, SX + 2.2, SY - .5, -1.6, '#fff6d8', [1.7, .8, 1.4]);
  b.put(CYL, SX, SY + .25, -1.6, '#ff4f9a', [1.4, .18, 1.1]);
  k.plat(SX - 3, SX + 3, SY + .1, { step: true, stepMax: .4 }); k.plat(SX - 1.2, SX + 1.2, SY + .36, { pad: true, bounce: 19, onLand: () => { if (!found) { found = true; k.Sound.chime(); k.fact('🤫 A secret bounce cloud, high above the Sun! Super boing!', 'sunsecret'); } } });
  let found = false;
  const star = k.sball(SX, SY + 3.2, -1.6, .55, .55, .2, '#ffd23f', { em: '#ffb000', ei: .7 });
  // the TWISTY SLIDE back down from the tallest pad
  const slide = new THREE.CatmullRomCurve3([[X0 + 29, 7.8, -1.6], [X0 + 31, 7.2, -3.2], [X0 + 33.5, 5.8, -4.2], [X0 + 35.5, 4.4, -3.2], [X0 + 36.5, 3.2, -1.6], [X0 + 38.5, 2, -1.8], [X0 + 41, 1.1, -2.6], [X0 + 46, .6, -1.4], [X0 + 49, .6, 0]].map(p => new THREE.Vector3(...p)));
  const sg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(slide.points.map(p => p.clone().add(new THREE.Vector3(0, -.75, 0)))), 60, .55, 10, false); b.put(sg, 0, 0, 0, '#ff6fae'); sg.dispose();
  const startSlide = () => { if (P.ride) return; k.say('🛝 Wheeeee!', true); k.G.startSlide(slide, { vmax: 12, acc: 7 }); };
  k.G.interact.push({ x: X0 + 29, y: 7.2, layer: 'space', disc: 'sunslide', run: startSlide, hintY: 1.6 });
  const park = b.mesh(shinyMat()); park.castShadow = true; k.add(park);
  k.tapIt(park, () => { if (P.y > 6.5 && Math.abs(P.x - (X0 + 29)) < 3) startSlide(); else k.fact('☀️ Sunspot trampolines! Real sunspots are darker, cooler patches on the Sun, as big as the whole Earth!', 'sunspots'); }, X0 + 8, 'sunbounce');
  k.U.push((dt, t) => { star.rotation.y = t * 2; if (!star.userData.got && Math.abs(P.x - SX) < 1.2 && Math.abs(P.y - (SY + 2.6)) < 1.6) { star.userData.got = true; star.visible = false; k.Sound.chime(); k.say('⭐ You found the secret star!', true); k.disc('sunsecretstar'); } });
}

function flareCoaster(k, X0) {
  const P = k.P, b = makeBatch();
  // the course: station, lift hill, big drop, a LOOP through a flare arch, a camel hill, and home
  const pts = [[X0 + 56, 1.4, -1.4], [X0 + 60, 1.6, -1.6], [X0 + 66, 9, -2.4], [X0 + 70, 17, -3], [X0 + 73, 17.4, -3.2], [X0 + 77, 9, -3.4], [X0 + 81, 2.6, -3.6]];
  const LC = [X0 + 86, 8.4], LR = 5.6; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + i / 16 * Math.PI * 2; pts.push([LC[0] + Math.cos(a) * LR * .9 + i * .12, LC[1] + Math.sin(a) * LR, -3.8 - i * .1]); }
  pts.push([X0 + 94, 3, -5.6], [X0 + 98, 9, -5.4], [X0 + 101, 10, -4.8], [X0 + 104, 5, -3.6], [X0 + 106, 1.4, -2], [X0 + 108, 1, -.6]);
  const path = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  // the visible track: two glowing rails (made from the same curve, just under where she rides) and golden supports
  const N = 260, rails = [[], []], up = new THREE.Vector3(0, 1, 0), pt = new THREE.Vector3(), tg = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { path.getPointAt(i / N, pt); path.getTangentAt(i / N, tg); side.crossVectors(tg, up).normalize(); for (const [j, s] of [[0, -.55], [1, .55]]) rails[j].push(pt.clone().addScaledVector(side, s).add(new THREE.Vector3(0, -.85, 0))); }
  for (const r of rails) { const g = tube(r, .12, 300); b.put(g, 0, 0, 0, '#ff5a1a'); g.dispose(); }
  for (let i = 0; i <= N; i += 9) { path.getPointAt(i / N, pt); if (pt.y > 2.2) b.put(CYL, pt.x, (pt.y - .9) / 2, pt.z, GOLD2, [.14, pt.y - .9, .14]); }
  // the flare arch the loop rides through, and the station
  const ag = new THREE.TorusGeometry(8, .7, 12, 44, Math.PI); b.put(ag, LC[0], 0, -6.5, '#ff9a2a'); ag.dispose();
  b.put(BOX, X0 + 58, .4, -1.6, '#ffe08a', [7, .8, 2.6]); for (const s of [-1, 1]) b.put(CYL, X0 + 58 + s * 3, 2.2, -2.6, '#ffffff', [.12, 3.6, .12]); b.put(BOX, X0 + 58, 4, -2, '#ff4f9a', [7.4, .2, 3.4]);
  const track = b.mesh(shinyMat()); track.castShadow = true; k.add(track);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(8.6, .25, 8, 44, Math.PI), new THREE.MeshBasicMaterial({ color: '#ffd060', transparent: true, opacity: .7, fog: false })); glow.position.set(LC[0], 0, -6.5); k.add(glow);
  // the car she rides in (it follows her along the track, and waits at the station)
  const cb = makeBatch(); cb.put(BOX, 0, 0, 0, '#ff4f9a', [1.6, .5, 1.1]); cb.put(BOX, -.7, .35, 0, '#ffd23f', [.2, .6, 1.1]); cb.put(CYL, .55, -.3, .5, '#333344', [.18, .12, .18], [Math.PI / 2, 0, 0]); cb.put(CYL, .55, -.3, -.5, '#333344', [.18, .12, .18], [Math.PI / 2, 0, 0]); cb.put(CYL, -.55, -.3, .5, '#333344', [.18, .12, .18], [Math.PI / 2, 0, 0]); cb.put(CYL, -.55, -.3, -.5, '#333344', [.18, .12, .18], [Math.PI / 2, 0, 0]);
  const car = cb.mesh(shinyMat()); car.userData.dynamic = true; k.add(car); const home = () => { path.getPointAt(0, pt); car.position.set(pt.x, pt.y - .55, pt.z); car.rotation.set(0, 0, 0); }; home();
  // (build 258) CATCH THE SUN STARS: three golden stars hang just over the track (the top of the lift hill, the top of the
  //  loop, the top of the camel hill); they show only while she rides. The voice calls "JUMP!" as one comes, and JUMP as the
  //  car passes under it reaches up and catches it (a chime and a sparkle); a miss is fine, they are back next ride. All
  //  three on one ride: the solar-flare fact. Three small meshes in the bounce park star's paint (no new shader).
  // (made on the first ride only: until then nothing is added and nothing is worked out)
  let SU = null, LEN = 0, sstars = []; const SR = { got: 0, rides: 0 };
  const makeStars = () => { if (SU) return; LEN = path.getLength();
    SU = [[X0 + 73, 17.4], [LC[0] + 1, LC[1] + LR], [X0 + 101, 10]].map(([sx, sy]) => { let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { path.getPointAt(i / 400, pt); const d = Math.hypot(pt.x - sx, pt.y - sy); if (d < bd) { bd = d; best = i / 400; } } return best; });
    sstars = SU.map(u => { path.getPointAt(u, pt); const m = k.sball(pt.x, pt.y + 1.5, pt.z, .55, .55, .2, '#ffd23f', { em: '#ffb000', ei: .7 }); m.userData.dynamic = true; m.visible = false; return { u, m, got: false, told: false }; }); };
  k.G.sunFlareStars = { get SU() { return SU; }, get LEN() { return LEN; }, get got() { return SR.got; }, stars: () => sstars.map(s => ({ u: s.u, got: s.got, vis: s.m.visible })) };
  const catchStar = () => { const R = P.ride; if (!R || R.path !== path) return; for (const s of sstars) { const du = (R.u - s.u) * LEN; if (s.got || du < -4.5 || du > 3) continue; /* (from just before it to just past it) */
      s.got = true; s.m.visible = false; SR.got++; k.Sound.tone(660 + SR.got * 110, .2, 'sine', .08, 1.5); k.api.burst(s.m.position.x, s.m.position.y, s.m.position.z, ['#ffd23f', '#ff9a2a', '#ffffff'], 14, 2.4);
      if (SR.got === 3) { k.Sound.chime(); k.fact('☀️ All three Sun stars! Real solar flares are giant flashes of light on the Sun, brighter than a billion bombs!', 'sunflarestars'); } else k.say('⭐ Caught one! ' + SR.got + ' of 3', false); return; } };
  const go = () => { if (P.ride || !near(k, X0 + 58, 8)) return; k.Sound.chime(); k.say('🎢 Hold on tight! Up the lift hill... and WHOOSH! JUMP to catch the stars!', true); k.disc('suncoaster'); k.G.startSlide(path, { vmax: 22, acc: 11 });
    makeStars(); SR.got = 0; SR.rides++; for (const s of sstars) { s.got = false; s.told = false; s.m.visible = true; } if (P.ride) P.ride.onJump = catchStar; };
  let shown = false; k.U.push((dt, t) => { const R = P.ride, on = R && R.type === 'slide' && R.path === path; if (!on) { if (shown) { shown = false; for (const s of sstars) s.m.visible = false; } return; } shown = true;
    for (const s of sstars) { s.m.rotation.y = t * 3; const du = (s.u - R.u) * LEN; if (!s.got && du > -3 && du < 9) R.v = Math.min(R.v, 8); /* (the car slows over the top of each hill, where the stars hang) */ if (!s.got && !s.told && du > 0 && du < 14) { s.told = true; k.say('⭐ JUMP!', false); } } });
  k.tapIt(car, go, X0 + 58, 'suncoaster'); k.tapIt(track, go);
  k.U.push((dt, t) => { glow.material.opacity = .55 + Math.sin(t * 2.4) * .2;
    const R = P.ride; if (R && R.type === 'slide' && R.path === path) { path.getPointAt(Math.min(1, R.u), pt); path.getTangentAt(Math.min(1, R.u), tg); car.position.set(pt.x, pt.y - .55, pt.z); car.rotation.set(0, Math.atan2(-tg.z, tg.x), Math.asin(Math.max(-1, Math.min(1, tg.y)))); } else if (car.position.x !== path.points[0].x) home(); });
}

// ---------------- area 3: LAUNCH TOWER, SOLAR WIND SURFING, SOLAR LIGHT LAB ----------------
function launchTower(k, X0) {
  const P = k.P, b = makeBatch(), TX = X0 + 8, TOP = 26;
  b.put(CYL, TX, TOP / 2, -2.6, '#fff1c0', [.6, TOP, .6]); for (let y = 2; y < TOP; y += 2) b.put(CYL, TX, y, -2.6, y % 4 ? GOLD : RIM, [.75, .25, .75]);
  b.put(BALL, TX, TOP + .6, -2.6, '#ffd23f', .9); b.put(CYL, TX, .2, -2.6, GOLD2, [3, .4, 3]);
  const tower = b.mesh(shinyMat()); tower.castShadow = true; k.add(tower);
  const sb = makeBatch(); sb.put(CYL, 0, 0, 0, '#ff4f9a', [1.6, .35, 1.6]); sb.put(CYL, 0, .5, 1.2, '#ffd23f', [.9, .5, .25]); const seat = sb.mesh(shinyMat()); seat.position.set(TX, .4, -1.2); seat.userData.dynamic = true; k.add(seat);
  const btn = k.sball(TX + 3, .5, -1.4, .55, .45, .55, '#ff2a2a', { em: '#ff2a2a', ei: .4 });
  const ride = blast => { if (P.ride || !near(k, TX, 7)) return; k.Sound.chime(); k.disc('suntower');
    k.say(blast ? '🚀 BLAST mode! 3... 2... 1... ZOOM!' : '🗼 Up we go, gently! Hold ▲ to go faster, ▼ to come down.', true);
    let y = .4, v = 0, top = 0, bounces = 0, out = false; const OUT = k.G.coronaOut; /* (build 210) ▶ at the top steps out onto the Corona Path */
    sunRide(k, 'suntower', (R, dt) => { const st = stick(k);
      if (blast) { if (R.t < 1.2) v = 0; else if (!top) { v = Math.min(30, v + 60 * dt); y += v * dt; if (y >= TOP - 1) { y = TOP - 1; top = R.t; k.say('🌞 WOW! Look how big the Sun is!' + (OUT ? ' Press ▶ to step out onto the Corona Path!' : ''), true); } }
        else if (R.t - top < 2.5) { y = TOP - 1 - Math.abs(Math.sin((R.t - top) * 4)) * (2.5 - (R.t - top)) * .8; } else { y -= 4.5 * dt; } }
      else { if (!top) { y += (4 + Math.max(0, st.y) * 6) * dt; if (y >= TOP - 1) { y = TOP - 1; top = R.t; k.say('🌞 Look! You can see the whole Sun station from up here!' + (OUT ? ' Press ▶ to step out onto the Corona Path!' : ''), true); } if (st.y < -.3) top = R.t - 99; }
        else { y -= (R.t - top < (OUT ? 5 : 2) && st.y > -.3 ? 0 : 3 + Math.max(0, -st.y) * 4) * dt; } }
      if (OUT && top && y > TOP - 3 && st.x > .5) out = true; /* (build 210) (blast mode too, while still near the top) */
      y = Math.max(.4, y); seat.position.y = y; P.x = TX; P.y = y + .35; P.z = -1.2; P.facing = 1;
      return out || (top && y <= .41); }, () => { seat.position.y = .4; if (out) { OUT(); return; } P.x = TX + 2.5; P.y = 0; P.z = 0; k.say('🗼 What a ride! Again? Tap the seat, or the red button for BLAST mode!', true); });
  };
  k.tapIt(seat, () => ride(false), TX, 'suntower'); k.tapIt(tower, () => ride(false)); k.tapIt(btn, () => ride(true));
  k.G.interact.push({ x: TX + 3, y: 0, layer: 'space', disc: 'suntowerblast', run: () => ride(true), hintY: 1.4 });
  k.G.sunTowerRide = ride; /* (build 210, tests: the same as tapping the seat (gentle) or the red button (blast)) */
}

function windSurf(k, X0) {
  const P = k.P, b = makeBatch(), A = X0 + 22, Z = X0 + 92, LANES = [2.6, 7.4];
  // two glowing wind streams; in the middle they split apart (the upper one swoops higher) and join again
  const laneY = (lane, x) => { const u = (x - A) / (Z - A); return LANES[lane] + (lane ? Math.sin(Math.min(1, Math.max(0, (u - .35) / .35)) * Math.PI) * 4 : -Math.sin(Math.min(1, Math.max(0, (u - .4) / .3)) * Math.PI) * 1.4); };
  const ribbonMat = new THREE.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: .45, fog: false, depthWrite: false });
  for (const lane of [0, 1]) { const pts = []; for (let x = A; x <= Z; x += 2) pts.push(new THREE.Vector3(x, laneY(lane, x) - .35, -1.6)); const m = new THREE.Mesh(tube(pts, .35, 80), ribbonMat.clone()); m.material.color.set(lane ? '#ffb0f0' : '#a0f0ff'); m.userData.ribbon = lane; k.add(m); }
  // stars along both streams, and energy rings to fly through
  const stars = [], rings = [];
  for (let x = A + 6; x < Z - 2; x += 5) { const lane = Math.floor((x - A) / 5) % 2; const s = k.sball(x, laneY(lane, x) + .4, -1.6, .35, .35, .12, '#ffd23f', { em: '#ffb000', ei: .7 }); s.userData.lane = lane; stars.push(s); }
  for (const [x, lane] of [[A + 18, 0], [A + 30, 1], [A + 44, 0], [A + 52, 1], [A + 62, 1]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.3, .14, 8, 28), toy(lane ? '#ff6fd8' : '#4fe0ff', { em: lane ? '#ff6fd8' : '#4fe0ff', ei: .5 })); r.position.set(x, laneY(lane, x) + .4, -1.6); r.rotation.y = Math.PI / 2; k.add(r); rings.push(r); }
  // the hoverboard waiting at the start, on a little golden dock
  b.put(BOX, A - 2, .5, -1.6, GOLD, [3, 1, 2.4]); k.plat(A - 3.5, A - .5, 1, { step: true, stepMax: 1.1 });
  const dock = b.mesh(shinyMat()); k.add(dock);
  const hb = makeBatch(); hb.put(BALL, 0, 0, 0, '#62f0ff', [1.1, .14, .45]); hb.put(BALL, 0, -.12, 0, '#ffffff', [.9, .06, .3]); const board = hb.mesh(shinyMat()); board.userData.dynamic = true; k.add(board);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 8), new THREE.MeshBasicMaterial({ color: '#9ff7ff', transparent: true, opacity: .5, fog: false })); glow.scale.set(1.6, .25, .7); board.add(glow); glow.position.y = -.25;
  const home = () => { board.position.set(A - 2, 1.25, -1.6); board.rotation.set(0, 0, 0); }; home();
  const go = () => { if (P.ride || !(P.layer === 'space' && Math.abs(P.x - (A - 2)) < 6)) return; k.Sound.whoosh && k.Sound.whoosh(); k.disc('sunsurf');
    k.say('🏄 Solar wind surfing! ▲ for the pink wind, ▼ for the blue wind. Catch the stars!', true);
    for (const s of stars) s.visible = true; let lane = 0, y = laneY(0, A), n = 0, rn = 0, x = A;
    sunRide(k, 'sunsurf', (R, dt) => { const st = stick(k); if (st.y > .4) lane = 1; else if (st.y < -.4) lane = 0;
      x += 7 * dt; const want = laneY(lane, Math.min(Z, x)); y += (want - y) * Math.min(1, dt * 3.5);
      board.position.set(x, y, -1.6); board.rotation.z = (want - y) * .15; board.rotation.x = Math.sin(R.t * 3) * .05;
      P.x = x; P.y = y + .15; P.z = -1.6; P.facing = 1;
      for (const s of stars) if (s.visible && Math.abs(s.position.x - x) < .9 && Math.abs(s.position.y - (y + .4)) < 1) { s.visible = false; n++; k.Sound.tone(600 + n * 50, .12, 'sine', .06, 1.5); }
      for (const r of rings) if (!r.userData.done && Math.abs(r.position.x - x) < .7) { r.userData.done = true; if (Math.abs(r.position.y - (y + .4)) < 1.2) { rn++; k.Sound.chime(); k.api.burst(x, y + .4, -1.6, ['#ffffff', '#ffd23f', '#ff6fd8'], 10, 2); } }
      if (Math.random() < dt * 10) k.api.burst(x - .8, y - .1, -1.6, ['#fff3a6', '#ffffff'], 1, .5);
      return x >= Z; }, R => { for (const r of rings) r.userData.done = false; if (!R.quit) { P.x = Z + 1.5; P.y = 0; } P.z = 0; home();
      k.say(n >= stars.length - 1 ? `🌟 Amazing surfing! You caught ${n} stars!` : `🏄 Wheee! You caught ${n} star${n === 1 ? '' : 's'}! Surf again for more!`, true); });
  };
  k.tapIt(board, go, A - 2, 'sunsurf'); k.tapIt(dock, go);
  k.U.push((dt, t) => { if (!P.ride || P.ride.type !== 'sunsurf') board.position.y = 1.25 + Math.sin(t * 2) * .08; for (const r of rings) r.rotation.x = t; for (const s of stars) s.rotation.y = t * 2; });
}

// (build 210) THE CORONA PATH, high in the Sun's sky over the wind-surf streams. At the top of the launch tower, ▶ steps her
//  out onto a golden balcony; from there glowing corona rings (the corona is the Sun's glowing outer air) lead on, 20 to 26
//  m up. After a few rings the path SPLITS: jump up to the HIGH road or drop to the LOW road; each has three sun gems of its
//  own. The roads join again at the last ring, where a long corkscrew slide (behind the wind streams) takes her down by the
//  Light Lab. Taking both roads (on two trips) is a discovery. Fall off and she floats gently down: nothing is lost.
//  One mesh of rings, one slide, six gems: all in the shared paint (the rings and gems unlit with painted shading).
function coronaPath(k, X0) {
  const X = k.X, P = k.P, G = k.G, TX = X0 + 8, TOP = 26, RR = 1.6, BAL = [TX + 1.3, TX + 4.9, TOP - .65];
  const lit = hex => { const c = new THREE.Color(hex); return (x, y, z, nx, ny, nz, o) => { o.copy(c).multiplyScalar(Math.min(1.08, .58 + .38 * Math.max(0, ny) + .24 * Math.max(0, nz) + .08 * Math.abs(nx))); }; };
  const RX = i => X0 + 24.5 + i * 4.5, N = 12;
  const rings = [{ x: X0 + 15.5, y: 24.2, road: 'both' }, { x: X0 + 20, y: 23, road: 'split' }];
  for (let i = 0; i < N; i++) rings.push({ x: RX(i), y: 24.6 + (i % 2), road: 'high', i }, { x: RX(i) - 2.5, y: 20.6 + (i % 2) * .8, road: 'low', i } /* (the low road starts right under the split ring's edge: walk off to drop down onto it) */);
  const J = { x: X0 + 78.5, y: 22.4, road: 'join' }; rings.push(J);
  const b = makeBatch();
  b.put(BOX, (BAL[0] + BAL[1]) / 2, BAL[2] - .12, -.6, lit(GOLD), [BAL[1] - BAL[0], .24, 2.4]); b.put(BOX, (BAL[0] + BAL[1]) / 2, BAL[2] - .12, -2.1, lit(GOLD2), [BAL[1] - BAL[0], .5, .6]);
  for (const r of rings) { const c = r.road === 'high' ? '#ffcf7a' : r.road === 'low' ? '#ff9a5a' : '#ffe08a';
    b.put(CYL, r.x, r.y - .1, -.6, lit(c), [RR, .2, RR * .85]); b.put(new THREE.TorusGeometry(1, .08, 4, 28), r.x, r.y - .02, -.6, lit('#fff3c0'), [RR * 1.02, RR * .87, 1], [Math.PI / 2, 0, 0]); }
  k.add(b.mesh(glowMat()));
  // the corkscrew slide down, behind the wind streams, to the ground by the Light Lab
  const HC = [X0 + 82, -6], HR = 2.6, sp = [[J.x + .4, J.y + .6, -1.2], [HC[0] - HR, J.y - .4, -4.2]];
  for (let a = 0; a <= Math.PI * 6; a += Math.PI / 6) sp.push([HC[0] - Math.cos(a) * HR, J.y - .8 - (J.y - 3) * a / (Math.PI * 6), HC[1] + Math.sin(a) * HR]);
  sp.push([X0 + 88.5, 1.5, -4.6], [X0 + 91, .9, -2.6], [X0 + 92.8, .6, 0]);
  const slide = new THREE.CatmullRomCurve3(sp.map(q => new THREE.Vector3(...q)));
  const sg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(slide.points.map(q => q.clone().add(new THREE.Vector3(0, -.75, 0)))), 160, .55, 8, false);
  const sb = makeBatch(); sb.put(sg, 0, 0, 0, lit('#ff8a3a')); sg.dispose(); k.add(sb.mesh(glowMat()));
  // six sun gems, three on each road
  const gemG = (() => { const gb = makeBatch(); gb.put(new THREE.OctahedronGeometry(1, 0), 0, 0, 0, lit('#fff06a'), [.38, .55, .38]); return gb.geometry(); })();
  const gems = [...[2, 6, 10].map(i => ({ road: 'high', i })), ...[1, 5, 9].map(i => ({ road: 'low', i }))].map(g => { const r = rings.find(q => q.road === g.road && q.i === g.i), m = new THREE.Mesh(gemG, glowMat()); m.position.set(r.x, r.y + 1.4, -.6); m.userData.dynamic = true; k.add(m); return { ...g, x: r.x, y: r.y + 1.4, m }; });
  const trip = { high: 0, low: 0, road: '' }, roads = new Set(); let walks = 0;
  const reset = () => { gems.forEach(g => { g.m.visible = true; }); trip.high = trip.low = 0; trip.road = ''; };
  const sayN = road => { const n = trip[road]; k.say(`💎 A sun gem! ${n} of 3 on the ${road.toUpperCase()} road!`, true); };
  const land = r => { if (r.road === 'high' || r.road === 'low') { if (trip.road !== r.road) { trip.road = r.road; k.say(r.road === 'high' ? '⬆️ The HIGH road! Three sun gems up here.' : '⬇️ The LOW road! Three sun gems down here.', true); } }
    else if (r.road === 'split') k.say('🔀 The path splits! Jump UP to the high road, or drop DOWN to the low road!', true);
    else if (r === J) { const road = trip.road; if (road) { roads.add(road); k.disc('corona' + road); }
      k.Sound.chime(); k.say(road ? `🌞 You took the ${road.toUpperCase()} road and found ${trip[road]} sun gem${trip[road] === 1 ? '' : 's'}! ${roads.size === 2 ? 'You walked BOTH roads!' : 'Next time, try the other road!'} Wheee, down the slide!` : '🌞 Down the corona slide! Wheee!', true);
      if (roads.size === 2) k.disc('coronaboth'); setTimeout(() => { if (!P.ride && P.layer === 'space') { G.startSlide(slide, { vmax: 11, acc: 6 }); } }, 600); } };
  rings.forEach(r => k.plat(r.x - RR, r.x + RR, r.y, { onLand: () => land(r), key: 'corona' }));
  k.plat(BAL[0], BAL[1], BAL[2], { key: 'coronabalcony' });
  G.coronaOut = () => { walks++; reset(); P.x = (BAL[0] + BAL[1]) / 2; P.y = BAL[2]; P.z = 0; P.vx = P.vy = 0; P.grounded = true; k.Sound.whoosh && k.Sound.whoosh(); k.disc('coronapath');
    k.say('🌞 The CORONA PATH! The corona is the Sun\'s glowing outer air. Jump from ring to ring with ▶ and catch the sun gems!', true); };
  k.U.push((dt, t) => { if (P.layer !== 'space') return; for (const g of gems) { if (!g.m.visible) continue; g.m.rotation.y = t * 2;
      if (Math.abs(P.x - g.x) < 1 && Math.abs(P.y + .6 - g.y) < 1.3) { g.m.visible = false; trip[g.road]++; k.Sound.tone ? k.Sound.tone(700 + trip[g.road] * 120, .15, 'sine', .05, 1.4) : k.Sound.chime(); k.api.burst && k.api.burst(g.x, g.y, 0, ['#fff06a', '#ffffff', '#ff9a2e'], 12, 1.8); sayN(g.road); } } });
  G.sunCorona = { rings, J, BAL, gems: () => gems.map(g => ({ road: g.road, x: g.x, y: g.y, on: g.m.visible })), get trip() { return { ...trip }; }, get roads() { return [...roads]; }, get walks() { return walks; }, slide };
}

function lightLab(k, X0) {
  const P = k.P, b = makeBatch(), LX = X0 + 100;
  b.put(BOX, LX, .15, -2.6, '#fff3d6', [14, .3, 4]); for (const s of [-1, 1]) b.put(BOX, LX + s * 7, 1.6, -4.4, '#ffe6a0', [.3, 3.2, .3]); b.put(BOX, LX, 3.3, -4.4, '#ff9a2a', [14.6, .4, .5]);
  // 1. the prism: tap it and sunlight spreads into a rainbow
  b.put(new THREE.ConeGeometry(.7, 1.3, 3), LX - 5, 1.05, -2.6, '#dff6ff'); b.put(CYL, LX - 5, .35, -2.6, '#ffffff', [.25, .4, .25]);
  const fan = new THREE.Group(); fan.position.set(LX - 5, 1.1, -2.6); fan.visible = false; k.add(fan);
  ['#ff3b3b', '#ff9a2e', '#ffd23f', '#4fd46a', '#3d9bff', '#7a4bff'].forEach((c, i) => { const r = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, fog: false })); r.scale.set(2.6, .1, .05); r.position.set(1.4, 0, 0); const arm = new THREE.Group(); arm.rotation.z = -.35 + i * .14; arm.add(r); fan.add(arm); });
  // 2. the shadow lamp: tap it, the sun moves, and the shadow gets long or short
  b.put(CYL, LX - 1.5, .7, -3.2, '#a0522d', [.12, 1, .12]); b.put(BALL, LX - 1.5, 1.35, -3.2, '#4fd46a', [.45, .5, .45]);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#3a2a20', transparent: true, opacity: .45, fog: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.set(LX - 1.5, .32, -3.2); k.add(shadow);
  const lamp = k.sball(LX - 1.5, 3.2, -2.4, .4, .4, .4, '#fff3a6', { em: '#ffd23f', ei: 1 }); let lampA = 0;
  // 3. the solar panel: tap it, sunlight becomes electricity, and the fan spins
  //  (build 241) TURN THE PANEL TO THE SUN: the panel turns on its post (its own small mesh now); 🐾 by it and ◀ ▶ tip
  //  it; the more it faces the lab's sun lamp, the faster the fan spins, and facing it straight on lights the bulb (the
  //  lamp moves when the shadow lamp is tapped, so the panel has to follow it). JUMP or 🐾 steps away.
  b.put(CYL, LX + 2.2, .5, -3, '#c9cdd8', [.08, .8, .08]); b.put(CYL, LX + 3.8, .8, -3, '#c9cdd8', [.07, 1.2, .07]); b.put(CYL, LX + 4.7, .6, -3, '#c9cdd8', [.05, .8, .05]);
  const pPiv = new THREE.Group(); pPiv.position.set(LX + 2.2, 1, -3); k.add(pPiv); { const pm = new THREE.Mesh(BOX, toy('#2a3f9a')); pm.scale.set(1.8, .08, 1.2); pm.rotation.x = -.6; pPiv.add(pm); } pPiv.userData.dynamic = true;
  const bulb = k.sball(LX + 4.7, 1.15, -3, .22, .26, .22, '#fff8d0', { em: '#ffd23f', ei: .05 });
  const blades = new THREE.Group(); blades.position.set(LX + 3.8, 1.45, -2.9); k.add(blades); for (let i = 0; i < 3; i++) { const bl = new THREE.Mesh(BOX, toy('#ff6fae')); bl.scale.set(.12, .6, .04); bl.position.y = .3; const a = new THREE.Group(); a.rotation.z = i * 2.09; a.add(bl); blades.add(a); }
  let spin = 0;
  // 4. the ice cube under a magnifying glass: tap, sunlight warms it and it melts (and comes back later)
  //  (build 244) SLIDE THE MAGNIFYING GLASS: the glass hangs from a rail; 🐾 by the ice and she takes hold of it, ◀ ▶ slide
  //  it. It gathers the sunlight into one bright spot below it, and only when the spot is on the ice does the ice melt (the
  //  fact: a magnifying glass gathers sunlight into one hot spot). The ice comes back a little later. JUMP or 🐾 lets go.
  const ice = k.sbox(LX + 5.6, .3, -2.6, .8, .8, .8, '#cfefff', { r: .1 }); let melt = 0;
  b.put(BOX, LX + 5.6, 3.62, -2.6, '#c98a52', [3.2, .1, .1]); for (const s of [-1, 1]) b.put(CYL, LX + 5.6 + s * 1.6, 1.85, -2.6, '#c98a52', [.05, 3.5, .05]);
  const GL = { gx: LX + 6.8, heat: 0, melted: 0, back: 0 }; k.G.sunIce = GL;
  const glass = new THREE.Group(); glass.position.set(GL.gx, 0, -2.6); glass.userData.dynamic = true; k.add(glass);
  { const gb = makeBatch(); gb.put(CYL, 0, 3.25, 0, '#c98a52', [.05, .7, .05]); gb.put(new THREE.TorusGeometry(.45, .06, 8, 24), 0, 2.9, 0, '#c98a52'); glass.add(gb.mesh(shinyMat())); }
  const spot = new THREE.Mesh(new THREE.CircleGeometry(.3, 20), new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: .75, fog: false })); spot.rotation.x = -Math.PI / 2; spot.position.set(GL.gx, .32, -2.6); spot.userData.dynamic = true; k.add(spot);
  const lab = b.mesh(shinyMat()); lab.castShadow = true; k.add(lab);
  // (build 243) AIM THE RAINBOW: 🐾 by the prism and she takes hold of it; ◀ ▶ turn the rainbow fan. A little rain cloud
  //  floats beside the prism: shine the rainbow on it and it lights up in colours (the fact: raindrops are tiny prisms, so a
  //  rainbow needs sunshine AND rain), then it floats to a new spot to aim at. JUMP or 🐾 lets go (build 271: no more letting go by itself after ten seconds).
  // (build 271) the lab waits for her: ten seconds without touching it used to let go by itself; now she stays, the voice
  //  says once how to let go, and JUMP or 🐾 lets go when SHE wants
  const labWait = (k, R, idle) => { if (idle > 10 && !R.hinted) { R.hinted = true; k.say('🔬 Tap the flag when you want to let go.', true); } return false; };
  const PR = { ang: 0, hits: 0, spot: 0 }; k.G.sunPrism = PR;
  const CA = [.25, .75, 1.2], CR = 2.9, cloudAt = n => [LX - 5 + Math.cos(CA[n]) * CR, 1.1 + Math.sin(CA[n]) * CR];
  const cloud = k.sball(cloudAt(0)[0], cloudAt(0)[1], -2.6, .42, .3, .3, '#f4f8ff', { em: '#ffd6f2', ei: .05 }); cloud.userData.dynamic = true; let glow = 0;
  const prism = () => { fan.visible = true; fan.userData.t = 4; k.Sound.chime();
    k.fact('🌈 Sunlight looks white, but it is really made of ALL the colours of the rainbow! Turn the prism with ◀ ▶ and shine the rainbow on the little cloud!', 'sunprism'); if (P.ride || P.layer !== 'space') return;
    let idle = 0; P.x = LX - 4.4; P.y = 0; P.facing = -1; const x0 = P.x;
    const R = sunRide(k, 'sunprism', (R, dt) => { if (R.off || Math.abs(P.x - x0) > 3) return true; const st = stick(k); dt = Math.min(dt, .1); fan.visible = true; fan.userData.t = 2;
      if (Math.abs(st.x) > .2) { idle = 0; PR.ang = Math.max(-.4, Math.min(1.5, PR.ang - st.x * 1.1 * dt)); } else idle += dt;
      fan.rotation.z = PR.ang; const on = Math.abs(PR.ang - CA[PR.spot]) < .12;
      if (on && glow <= 0) { PR.hits++; glow = 2.2; k.Sound.chime(); k.api.burst && k.api.burst(cloud.position.x, cloud.position.y, cloud.position.z, ['#ff3b3b', '#ffd23f', '#4fd46a', '#3d9bff', '#7a4bff'], 16, 1.8);
        if (PR.hits === 1) k.fact('☁️🌈 The rainbow lights up the cloud! Real rainbows need sunshine AND rain: every raindrop is a tiny prism that splits the sunlight into colours!', 'sunprismaim'); else k.say(PR.hits % 3 === 0 ? '🌈 Rainbow after rainbow! You are a rainbow maker!' : '🌈 You found the cloud again!', true); }
      return labWait(k, R, idle); }, () => { P.vy = 0; P.grounded = true; });
    R.getOff = R.onPaw = () => { R.off = true; }; };
  const shade = () => { lampA = (lampA + 1) % 3; k.Sound.click(); k.fact(['🌞 The Sun is high: the shadow is short!', '🌅 The Sun is low: the shadow is long!', '🌞 Shadows point away from the Sun!'][lampA], 'sunshadow'); };
  const PS = { ang: 0, power: 0, lit: 0 }; k.G.sunPanel = PS; let pRide = null;
  const panelPower = () => { const dx = lamp.position.x - pPiv.position.x, dy = lamp.position.y - pPiv.position.y, d = Math.hypot(dx, dy) || 1; return Math.max(0, -Math.sin(PS.ang) * dx / d + Math.cos(PS.ang) * dy / d); };
  const panel = () => { if (P.ride || P.layer !== 'space') return; spin = 6; k.Sound.tone(500, .3, 'sine', .05, 1.6);
    k.fact('🔋 Solar panels turn sunlight into electricity! Turn the panel with ◀ ▶ to face the sun lamp: the more it faces the light, the faster the fan spins!', 'sunpanel');
    let idle = 0, was = false; P.x = LX + 2.6; P.y = 0; P.facing = -1; const x0 = P.x;
    pRide = sunRide(k, 'sunpanel', (R, dt) => { if (R.off || Math.abs(P.x - x0) > 3) return true; const st = stick(k); dt = Math.min(dt, .1);
      if (Math.abs(st.x) > .2) { idle = 0; PS.ang = Math.max(-1.5, Math.min(1.5, PS.ang - st.x * 1.1 * dt)); } else idle += dt;
      pPiv.rotation.z = PS.ang; PS.power = panelPower(); R.power = PS.power; const on = PS.power > .97;
      if (on && !was) { PS.lit++; k.Sound.chime(); k.api.burst && k.api.burst(LX + 4.7, 1.3, -3, ['#fff06a', '#ffffff'], 14, 1.6); if (PS.lit === 1) k.fact('💡 The panel faces the sun straight on: the most electricity, so the light bulb comes on! That is why solar panels are tipped toward the Sun.', 'sunpanelaim'); else k.say('💡 The bulb is on!', false); }
      was = on; return labWait(k, R, idle); }, () => { pRide = null; P.vy = 0; P.grounded = true; });
    pRide.getOff = pRide.onPaw = () => { pRide.off = true; }; };
  const melty = () => { k.Sound.tone(800, .4, 'sine', .04, .5);
    k.fact('🧊 Slide the magnifying glass with ◀ ▶! It gathers the Sun\'s light into one bright spot: put the spot on the ice!', 'sunice'); if (P.ride || P.layer !== 'space') return;
    let idle = 0; P.x = LX + 6.4; P.y = 0; P.facing = -1; const x0 = P.x;
    const R = sunRide(k, 'sunglass', (R, dt) => { if (R.off || Math.abs(P.x - x0) > 3) return true; const st = stick(k); dt = Math.min(dt, .1);
      if (Math.abs(st.x) > .2) { idle = 0; GL.gx = Math.max(LX + 4.3, Math.min(LX + 6.9, GL.gx + st.x * 1.2 * dt)); } else idle += dt;
      return labWait(k, R, idle); }, () => { P.vy = 0; P.grounded = true; });
    R.getOff = R.onPaw = () => { R.off = true; }; };
  k.tapIt(lab, () => k.fact('🔬 The Solar Light Lab! Try the rainbow prism, the lamp, the solar panel and the ice!', 'sunlab'), LX, 'sunlab');
  k.G.interact.push({ x: LX - 5, y: 0, layer: 'space', disc: 'sunprism', run: prism, hintY: 1.8 }, { x: LX - 1.5, y: 0, layer: 'space', disc: 'sunshadow', run: shade, hintY: 2 }, { x: LX + 2.6, y: 0, layer: 'space', disc: 'sunpanel', run: panel, hintY: 2 }, { x: LX + 5.6, y: 0, layer: 'space', disc: 'sunice', run: melty, hintY: 2 });
  for (const [o, f] of [[fan, prism], [lamp, shade], [blades, panel], [ice, melty], [glass, melty]]) k.tapIt(o, f);
  k.U.push((dt, t) => {
    if (fan.visible && (fan.userData.t -= dt) < 0) fan.visible = false;
    if (glow > 0) { glow -= dt; cloud.material.emissiveIntensity = glow > 0 ? .9 * Math.min(1, glow) : .05; cloud.scale.setScalar(1 + Math.max(0, glow - 1.2) * .25); if (glow <= 0) { PR.spot = (PR.spot + 1) % CA.length; cloud.scale.setScalar(1); } } /* (build 243) the lit cloud then floats on to its next spot */
    { const [cx, cy] = cloudAt(PR.spot); cloud.position.x += (cx - cloud.position.x) * Math.min(1, dt * 2); cloud.position.y += (cy + Math.sin(t * 1.3) * .06 - cloud.position.y) * Math.min(1, dt * 2); }
    const la = [.3, 1.2, -.9][lampA]; lamp.position.x += (LX - 1.5 + Math.sin(la) * 2.6 - lamp.position.x) * Math.min(1, dt * 3); lamp.position.y += (.6 + Math.cos(la) * 2.6 - lamp.position.y) * Math.min(1, dt * 3);
    const len = 1.2 / Math.max(.25, (lamp.position.y - .3) / 2.6); shadow.scale.set(len, .45, 1); shadow.position.x = LX - 1.5 - (lamp.position.x - (LX - 1.5)) * .35 * len;
    spin = Math.max(0, spin - dt); { const pw = panelPower(); PS.power = pw; blades.rotation.z -= dt * (.3 + pw * pw * 9 + spin); bulb.material.emissiveIntensity = pw > .97 ? 1.4 : .05 + pw * .2; } /* (build 241: the fan follows how well the panel faces the lamp, even after she steps away) */
    { glass.position.x += (GL.gx - glass.position.x) * Math.min(1, dt * 8); const on = Math.abs(glass.position.x - (LX + 5.6)) < .42 && GL.back <= 0; /* (build 244) the bright spot melts the ice only when it is on it */
      if (GL.back > 0) { GL.back -= dt; if (GL.back <= 0) GL.heat = 0; } else if (on) { if (melt <= 0 && GL.heat < .02) k.Sound.tone(700, .3, 'sine', .03, .6); GL.heat = Math.min(1, GL.heat + dt / 3.5); melt = 1;
        if (GL.heat >= 1) { GL.melted++; GL.back = 6; k.Sound.chime(); k.api.burst && k.api.burst(LX + 5.6, .5, -2.6, ['#cfefff', '#9fe6ff', '#ffffff'], 14, 1.4); if (GL.melted === 1) k.fact('💧 The ice melted into a puddle! A magnifying glass gathers lots of sunlight into one small spot, and that spot gets HOT. Sunlight warms everything it shines on.', 'sunicemelt'); else k.say('💧 Melted again! The ice will come back.', false); } }
      else { GL.heat = Math.max(0, GL.heat - dt * .03); melt = 0; }
      const h = GL.back > 0 ? .12 : .8 * (1 - GL.heat * .8); ice.scale.y += (h - ice.scale.y) * Math.min(1, dt * (GL.back > 0 && GL.back < 5 ? 1 : 4)); ice.scale.x = ice.scale.z = .8 + (GL.back > 0 ? .5 : GL.heat * .25); ice.position.y = .3 + ice.scale.y / 2;
      spot.position.x = glass.position.x; spot.position.y = on || (GL.back > 0 && Math.abs(glass.position.x - (LX + 5.6)) < .42) ? ice.position.y + ice.scale.y / 2 + .01 : .32; spot.scale.setScalar(on ? .8 + Math.sin(t * 9) * .08 : 1); }
  });
}

// (build 180) THE SUN'S FIVE SECRET SPARKLES: little glowing suns hidden all over the Sun (behind the rocket, on the highest
//  golden stepping disc, under the end of the twisty slide, at the very top of the launch tower, behind the Solar Light Lab);
//  she finds one by touching it (a chime and a sparkle); they stay found (saved); all five: "You found all the Sun's secret
//  sparkles!" and a party. The voice tells her about them the first time she lands. Five small meshes, one shared material.
// (build 197, ATTRACTIONS row 20: more on the Sun) THE SUNBEAM MIRRORS on the landing area: a golden sun lamp shines a beam
//  along the walkway; three big mirrors stand in its way, each under a crystal. A tap on a mirror (or 🐾 beside it) tips it:
//  STRAIGHT lets the beam pass on, UP throws it up into that mirror's crystal, which lights up and stays lit. The beam stops
//  at the first mirror that is tipped up, so to light the far crystals she sets the near mirrors straight again. All three
//  crystals: a golden sun fountain. Two beam meshes, three mirrors, three crystals (shared paint and glow: no new shaders).
function sunMirrors(k) {
  const X = k.X, P = k.P, Z = -3.2, BY = 2.2, LX = X + 30, MX = [X + 40, X + 51, X + 62], CY = 5.2, END = X + 74; /* (crystals low enough to be in the picture) */
  const b = makeBatch(); b.put(CYL, LX, BY / 2, Z, GOLD2, [.3, BY, .3]); b.put(BALL, LX, BY, Z, '#fff3a0', .7); b.put(CYL, END, 1.2, Z, GOLD2, [.25, 2.4, .25]); b.put(BALL, END, 2.4, Z, '#ffcf5a', .35);
  for (const x of MX) { b.put(CYL, x, (BY - .55) / 2, Z, GOLD2, [.22, BY - .55, .22]); b.put(CYL, x, CY - .95, Z, GOLD, [.5, .12, .5]); b.put(CYL, x + .9, (CY - .9) / 2 + .1, Z - .4, '#ffe9a0', [.07, CY - .9, .07]); b.put(BOX, x + .45, CY - .95, Z - .2, '#ffe9a0', [.95, .07, .07]); /* (the crystal's little shelf on a side pole, so the beam goes up to it freely) */ }
  k.add(b.mesh(shinyMat()));
  const crysG = (() => { const cb = makeBatch(); cb.put(new THREE.OctahedronGeometry(1, 0), 0, 0, 0, '#bff0ff', [.55, .9, .55]); return cb.geometry(); })();
  const crysLitG = (() => { const cb = makeBatch(); cb.put(new THREE.OctahedronGeometry(1, 0), 0, 0, 0, '#fff3a0', [.55, .9, .55]); return cb.geometry(); })();
  const crystals = MX.map(x => { const m = new THREE.Mesh(crysG, shinyMat()); m.position.set(x, CY, Z); m.userData.dynamic = true; k.add(m); return { m, lit: false }; });
  const mirG = (() => { const mb = makeBatch(); mb.put(BOX, 0, 0, 0, '#e8fbff', [1.5, .08, 1.1]); mb.put(BOX, 0, -.06, 0, GOLD2, [1.62, .05, 1.2]); return mb.geometry(); })(); /* (a flat mirror seen from the side: flat under the beam when straight, a / when tipped up) */
  const mirrors = MX.map((x, i) => { const piv = new THREE.Group(); piv.position.set(x, BY, Z); piv.userData.dynamic = true; k.add(piv); const m = new THREE.Mesh(mirG, shinyMat()); piv.add(m); return { piv, x, up: false, ang: 0, i }; });
  const beamG = new THREE.CylinderGeometry(.16, .16, 1, 10), beamM = new THREE.MeshBasicMaterial({ color: '#ff7a00', toneMapped: false }) /* (a strong orange: a pale beam vanished against the Sun's bright sky) */, hb = new THREE.Mesh(beamG, beamM), vb = new THREE.Mesh(beamG, beamM);
  hb.rotation.z = Math.PI / 2; hb.userData.dynamic = vb.userData.dynamic = true; k.add(hb); k.add(vb);
  let done = false;
  const trace = () => { const first = mirrors.find(q => q.up); const x1 = first ? first.x : END; hb.position.set((LX + x1) / 2, BY, Z); hb.scale.y = x1 - LX - .7;
    vb.visible = !!first; if (first) { vb.position.set(first.x, (BY + CY) / 2, Z); vb.scale.y = CY - BY - .9; const c = crystals[first.i];
      if (!c.lit) { c.lit = true; c.m.geometry = crysLitG; c.m.material = glowMat(); k.Sound.chime(); k.api.burst && k.api.burst(first.x, CY, Z, ['#fff3a0', '#ffd23f', '#ffffff'], 16, 2.2);
        const n = crystals.filter(q => q.lit).length;
        if (n === 3 && !done) { done = true; k.Sound.giggle && k.Sound.giggle(); k.say('☀️ All three crystals are shining! A golden sun fountain! You bent the sunlight with mirrors!', true); k.disc('sunmirrors3'); fountain = 4; }
        else if (n < 3) k.say(`💎 The sunbeam lights the crystal! ${n === 1 ? 'Can you reach the next one? Tip this mirror straight again!' : 'One more crystal!'}`, true); } } };
  const tip = q => { q.up = !q.up; k.Sound.tone ? k.Sound.tone(q.up ? 660 : 440, .12, 'triangle', .05, 1) : k.Sound.click(); k.disc('sunmirrors', '🪞 Tip the mirrors to bend the sunbeam!');
    if (!q.up) k.say('🪞 Straight! The sunbeam goes on past this mirror.', true); else { const blocked = mirrors.find(r => r.up && r.x < q.x); if (blocked) k.say('🪞 This mirror is tipped up, but the sunbeam stops at an earlier mirror. Tip that one straight!', true); }
    trace(); };
  for (const q of mirrors) k.tapIt(q.piv, () => tip(q), q.x, 'sunmirror' + q.i);
  let fountain = 0;
  k.G.sunMirrors = { get crystals() { return crystals.map(c => c.lit); }, get mirrors() { return mirrors.map(q => q.up); }, tip: i => tip(mirrors[i]), MX };
  trace();
  k.U.push((dt, t) => { if (P.layer !== 'space') return; dt = Math.min(dt, .1);
    for (const q of mirrors) { q.ang += ((q.up ? Math.PI / 4 : 0) - q.ang) * Math.min(1, dt * 8); q.piv.rotation.z = q.ang; q.piv.position.y = BY - .45 * (1 - q.ang / (Math.PI / 4)); } /* (straight: lying flat just under the beam; up: a / that sends the beam up) */
    for (const [i, c] of crystals.entries()) { c.m.rotation.y = t * (c.lit ? 1.5 : .3) + i; }
    if (fountain > 0) { fountain -= dt; if (Math.random() < dt * 20) k.api.burst && k.api.burst(MX[1] + (Math.random() - .5) * 20, 1, Z + 1, ['#ffd23f', '#fff3a0', '#ff9a2e'], 3, 4); } });
}
function sunSparkles(k) {
  const X = k.X, P = k.P, G = k.G, has = id => !!(G.world && G.world.disc && G.world.disc.has(id));
  const SP = [[X + 4, 1, -1.2], [X + 142.5, 12.6, -1.4], [X + 159.5, .9, -2.2], [X + 228, 26, -1.2], [X + 328, 1, -3.6]];
  const geo = (() => { const b = makeBatch(); b.put(BALL, 0, 0, 0, '#fff6b0', .32); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.put(BOX, Math.cos(a) * .48, Math.sin(a) * .48, 0, '#ffd23f', [.22, .07, .07], [0, 0, a]); } return b.geometry(); })();
  const mat = glowMat(), ms = SP.map(([x, y, z], i) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.visible = !has('sunsparkle' + i); m.userData.dynamic = true; k.add(m); return m; });
  if (!has('sunsparkles')) setTimeout(() => { if (P.layer === 'space' && k.G.space && k.G.space.here() === 'sun') k.say('✨ Five secret sun sparkles are hiding on the Sun. Can you find them all?', true); }, 6000);
  k.U.push((dt, t) => { if (P.layer !== 'space') return; ms.forEach((m, i) => { if (!m.visible) return; m.rotation.z = t * 1.5 + i; m.scale.setScalar(1 + Math.sin(t * 3 + i) * .12);
      const [x, y] = SP[i]; if (Math.abs(P.x - x) < 1.1 && Math.abs(P.y + .6 - y) < 1.4) { m.visible = false; k.disc('sunsparkle' + i); k.Sound.chime(); k.api.burst && k.api.burst(x, y, SP[i][2], ['#ffd23f', '#ffffff', '#ff9a2e'], 16, 2);
        const n = SP.filter((q, j) => has('sunsparkle' + j)).length; if (n === SP.length) { k.say('✨ You found all the Sun\'s secret sparkles! You are a Sun explorer!', true); k.disc('sunsparkles'); k.api.burst && k.api.burst(P.x, P.y + 2, 0, ['#ffd23f', '#ff9a2e', '#ffffff', '#ff4f9a'], 30, 2.6); k.Sound.giggle && k.Sound.giggle(); }
        else k.say(`✨ A secret sun sparkle! ${n} of ${SP.length}!`, true); } }); });
}

// (build 208) THE PLANET HOP, between the coaster station and the bounce park: the eight planets in order from the Sun,
//  stacked as a zig-zag climb. Each has a golden landing shelf in front of it; she jumps from shelf to shelf, Mercury
//  (the lowest, closest to the Sun) up to Neptune, and the voice names each planet as she lands on it ("Mars! The red,
//  dusty planet. 4 of 8!"); its shelf lights up. All eight: "You hopped across the whole Solar System!" Above Neptune a
//  little secret: Pluto, the dwarf planet. Two meshes in the shared unlit glow paint with their shading painted in
//  (big new shiny things near the camera are slower on a software renderer): no new shaders, nothing moves.
const HOP = [
  ['Mercury', '🌑 Mercury! The closest planet to the Sun, and the smallest.', .55, '#a8a29a'],
  ['Venus', '🌕 Venus! The hottest planet, wrapped in thick yellow clouds.', .85, '#f0c878'],
  ['Earth', '🌍 Earth! Our home: the blue planet with water and life.', .9, 'earth'],
  ['Mars', '🔴 Mars! The red, dusty planet.', .7, '#d8603a'],
  ['Jupiter', '🟠 Jupiter! The biggest planet of all, with a giant storm.', 1.5, 'jupiter'],
  ['Saturn', '🪐 Saturn! With beautiful rings of ice.', 1.2, '#f0d890'],
  ['Uranus', '🩵 Uranus! It rolls around the Sun on its side.', 1.0, '#9ff0f0'],
  ['Neptune', '🔵 Neptune! The farthest planet: cold, blue and windy.', .95, '#3a5aff'],
  ['Pluto', '🤫 Little Pluto! A dwarf planet, far, far away. You found the secret!', .45, '#e8d0b8'],
];
function planetHop(k) {
  const X = k.X, P = k.P, G = k.G, COL = [99, 102.4, 105.8, 109.2], ORDER = [0, 1, 2, 3, 2, 1, 0, 1, 2], T0 = 1.3, RISE = 1.9, PZ = -2.7, SHZ = -.4, SHR = 1.2;
  const spots = HOP.map((h, i) => ({ x: X + COL[ORDER[i]], y: T0 + i * RISE, r: h[2] }));
  const lit = (base, light = 1) => (x, y, z, nx, ny, nz, o) => { base(x, y, z, nx, ny, nz, o); const l = light * (.55 + .4 * Math.max(0, ny) + .22 * Math.max(0, nz) + .08 * Math.max(0, nx)); o.multiplyScalar(Math.min(1.08, l)); };
  const flat = hex => { const c = new THREE.Color(hex); return (x, y, z, nx, ny, nz, o) => o.copy(c); };
  const pb = makeBatch();
  for (const [i, h] of HOP.entries()) { const { x, y, r } = spots[i], cy = y + .3, kind = h[3];
    const base = kind === 'earth' ? (px, py, pz, nx, ny, nz, o) => { const land = Math.sin(nx * 5.1 + 1) * Math.sin(ny * 4.3 + nz * 3.7) > .25; o.set(Math.abs(ny) > .86 ? '#ffffff' : land ? '#4cc36a' : '#2a7ae8'); }
      : kind === 'jupiter' ? (px, py, pz, nx, ny, nz, o) => { const b = Math.sin(ny * 11); o.set(b > .45 ? '#f6e2c0' : b > -.2 ? '#d8a878' : '#b8704a'); if (Math.hypot(nx - .35, ny + .3, nz - .88) < .22) o.set('#c8402a'); } : flat(kind);
    pb.put(BALL, x, cy, PZ, lit(base), r);
    if (h[0] === 'Saturn') pb.put(new THREE.TorusGeometry(1, .09, 4, 40), x, cy, PZ, lit(flat('#e8d8a8'), 1.1), [r * 1.75, r * 1.75, r * 1.75], [Math.PI / 2 - .35, 0, .15]);
    pb.put(CYL, x, y - .14, (PZ + SHZ) / 2, lit(flat(GOLD2)), [.09, PZ - SHZ < 0 ? SHZ - PZ : 0, .09], [Math.PI / 2, 0, 0]); /* (a little golden arm holds the shelf to its planet) */ }
  k.add(pb.mesh(glowMat()));
  const sb = makeBatch(), per = CYL.attributes.position.count;
  for (const { x, y } of spots) sb.put(CYL, x, y - .08, SHZ, lit(flat(GOLD)), [SHR, .16, SHR * .9]);
  const shelves = sb.mesh(glowMat()); shelves.userData.dynamic = true; k.add(shelves);
  const col = shelves.geometry.attributes.color, nrm = shelves.geometry.attributes.normal;
  const light = i => { const c = new THREE.Color('#fff6b0'); for (let v = i * per; v < (i + 1) * per; v++) { const l = Math.min(1.08, .7 + .35 * Math.max(0, nrm.getY(v))); col.setXYZ(v, c.r * l, c.g * l, c.b * l); } col.needsUpdate = true; };
  const got = new Set(); let all = false, last = -1;
  const land = i => { if (i === last) return; last = i; const s = spots[i], n0 = got.size; k.api.burst && k.api.burst(s.x, s.y + .3, 0, ['#ffd23f', '#ffffff', i === 8 ? '#e8d0b8' : '#9ff0f0'], 10, 1.6);
    if (i === 8) { if (!got.has(8)) { got.add(8); light(8); k.Sound.chime(); k.say(HOP[8][1], true); k.disc('sunpluto'); } else k.say('🤫 Little Pluto!', true); return; }
    k.Sound.tone ? k.Sound.tone(330 * Math.pow(2, i / 7), .2, 'sine', .05, 1.2) : k.Sound.click();
    if (!got.has(i)) { got.add(i); light(i); }
    const n = [...got].filter(j => j < 8).length;
    if (n === 8 && !all) { all = true; k.Sound.giggle && k.Sound.giggle(); k.api.burst && k.api.burst(s.x, s.y + 2, 0, ['#ffd23f', '#ff9a2e', '#3a86ff', '#ffffff', '#4cc36a'], 30, 2.6); k.say(`${HOP[i][1].split('!')[0]}! You hopped across the whole Solar System, from Mercury to Neptune! 🪐`, true); k.disc('sunplanethop'); }
    else k.say(`${HOP[i][1]}${n > n0 ? ` ${n} of 8!` : ''}`, true); };
  spots.forEach((s, i) => k.plat(s.x - SHR, s.x + SHR, s.y, { onLand: () => land(i), key: 'planethop' + i }));
  const hint = () => { k.say('🪐 The Planet Hop! Jump up the planets in order from the Sun: Mercury first, all the way up to Neptune!', true); k.disc('sunplanethopfound'); };
  G.interact.push({ x: spots[0].x - 1.6, y: 0, layer: 'space', disc: 'sunplanethopfound', icon: '🪐', run: hint, hintY: 2.2 });
  solarSail(k, X + COL[3], spots[8].y); /* (build 209) the sail's dock, beside Pluto */
  G.sunPlanetHop = { spots, get got() { return [...got]; }, get done() { return all; }, names: HOP.map(h => h[0]) };
  let told = false;
  k.U.push(() => { if (!told && P.layer === 'space' && !P.ride && Math.abs(P.x - spots[0].x) < 4 && P.y < 1) { told = true; hint(); } });
}

// (build 209) THE SOLAR SAIL, at the top of the Planet Hop: a golden dock beside little Pluto holds a shiny sail. Real
//  solar sails are pushed along by sunlight! Landing on the dock (or tapping the sail, or 🐾) and she sails off high over
//  the bounce park and the flare coaster; ▲ ▼ steer her up and down to catch eight sun sparkles hanging in the sky (19.5 to
//  28.5 m up, above everything there); then the sail glides her gently down to the ground before the launch tower.
//  One sail mesh (moves with her) and eight sparkles (shown only while sailing), in the shared unlit glow paint.
function solarSail(k, DX, DY) {
  const X = k.X, P = k.P, G = k.G, LO = 19.5, HI = 28.5, END = X + 221.5, DOWN = X + 207, SPEED = 6.5, SHR = 1.2;
  const lit = hex => { const c = new THREE.Color(hex); return (x, y, z, nx, ny, nz, o) => { o.copy(c).multiplyScalar(Math.min(1.08, .58 + .38 * Math.max(0, ny) + .24 * Math.max(0, nz) + .08 * Math.abs(nx))); }; };
  const db = makeBatch(); db.put(CYL, DX, DY - .08, -.4, lit(GOLD), [SHR, .16, SHR * .9]); db.put(CYL, DX, DY - .14, -1.55, lit(GOLD2), [.09, 2.3, .09], [Math.PI / 2, 0, 0]); db.put(BALL, DX, DY - .14, -2.7, lit('#ffe9a0'), .3);
  k.add(db.mesh(glowMat()));
  const sb = makeBatch(); sb.put(CYL, 0, 1.6, -.5, lit('#c88a20'), [.06, 3.2, .06]); sb.put(BOX, 0, 2.2, -.55, lit('#fff2c0'), [2.6, 2.2, .04]); sb.put(BOX, 0, 2.2, -.5, lit('#ffd23f'), [2.7, .08, .06]); sb.put(BOX, 0, 3.3, -.5, lit('#ffd23f'), [2.7, .08, .06]); sb.put(BOX, 0, 1.1, -.5, lit('#ffd23f'), [2.7, .08, .06]);
  sb.put(BOX, 0, 2.2, -.5, lit('#ffb020'), [.06, 2.2, .06]); sb.put(BOX, 0, .05, -.2, lit('#ffc83a'), [1.5, .1, .9]);
  const sail = sb.mesh(glowMat()); sail.position.set(DX, DY, 0); sail.userData.dynamic = true; k.add(sail);
  const SP = [122, 134, 146, 158, 170, 182, 194, 205].map((dx, i) => [X + dx, [21, 25, 23, 27.5, 21.5, 24.5, 28, 22.5][i]]);
  const spG = (() => { const b = makeBatch(); b.put(BALL, 0, 0, 0, '#fff6b0', .34); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.put(BOX, Math.cos(a) * .5, Math.sin(a) * .5, 0, '#ffd23f', [.24, .08, .08], [0, 0, a]); } return b.geometry(); })();
  const sms = SP.map(([x, y]) => { const m = new THREE.Mesh(spG, glowMat()); m.position.set(x, y, 0); m.visible = false; m.userData.dynamic = true; k.add(m); return m; });
  let rides = 0, best = 0, caught = 0, on = null;
  const go = () => { if (P.ride || P.layer !== 'space') return; rides++; caught = 0; k.Sound.whoosh && k.Sound.whoosh(); k.disc('sunsail');
    k.say('⛵ The SOLAR SAIL! Sunlight pushes it along, like wind! Hold ▲ to fly up, ▼ to fly down, and catch the sun sparkles!', true);
    sms.forEach(m => { m.visible = true; m.userData.got = false; }); let x = DX, y = DY, vy = 0;
    const pull = makePull({ farX: 9, farY: 5, speed: 2, dir: 1 }), spot = (m, p) => { if (m.userData.got || !m.visible) return false; p.x = m.position.x; p.y = m.position.y - .7; };
    on = sunRide(k, 'sunsail', (R, dt) => { dt = Math.min(dt, .1); const st = stick(k);
      x += SPEED * Math.min(1, .25 + R.t * .5) * dt;
      if (x < DOWN) { const want = R.t < 1.6 ? 3 : st.y * 6 + pull(sms, spot, x, y, 0, st.y, dt).y; vy += (want - vy) * Math.min(1, dt * 4); y = Math.min(HI, Math.max(R.t < 1.6 ? DY : LO, y + vy * dt)); }
      else { const u = Math.min(1, (x - DOWN) / (END - DOWN)); y = Math.max(0, y + (0 - y) * Math.min(1, dt * (1.2 + u * 3))); if (u >= 1) y = Math.max(0, y - 6 * dt); }
      P.x = x; P.y = y; P.z = 0; P.vx = P.vy = 0; P.facing = 1; sail.position.set(x, y, 0); sail.rotation.z = -vy * .04;
      for (const [i, m] of sms.entries()) { if (m.userData.got || !m.visible) continue; const [sx, sy] = SP[i]; if (Math.abs(x - sx) < 1.4 && Math.abs(y + .7 - sy) < 1.8) { m.userData.got = true; m.visible = false; caught++; k.Sound.chime(); k.api.burst && k.api.burst(sx, sy, 0, ['#ffd23f', '#ffffff', '#ff9a2e'], 14, 2); k.say(`✨ A sun sparkle! ${caught} of ${SP.length}!`, true); } }
      return x >= END && y <= .01; },
      R => { on = null; best = Math.max(best, caught); sms.forEach(m => { m.visible = false; }); sail.position.set(DX, DY, 0); sail.rotation.z = 0; if (!R.quit) P.y = 0; P.vy = 0; P.grounded = true;
        if (caught === SP.length) { k.Sound.giggle && k.Sound.giggle(); k.api.burst && k.api.burst(P.x, 2, 0, ['#ffd23f', '#ff9a2e', '#ffffff', '#4fb0ff'], 30, 2.6); k.say('⛵ You caught ALL the sun sparkles! You are a solar sailor!', true); k.disc('sunsail8'); }
        else k.say(`⛵ What a sail! You caught ${caught} sun sparkle${caught === 1 ? '' : 's'}. Climb the planets to sail again!`, true); }, { noExit: true });
  };
  k.plat(DX - SHR, DX + SHR, DY, { onLand: () => { if (!P.ride) setTimeout(go, 400); }, key: 'sunsaildock' });
  k.tapIt(sail, () => { if (Math.abs(P.x - DX) < 3 && Math.abs(P.y - DY) < 2) go(); else k.say('⛵ A solar sail! Climb up the planets to reach it!', true); }, DX, 'sunsailtap');
  G.interact.push({ x: DX, y: DY, layer: 'space', disc: 'sunsail', icon: '⛵', run: go, hintY: 3.8 });
  G.sunSail = { go, SP, DX, DY, END, LO, HI, get riding() { return !!on && P.ride === on; }, get caught() { return caught; }, get best() { return best; }, get rides() { return rides; }, sparkles: () => sms.map(m => m.visible) };
}

export const sun = {
  all: [k => buildSunCoaster(k), k => { sunSparkles(k); sunMirrors(k); }, k => planetHop(k) /* (build 208) */], // (mobile review: parts, made on different slices) // (build 178) the giant first-person coaster above the Sun, station on the landing area
  sections: [
    [k => bouncePark(k, k.s0), k => { flareCoaster(k, k.s0); k.rocketSign(k.s0 + 2); }],
    [k => coronaPath(k, k.s0) /* (build 210, before the tower, which reads G.coronaOut) */, k => launchTower(k, k.s0), k => windSurf(k, k.s0), k => { lightLab(k, k.s0); k.rocketSign(k.s0 + 108.6); }],
  ],
};
