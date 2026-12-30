// ===================================================================
// creatures.js: Pip, Zuzu and Jelly as real 3D models built from smooth
// shapes, with shiny "toy" materials and procedural animation:
// walking, squash and stretch, springy ears/tail/antennae, blinking,
// turning to face where they walk, and a happy wiggle when tickled.
// Also the baby Fluffkins.
// ===================================================================
import * as THREE from 'three';
import { plushNormal, microNormal } from './nature.js';
import { buildCharacter, animateCharacter, setLids, baked } from './characters.js';
import { plush, bipedSpec } from './critterkit.js';

export const CREATURES = {
  pip: { name: 'Pip', jump: [9.4, 8.2], body: '#f2c2ff' },
  zuzu: { name: 'Zuzu', jump: [9.6, 8.4], body: '#ffd84a' },
  jelly: { name: 'Jelly', jump: [9.8, 8.6], body: '#7ef0c8' },
  sprout: { name: 'Sprout', jump: [9.5, 8.3], body: '#a3e88f' }, // (build 59: a fourth friend, so four players can each have their own)
};
// build 17: softer, less glassy "toy" surfaces with a fine grain (painted wood / soft vinyl, not wet plastic)
const toy = (color, o = {}) => new THREE.MeshPhysicalMaterial({
  normalMap: o.opacity != null || o.ei > .6 ? null : microNormal(), normalScale: new THREE.Vector2(.22, .22),
  color, roughness: Math.max(o.r ?? .5, .3), metalness: typeof o.m === 'number' ? o.m : 0, /* (build 148: never a non-number: that drew a black square on phones) */ clearcoat: (o.cc ?? .7) * .45, clearcoatRoughness: Math.max(o.ccr ?? .3, .3),
  sheen: o.sheen ?? 0, sheenColor: new THREE.Color(o.sheenColor ?? '#ffffff'), sheenRoughness: .5,
  emissive: new THREE.Color(o.em ?? '#000000'), emissiveIntensity: o.ei ?? 1,
  transparent: o.opacity != null, opacity: o.opacity ?? 1, iridescence: o.irid ?? 0, iridescenceIOR: 1.3,
});
export { toy, ball, face };
const SPH = new THREE.SphereGeometry(1, 32, 22);
const SPH_LO = new THREE.SphereGeometry(1, 16, 12);
function ball(mat, r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, lo) {
  const m = new THREE.Mesh(lo ? SPH_LO : SPH, mat); m.scale.set(r * sx, r * sy, r * sz); m.position.set(x, y, z); m.castShadow = true; return m;
}
// a spring for wobbly parts
const spring = () => ({ x: 0, v: 0 });
// (animation pass) a slow frame is cut into small steps, so a spring can never blow up (the test browser draws 1-2 frames a second)
function stepSpring(s, target, k, damp, dt) {
  let n = dt > .034 ? Math.min(8, Math.ceil(dt * 30)) : 1; const h = Math.min(dt, .25) / n, e = Math.exp(-damp * h);
  while (n-- > 0) { s.v += (target - s.x) * k * h; s.v *= e; s.x += s.v * h; }
  if (s.x !== s.x || s.v !== s.v) s.x = s.v = 0;
  return s.x;
}
// (animation pass) smoothing that is the same at any frame rate: `ease` is the share of the way to go this frame;
// `follow` is a critically damped follower (exact for any dt: it starts and ends softly and never overshoots)
const gaitRamp = x => { const q = x < -1 ? -1 : x > 1 ? 1 : x; return 1.1 * q - .1 * q * q * q; }; // (animation pass 6) the push of a step: nearly straight, easing off at both ends
const ease = (dt, rate) => 1 - Math.exp(-dt * rate), clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2;
function follow(o, target, w, dt) { const d = o.x - target, e = Math.exp(-w * dt), j = (o.v + w * d) * dt; o.x = target + (d + j) * e; o.v = (o.v - w * j) * e; if (o.x !== o.x || o.v !== o.v) { o.x = target; o.v = 0; } return o.x; }

