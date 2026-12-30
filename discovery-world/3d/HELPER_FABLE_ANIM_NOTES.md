# Animation, game-wide (branch helper/fable-anim): survey, ranking and slices

For the main session. The player is a five-year-old girl; the family asked for animation that improves in a MAJOR way she
can clearly see: lively, expressive, cute and gentle; friends that notice her, wave, blink, giggle, dance and react when
touched; bouncy squash and stretch; a satisfying answer to every tap; nothing jerky, frightening or dizzying; and no
animation may delay or fight her buttons. Everything measured here is desktop (node, or software rendering), never iPhone.

The earlier animation passes (builds 285-296, `HELPER_ANIM_NOTES.md`) covered her own friend: walk, turn, jump, landing,
blink, sitting, swimming, the boat and the rocket. This pass starts from everything else.

## How the survey was made
- **Frame by frame, without a browser:** `tests/animation-life.test.mjs` and `tests/skydive-steer.test.mjs` run the real
  animation code in node at 60 and at 10 frames a second and record every frame. This is where the jumps below were found.
- **Reading every per-frame animation** in `life.js`, `planet-life.js`, `critterkit.js`, `friends.js`, `characters.js`,
  `creatures.js`, the tap code in `main.js` and the district animals in `expansion.js`.
- **Pictures:** frame-stepped sequences (30 steps a second, `scratchpad/h-fable-anim/survey.cjs`) of home, the Painter Bunny,
  the Balloon Bear, the Pink Chalk Friend, her own friend and a tapped thing, before and after. *They were still waiting
  in the shared browser queue when this was written (see "State" below), so the ranking rests on the first two for now.*

## What was found (the evidence), ranked by what she would notice against what it costs
| # | What | Evidence | Cost | State |
|---|---|---|---|---|
| 1 | **Tapping things gives almost nothing back.** Every tapped thing swelled by 10 % for 0.32 s; hard to see on a phone. A merged shape drawn far from its origin swelled away from the origin instead of in place. | `main.js` `bounceObj` | only while something boings | slice 1 |
| 2 | **Friends do not notice her arriving.** An Earth friend's arm jumped straight up (0.2 to 1.8 rad in one frame) and waved without stopping for as long as she stood near; a planet friend gave a wiggle that began part-way into a bounce. | `friends.js` line 333 (before), node frames | a few `exp` per near friend | slice 1 |
| 3 | **Tap reactions jump.** A planet friend's tap bounce ended with a 0.10 m drop in one frame; the bouncers (Boing, Shroomy, the teal drawing) switched height 0.25 m to 1.6 m and speed in one frame, at the start and the end; twirls stopped part-way round and snapped back; a 1.2 s trick on Earth began part-way into a bounce. | node frames (`animation-life.test.mjs` failed on each of these before the fix) | none | slice 1 |
| 4 | **Faces are on / off.** Critter and pet eyelids were shut or open with nothing between, the smile and squint switched in a frame, the tail changed speed in one frame (so it skipped), ear flicks were a step. The sleepy owl's eyes snapped open. | `critterkit.js` `tick` (before) | less than before (no per-frame arrays) | slice 1 |
| 5 | **Resting friends stand frozen or sway on one slow sine.** | `life.js`, `planet-life.js` (before) | a timer per friend | slice 1 |
| 6 | **The toy animals of the districts slide.** Piglets, beach crabs, penguins, cows, chicks, the "pal at home" animals move on a sine with no steps; piglets and the fox flip to face the other way in one frame; their tap hops and dances start and stop at any height. | `expansion.js` (pigs line 1162, crabs 871, penguins 1116, `palAtHome` 783) | none expected (same work, eased) | next (slice 2) |
| 7 | **Other players in Play Together and the pets that follow her** use the same code as 2-5, so they gain from slice 1; a look at them in a room is still to do. | reading | | to check |
| 8 | **Her own friend's idle and reactions:** an idle wave used to jump the arm up in one frame (fixed in slice 1 through the pose blend); more could be done: looking at the friend she stands beside, a happy wiggle when she collects a gem, dancing near music. | `creatures.js` | small | later |
| 9 | **Scenery that moves** (flags, kites, boats, fountains, bushes that rustle when tapped): mostly smooth sines already; some tap reactions switch on and off (fountain jets ease already; bushes use a linear fade). To be judged from pictures. | reading | | later |
| 10 | **Camera:** follows with exact easing already (`main.js` 1257-1266); nothing jerky found by reading. To be judged from pictures of a turn-around and a landing. | reading | | later |

