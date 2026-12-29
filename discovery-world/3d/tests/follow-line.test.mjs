// The ONE line of friends who follow her (src/follow-line.js): nobody's place is inside anybody else's, whatever mix of
// pets, buddies, baby dinos, 🐾 pals and Fluffkins follows, and the line does not flip at every little turn.
// The same functions the game calls (friends.js, expansion.js, main.js), driven the way the game drives them; then the
// real creature steering (life.js) walks a crowd to its places. No browser.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { makeLife } from '../src/life.js';
import { followLine, ROOM, LANES2, LANES3, HER, GAP, GAP_AHEAD, BACK, BACK_R, TURN, TIGHT } from '../src/follow-line.js';

// what the three systems do each frame: say how long their friends are, then read everybody's place
const R = { pet: .82, dino: .9, biscuit: 1.25, pom: 1.15, twinkle: .85, pal: 1.05, unicorn: 1.9, fluff: .75 };
const lineUp = (agents, pals, fluffs) => {
  const groups = [agents, pals, fluffs], out = [];
  groups.forEach((g, gi) => { followLine.setCount(gi, g.length); g.forEach((k, i) => followLine.setRoom(gi, i, R[k])); });
  followLine.layout();
  groups.forEach((g, gi) => g.forEach((k, i) => out.push({ who: k, room: R[k], off: followLine.off(gi, i), lane: followLine.lane(gi, i) })));
  return out;
};
const fresh = () => { followLine.update(1000 + Math.random() * 1e6, 1); }; // (arriving somewhere else: nobody has a side yet; she faces right)
const PETS = ['pet', 'pet', 'pet', 'pet', 'pet', 'biscuit', 'pom', 'twinkle', 'dino', 'dino', 'dino'];
const MIXES = [];
for (const a of [0, 1, 2, 3, 5, 8, 11]) for (const p of [[], ['pal'], ['unicorn', 'pal'], ['pal', 'unicorn', 'pal', 'pal']]) for (const f of [0, 1, 3, 6]) MIXES.push([PETS.slice(0, a), p, Array(f).fill('fluff')]);

test('every mix of followers: nobody stands where she is, nobody in anybody else, big friends keep their length', () => {
  for (const [a, p, f] of MIXES) { fresh(); const L = lineUp(a, p, f), tag = `(${a.length} + ${p.length} + ${f.length})`;
    for (let i = 0; i < L.length; i++) { const A = L[i];
      // clear of HER along the path, which is also clear of her on the screen (the camera looks straight across the path)
      assert.ok(Math.abs(A.off) - A.room / 2 >= HER + GAP - 1e-6 || followLine.pack < 1 && Math.abs(A.off) - A.room * followLine.pack / 2 >= HER + GAP - 1e-6, `a ${A.who} reaches into her ${tag}: ${A.off.toFixed(2)}`);
      assert.ok(A.lane >= .6 && A.lane <= 2.2, 'a lane at ' + A.lane);
      for (let j = 0; j < i; j++) { const B = L[j], d = Math.hypot(A.off - B.off, A.lane - B.lane); assert.ok(d >= .78, `a ${A.who} and a ${B.who} are only ${d.toFixed(2)} m apart ${tag}`);
        if (A.lane === B.lane) assert.ok(Math.abs(A.off - B.off) >= (A.room + B.room) / 2 * Math.min(1, followLine.pack * 2.9) - 1e-6, `two friends in one lane overlap ${tag}`); }
      if (A.who === 'unicorn') for (const B of L) if (B !== A && Math.sign(B.off) === Math.sign(A.off)) assert.ok(Math.abs(A.off - B.off) >= .7, 'somebody stands in the unicorn ' + tag);
    }
  }
});

test('behind her the friends stay on the piece of path that shows beside the arrow pad; the rest go ahead of her', () => {
  for (const [a, p, f] of MIXES) { fresh(); const L = lineUp(a, p, f), behind = L.filter(q => q.off < 0), ahead = L.filter(q => q.off > 0);
    for (const q of behind.slice(1)) assert.ok(-q.off <= HER + GAP + BACK + .01, `a ${q.who} trails ${(-q.off).toFixed(1)} m behind her, under the pad`);
    L.forEach((q, i) => assert.ok(Math.abs(q.off) < (i < a.length ? 7 : 9.5), `a ${q.who} is ${Math.abs(q.off).toFixed(1)} m from her (the picture shows about 9 m ahead of her)`));
    if (L.length) assert.ok(behind.length >= 1, 'somebody always follows behind her');
    if (ahead.length) assert.ok(followLine.pack <= TIGHT + .01, 'friends go ahead only when the ones behind have closed up as far as they may');
    assert.equal(followLine.ahead, ahead.length); }
  fresh(); lineUp(['pet', 'biscuit'], [], []); assert.equal(followLine.pack, 1); assert.equal(followLine.lanes, LANES2);
  fresh(); assert.ok(lineUp(['pet', 'pet', 'biscuit'], ['pal'], ['fluff']).every(q => q.off < 0), 'five friends all walk behind her');
  fresh(); lineUp(PETS, ['pal', 'unicorn', 'pal', 'pal'], Array(6).fill('fluff')); assert.equal(followLine.lanes, LANES3);
});