const EYE_WHITE = toy('#ffffff', { r: .2, cc: 1 }), IRIS = toy('#2a0f45', { r: .15, cc: 1 }), SHINE = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const MOUTH = new THREE.MeshStandardMaterial({ color: '#5a1a4a', roughness: .6 }), CHEEK = toy('#ff8fc4', { r: .6, cc: 0, opacity: .75 });
function makeEye(r, irisCol) {
  const g = new THREE.Group();
  const white = ball(EYE_WHITE, r, 0, 0, 0, 1, 1.15, .55); white.castShadow = false;
  const iris = ball(irisCol ? toy(irisCol, { r: .15, cc: 1 }) : IRIS, r * .72, 0, -r * .06, r * .32, 1, 1.12, .5); iris.castShadow = false;
  const pupil = ball(IRIS, r * .38, 0, -r * .06, r * .5, 1, 1.1, .4); pupil.castShadow = false;
  const s1 = ball(SHINE, r * .24, -r * .25, r * .28, r * .62); const s2 = ball(SHINE, r * .11, r * .22, -r * .3, r * .6);
  s1.castShadow = s2.castShadow = false;
  g.add(white, iris, pupil, s1, s2); return g;
}
function makeMouth(w) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(w, w * .22, 8, 20, Math.PI), MOUTH); m.rotation.z = Math.PI; return m;
}
function face(parent, { y, z, spread, eyeR, mouthY, irisCol, cheeks = true }) {
  const eyes = [-1, 1].map(s => { const e = makeEye(eyeR, irisCol); e.position.set(s * spread, y, z); e.rotation.y = s * .22; parent.add(e); return e; });
  const mouth = makeMouth(eyeR * .55); mouth.position.set(0, mouthY, z + .02); parent.add(mouth);
  if (cheeks) [-1, 1].forEach(s => { const c = ball(CHEEK, eyeR * .55, s * (spread + eyeR * .55), mouthY + eyeR * .2, z - .03, 1, .6, .3); c.castShadow = false; parent.add(c); });
  return { eyes, mouth };
}
// a glossy rounded star (Zuzu, star bits, decorations)
export function starShape(outer = 1, inner = .48, pts = 5) {
  const sh = new THREE.Shape();
  for (let i = 0; i < pts * 2; i++) { const a = Math.PI / 2 + i * Math.PI / pts, r = i % 2 ? inner : outer; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  sh.closePath(); return sh;
}
export function starGeometry(outer, inner, depth, bevel, seg = 3) {
  const g = new THREE.ExtrudeGeometry(starShape(outer, inner), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .9, bevelSegments: seg, curveSegments: 4 });
  g.center(); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- PIP
function buildPip(st) {
  const fur = toy(st.body || '#f2c2ff', { r: .55, cc: .35, sheen: 1, sheenColor: '#ffe6fb' });
  const cream = toy('#fff4fb', { r: .5, cc: .3, sheen: .8 }), pink = toy('#ff9fd2', { r: .5 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const torso = ball(fur, .42, 0, .6, 0, 1, 1.02, .92); body.add(torso);
  body.add(ball(cream, .3, 0, .56, .2, 1, 1.05, .7));
  const head = new THREE.Group(); head.position.set(0, 1.16, .02); body.add(head);
  head.add(ball(fur, .5, 0, 0, 0, 1.06, .95, .95));
  head.add(ball(cream, .26, 0, -.15, .33, 1.25, .8, .7)); // muzzle
  head.add(ball(pink, .055, 0, -.04, .5)); // nose
  const F = face(head, { y: .06, z: .38, spread: .19, eyeR: .14, mouthY: -.16, irisCol: '#7a3fd0' });
  // ears with pink insides (springy)
  const ears = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(s * .22, .36, -.04); piv.rotation.z = -s * .28; head.add(piv);
    const e = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .46, 6, 16), fur); e.position.y = .3; e.castShadow = true; piv.add(e);
    const inn = new THREE.Mesh(new THREE.CapsuleGeometry(.065, .36, 6, 12), pink); inn.position.set(0, .3, .06); piv.add(inn);
    return piv;
  });
  // flying goggles on the forehead
  const gold = toy('#ffc531', { r: .25, m: .6, cc: 1 }), lens = toy('#8fe3ff', { r: .05, opacity: .7, cc: 1 });
  { // (build 140) both gold rings in one mesh and both lenses in another (4 draw calls -> 2)
    const ring = new THREE.TorusGeometry(.1, .03, 10, 24);
    head.add(new THREE.Mesh(baked([-1, 1].map(s => [ring, [s * .13, .3, .36], [-.5, 0, 0]])), gold));
    head.add(new THREE.Mesh(baked([-1, 1].map(s => [SPH, [s * .13, .3, .36], [-.5, 0, 0], [.085, .085, .085 * .3]])), lens)); ring.dispose(); }
  // arms / paws and feet
  const arms = [-1, 1].map(s => { const a = ball(fur, .13, s * .4, .62, .12, .9, 1.2, .9); body.add(a); return a; });
  const feet = [-1, 1].map(s => { const f = ball(cream, .15, s * .18, .1, .06, 1, .7, 1.35); root.add(f); return f; });
  // fairy wings (iridescent)
  const wingMat = toy('#e6f6ff', { r: .1, opacity: .7, irid: 1, cc: 1 });
  const wings = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(s * .2, .9, -.3); body.add(piv); const w = ball(wingMat, .3, s * .25, .12, 0, 1, .62, .12); w.rotation.z = s * .5; w.castShadow = false; piv.add(w); const w2 = ball(wingMat, .2, s * .22, -.2, 0, 1, .6, .1); w2.rotation.z = -s * .3; w2.castShadow = false; piv.add(w2); return piv; });
  // curly rainbow tail made of fluffy puffs
  const tail = new THREE.Group(); tail.position.set(0, .45, -.35); body.add(tail);
  const tcols = ['#ff7ab8', '#ffb35c', '#ffe066', '#7be08a', '#7fc8ff', '#b58cff'];
  const puffs = tcols.map((c, i) => { const p = ball(toy(c, { r: .5, sheen: 1 }), .16 - i * .012, 0, 0, 0); tail.add(p); return p; });
  return { root, body, head, F, ears, arms, feet, wings, tail, puffs, torso };
}
// --------------------------------------------------------------- ZUZU
function buildZuzu(st) {
  const gold = toy(st.body || '#ffd84a', { r: .3, cc: 1, em: '#ff9a2e', ei: .12 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const starM = new THREE.Mesh(starGeometry(.66, .38, .22, .14, 4), gold); starM.position.y = .98; starM.castShadow = true; body.add(starM);
  const head = new THREE.Group(); head.position.set(0, .98, .22); body.add(head);
  const F = face(head, { y: .06, z: .06, spread: .14, eyeR: .12, mouthY: -.13, irisCol: '#2f6fff' });
  // antenna with a glowing ball
  const ant = new THREE.Group(); ant.position.set(0, 1.58, 0); body.add(ant);
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(.018, .022, .3, 8), toy('#ffb35c')); stalk.position.y = .15; ant.add(stalk);
  const glowM = toy('#fff6b0', { em: '#ffe36e', ei: 1.4 }); ant.add(ball(glowM, .08, 0, .33, 0));
  const leg = toy('#ffb35c', { r: .35 });
  const feet = [-1, 1].map(s => { const l = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .22, 4, 10), leg); l.position.set(s * .14, .3, 0); l.castShadow = true; body.add(l); const f = ball(toy('#ff7ab8', { r: .4 }), .12, s * .15, .09, .05, 1, .65, 1.3); root.add(f); return f; });
  // baby stars that orbit Zuzu
  const babyG = starGeometry(.12, .06, .05, .03, 2);
  const babies = ['#ff9fd2', '#9fe6ff', '#c9a6ff'].map(c => { const b = new THREE.Mesh(babyG, toy(c, { em: c, ei: .35 })); body.add(b); return b; });
  return { root, body, head, F, ears: [ant], arms: [], feet, wings: [], babies, starM };
}
// -------------------------------------------------------------- JELLY
function buildJelly(st) {
  const col = st.body || '#7ef0c8';
  const jm = toy(col, { r: .08, cc: 1, opacity: .82, irid: .5, em: col, ei: .08 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const geo = new THREE.SphereGeometry(.62, 40, 28); const base = geo.attributes.position.array.slice();
  const blob = new THREE.Mesh(geo, jm); blob.position.y = .58; blob.castShadow = true; body.add(blob);
  const core = ball(toy('#ffffff', { em: '#c9fff0', ei: .6, opacity: .5 }), .26, 0, .5, -.05); core.castShadow = false; body.add(core);
  const head = new THREE.Group(); head.position.set(0, .7, .5); body.add(head);
  const F = face(head, { y: .04, z: .04, spread: .18, eyeR: .135, mouthY: -.16, irisCol: '#1f8f6f' });
  const ants = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(s * .2, 1.12, .05); piv.rotation.z = -s * .3; body.add(piv);
    const st2 = new THREE.Mesh(new THREE.CylinderGeometry(.02, .028, .36, 8), jm); st2.position.y = .18; piv.add(st2);
    piv.add(ball(toy('#ff9fd2', { em: '#ff6fae', ei: .4 }), .075, 0, .38, 0)); return piv;
  });
  const frill = [0, 1, 2].map(i => { const f = ball(toy(['#ff9fd2', '#ffe066', '#9fe6ff'][i], { opacity: .9 }), .09, (i - 1) * .16, 1.16, -.12); body.add(f); return f; });
  return { root, body, head, F, ears: ants, arms: [], feet: [], wings: [], blob, base, frill };
}