## Slice 0 (separate, done): the sky-dive steering fix
Branch `fable-anim-skydive` (2 commits on build 299). See `scratchpad/ready/fable-anim-skydive.md`.

## Slice 1: friends that notice her, and a boing for every tap
What changes for her:
- **Walking up to a friend:** it does a happy double hop (a little crouch, up, a soft landing, a smaller hop), turns to
  her, and waves hello: the arm swings up, waves three or four times and comes back down by itself. If she stops beside it,
  her own friend waves back (Jelly jiggles). Nothing happens to her controls: the wave back only starts when she is
  already standing still, and walking on is never held up.
- **Tapping a friend:** three bounces that start from the ground, squash softly on each landing, stretch in the air and
  fade out; a planet friend's twirl speeds up, goes round whole turns and slows to a stop facing the way it began; the
  bouncers leap 1.6 m at once from wherever they are and land before their little bounce goes on.
- **Left alone:** quick glances that hold, a curious head tilt now and then, a look up at the sky; planet friends face
  the front and glance to the sides instead of standing frozen.
- **Faces:** lids close and open over a few frames, a double blink now and then, the smile eases in, the tail wags
  faster and wider when excited without skipping, ears flick out and back; the sleepy owl opens its eyes slowly.
- **Tapping anything:** it squashes down (to 85 %), springs up taller (108 %), wobbles and comes to rest in 0.6 s,
  about the middle of its own base. Big things wobble less. A second tap starts it again.

Per frame: nothing new for friends further than the existing distance limits (Earth friends beyond 48 m and planet
friends beyond 45 m are not animated at all, as before). The critter tick makes no arrays any more (it made four per
critter per frame). A boing costs a few multiplies while it lasts (0.6 s) and nothing otherwise.

## State when this was written (2026-12-29, 05:40 UTC)
- Code for slice 1 is committed and passes `node --test tests/*.test.mjs` (227 pass, 0 fail), including the three existing
  bounce checks in `chalk-friends`, `craft-friends` and `craft-fantasy` (unchanged).
- **Nothing of slice 1 has been seen or measured in a browser yet.** The shared queue has had 13 to 17 exclusive jobs
  waiting since 04:35 and no shared job of mine has had a slot. Queued and still waiting: the pictures (before and
  after), `tests/animation-friends.cjs`, and `compare.cjs moon` and `artplaza` in both orders, twice.
  Slice 1 is NOT ready to ship until those are in; `scratchpad/ready/fable-anim.md` says so.

## State on 2026-12-30, 02:30 UTC
- Slice 1 (friends that notice her, wave and wave back, tap bounces, the jelly boing, free-hand waves) is accepted and
  seen in pictures; the earlier note above that nothing had been seen in a browser no longer holds.
- Slice 3 (this branch, pass 6): her own friend's run has a push and a little leap in every step (the feet slid over
  about three quarters of the ground before; 18-33% now by tests/animation-run.test.mjs), the swinging foot lifts; on
  rides she looks about, bobs, her ears blow back and she cheers with both arms as a ride gets up to speed or drops.
  Pictures before/after and speed numbers: scratchpad/ready/fable-anim-2.md.
- Slice 2 (district toy animals take steps and turn round: src/palwalk.js) is written and unit-tested on branch
  helper/fable-anim (3 commits on build 299 + slice 1), pictures taken for pigs, crabs and penguins; not yet rebased
  onto the current build and not handed over.
- Next in the ranking: slice 2 hand-over; Play Together check of the new run; coaster/wheel/carousel seat pictures with
  hats; scenery that moves; camera feel.

## State on 2026-12-30, 11:00 UTC (branch fable-anim-4, on build 306)
- Her steps ran ahead of the ground on fast or uneven screens: her animation got at least 1/60 s for every picture, also
  for pictures without a physics step. It now gets the real picture time (in build 306). Friends (friends.js, life.js) move
  in the physics steps and never had this; a check of a friend's speed must use the friend's own clock (`who.t`).
- Slice 1's cost: nothing is animated for Earth friends more than 48 m from the camera. Script time per frame is now lower
  than before the waving slice (desktop, node numbers in the hand-over); draw calls and triangles are the same.
- Slice 2 (row 6 above) is carried over: `src/palwalk.js`. Beside her at a run the steps are capped at about five a second.
- The Ferris wheel's car: she is 78% of her size in it, so ears and hats stay under the roof.
- Next: scenery that moves; camera feel; look at the coaster seat from close by and the sky whale's cushions (they hide a
  small friend); Play Together check of the run.
