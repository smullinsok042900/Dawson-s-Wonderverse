# Helper notes: graphics fixes from the whole-game review (branch `helper/gfx`)

Nothing here has been measured or looked at in a browser. This helper was not allowed to launch one. Each change is its
own commit, so each can be measured, screenshotted and accepted or dropped on its own. **One dependency:** the first
commit (volcano) adds `shadeFn` to `src/spacekit.js`. The Mars, Ice Palace and toy house commits use it, so take that
file's change along with any of them.

The planet positions below are local metres from the start of the place, as in `tests/perf/compare.cjs` and the audit
pictures (an "area 2" begins at about local 110).

`shadeFn(hex, y0, y1, opts)` (`src/spacekit.js`) returns a colour function for a batch's `put`. It bakes light and
shade into the vertex colours: lighter tops, darker sides, backs and undersides, a darker foot, and optionally soft
horizontal layers and grain. It runs only while the area is being built and costs nothing per frame.

| # | Commit | What and where | Why it costs nothing (draw calls and materials) | Measure with |
|---|---|---|---|---|
| 1 | Volcano lava-rock stairs | `src/islands2.js`: new `lavaRock()` helper, used in `lookout()` (the 10-step climb and the lookout block, Volcano Island area 2, local x about 120–141) and in `littleCrater()` (its steps, rims, back wall and floor, local about 171–197). The same block sizes, finely divided so grain shows; ash-grey tops, darker sides and foot; a lighter lip 1.5 cm above each step top; thin orange lava cracks on the fronts. | Everything goes into the two existing batches in the shared `shinyMat`. Draw calls and materials are unchanged; a few hundred more triangles. | `compare.cjs volcano`, spots **135** (the climb) and **184** (the little crater) |
| 2 | Mars canyon | `src/control-rides.js`: new `marsCanyonRocks()`, called from `src/planets.js` (`mars.sections[0]`, area 2) in place of 7 `k.sbox` calls. Two mesas (local about 126 and 144) and the four big red steps plus the second mesa's front block (local about 119–148), at exactly the same boxes. Soft rock layers, dusty tops, darker sides and foot, a cap-rock rim. Platforms unchanged. | **7 meshes become 1.** The old meshes each had their own `toy()` MeshPhysical material (clearcoat plus a normal map). The new mesh uses the planet ground's `paintMat` (MeshStandard with vertex colours, already compiled on every planet), so the same screen area is drawn with a cheaper shader. It does not receive shadows, like before. The only change to `planets.js` is that function's lines and one import name. | `compare.cjs mars`, spots **125** and **140** (also 90) |
| 3 | Uranus Ice Palace | `src/big-parks.js`, `uranusIcePalace()` (Uranus area 2, palace local about 172–218; castle beside it unchanged). Shaded back wall, balcony slab (dark underside), columns, towers, windows and ice stairs. Added: ice-block courses on the ground-floor wall, a cornice and a plinth, a front edge on the balcony, column bases and capitals, white window frames with a cross, and bands round both towers. | All in the palace's existing batch `b` (`shinyMat`). Draw calls and materials unchanged; about 1,500 more triangles (thin boxes). | `compare.cjs uranus`, spot **185** (also 270) |
| 4 | Toy house | `src/toy.js`, `toyLanding()`: the far toy house (Toy Universe, local x 150, z −46). Same size; shaded walls and roof; siding lines, white corner posts, eaves, a skirting, framed windows with a cross and sills, a framed door with a knob. | All in the landing's `props` batch (`shinyMat`). Draw calls and materials unchanged; about 600 more triangles. | `compare.cjs toy`, spot **140** (also 60 and 230) |
| 5 | Snow edges | `src/world.js`, `lawnPiece()` (`SNOW_EDGES`): Earth x **−274** (Frosty Peaks and Whispering Woods) and **−406** (Happy Farm and Frosty Peaks). Within 10 m of each edge, both floor pieces' vertices move sideways by the same wavy amount (up to about 4.8 m, never folding). The straight seam now winds like melting snow. | The same triangles, textures and materials; only vertex positions change, once, while the floor is built. | `compare.cjs woods` (spot −255) and `compare.cjs frosty`; screenshot at x −280 |
| 6 | Beach z-fighting | `src/world.js`, `lawnPiece()` (`SHORES`): sand pieces only. Under each sea (Sunny Seaside sea x −156…−16 with front edge z −8; Ocean Pier sea x −669…−535 with front edge z −6) the sand now slopes down 12 cm a metre behind the foam. Before, the bobbing sea and the level sand fought over a 4–6 m band (the audit's "PlaneGeometry/PlaneGeometry y 0 overlap 520/24" at Earth −155 and −180). Nothing she walks on moves; the water line sits under the foam. | Vertex heights only, set once. Draw calls and materials unchanged. | `compare.cjs seaside` and `compare.cjs pier`; the scene audit at −155 and −180 should no longer list that pair |

Tests here: `node build.mjs` succeeds. `node --test tests/*.test.mjs` gives 136 passes and 6 failures, the same 6
(space-lifecycle ×5, friend homes ×1) that fail at the base commit 24de5d0 without these changes.

Things to check when viewing:
- The ice-block course lines and window frames sit 1–5 cm in front of the palace wall, under its glass front. They may
  touch the ❄️ tunnel door on the ground floor.
- The colour strength of `shadeFn` was chosen without seeing it. If a block looks too dark, raise `side` or `ao` in its
  call.

---

## Second round: Earth first (13 more commits, on top of the six above)

Again, **nothing here was looked at or measured in a browser** (not allowed while the timing test ran). Checked only with
`node --check`, one `node build.mjs` (succeeds) and one `node --test tests/*.test.mjs` (136 passes, the same 6 known
failures: space-lifecycle x5, friend homes x1).

**One dependency:** the first commit of this round (Playhouse) adds three small helpers to `src/spacekit.js`, used by all
the later ones, so take that file along with any of them:
- `bevelBox(w, h, d, r)`: a box with a real narrow bevel, 108 triangles (the toy rounded box it replaces has about 590).
- `putBlock(batch, x, yBottom, z, w, h, d, colour, opts)`: one bevelled block with `shadeFn` shading in a batch
  (`TOY_SHADE` is the gentler shading for Earth's bright toys; `flat` = plain colour, `plain` = 12-triangle box).
- `tint(hex, k)`: a colour mixed toward white or black.

`world.js` gets a local `shaded(fill)` and `expansion.js` a `c.shaded(fill, cast, matte)`: they build ONE mesh in the shared
glossy paint (`shinyMat`), or the shared matte paint (`paintMat`) when `matte`. Both paints are compiled at loading
(`warmPaint` in `main.js`) and already drawn on Earth, so there is **no new material, shader or texture anywhere below**.
Each old box was a `MeshPhysicalMaterial` toy mesh (clearcoat); the new meshes use the cheaper `MeshStandardMaterial`
paint over the same screen area. Sizes, floors (`plat`), solids and tap targets are unchanged. Nothing moves, so nothing
needed `userData.dynamic`. District unloading (`removeOwned`) now keeps `paintMat` as it already kept `shinyMat`.

Shared pieces arrive in three commits, so to drop one improvement **revert that commit** rather than leaving it out of a
pick: Playhouse (the `spacekit.js` helpers), Frosty steps (`c.shaded` in `expansion.js`), Crystal cave (`matte` and the
`paintMat` guard), Paddock fence (the `plain` option, used by Seaside, Bubble and Wacky). The Moon commit's title says
"area 2"; the five big steps are in area 3 (the table is right).

Earth x below is the world x (stand there for a screenshot). "Draws" counts meshes, before any slice merging.

| # | Commit | What and where | Draws and materials, before -> after | Measure with |
|---|---|---|---|---|
| 7 | Playhouse toys | `src/world.js`, `buildWorld()`, Mega Playhouse (the start). **Ball pit walls** x 8-16: rows of foam pads in two tones, lighter tops. **Slide tower** x 17.8-23.3: shaded steps with light treads and a white strip, the tower with two white bands and a framed window. **Climbing blocks** x 37-45: stacked 1.2 m toy cubes with a pale panel on the front. The floor patches (`ao`) are kept as they were. | 13 toy boxes in about 9 materials -> 3 meshes in `shinyMat` | no `compare.cjs` place covers the start: use the scene audit or a walk at Earth x 12, 21, 41 (`tests/perf/walknew.cjs` or `sweep.cjs` if they cover x 0-50) |
| 8 | Fluffkin House | `src/world.js`, the house outside, x 184.5-195.5 (centre 190, z -2.2): the same 11 x 6.5 x 4 m body with clapboard lines, white corner posts and eave, a pink plinth, pink shutters, window sills, a white door surround. The bevel is .25 (was .4). | body + 4 window frames (5 meshes, 2 materials) -> 1 mesh | Earth x 190 (scene audit or a walk; no `compare.cjs` place) |
| 9 | Frosty steps | `src/expansion.js`, `builders.frosty`, the sledding hill steps x -318.5...-331: stacked ice blocks in two blues, snow tops, a snow lip over each front. | 4 -> 1 | `compare.cjs frosty`, spots **-326** and -336 |
| 10 | Balloon Hills steps | `src/expansion.js`, `builders.hills`, the hill steps x -704.5...-716: log courses in two browns, a grassy top, darker end posts. | 4 -> 1 | `compare.cjs hills`, spot **-720** |
| 11 | Crystal cave | `src/expansion.js`, `builders.trail`, x 532-546: the back wall, roof and side walls are big rough-cut stones in three purples (dark feet, paler roof slabs); the 8 stalactites join the same mesh with pale tips. Matte paint. | 4 boxes + 8 cones (12 meshes, 3 materials) -> 1 mesh in `paintMat` | `compare.cjs trail`, spot **538** (also 520) |
| 12 | Barn and hen house | `src/expansion.js`, `builders.farm`. Barn x -423.5...-416.5: plank lines, white corner boards, a white frame round the doorway, a dark inside behind the sliding doors (doors, rails and roof untouched). Hen house x -432: plank lines, a framed little doorway, corner boards. | barn body + eave board + hayloft batch (3) -> 1; hen house 1 -> 1 | `compare.cjs farm`, spots **-420** and -440 |
| 13 | Paddock fence | `src/expansion.js`, `builders.farm`, the white fence along z -7 from x -410 to -534: the same posts and rails, shaded, with a cap on every post. | **44 meshes -> 1** (42 posts + 2 rails; about 4,600 triangles in all, fewer than the posts in view had) | `compare.cjs farm`, all spots (-420...-520) |
| 14 | Seaside | `src/expansion.js`, `builders.seaside`. Ice cream counter x -35: pink candy stripes, pale top, foot board, its two poles in the same mesh. Lighthouse steps x -87.4...-97.6: three planks each, on two thin posts (they floated). Jetty x -115: 16 planks between side beams. | 3 + 4 + 1 = 8 -> 3 | `compare.cjs seaside`, spots **-34**, **-88** (jetty: walk to -115) |
| 15 | Ocean Pier | `src/expansion.js`, `builders.pier`, the wooden pier at x -560 (z -5...-17): 24 planks in two browns, side beams, round posts dark toward the water. | deck + 8 posts (9) -> 1 | `compare.cjs pier`, spot **-552** |
| 16 | Moon rock steps | `src/planets.js`, `moon.sections` (only the two lines that made the boxes; `MOON_ROCK` palette added) with `marsCanyonRocks()` in `src/control-rides.js`, which now takes a palette. Area 2: the two grey blocks beside the crater (local about 122.5 and 137.5). Area 3: the five big grey steps (local about 232-244). Layered rock, pale dusty tops, darker feet. | 7 toy boxes -> 2 meshes in `paintMat` | `compare.cjs moon` covers only local 20-79: measure with the planets walk (`tests/perf/planets.cjs`) or add spots 130 and 238 |
| 17 | Bubble houses | `src/bubble.js`, `houses()` (Bubble Universe area 2, the five bobbing houses, local about 120-148): shaded walls and roof, a coloured door in a white frame, two framed windows, an eave, a bevelled floor plate. They already had `userData.dynamic`. | 5 -> 5 (same meshes), about 3,000 more triangles in all | `compare.cjs bubble`, spot **140** |
| 18 | Wacky corridor | `src/wacky.js`, `corridor()` (Wacky Universe area 2, local about 118-162): the ceiling is 22 bevelled teal tiles instead of one flat 44 m box; the gravity wheel's base (local 186) is shaded with an orange band. | same single mesh, about 2,400 more triangles | `compare.cjs wacky`, spots **140** and **186** |
| 19 | Hanging houses | `src/upside.js`, `hangHouse()` (Upside-Down World: two at the landing, local 62 and 70; three in area 2, local about 120-140): bevelled walls shaded darker toward the sky land, an eave, white frames round door and windows, a roof lighter toward its tip. | same meshes, about 500 more triangles | `compare.cjs upside`, spots **60** and **140** |

Things to check when viewing:
- All shading strengths and trim colours were chosen without seeing them. For a block that looks too dark raise `side`
  or lower `ao` in its `put(...)` options; `TOY_SHADE` in `spacekit.js` changes all Earth blocks at once.
- The new meshes are glossy paint (roughness .34) where the old toy material had a clearcoat: the highlight may look a
  little different. The cave and Moon rocks are matte on purpose.
- Barn: the dark doorway panel and its white frame sit 2 cm in front of the wall and just behind the sliding doors
  (5 mm clearance); look for flicker when the doors slide.
- Fluffkin House: the clapboard lines run behind the window frames, shutters and door; they are 1.5 cm proud of the wall.
- Lighthouse steps: the new thin posts stand at z -2.3, behind her path.
- The paddock fence is one 124 m mesh, so it is always drawn while the farm is loaded (one draw, about 4,600 triangles),
  where before each post was culled on its own.
- Not done (seen but left): the rainbow cloud stairs at both ends of the world (48 boxes) could become two meshes, but
  each box has its own soft floor patch that `expansion.js` cannot re-create; the three long Playhouse back walls.

---

## Checked in the browser (desktop, software rendering; not iPhone)

Before (build 280, `b280.html`) and after screenshots at each place, 844x390, deviceScaleFactor 1, with drawing on.
`__DDW3.info()` was read in the same frame. Earth was read 14 frames after arriving, while districts and friends were
still streaming in, so single readings there move by ±25 between runs for the same build. For example, Earth −155 read
64 → 87 the first time; read again after 40 frames, it gave 66 → 66, and −150 / −160 gave 69 → 67 and 71 → 71.
**Shader programs (progs) were the same before and after at every place** (134–141, depending on the place).

| # | Commit | Looks | Draw calls, old → new (single frame) |
|---|---|---|---|
| 1 | Volcano stairs | First version: the thin orange "lava cracks" looked like scattered sticks. **Fixed in f12b7e1**: no cracks; lighter rock, a worn light band along each top edge and a dark seam per step, so the steps read one by one. Better. | 128: 38 → 38; 184: 39 → 36 |
| 2 | Mars canyon | Better: soft layers and a cap-rock rim on the mesas and steps. | 125: 58 → 55; 140: 54 → 51 |
| 3 | Ice Palace | Better: block courses on the wall, column bases and capitals, a dark balcony underside. | 185: 67 → 65; 200: 69 → 71 (friends moving) |
| 4 | Toy house | Clearly better: siding, framed cross windows, a framed door with a knob. | 140: 35 → 35; 150: 35 → 38 (creatures in view) |
| 5 | Snow edges | Better: at −280 and −406 the edge winds instead of a straight diagonal cut. | −280: 95 → 67; −406: 67 → 59 |
| 6 | Beach slope | No visible change, as intended (the fighting band is behind the foam). | −155 settled: 66 → 66 |
| 7 | Playhouse toys | Better: foam pads round the ball pit, a slide tower with bands and a window, climbing blocks with panels. | 15: 133 → 129; 41: 196 → 190 |
| 8 | Fluffkin House | Clearly better: clapboard, shutters, corner posts. | 190: 111 → 107 |
| 9 | Frosty steps | Better: ice blocks with snow tops. | −326: 70 → 93 (unsettled streaming reading; the commit merges 4 meshes into 1) |
| 10 | Hills steps | Better: log courses with a grassy top. | −710: 72 → 69 |
| 11 | Crystal cave | Better: rough-cut stones, stalactites. | 538: 67 → 56 |
| 12 | Barn and hen house | Better: plank lines, a white frame round the doorway. No flicker: the doors' front is 16 cm in front of the frame, so nothing is coplanar. | −420: 70 → 61; −432: 73 → 60 |
| 13 | Paddock fence | The same look (as intended), now one mesh. | −470: 92 → 75 |
| 14 | Seaside | Better: a striped ice cream counter, lighthouse steps on posts, a planked jetty. | −35: 72 → 70; −92: 88 → 63; −115: 69 → 71 |
| 15 | Ocean Pier | Fine (small in view). | −560: 96 → 79 |
| 16 | Moon steps | **Not seen**: at 125–240 the game's camera looks at the giant coaster in both builds, so the blocks are off screen. Calls are one lower. | 125: 93 → 92; 240: 83 → 82 |
| 17 | Bubble houses | Better: doors and framed windows. | 140: 42 → 42 |
| 18 | Wacky corridor | The wheel base is fine. **The ceiling tiles were not seen**: the camera looks down at the floor. | 140: 40 → 37; 186: 34 → 34 |
| 19 | Hanging houses | **Not seen**: the houses hang above the top of the view at 66 and 130. | 66: 33 → 33; 130: 34 → 34 |

Feature tests, drawing off (`DDW_FLAGS=&norender`), on the fixed build: all 25 pass (0 failures):
frosty-snowman 4, frosty-aurora 6, farm-tractor 7, farm-ducklings 9, seaside-icecream 7, beach-kite 5, pier-dolphin 6,
trail-keys 5, hills-goat 8, mars-climb-flag 7, mars-tramp-tricks 8, mars-bounce-race 6, moon-life 9, moon-home 12,
uranus-palace-wait 9, uranus-snowdance 7, uranus-bells 7, parks 21, volcano-rockslide 8, volcano-crater 12,
volcano-scope 13, toy-tower 6, toy-glider 6, multiverse 65, hands-on 17 checks.