export function makeCreature(kind, style = {}) {
  // build 14: a sculpted, skinned character on a real skeleton (characters.js)
  const P = buildCharacter(kind, style);
  const A = { t: Math.random() * 9, phase: 0, run: 0, amp: 0, squash: spring(), turn: 0, turnS: spring(), vS: 0, lean: 0, bank: 0, air: 0, flip: 0, poseT: 1, prevJumps: -1, prevSeat: false, stretch: 0, sit: 0, prevVF: 0, stepN: 0, fidT: 3, shift: 0, shiftTo: 0, headLead: 0, prevSwim: false, swim: 0, kick: 0, strokeT: 9, pitch: 0, rv: 0, blink: 2, earS: spring(), ear2: spring(), tailS: spring(), react: 0, prevGround: true, prevVy: 0, idle: 0, act: null, actT: 0, lastStep: 0, duty: .5, gaitPh: 0, flyY: 0, flyH: 0, flyK: 0, fly: 0, runStep: 0, swUp: 0, prevY: NaN, rvy: 0, whee: 0, rl: 0, rlTo: 0, rlT: 1, rfast: 0, rvPrev: 0, wheeT: 0 };
  const SQ = { pip: .2, zuzu: .16, jelly: .5, sprout: .24 }[kind] ?? .2, SQX = SQ * .6;
  // (animation pass 6) THE RUN HAS AIR IN IT. Her legs are short and she is quick (5.8 m/s): with one even swing per
  //  step her feet covered a quarter of the ground she did, so they slid along it. Now each step is a quick push (the
  //  foot on the ground moves back at the speed of the ground under her) and then a little leap with the legs held apart,
  //  in the time the step has left. STRIDE is how far a foot can travel on the ground in one push (leg length x reach);
  //  slower than a walk needs no leap and the steps stay even. Looks only: her speed and her buttons are untouched.
  const STRIDE = { pip: .38, sprout: .37, zuzu: .3, jelly: .3 }[kind] ?? .36, FLY_G = 22, WHEE_UP = kind === 'zuzu' ? .5 : 1.45; /* (the little star's arms are two of its points: lifted all the way they fold it into a narrow bag, so it lifts them a little) */
  const SIT_LEGS = .45; // (animation pass) how far the legs come forward when she sits on a ride (0 = stand as before)
  // (animation pass) a thin layer over the bone-by-bone animation, the same for every friend: each channel is one bone
  //  angle. `chPre` puts back what the animation wrote last frame (so a bone the animation does not drive never drifts),
  //  `chPost` blends over a change of pose (ground / air / seat) instead of popping, and adds a little on top.
  const ch = (bone, k) => bone ? { r: bone.rotation, k, raw: bone.rotation[k], out: bone.rotation[k], s: bone.rotation[k] } : null;
  const chPre = c => { if (c && c.r[c.k] === c.out) c.r[c.k] = c.raw; };
  const chPost = (c, add, k) => { if (!c) return; const raw = c.r[c.k]; c.raw = raw; c.s = raw === raw ? c.s + (raw - c.s) * k : c.s; c.out = c.r[c.k] = c.s + add; };
  const PB = P.B || {}, C = { legLx: ch(PB.legL, 'x'), legRx: ch(PB.legR, 'x'), legLz: ch(PB.legL, 'z'), legRz: ch(PB.legR, 'z'), footL: ch(PB.footL, 'x'), footR: ch(PB.footR, 'x'), armLz: ch(PB.armL, 'z'), armRz: ch(PB.armR, 'z'), armLx: ch(PB.armL, 'x'), armRx: ch(PB.armR, 'x'), headX: ch(PB.head, 'x'), headY: ch(PB.head, 'y') }, CL = Object.values(C).filter(Boolean);
  const LEG0 = PB.legL && PB.legR ? [PB.legL.position.y, PB.legR.position.y] : null;
  function update(dt, s) {
    const dtReal = dt > 0 ? Math.min(dt, .25) : 0; dt = Math.min(dtReal, .1); // (a slow frame moves the animation a tenth of a second at most: a squash or a turn is still seen at 2 frames a second, and nothing can blow up)
    A.t += dt; const r0 = A.react, speed = Math.abs(s.vx || 0), onFoot = s.grounded && !s.seated, calm = s.calm ? .4 : 1;
    // (animation pass) the walk blends in and out (never snaps), and the steps match the ground she covers: the stride
    //  LENGTH (A.amp) and the step RATE both grow with the square root of the speed, so feet x rate follows the speed
    const sp = Math.min(1.6, speed / 5);
    A.amp += ((onFoot ? Math.sqrt(Math.min(1, sp)) : 0) - A.amp) * ease(dt, 10); if (A.amp < .003) A.amp = 0; A.run = A.amp * A.amp;
    let om = (kind === 'jelly' ? 9 : 10) * (onFoot ? Math.sqrt(sp) * Math.min(1, sp * 6) * (1 + .25 * Math.min(1, sp)) : 0); // (animation pass 6: quicker little steps at a run)
    if (onFoot && speed > .3) om = Math.max(om, Math.PI / (.17 + STRIDE * A.amp / speed)); // (and never a leap longer than a sixth of a second: slow steps are small and quick, not floaty)
    A.phase += dtReal * om;
    // (animation pass 6) how much of a step the foot is on the ground (A.duty: .5 = an even walk, less = a push and a leap),
    //  the warped step (A.gaitPh: the legs sweep straight back during the push, then hold apart in the air) and the leap (A.flyY)
    { const duty = onFoot && speed > .5 && om > 0 ? clamp(1.0 * STRIDE * A.amp * om / (TAU * speed), .15, .5) : .5; A.duty += (duty - A.duty) * ease(dt, 8);
      const d = A.duty, hd = d / 2, u = ((A.phase / TAU) % 1 + 1) % 1; let fl = 0;
      let sw = 0, side = 0; // (the leg that swings forward while the other one pushes is lifted clear of the ground: sw 0..1..0, side +1 left, -1 right)
      if (u < hd) { A.gaitPh = Math.asin(gaitRamp(u / hd)); sw = .5 + u / d; side = -1; } else if (u < .5 - hd) { A.gaitPh = Math.PI / 2; fl = (u - hd) / (.5 - d); }
      else if (u < .5 + hd) { A.gaitPh = Math.PI - Math.asin(gaitRamp((.5 - u) / hd)); sw = (u - .5 + hd) / d; side = 1; } else if (u < 1 - hd) { A.gaitPh = Math.PI * 1.5; fl = (u - .5 - hd) / (.5 - d); }
      else { A.gaitPh = TAU + Math.asin(gaitRamp((u - 1) / hd)); sw = (u - 1 + hd) / d; side = -1; }
      A.swUp = Math.sin(Math.PI * clamp(sw, 0, 1)) * side;
      const tf = om > 0 ? (.5 - d) * TAU / om : 0; A.fly = clamp((.5 - d) / .34, 0, 1) * A.amp; A.flyH += ((d < .499 && onFoot ? Math.min(.11, FLY_G * tf * tf / 8) * A.amp * calm : 0) - A.flyH) * ease(dt, 14); if (A.flyH < .0005) A.flyH = 0; if (fl > 0) A.flyK = 4 * fl * (1 - fl); else if (onFoot && om > 0) A.flyK = 0; A.flyY = A.flyH * A.flyK; } // (the height eases in and out, so a jump or a stop in the middle of a leap never drops her)
    // landing squash (bigger fall = bigger squish) and take-off stretch
    //  (animation pass) a jump starts from a quick crouch (the body is already squashed as she leaves the ground, then
    //  springs into the stretch); the landing squash springs back past its rest, which is the little recovery bounce
    const vy = s.vy || 0;
    if (!A.prevGround && s.grounded && A.prevVy < -2) A.squash.v -= Math.min(18, (-A.prevVy + 12 * dtReal) * 1.4); // (+ what she gained since the last frame, about half a frame of falling)
    if (A.prevGround && !s.grounded && vy > 3 && !s.swim) { if (!s.seated) A.squash.x = Math.min(A.squash.x, -.4 * calm); A.squash.v += 9; }
    if (A.prevGround !== s.grounded || A.prevSeat !== !!s.seated || A.prevSwim !== !!s.swim) A.poseT = 0; A.poseT += dt; A.prevSeat = !!s.seated; A.prevSwim = !!s.swim;
    //  the double jump: a quick whole-body spin and one more stretch (in gentle movement: only the stretch); only from
    //  her own second JUMP (main.js counts it in P.djN, even when both taps land between two frames), so a bounce pad
    //  that sets jumps straight to 2 does not spin her
    { const j = s.dj | 0; if (A.prevJumps >= 0 && j !== A.prevJumps && !s.grounded && !s.seated) { A.flip = calm < 1 ? 0 : 1; A.squash.v += 6; } A.prevJumps = j; if (A.flip > 0) A.flip = s.grounded ? 0 : Math.max(0, A.flip - dt / .5); }
    //  in the air: stretched while she rises fast, tucked at the top, reaching down a little as she falls
    A.air += ((s.grounded || s.swim ? 0 : 1) - A.air) * ease(dt, 16);
    // (animation pass 2) swimming (the deep ball pit, the sea, the Deep Reef): she lies into the way she swims, kicks her
    //  feet, and every swim-up (JUMP) is one stroke of the arms: reach up and forward, then pull down; floating still she
    //  treads water with a slow scull and bobs. Nothing of this runs on land (A.swim is 0 and stays 0).
    A.swim += ((s.swim ? 1 : 0) - A.swim) * ease(dt, 5); if (A.swim < .003) A.swim = 0;
    if (s.swim && vy - A.prevVy > 3) A.strokeT = 0; A.strokeT += dt;
    if (A.swim) { A.kick += dtReal * (5 + 7 * clamp(speed / 4, 0, 1)); A.pitch += ((s.swim ? (clamp(speed / 4, 0, 1) * .62 - clamp(vy / 6, 0, 1) * .22) : 0) - A.pitch) * ease(dt, 4); } else A.pitch = 0; if (A.air < .003) A.air = 0;
    const up = clamp(vy / 8, 0, 1), fall = clamp(-vy / 8, 0, 1), apex = 1 - clamp(Math.abs(vy) / 5, 0, 1);
    A.stretch = A.air * ((up + fall * .6) * .07 - apex * .05) * calm;
    A.prevGround = s.grounded; A.prevVy = vy;
    if (kind === 'jelly' && A.run > .2) { const st = Math.floor(A.phase / Math.PI); if (st !== A.lastStep) { A.lastStep = st; A.squash.v -= 4.5 * A.run; } }
    else if (kind !== 'jelly' && onFoot) { const st = Math.floor(A.phase / Math.PI); if (st !== A.runStep) { A.runStep = st; if (A.fly > .2) A.squash.v -= 1.6 * A.fly * calm; } } // (animation pass 6) each landing of the run is a tiny squash
    // (animation pass) follow-through: the ears / antennae and the tail are springs already; here they are pushed by what
    //  the body does (a start, a stop, each footstep, a turn), so they arrive a moment after it. Kicks are bounded.
    { const vF2 = s.seated ? 0 : clamp((s.vx || 0) * (s.facing || 1), -8, 8), dv = clamp(vF2 - A.prevVF, -6, 6); A.prevVF = vF2;
      if (dv) { A.earS.v -= dv * .6 * calm; A.tailS.v -= dv * .5 * calm; }
      const st = Math.floor(A.phase / Math.PI); if (st !== A.stepN) { A.stepN = st; if (A.amp > .3) A.earS.v -= .9 * A.amp * calm; }
      if (!(r0 > 0)) A.tailS.v += clamp(A.turnS.v * dt, -1.5, 1.5) * 2.5 * calm; }
    // small idle fidgets (not with gentle movement on): an ear flick, a tail swish, a shift of weight, a double blink
    if (A.run < .05 && s.grounded && !s.seated && !A.act) { A.fidT -= dt; if (A.fidT < 0) { A.fidT = 2.2 + Math.random() * 3; if (calm === 1) { const f = Math.random() * 4 | 0; if (f === 0) A.earS.v += Math.random() < .5 ? 5 : -5; else if (f === 1) A.tailS.v += Math.random() < .5 ? 6 : -6; else if (f === 2) A.shiftTo = A.shiftTo ? 0 : Math.random() < .5 ? 1 : -1; else A.blink = Math.min(A.blink, .4); } } } else { A.fidT = 2.5; A.shiftTo = 0; }
    A.shift += (A.shiftTo - A.shift) * ease(dt, 2.5);
    // on a ride she eases into a sitting pose and out again
    A.sit += ((s.seated ? 1 : 0) - A.sit) * ease(dt, 7); if (A.sit < .003) A.sit = 0;
    // idle actions after standing still for a while
    if (A.run < .05 && s.grounded && !s.seated && !A.act) { A.idle += dt; if (A.idle > 4.5) { A.idle = 0; A.act = ({ pip: ['wave', 'look', 'hop'], sprout: ['wave', 'look', 'hop'], zuzu: ['twirl', 'look', 'hop'], jelly: ['jiggle', 'look', 'hop'] }[kind] || ['twirl', 'look', 'hop'])[Math.floor(Math.random() * 3)]; A.actT = 0; } } else if (A.run > .05 || !s.grounded) A.idle = 0;
    if (A.act) { A.actT += dt; if (A.actT > 1.6) A.act = null; }
    if (A.helloAct) { if (!A.act) A.helloAct = false; else if (speed > .3 || !s.grounded || s.seated || s.swim) { A.act = null; A.helloAct = false; } } // (animation pass 4) her buttons always come first: the wave back stops the moment she walks, jumps or gets on a ride
    if (A.act !== A.prevAct) { A.prevAct = A.act; if (A.poseT > .22) A.poseT = dt; } // (animation pass 4) an idle wave or jiggle blends in and out over a few frames (the arm used to jump up in one frame)
    const act = A.act, ak = A.actT;
    if (act === 'hop' && ak < .05) A.squash.v += 7;
    if (act === 'jiggle' && Math.floor(ak * 8) !== Math.floor((ak - dt) * 8)) A.squash.v += (Math.floor(ak * 8) % 2 ? 6 : -6);
    const sq = stepSpring(A.squash, 0, kind === 'jelly' ? 120 : 170, kind === 'jelly' ? 5 : 8, dt);
    const sy = (1 + sq * SQ) * (1 + A.stretch) * (1 + Math.sin(A.t * 2.2) * .007 * (1 - A.amp)), sx = (1 - sq * SQX) * (1 - A.stretch * .5); // (and a breath, when she stands)
    P.body.scale.set(Math.max(.5, sx), Math.max(.35, sy), Math.max(.5, sx));
    const r = A.react, hopY = r > 0 ? Math.sin((1 - r) * Math.PI) * .55 : 0, actHop = act === 'hop' ? Math.max(0, Math.sin(ak * 4)) * .35 : 0;
    // face the way you walk, but keep the face toward the camera
    // (animation pass) the turn-around is a soft start, a quick swing and a soft stop (no flip); after a happy spin she is
    //  already facing the right way, so she never unwinds the whole turn again
    const look = act === 'look' ? 0 : null, spinning = r > 0 || act === 'twirl', T = A.turnS;
    const target = look ?? ((s.facing || 1) * (A.run > .15 || !s.grounded ? 1.05 : .5)) + (r > 0 && kind !== 'jelly' ? (1 - r) * Math.PI * 2 : 0) + (act === 'twirl' ? ak / 1.6 * Math.PI * 2 : 0);
    if (!spinning) { if (T.x - target > Math.PI) T.x -= TAU; else if (T.x - target < -Math.PI) T.x += TAU; }
    A.turn = follow(T, target, spinning ? 30 : 16, dt); P.root.rotation.y = A.turn;
    // (animation pass) she leans into speeding up, leans back when she stops or turns round, and banks into the turn
    const vF = s.seated ? 0 : clamp((s.vx || 0) * (s.facing || 1), -8, 8); A.vS += (vF - A.vS) * ease(dt, 5);
    // (animation pass 2) on a ride she is pushed back as it speeds up and tips forward as it slows down, then settles
    A.rv += ((s.seated ? s.rideV || 0 : 0) - A.rv) * ease(dt, 2.5);
    // (animation pass 6) ON A RIDE SHE IS ALIVE (she used to sit like a statue): she looks about at what goes by, bobs with
    //  the bumps, her ears and tail blow back in the wind, and when it goes fast or drops she throws her arms up with a
    //  big open smile. Looks only, eased in and out with the sitting pose; gentle movement keeps it small.
    { const rvN = s.seated ? s.rideV || 0 : 0; A.rfast += (clamp((rvN - 2) / 6, 0, 1) - A.rfast) * ease(dt, 4);
      const y = s.y, vyR = s.seated && y === y && A.prevY === A.prevY && dtReal > 0 ? clamp((y - A.prevY) / dtReal, -20, 20) : 0; A.prevY = s.seated ? y : NaN; A.rvy += (vyR - A.rvy) * ease(dt, 6);
      if (rvN > 8.5 && A.rvPrev <= 8.5 && s.seated) A.wheeT = 1.5; A.rvPrev = rvN; A.wheeT = Math.max(0, A.wheeT - dt); /* (a cheer as it gets up to speed: the kart at full throttle) */
      const wh = s.seated && s.thrill && calm === 1 && (A.rvy < -3.5 || rvN > 11 || A.wheeT > 0) ? 1 : 0; A.whee += (wh - A.whee) * ease(dt, wh ? 7 : 2.5); if (A.whee < .003) A.whee = 0;
      if (s.seated) { A.rlT -= dt; if (A.rlT < 0) { A.rlT = 1.6 + Math.random() * 2.4; A.rlTo = A.rlTo ? 0 : Math.random() < .5 ? -.5 : .45; } const f = A.rfast * A.sit * calm * dt; A.earS.v -= 40 * f; A.tailS.v -= 30 * f; } else { A.rlTo = 0; A.rlT = .8; }
      A.rl += (A.rlTo - A.rl) * ease(dt, 5); }
    A.lean += ((s.seated ? clamp(((s.rideV || 0) - A.rv) * -.03, -.13, .13) * calm : clamp((vF - A.vS) * .035, -.16, .2) * calm + A.run * .04 + A.fly * .06 * calm) - A.lean) * ease(dt, 12);
    A.bank += ((spinning ? 0 : clamp(-T.v * .03, -.14, .14) * calm) - A.bank) * ease(dt, 14);
    const fl = A.flip > 0 ? 1 - A.flip : 0; P.body.rotation.y = A.flip > 0 ? fl * fl * (3 - 2 * fl) * TAU * (s.facing || 1) : 0;
    P.body.position.y = hopY + actHop + A.flyY + (A.sit ? Math.sin(A.t * 11) * .012 * A.rfast * A.sit * calm : 0) + (s.grounded && sq > 0 ? sq * .06 * calm : 0) + (A.swim ? Math.sin(A.t * 2.1) * .05 * A.swim * (1 - clamp(speed / 3, 0, 1)) : 0); P.body.rotation.x = A.lean + A.pitch; P.body.rotation.z = -Math.sin(A.gaitPh) * (kind === 'jelly' ? .08 : .03) * A.amp + A.bank + A.shift * .03 * (1 - A.amp) + (A.sit ? Math.sin(A.t * 1.7) * .03 * A.sit * (1 - A.rfast) * calm : 0);
    for (let i = 0; i < CL.length; i++) chPre(CL[i]);
    animateCharacter(kind, P, A, s, dt, { run: A.amp, phase: A.gaitPh, sq, r, act, ak, air: !s.grounded && !s.swim });
    if (A.whee > .3 && P.mouth) P.mouth.scale.setScalar(Math.max(P.mouth.scale.x, A.whee * .9)); // (wheee!)
    if (LEG0) { const upL = (.03 + .05 * A.fly) * A.amp * (A.sit ? 1 - A.sit : 1); PB.legL.position.y = LEG0[0] + Math.max(0, A.swUp) * upL; PB.legR.position.y = LEG0[1] + Math.max(0, -A.swUp) * upL; }
    { const k = A.poseT < .22 ? ease(dt, 20) : 1, leg = A.air * (up * .3 + fall * .22 - apex * .25) * calm - A.sit * SIT_LEGS, arm = A.air * ((apex + fall) * .25 - up * .3) * calm;
      // (animation pass 2) the swimming layer: a flutter kick, and the arm stroke (reach up and forward, pull down past the
      //  hips, glide back); treading water when she floats still
      let kick = 0, armX = 0, armOut = 0, headSw = 0; const W = A.swim;
      if (W) { const mv = clamp(speed / 4, 0, 1), p = A.strokeT / .6, St = p < .35 ? Math.sin(p / .35 * Math.PI / 2) : p < 1 ? 1 - 1.3 * (p - .35) / .65 : -.3 * Math.max(0, 1 - (p - 1) / .4);
        kick = Math.sin(A.kick) * (.22 + .2 * mv) * W; armX = -St * 1.5 * W; armOut = (St * .45 + Math.sin(A.t * 3) * .14 * (1 - mv)) * W; headSw = -A.pitch * .5; }
      // the head goes first: it turns toward where she is about to face, looks up as she rises, down as she falls, and nods on a landing
      A.headLead += ((spinning || act === 'look' ? 0 : clamp((target - T.x) * .3, -.4, .4) * calm) - A.headLead) * ease(dt, 18);
      chPost(C.headY, A.headLead - A.shift * .06 * (1 - A.amp) + A.rl * A.sit * (1 - A.whee), 1); chPost(C.headX, (A.air * (fall * .12 - up * .1) + clamp(-sq, 0, 1.2) * .1) * calm + headSw - A.sit * (A.whee * .12 + A.rfast * .05), 1);
      chPost(C.legLx, leg + kick + W * .15, k); chPost(C.legRx, leg - kick + W * .15, k); chPost(C.legLz, 0, k); chPost(C.legRz, 0, k); chPost(C.footL, W * .3, k); chPost(C.footR, W * .3, k); const wheeArm = A.whee * A.sit * (WHEE_UP + Math.sin(A.t * 10) * .12); chPost(C.armLz, arm + armOut + wheeArm, k); chPost(C.armRz, -arm - armOut - wheeArm, k); chPost(C.armLx, armX, k); chPost(C.armRx, armX, k); }
    A.react = Math.max(0, A.react - dt * 1.1);
  }
  return {
    kind, root: P.root, parts: P, update, anim: A, /* (animation pass) the live blend values, for the tests: __DDW3.G.anim */
    hello() { if (A.act || A.run >= .05) return false; A.act = kind === 'jelly' ? 'jiggle' : 'wave'; A.actT = 0; A.idle = 0; A.helloAct = true; return true; }, /* (animation pass 4) she waves back at a friend who says hello (only while she stands still) */
    tickle() { A.react = 1; A.act = null; A.helloAct = false; A.idle = 0; A.squash.v += kind === 'jelly' ? -16 : 8; },
    cheer() { A.squash.v += 8; A.react = Math.max(A.react, .6); },
  };
}

