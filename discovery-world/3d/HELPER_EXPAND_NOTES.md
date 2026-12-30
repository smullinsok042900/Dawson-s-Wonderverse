# helper/expand: new activities for the thin island stretches

Each activity is its own commit on `helper/expand`, so each can be measured and accepted on its own (the first commit
also adds the shared helper `src/expansion-next.js`: `bake()` and `movers()`; the later ones need it). From the fourth
commit on, every activity's state is also kept in the module-level test hook `HOOKS` exported by `expansion-next.js`
(`HOOKS.junglePuddles`, `HOOKS.conchWave`, `HOOKS.tidePools`, `HOOKS.dominoes`, ...: the same objects as on `G`).

How they are drawn (all three): the still parts go into the area's existing shiny batch (no extra draw call); everything
that moves is ONE "movers" mesh in the shared flat `glowMat()` with the light baked into its vertex colours (like
Neptune's Diamond Rain). Each moving piece is moved by rewriting only its own corners, and only while it moves; a hidden
piece is folded to a point and the mesh is hidden when nothing is shown. **No new materials, no new shader programs;
+1 draw call per activity, only while something is out.** Invisible hit boxes (not drawn) take the taps.
Nothing was run in a browser here (per the helper rules); the `.cjs` tests are written, not run. The module was checked
in node with a fake kit (state machine, discoveries, re-play). `node build.mjs` succeeds; `node --test tests/*.test.mjs`:
136 pass, 6 fail, the same 6 (`space-lifecycle`, `document.getElementById`) that fail on the base commit.

## 1. Jungle Island: the Rain Stick and the Puddle Splash
- **Where:** jungle landing, world x = jungle X + 80 … + 100 (rain stick at X + 90, z −2.3; puddles in her lane at
  X + 80, 84.5, 89, 93.5, 98; flowers behind them at z −1.7). The stretch after the vine swings was empty jungle floor.
- **What:** the 🐾 (🌧️) by the rain stick, or a tap on it, turns the stick over with a rattling "shhh" of pebbles; a small
  rain cloud gathers and it rains (sparkle drops); five puddles fill in her lane. Walking (or jumping) into a puddle
  splashes it (splash noise, a rising plink, a frog's ribbit, blue drops; bigger after a jump) and opens the flower
  beside it. All five: a small rainbow, a chime and the spoken fact (rainforests get rain almost every day).
  Discoveries `junglerain`, `junglepuddles`. Shake again for more rain (the flowers close and wait). No timer: puddles
  stay until she splashes them.
- **Files:** `src/expansion-next.js` `junglePuddles(k, props, X)`; one call at the end of `jungleLanding` in
  `src/jungle.js`. Test hook `G.junglePuddles` (`sx, xs, rain, rains, splashed, done, raining, puddles(), flowers(), mesh`).
- **Cost:** stand and stems in the landing's existing `props` batch (+~1,100 triangles, 0 draw calls); movers mesh
  ~3,700 triangles, 1 draw call while anything is shown (it stays shown once the flowers have opened). Per frame, only
  while something moves, within 40 m.
- **Test:** `tests/jungle-puddles.cjs`.
- **Measure:** `node tests/perf/compare.cjs jungle old.html new.html`, spot **92** (added to `PLANET.jungle`).

## 2. Turtle Beach: the Conch Shell Wave
- **Where:** Turtle Beach area 2, world x = turtle X + 170 … + 190 (conch on a driftwood stand at X + 180, z −2.4;
  treasures land in her lane at X + 170, 174.5, 179, 183.5, 188). The big turtle swims out at sea; the sand along her
  lane after the turtle's 🐾 (X + 120) was empty.
- **What:** the 🐾 (🐚) by the conch, or a tap, blows it like a horn (a low "toooo-oot", the shell wobbles); a foamy wave
  rolls up the beach to her feet with a roar, splashes, and slides back, leaving five sea treasures on the sand (pink
  scallop, spiral shell, starfish, sand dollar, green sea glass). Walking over one picks it up (sparkle, its own rising
  note). All five: chime and the spoken fact (waves wash shells up; every shell was once a little sea animal's home).
  Discoveries `turtleconch`, `turtleseatreasures`. While treasures are out the conch just toots and the voice says to
  pick them up; afterwards it calls another wave. No timer.
- **Files:** `src/expansion-next.js` `conchWave(k, b)`; one call in `turtleRide` in `src/islands2.js` (before the
  area's batch is meshed). Test hook `G.conchWave` (`cx, xs, blow, waves, got, phase, items(), mesh`).
- **Cost:** driftwood stand in the area's existing shiny batch (+108 triangles, 0 draw calls); movers mesh ~1,700
  triangles, 1 draw call (the conch is always shown). Corners rewritten only while the conch, wave or a treasure moves.
- **Test:** `tests/turtle-conch-wave.cjs`.
- **Measure:** `node tests/perf/compare.cjs turtle old.html new.html`, spot **180** (added to `PLANET.turtle`).

## 3. Treasure Cove: the Tide Pool Peek
- **Where:** Treasure Cove area 3, world x = cove X + 288, 296, 304 (three rock pools at z −2.4, beside the lane).
  Past the lookout rock (X + 278) the cove was empty sand up to the boat sign (X + 320).
- **What:** the 🐾 by a pool (🦀 / 🐙 / 🐠), or a tap on it, peeks in (a splash of bubbles) and its friend comes up: a
  CRAB that scuttles sideways clacking its claws (clicks), an OCTOPUS that turns from purple to orange and back and puffs
  an ink cloud (a bloop), a CLOWNFISH that swims round and round out of its opening sea anemone (bubble plinks). Each says
  one fact about itself, then goes back in by itself. Meeting all three: chime, sparkles and the tide-pool fact.
  Discoveries `tidepool_crab`, `tidepool_octopus`, `tidepool_clownfish`, `covetidepools` (the finale can come again after
  a new round of all three). Peek again any time.
- **Files:** `src/expansion-next.js` `tidePoolPeek(k, b)`; one call in `tidepools` in `src/islands2.js` (before the
  area's batch is meshed). Test hook `G.tidePools` (`xs, peek(i), pools(), seen, rounds, mesh`).
- **Cost:** rocks and water in the area's existing shiny batch (+~1,800 triangles, 0 draw calls); movers mesh ~2,300
  triangles, 1 draw call (the anemone is always shown). Corners rewritten only while a friend is showing.
- **Test:** `tests/cove-tidepools.cjs`.
- **Measure:** `node tests/perf/compare.cjs cove old.html new.html`, spot **296** (added to `PLANET.cove`).

## 4. Giant Toy Universe: the Giant Dominoes
- **Where:** toy world area 3, world x = toy X + 248 … + 266 (twelve dominoes 1.3 m apart from X + 248 at z −1.2, a
  bell at X + 265.8; the 🐾 at X + 246.8). The wooden coaster runs behind (z −2.6); her lane under it was empty
  between the coaster's start (🐾 at X + 226) and the spinning top (X + 298); the wind-up mouse lives at X + 290.
- **What:** the 🐾 (👉) by the first domino, or a tap, pushes it: each falls onto the next (clack, a rising note, faster
  and faster, about 2.5 s for the row) and the last one rings the bell (DING, confetti, the chain-reaction fact). Then the
  🐾 (🔄) stands them all back up one after another (rising notes) for another push. Discoveries `toydominopush`,
  `toydominoes`. No timer, nothing to lose.
- **Files:** `src/expansion-next.js` `toyDominoes(k, b)`; one call in `coaster()` in `src/toy.js`. Test hooks
  `G.dominoes` and `HOOKS.dominoes` (`x0, bx, ds, push, phase, pushes, rings, fallen(), mesh`).
- **Cost:** mat and bell post in the area's existing shiny batch (+72 triangles, 0 draw calls); movers mesh ~1,200
  triangles (12 dominoes with pips + the bell), 1 draw call. Corners rewritten only while they fall, rise or the bell swings.
- **Test:** `tests/toy-dominoes.cjs`.
- **Measure:** `node tests/perf/compare.cjs toy old.html new.html`, spot **255** (added to `PLANET.toy`).

## 5. Squishy Jelly World: the Rainbow Jelly Mould
- **Where:** jelly world area 2, world x = jelly X + 196 … + 208 (a table at z −2.2 with the plate at X + 202, the 🐾 at
  X + 202). Past the jelly slide (ends X + 187) and the gummy bear (X + 180) the path was empty up to the trampolines.
- **What:** each 🐾 (🍮), or a tap, pours one layer: the jug lifts, tips and pours a coloured stream, and a fluted layer of
  jelly rises in the mould (a little wobble and boing after each). Three layers and a cherry pops on top: chime and the
  jelly fact (mostly water held in a tiny net). A JUMP next to it makes it wibble-wobble. The 🐾 (😋) then eats it
  (slurp, slurp, slurp) and she can make another one, in new colours. Discoveries `jellypour`, `jellymould`,
  `jellywobble`, `jellyslurp`.
- **Files:** `src/expansion-next.js` `jellyMould(k, b)`; one call in `bridge()` in `src/jelly.js`. Test hooks
  `G.jellyMould` and `HOOKS.jellyMould` (`J, go, layers, busy, pours, rounds, wobbling, lay, cherry, mesh`).
- **Cost:** table and plate in the area's existing shiny batch (+88 triangles, 0 draw calls); movers mesh ~1,700
  triangles, 1 draw call (the jug is always shown). Colours change through the movers' own colour buffer, no new paint.
- **Test:** `tests/jelly-mould.cjs`.
- **Measure:** `node tests/perf/compare.cjs jelly old.html new.html`, spot **202** (added to `PLANET.jelly`).

## 6. Wacky Gravity World: the Gravity Drop Towers
- **Where:** wacky landing, world x = wacky X + 82, 90, 98 (three see-through towers at z −2.2, 6 m tall, a Moon, an
  Earth and a Jupiter on top). After the slide down from the sky platform (ends X + 73) the meadow was empty up to the
  boat sign (X + 112). Outside every gravity zone; 8 m from the third alien (X + 74).
- **What:** the 🐾 by a tower (🌙 / 🌍 / 🪐), or a tap, lets go a heavy bowling ball and a light tennis ball. They fall
  with that planet's real pull (from 5.4 m: about 2.5 s on the Moon, 1 s on Earth, 0.65 s on Jupiter; a falling whistle),
  land together with a thud and a puff of dust, and the voice says so. Then the balls sink away through the hatch and
  the 🐾 (on its painted ring, 2.2 m right of the tower) drops a new pair. All three towers: chime and the Galileo fact (heavy and light fall at the same speed; big planets pull harder).
  Discoveries `drop_moon`, `drop_earth`, `drop_jupiter`, `wackydrop`.
- **Files:** `src/expansion-next.js` `wackyDrop(k, stat, X)`; one call at the end of `wackyLanding` in `src/wacky.js`
  (`wackyDrop(kit, matte, X)`). Test hooks `G.wackyDrop` and `HOOKS.wackyDrop` (`T, stands, st, drop, seen, drops, sets,
  busy, mesh`).
- **Cost (builds 303/304 rework):** removed from build 288 (still +6–10 % at spots 70 and 90). Now:
  - the still towers (base disc, hatch, 4 three-sided poles, 2 eight-sided rings, basket, planet, a painted ring round the
    🐾 spot) are merged into the landing's ground batch `matte`: about 1,150 triangles, **no extra draw call**, no
    shadow;
  - the balls are a 6-piece unlit movers mesh that is drawn only while a drop is on (`mesh.visible` false otherwise); after
    landing they sink through the hatch and the 🐾 offers a new drop;
  - the 🐾 spot is 2.2 m right of each tower with `ownRing: true` (its painted ring replaces the hint's two rings);
  - the per-frame function returns at once when no drop is on.
  Draw calls at spots 70 and 90 are the same as without the towers (34/34 and 29/29). Last A/B before the rework's final
  trim (bx, 4 rounds, alternating order): 70 +3.9 %, 90 +7.7 %, noisy. **Speed at 304: not measured here; places wacky 70
  and 90** (main measures it alone against the build before it).
- **Test:** `tests/wacky-drop.cjs` (21 checks, norender and drawn).
- **Measure:** `node tests/perf/compare.cjs wacky old.html new.html`, spots **70** and **90**.

## 7. Bubble Universe: the Giant Bubble Wand
- **Where:** area 2, x = bubble X + 206 (wand ring at z −2.2, the tub 1.6 m to its left); 🐾 at X + 203.8. The foam
  friend is at X + 192, the bus 🐾 at X + 228, the second blower at X + 114: all more than 8 m away. Out of her lane.
- **What:** each 🐾 (🫧) or a tap on the wand blows into the ring: a whoosh, and a soap bubble swells in it (0.5 → 0.95 →
  1.5 m), waiting between blows. The third lets it go: it floats up, wobbling and drifting. A JUMP into it (or a tap on
  it) pops it: a pop, a chime, a shower of rainbow sparkles and the fact (bubbles are always round: the skin pulls in the
  same from every side). Left alone it pops by itself up high. Discoveries `bubblewand`, `bubblewandpop`.
- **Files:** `src/expansion-next.js` `bubbleWand(k, b, BALL, film)`; one call in `houses()` in `src/bubble.js` (it passes
  the world's shared sphere and the one shared bubble paint). Hooks `G.giantBubble` / `HOOKS.giantBubble` (not `G.bubbleWand`: that name is the Earth wand toy in world.js)
  (`cx, stand, B, blow, pop, made, popped, mine, mesh`).
- **Cost:** tub, foam, stand and ring in the area's batch (small shared shapes); the bubble is one mesh in the existing
  bubble paint, drawn only while there is a bubble (1 draw call then, 0 otherwise). No new materials.
- **Test:** `tests/bubble-wand.cjs`. **Measure:** `compare.cjs bubble`, spot **206** (added).

## 8. Squishy Jelly World: the Jelly Drums
- **Where:** area 3, drums at jelly X + 295, 297.2, 299.4, 301.6 (z −2.4); 🐾 at X + 292.8. The jelly house door is at
  X + 280 and the gummy bear at X + 310: both more than 8 m from the 🐾. Out of her lane.
- **What:** four round jelly drums with smiling faces, big and wide to little and tall. Each 🐾 (🥁), or a tap on a drum,
  bonks the next one: it wobbles (big ones slowly, little ones fast) and sings its note (G, C, E, G). Out of order starts
  again. All four in turn: they play a little tune by themselves (the 🐾 waits), a chime, confetti and the fact (big
  things wobble slowly and sound low; small things wobble fast and sound high). Discoveries `jellydrum`, `jellydrums`.
- **Files:** `src/expansion-next.js` `jellyDrums(k, b)`; one call in `park()` in `src/jelly.js`. Hooks `G.jellyDrums` /
  `HOOKS.jellyDrums` (`D, x0, stand, play, next, tune, rounds, bonks, mesh`).
- **Cost:** the four stands in the area's batch; the drums are one movers mesh (944 triangles, 1 draw call). No work at
  all once the drums are still.
- **Test:** `tests/jelly-drums.cjs`. **Measure:** `compare.cjs jelly`, spot **298** (added).

## 9. Treasure Cove: the Giant Beach Ball
- **Where:** Treasure Cove, cove X + 183 to + 242: from the parrot's last treasure (X + 180) to the tide-pool stepping
  stones (X + 242) the sand was empty. The ball (2.4 m across, taller than she is with her ears) starts at X + 186; a
  sand bank at X + 182 stops it rolling further back. Its lane and the boardwalk (up X + 228–231, top to + 235, down to the
  water at + 239.6, turning back into the water past the beach umbrella) are at z −1.5, behind her lane, so the ball
  never comes in front of her; it splashes down at X + 241, z −3.4, behind the stepping stones.
- **What:** no button to begin: she walks or runs into the ball and it rolls ahead of her with a soft bounce. The faster she
  runs, the faster it rolls; ◀ pushes it the other way. Shells, starfish and the party hats of two little crabs stick to it
  as it rolls over them: her decorated ball (`beachball_decorated`). At the end it rolls up the boardwalk and down into the
  tide water: SPLASH with a coloured spray (`beachball_splash`, the fact: it floats because it is full of air). The sea
  washes the decorations back onto the sand, and the big crab in the sun hat (a new crab) throws the ball back to the
  start. The 🐾 by the ball (🏐) kicks it. It never moves her: she walks through its soft edge, or jumps over it (above
  its middle she goes over its soft top).
- **Files:** `src/expansion-next.js` `beachBall(k, b)`, plus `movers().shade()` so the rolling ball's light stays on top.
  One call in `tidepools` in `src/islands2.js`. Test hooks `G.beachBall` and `HOOKS.beachBall` (`st, picks, START, LSTOP,
  B0, WX, SX, PX, kick, y, z, mesh, R`).
- **Cost:** the boardwalk and sand bank in area 3's batch (about 260 triangles). The ball, its shadow, 7 decorations, the
  2 little crabs and the big crab are ONE unlit movers mesh (about 1,600 triangles, glowMat, no shadow pass; the ball shaded brighter than the rest). The 🐾 uses
  `ownRing` (no hint rings). The per-frame function returns when she is more than 45 m away, and at once when the ball
  is resting and she isn't touching it.
- **Test:** `tests/cove-beachball.cjs` (real ▶, ◀, 🐾 and jump keys). Pictures: `tests/expand-shots.cjs index.html ball`.
- **Measure:** `node tests/perf/compare.cjs cove old.html new.html`, spots **190, 215** (added) and 235.

## Browser check (all six, from a private copy under the shared browser lock)
- **Tests (norender):** jungle-puddles 13/13, turtle-conch-wave 11/11, cove-tidepools 15/15, toy-dominoes 10/10,
  jelly-mould 13/13, wacky-drop 18/18. Older tests for the same places: cove-beach 6/6, cove-parrot 10/10,
  jelly-hills 9/9, turtle-sandcastle 10/10, turtle-seagull 9/9, islands / toy-glider / toy-tower all PASS, no FAIL.
- **Screenshots** (`node tests/expand-shots.cjs index.html <jungle|turtle|cove|toy|jelly|wacky>`, 844x390, before and
  during each fun moment; written to `$SHOTS`, default `shots/`). The first round showed:
  - the 🐾 put her right in front of the thing she was playing with (the tide pool friends, conch and jelly were hidden
    behind her). Each 🐾 spot now sits `STAND` = 2.2 m to the left of its object (rain stick, conch, each pool, jelly
    table); hooks expose `stand` / `stands`. The tests now walk there with the real ▶ before pressing 'e';
  - treasures, jungle flowers and tide-pool creatures were too small to see: treasures ×2.6, flowers ×2 with taller
    stems, crab/octopus ×1.8, anemone ×1.5, fish ×2, conch ×1.6 (scaled inside the same batch / movers, no new parts);
  - the wave was grey: it is no longer light-baked, so it reads as white foam;
  - the domino toast emoji 🁢 had no font glyph (a box): it is now 👉 / 🔄.
  After the fixes, every set showed the object beside her, the fun moment in view, and no page errors. Dominoes, rain,
  rainbow and the drop towers already looked right.