test('a real turn moves only the friends who must change sides; a wiggle moves nobody', () => {
  followLine.update(500, 1); const groups = [PETS, ['pal', 'unicorn', 'pal', 'pal'], Array(3).fill('fluff')];
  const before = lineUp(...groups).map(q => q.off); assert.ok(before.some(o => o > 0) && before.some(o => o < 0));
  let x = 500; for (let i = 0; i < 20; i++) { x += i % 2 ? .4 : -.4; followLine.update(x, i % 2 ? 1 : -1); const now = lineUp(...groups).map(q => q.off); assert.deepEqual(now, before, 'a wiggle moved somebody'); }
  for (let i = 0; i < 60; i++) { x -= .1; followLine.update(x, -1); } assert.equal(followLine.side, -1);
  const after = lineUp(...groups).map(q => q.off), crossed = after.filter((o, i) => Math.sign(o) !== Math.sign(before[i])).length;
  assert.ok(after.filter(o => o > 0).length >= 1, 'after the turn somebody is behind her (to her right)');
  assert.ok(crossed <= before.length / 2, crossed + ' of ' + before.length + ' friends had to change sides');
  // a small crowd all follows behind, so after a real turn all of it comes round
  followLine.update(9000, 1); const small = [['pet', 'pet'], ['pal'], []]; assert.ok(lineUp(...small).every(q => q.off < 0));
  // ...one at a time, one more for every PEEL metres she walks on, not all at once through each other
  x = 9000; let seen = 0; for (let i = 0; i < 60; i++) { x -= .1; followLine.update(x, -1); const round = lineUp(...small).filter(q => q.off > 0).length; assert.ok(round - seen <= 1, 'two friends came round in one step'); seen = round; }
  assert.equal(seen, 3, 'after 6 m everybody is behind her again');
});

test('the line swaps sides only after she has really walked the other way', () => {
  followLine.update(100, 1); followLine.update(100.1, 1); assert.equal(followLine.side, 1);
  let x = 100.1; for (let i = 0; i < 20; i++) { x += i % 2 ? .3 : -.3; followLine.update(x, i % 2 ? 1 : -1); assert.equal(followLine.side, 1, 'a wiggle flipped the line'); } // wiggling on the spot
  for (let i = 0; i < 40 && followLine.side === 1; i++) { x -= .1; followLine.update(x, -1); }
  assert.equal(followLine.side, -1); assert.ok(100.1 - x >= TURN - .41 && 100.1 - x < TURN + .5, 'it swapped after about TURN metres, at ' + (100.1 - x).toFixed(2));
  followLine.update(x + 300, 1); assert.equal(followLine.side, 1, 'arriving somewhere else starts fresh');
});

test('the real steering (life.js) brings a big crowd to its places without two friends standing in one spot or in her', () => {
  const life = makeLife({ camera: { position: new THREE.Vector3(0, 3, 12) } }), P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, facing: 1, grounded: true };
  const spec = { biscuit: 'dog', pom: 'lamb', twinkle: 'fairy' };
  const A = PETS.map((k, i) => { const root = new THREE.Group(); root.position.set(-1.2 - i * .6, 0, .7); const a = life.add({ root, species: spec[k] || 'pet', baseY: 0 }); life.setFollower(a, true, i); return a; });
  const trail = [0, 0, 0], ctx = { jumped: false, playerStill: 0, walk: 0, trailAt: () => trail, armBusy: () => false };
  followLine.setCount(1, 0); followLine.setCount(2, 0); followLine.update(-500, 1);
  let inHer = 0, frames = 0;
  const frame = (dt, t) => { followLine.update(P.x, P.facing); followLine.layout(); followLine.setCount(0, A.length); A.forEach((a, i) => { followLine.setRoom(0, i, R[PETS[i]]); a.slot = i; a.lineOff = followLine.off(0, i); a.lineLane = followLine.lane(0, i); }); ctx.walk = P.vx; trail[0] = P.x; life.update(dt, t, P, ctx);
    frames++; if (A.some(a => Math.hypot(a.x - P.x, a.z - P.z) < .5)) inHer++; };
  let t = 0; const run = (secs, vx) => { for (let i = 0; i < secs * 60; i++) { P.vx = vx; P.x += vx / 60; if (vx) P.facing = Math.sign(vx); t += 1 / 60; frame(1 / 60, t); } };
  const closest = () => { let m = 9; for (let i = 0; i < A.length; i++) for (let j = 0; j < i; j++) m = Math.min(m, Math.hypot(A[i].x - A[j].x, A[i].z - A[j].z)); return m; };
  run(6, 6);
  // still running: everybody keeps pace at their place (they used to fall 2-3 m behind and bunch up)
  for (const a of A) assert.ok(Math.abs((a.x - P.x) - a.lineOff) < .5, `while she runs a follower is at ${(a.x - P.x).toFixed(1)} m from her, its place is ${a.lineOff.toFixed(1)}`);
  assert.ok(closest() > .7, 'running: the closest two are ' + closest().toFixed(2) + ' m apart');
  assert.ok(A.every(a => Math.abs(P.x - a.x) < 8), 'everybody is within 8 m of her while she runs');
  run(4, 0);
  assert.ok(closest() > .7, 'standing after a walk: the closest two are ' + closest().toFixed(2) + ' m apart');
  for (const a of A) assert.ok(Math.hypot(a.x - P.x, a.z - P.z) > .9, 'a follower stands on her');
  // wiggling left and right on the spot: nobody ends up inside her (in the page 87% of such frames had somebody in her)
  inHer = 0; frames = 0; for (let i = 0; i < 12; i++) run(.25, i % 2 ? 6 : -6);
  assert.equal(inHer, 0, `wiggling: somebody was inside her in ${inHer} of ${frames} frames`); assert.ok(closest() > .7, 'wiggling: ' + closest().toFixed(2));
  run(5, -4); run(4, 0);
  assert.ok(closest() > .7, 'after walking back: ' + closest().toFixed(2) + ' m');
  assert.ok(A.some(a => a.x > P.x + HER), 'after walking left somebody follows behind her (to her right)');
  for (const a of A) assert.ok(Math.hypot(a.x - P.x, a.z - P.z) > .9, 'a follower stands on her after the turn');
});