// ----------------------------------------------------------- FLUFFKIN
const fluffGeo = (() => {
  const g = new THREE.IcosahedronGeometry(.3, 4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const n = 1 + (Math.sin(v.x * 40) * Math.sin(v.y * 37) * Math.sin(v.z * 43)) * .06; v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
})();
export function makeFluff(color) {
  // build 14: a sculpted baby Fluffkin (round, fluffy, long ears) on a skeleton
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const k = plush(body, bipedSpec({ scale: .42, body: color, belly: '#fff6ee', headW: 1.1, ears: 'long', snout: 0, nose: '#ff6fae', tail: 'puff', bodyR: [.38, .36, .34], iris: '#7a3fd0', voxel: .035 }), { lid: color, iris: '#7a3fd0' });
  let t = Math.random() * 9;
  return {
    root, update(dt, mood = 'wait', facing = 0) {
      t += dt; const hop = Math.abs(Math.sin(t * (mood === 'follow' ? 9 : mood === 'sleep' ? 0 : 5))) * (mood === 'wait' ? .1 : mood === 'sleep' ? 0 : .22);
      body.position.y = hop; body.scale.set(1 + (mood === 'sleep' ? Math.sin(t * 2) * .03 : 0), 1 - hop * .3, 1);
      k.tick(dt, t, mood === 'follow');
      if (mood === 'sleep') k.eyes.forEach(e => setLids(e, 0, 0));
      k.B.earL.rotation.z = -.2 - Math.sin(t * 6) * .12; k.B.earR.rotation.z = .2 + Math.sin(t * 6) * .12;
      root.rotation.y += ((facing ? facing * .8 : Math.sin(t * .7) * .4) - root.rotation.y) * ease(dt, 6);
    },
  };
}
