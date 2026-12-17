# helper/expand: new activities for the thin island stretches

Each activity is its own commit on `helper/expand`, so each can be measured and accepted on its own (the first commit
also adds the shared helper `src/expansion-next.js`: `bake()` and `movers()`; the later ones need it).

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
