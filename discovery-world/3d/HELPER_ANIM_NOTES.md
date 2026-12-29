# Animation pass (branch helper/anim, on 24de5d0): notes for the main session

Looks only: no physics, speed, jump height or collision value is changed. (2026-12-22) Now seen and checked in the
browser (desktop, software rendering), see "Browser check" at the end. Checked only with `node --check`, `node build.mjs`
(builds) and `node --test tests/*.test.mjs` (136 pass, 6 fail: the known space-lifecycle / story-friends failures of
this base). `index.html` / `version.json` are not committed and `GAME_BUILD` is unchanged: rebuild before testing.

## Commits
| Commit | What changes |
|---|---|
| `2502e57` | `creatures.js` `makeCreature().update`: frame-rate-independent helpers (`ease`, `follow` = exact critically damped follower, sub-stepped `stepSpring`). Walk blend `A.amp` (stride length) eases with sqrt(speed), step rate also sqrt(speed), so stride x rate follows the ground covered (~1.9 rad of step cycle per metre at full speed). The turn-around is `follow(A.turnS)` (soft start, swing, soft stop; wraps after a happy spin instead of unwinding). Lean (`A.lean`, on acceleration / braking, from a smoothed forward speed `A.vS`) and bank (`A.bank`, from turn speed). `main.js` `setCreature`: `G.anim = creature.anim`; the `creature.update` call now also passes `calm: world.comfort?.calm` and `jumps`. |
| `b962669` | Jump: take-off crouch (squash already on as she leaves) then stretch, `A.air` blend, `A.stretch` (stretched rising, tucked at the apex, reaching down falling), landing squash sized by the fall with a recovery bounce, double-jump whole-body spin `A.flip` (on `P.body.rotation.y`; none with gentle movement). Legs / arms / head blend over a pose change through the `ch`/`chPre`/`chPost` channel layer (a thin layer over `animateCharacter`'s bone writes; restores raw values so undriven bones never drift). |
| `329b197` | Follow-through: ear / antenna and tail springs get bounded kicks from starts, stops, each footstep and turns. Head lead (`A.headLead`: turns toward the coming facing, looks up rising / down falling, nods on landing). `characters.js` `animateCharacter`: blinks close and open over a few frames (`lid`), sometimes a double blink. Breathing on the body scale when standing. Idle fidgets (ear flick, tail swish, weight shift `A.shift`, double blink; off with gentle movement). Eased sitting on rides `A.sit` (legs forward by `SIT_LEGS = .45`). |
| `a70fc69` | `characters.js` + `creatures.js` `stepSpring`: frames longer than 34 ms are cut into up to 8 sub-steps (and NaN resets), so springs cannot blow up at 1-2 fps. The creature's animation dt is clamped to 0.1 s so a squash / turn is still visible on slow frames. |
| `c7973ff` | `life.js`: all `Math.min(1, dt*k)` smoothing -> `ease(dt,k)`; turns slow into the new heading (never faster than before); the hop-landing squash swells in and out instead of appearing in one frame. `planet-life.js` `animate`: hop fades in/out with `U.mv` (no drop to the ground in one frame), roll by dt; `populate` yaw smoothing exact for any dt. `creatures.js` `makeFluff`: eased yaw. |
| `b874151` (review) | Step cycle advances with the real frame time (up to 0.25 s, like the physics) so feet keep up on slow frames (no sliding). Double-jump spin only on her own second JUMP (jumps 1 -> 2): bounce pads that set `jumps = 2` directly (Moon pad, Saturn launcher in `planets.js`) no longer spin her. Rolling pets: no fixed first-frame kick. Adds `tests/animation-smooth.cjs`. |

## Test hook
`__DDW3.G.anim` is the live animation state of her friend (`creature.anim`, replaced on a friend change): `amp` (walk
blend 0..1), `run` (= amp^2), `phase`, `turn`, `turnS.{x,v}`, `air`, `squash.{x,v}`, `stretch`, `lean`, `bank`, `flip`,
`sit`, `earS`, `ear2`, `tailS`, `headLead`, `shift`, `vS`. Body height scale: `__DDW3.bodyScaleY()`.
`tests/animation-smooth.cjs` (real keys: ArrowRight / ArrowLeft / Space; waits on conditions, records per frame inside
the page) is written but has NEVER been run: expect to tune the spot finder (it looks for a clear flat stretch of the
home world at x 40..130) and possibly thresholds. Run: `NODE_PATH=$(npm root -g) node tests/animation-smooth.cjs`.

## Look at in the browser (none of this has been seen)
- Walk start / stop and the turn-around (◀ after ▶): smooth swing, small bank, no foot sliding at walk and full speed.
- A jump and a double jump: crouch, stretch, apex tuck, landing squash with one small bounce; the spin reads well and
  ends on landing; Moon bounce pad no longer spins her. With ⚙️ gentle movement: no spin, smaller lean / squash.
- Rides: the sitting pose (`SIT_LEGS = .45`, leg bones' x rotation, negative = forward is assumed from the air pose)
  — check legs do not poke through seats on the train, kart, whale, coaster; tweak or set 0 if they do.
- The head lead and weight shift with each friend (pip, zuzu, jelly, sprout and the new friends): the channel layer
  covers `legL/R` x,z, `footL/R` x, `armL/R` z, `head` x,y when those bones exist.
- Dress-up spin (`G.dressSpin`) and the space float (`G.deepFace`) still override the root turn after `update`.
- Pets (`life.js` agents, planet pets): turns ease in, hop landings, start / stop of hopping pets.
- Run the speed comparison (desktop, software rendering) before shipping, as the rules ask.

## Per-frame cost added
Player friend only: about 20 `Math.exp`, 10 bone channels (a compare and two writes each), a handful of clamps; on
slow frames (> 34 ms) each spring does up to 8 sub-steps (4 springs). No allocations per frame added (the channel
objects are made once in `makeCreature`; the pre-existing idle-action list literal still allocates once per idle act).
Pets / agents: a few `Math.exp` each instead of `Math.min`. Expected well under 0.05 ms per frame; not measured.

## Browser check (2026-12-22, rebased on build 285)
- `tests/animation-smooth.cjs` (&norender): 27/27 after one fix. The double-jump spin never started: JUMP runs in the
  key handler, so two taps between two frames (always at 1-2 fps, sometimes on a phone) took `jumps` 0 -> 2 with no
  frame at 1. Now `jump()` counts her own second JUMP in `P.djN` and the creature spins when that count changes
  (bounce pads still do not spin her).
- Frame-stepped screenshots (the page clock moves 1/30 s per frame and is held while each picture is taken; script
  `scratchpad/h-anim/shots-anim.cjs`): walk start, full walk, turn-around, stop, blink, jump (stretch 1.13, apex tuck
  0.93, landing squash 0.885, one bounce 1.03), double jump with the spin, gentle movement (no spin, lean <= .06),
  Jelly / Zuzu / Cosmo walking, turning and double-jumping, the kart and the train (sitting: legs stay inside the car;
  `SIT_LEGS = .45` kept). Nothing looked broken, jittery or overdone; Jelly stretches most (to 1.39 tall rising),
  which suits a jelly.
- Pets (life.js): per-frame heading change of the home dog at most 0.25 rad (0.35 on the base build).
