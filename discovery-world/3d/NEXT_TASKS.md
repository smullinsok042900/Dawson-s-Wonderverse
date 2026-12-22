# Dawson's Discovery World 3D — next tasks

Prioritized unfinished work, highest first. Take the top item that can be done without the user. When a task is done,
remove it here and record it in `DEVELOPMENT_LOG.md`. Add new findings (bugs, ideas, measurements that look wrong) as you go.


- **Wacky Gravity drop towers (built in build 283, switched off):** they made spot 90 12.5 % slower. Make them cheaper
  (merge into one batch, no per-frame work while far away), then re-enable line 77 of `src/wacky.js` and A/B again.

## FIRST: THE WHOLE-GAME REVIEW (the family's request, 2026-12-17; everything else is on hold until it is done)
"Put everything else on hold and run through the entire game thoroughly": fix anything broken or not working the way it
should; fix controls and buttons that do not work right; fix out-of-place and overlapping objects and remove ones that
do not belong; improve performance and graphics quality substantially; improve every activity and attraction.
- Tool: `tools/audit-world.cjs` visits Earth and every place in space, takes a picture every 25 m and runs automatic
  checks (the scene audit, 🐾 targets she can never reach, solid props in her walking lane, page errors).
- Order: 1) fix what the audit and the pictures show (bugs, controls, overlaps, misplaced things); 2) speed first, then
  graphics, using the adaptive quality levels so weaker devices never get slower; 3) improve the attractions.
- The ATTRACTIONS third round (next: row 9) waits until this is done.
- **iPhone 11 and iPhone 12 must run well (the family's request, 2026-12-17).** Every build in the review is also checked as
  a phone:
  - Playwright's "iPhone 11" and "iPhone 12" device profiles (their screen sizes, touch and Safari's identity): the
    game starts, every button can be tapped with a finger, nothing overlaps the controls in portrait or landscape;
  - the speed comparison again with the processor slowed down 4× (`Emulation.setCPUThrottlingRate`), so a change
    that costs main-thread time shows up even on this fast machine;
  - memory: the JS heap and the number of textures and shaders after walking Earth and three planets must not grow
    from build to build (iPhone 11 has 4 GB, and Safari closes a tab that uses too much);
  - the adaptive quality steps down cleanly on the phone profiles.
  - (build 276 lesson) more screen area covered by scenery costs more than more triangles: improve looks with colour,
    shape and detail at the same size, not by making things bigger.
  - First run (build 274, `tools/phone-check.cjs`): all pass; with the 4× slower processor the longest single task is
    0.5–0.7 s, on arriving at a planet: split that work into smaller pieces (the next speed task).
  These are desktop (software rendering) results that imitate a phone, NOT iPhone results. The real test is ⚙️ →
  Performance Test → Copy Test Results on the iPhone 11 and the iPhone 12; ask the family for those reports at each
  milestone and fix whatever they show first.
- Done (build 274): the 🐾 targets she could never reach, double buttons, Mercury's crater camera, the volcano telescope,
  the edge-on rainbow gate (the "pink pole") and the empty floating gallery frame.
- Still to do from the audit pictures:
  - hard straight snow and grass edges (Earth, about x −280);
  - a beach plane fighting with the ground band (hidden by plants; low priority);
  - plain flat-coloured block buildings (Ice Palace, Mars canyon, the volcano stairs, the toy house): give them shading;
  - coaster support poles: the Moon done (build 275); Venus and the Sun looked fine in the pictures;
  - long empty stretches (Saturn 180–280, Neptune about 230, Venus 230+) and the plain islands (the cove nearly empty,
    the jungle's dark boxes): fill them with things to do. The Treasure Cove is done (build 275: a real beach) and the
    jungle's look (build 276); Saturn 165–220 has the Moon Garden (build 277) and the raceway end
    the Hexagon Hop (build 278), Neptune 220–255 the Diamond Rain (build 279),
    Venus 230–270 the Volcano Garden (build 280). Next: look again for any other empty stretch.

## THE FAMILY'S ADDED REQUESTS (2026-12-17, evening)
- **Improve the existing 3D graphics and environments in the entire game** (not only new things): every planet, island,
  dimension and Earth district. Same sizes, no new shaders, never slower: baked shading, better colours and shapes,
  merged meshes. First batch waits on branch `helper/gfx` (volcano stairs, Mars canyon 7 meshes → 1, Ice Palace, toy
  house, snow edges, beach flicker): measure and accept each one separately.
- **Character animations smoother and more realistic:** her walk, run, jump, landing, idle, turning, sitting on rides;
  the friends' and pets' movement too. Ease in and out, a little squash and stretch, weight on landing, head and ear
  follow-through, feet that do not slide. No per-frame allocations; check on the iPhone 11/12 profiles.
- **Touch controls improved for a five-year-old:** bigger, forgiving touch areas on the D-pad, JUMP and 🐾; a thumb that
  slides off a button keeps working; no accidental double-tap zoom, pinch or scrolling; two fingers at once (walk and
  jump) always work; taps on things in the world reach the nearest sensible target; nothing important near the notch or
  the home bar. Check with the iPhone 11/12 profiles in `tools/phone-check.cjs` (finger-size and hit checks).
- **Play Together stays interactive everywhere:** players see and affect each other on attractions, the boat, the train,
  the rocket, while travelling and in houses. First batch waits on branch `helper/mp` (a serious fix: positions past
  x 9000 were refused by the database rules, so friends in dimensions and islands froze; tickle; go to a friend).
- **Waiting helper branches to verify in the browser, measure and ship, one at a time:** `helper/mp`, `helper/mobile`
  (8 iPhone fixes), `helper/gfx`, `helper/expand` (jungle puddles, turtle conch wave, cove tide pools), `helper/dressup`
  (patterns, 🎲 surprise, 10 new wearables). Each has its own `HELPER_*_NOTES.md` with what to check.

## NEXT EXPANSION: HER CHARACTER'S DRESS-UP, EXPANDED AND UPGRADED (the family's request, 2026-12-17)
Part of the expansion after the review: the 👗 customization of her own character must grow and look better. Today it has
49 accessories (18 hats, 8 face, 8 back, 7 neck) and paint pots for the colour (build 266). To do, all with pictures only,
no reading, and each choice saved with the game (localStorage `world`) so nothing is ever lost:
- more of everything, including whole outfits (tops, skirts, shoes, capes) and not only single accessories;
- patterns as well as colours (spots, stripes, stars, sparkles) and a second colour for ears, tail and feet;
- choose the character itself (a few original body shapes, eyes and tails), not only what it wears;
- better-looking models for the existing accessories (smoother shapes, shiny and soft materials);
- a "surprise me" button and a mirror (a big turning view of her character while she dresses up);
- unlockables: wearables earned by playing (the crown and wand already are), shown as locked pictures until found.
Never slower: her character is drawn in every view (about 33 draw calls already, see "SPEED: her own character"), so
new wearables must be merged into her character's batches, not added as separate pieces. Measure with the phone check.

## CHECK ON THE IPHONE: the paw reaches everything (build 274)
On the Moon, press 🐾 by the buggy: the buggy starts (Rocky stands a little farther on). On Mercury, walk to Sunny and to
Quartz-Kit and press 🐾: they answer. At the crater lookout, walk away: the camera comes back. In the jungle, the first
vine swings.

## CHECK ON THE IPHONE: Uranus's Ice Palace waits for her (build 273)
On Uranus, in the Ice Palace, sit on the ice throne and wait: she stays; JUMP hops her down. In the crystal hall, ring a
wrong crystal partway: the ones already rung stay, and the next one glows.

## CHECK ON THE IPHONE: Saturn's race, the paw stops it (build 272)
On Saturn, start a race at the rocket kart and press 🐾 partway round: the kart drives back down and she steps off.

## NEXT: the third round of ATTRACTIONS (after build 271)
The second round (builds 263–271, things that acted without her choosing) is complete through row 21. The third round
has done rows 6 (build 272) and 8 (build 273); row 7 was already done. Next: row 9 (the Uranus skating rink), and consider "SPEED: her own character" below (about 33 draw calls in every view).

## CHECK ON THE IPHONE: the Sun's Light Lab waits for her (build 271)
On the Sun, in the Light Lab, take hold of the prism, the solar panel or the magnifying glass and wait: she keeps hold;
JUMP lets go.

## CHECK ON THE IPHONE: Uranus's diamonds and bowling wait for her (build 270)
On Uranus, tap the diamond cloud and walk away: the diamonds land and stay; walk over them to collect all twelve. At the
bowling ball, aim and wait: it does not roll by itself; ◀ ▶ walk away.

## CHECK ON THE IPHONE: Neptune's swings wait for her (build 269)
On Neptune, sit on a wind swing (and the double swing) and do nothing: she stays on and the swing slows down; press ▼
(or swipe down) to hop off.

## CHECK ON THE IPHONE: Mars's bounce race, forgiving (build 268)
On Mars, bounce along the five little trampolines from the right-hand end, and back and forth: each ring lights and stays
lit; all five win.

## CHECK ON THE IPHONE: Mars's climbing walls wait for her (build 267)
On Mars, climb a little way up either wall and let go of the joystick: she should hold on and wait, with one reminder.
At the top of the rainbow wall, the zip line should start only when she presses 🐾 by the red handle.

## CHECK ON THE IPHONE: the new dress-up choices (build 266)
Open 👗: the tab row slides sideways; try the new hats, ears, wings and the balloon, and the paint pots on the last shelf.
Check the buttons are easy to tap and the colour stays after closing and reopening the game.

## CHECK ON THE IPHONE: the fixes from the family's recordings (build 265)
Walk up to star bits away from the start (and fly the sky whale over the park): they stay on screen until she touches
them. Underground, walk left past the Pet Workshop: no purple wall over half the screen. In the Squishy Jelly World, walk
over the jelly hills and both ways along the wobbly bridge: never inside the jelly.

## CHECK ON THE IPHONE: the one smooth underground (build 212)
The family asked for one continuous underground. On the iPhone: walk right past the glass lift, down the six steps and on
into the Deep Caves (no flash, no wall); walk back up; the pet workshop on the floor; in a dug hole, ▲ climbs and 🐾 🪜 "Climb
out!". The caves are built the first time she comes down into the underground (a one-time cost while she drops down the
ball pit or rides the lift): watch for a hitch there in the in-game Performance Test.

## SPEED: Mercury against build 66 (found in build 213)
Every Mercury spot (60, 100, 150, 180) measures 16–20% slower than build 66 on desktop, with fewer draw calls. It is NOT
the mirror maze: hiding the whole maze makes its spots slower (its walls cover the ground and sky). Spots 60 and 100 have
no maze in view. Look at what every Mercury view draws: the terrain (`ground`, 51 000 triangles), the sky shader, the
craters batch, her character; compare `tests/perf/compare.cjs mercury` against `backups/3D_build67_index.html`, and check
another planet against build 66 to see whether it is Mercury or the whole game. The funhouse is not it either (build 214: hiding it is slower).

## CHECK ON THE IPHONE: arriving on planets and coming home (build 218)
`tests/perf/planet-shaders.cjs` now passes in full on desktop (software rendering): no planet adds a shader while it is
built, and coming home from space waits for none. On the iPhone, fly to Mars, Jupiter and Saturn and back home, and watch the
in-game Performance Test for a hitch on arrival. If loading got noticeably longer, say so (build 218 adds one shadow pass
while loading).

## TEST FIX: space-lifecycle.test.mjs (5 of 7 fail, found in build 212, the same in build 211)
`node --test tests/space-lifecycle.test.mjs`: `document.getElementById is not a function` in `populate` (a planet's build now
reads the page while the test's fake document has no getElementById). Give the test's fake document a `getElementById`
returning null (or guard the call in the game), keeping what the tests check.

## SPEED IDEA: Saturn, Uranus and Neptune's soft clouds (found in build 211)
Jupiter's soft batch drawn unlit (`SOFT_UNLIT` in `space.js`) made every Jupiter view 7–14% faster. The same soft batch is
used on other planets: try adding them to `SOFT_UNLIT` one at a time, with a screenshot and `compare.cjs` each.

## TEST FIX: android-rendering.cjs, the optional full-game part (`FULL_GAME_CHECK=1`)
Fixed in build 178: the source matching (`renderPortraits(kinds = ...)`, build 101) and the `freeObject` helper the portrait
code uses (build 107); the default checks pass again (portraits, the resize flash). The optional `FULL_GAME_CHECK=1` part still
expects the old start screen (four pictures: jelly, pip, sprout, zuzu, decoded as images); since build 143 it shows all twelve
friends, and one picture fails to decode in its check ("The source image cannot be decoded"). Update that part to the current
start screen (keep what it checks: real portrait colours, four readbacks at start-up, shadows kept, the frame after a resize).

## SPEED: her own character (found in build 138)
(Build 195: the rainbow tail is one instanced mesh and the still eye parts are merged: Pip 27 -> 18 meshes. Build 203 measured
all 12 playable characters: 14–22 meshes each (Jelly 14, Glimmer 22). The ears, hands and feet are already part of the one
skinned body; what is left are the eyes' moving parts (pupils, lids) and face parts in different materials, so no easy merge
is left. Further gains would need a shared face material (check the look closely) or the friends' characters in FRIENDS.)
Every view draws her character as about 33 separate meshes (head, ears, hands, tail... each its own draw call): more than any
attraction (the Jupiter Sky Playground adds 9–14). Batching the parts that move together (a static part per bone, merged per
bone group, or one skinned mesh) would make every place faster. Measure with the mesh listing before and after; the dress-up
accessories and Play Together players use the same parts, so check both.

## THE MULTIVERSE (family request, 2026-11-25) — phases 1–2 done in build 131, the Toy Universe in build 132
Wormholes in open space lead to other DIMENSIONS. Each dimension is one entry in `src/dimensions.js` (look, gravity, wormhole
place and colours, creatures) + its areas module in `PLANET_EXTRA` (planets.js) + its landing ground in space.js. It streams
like a planet (one dimension in memory, areas built when she walks near, freed when she flies away); a wormhole is one small
swirl shader and never draws the destination. Done in build 131: the wormhole system (🌀 on the 🗺️ map, autopilot flies in,
a warp swirl, arrival; home with the rocket menu) and THE UPSIDE-DOWN WORLD (real flipped gravity: `G.gravSign`, `ceil`
surfaces, flipped jumps and steps, her figure turns over, camera stays upright; arrows ⬆️ ⬇️, hanging town, hanging castle,
two-way islands, gravity slide, flip coaster, sky playground, Flipsies, pets Topsy and Dropsy). Next, in order:
1. **Upside-Down World, more:** walk up WALLS (a wall-gravity zone: sideways `G.gravDir`), an inverted castle INTERIOR (rooms),
   upside-down swings and a ceiling slide ride, a gravity maze; Play Together: send the flip (`G.gravSign`) with the player
   state so friends see each other head-down (needs one more small field and the rules); shared rocket through a wormhole.
2. ~~Giant Toy Universe~~ done in build 132 (more later: toy houses to walk into, a toy car race, building blocks she stacks).
3. ~~Bubble Universe~~ done in build 133 (more later: bubble houses to go inside, a bubble race, giant bubble wands to blow).
4. ~~Squishy Jelly World~~ done in build 136 (more later: a jelly maze, jelly cars that bounce, a jelly-making machine).
5. ~~Wacky Gravity World~~ done in build 137 (`G.gravScale` zones; more later: sideways-gravity walls, a gravity-switch maze).
6. **Speed** (build 137: the world is now built under the warp swirl, which stays until the frames settle; the biggest frame
   still SEEN, 344–601 ms on desktop, comes about 5 s after arriving, when she steps out of the rocket: find what starts then
   and spread it out — it was there in build 136 too, 458–462 ms): prepare each dimension's special materials (the bubble film, the wormhole swirl) during the warp swirl, so
   arrival has no first-use hitch (build 133 measured 336–612 ms on the Bubble Universe's arrival spot; build 136 646–833 ms on the Jelly World's).
7. Tiny & Giant (P.sizeMul already exists), Rainbow Chaos, Clockwork, Mirror Reality, Dream Dimension, then new ideas.
Measure each on desktop and on the iPhone (Performance Test) before the next.

## THE SOLAR SYSTEM EXPANSION (family request, 2026-11-24) — phases 2–4 started in build 126, multiplayer and pets in build 127
Done in build 126: open space with free flight, picture map and autopilot, landing anywhere, spacewalks (bubble helmet, jetpack,
tether, one-tap return), Star Station (dock, stars, star jellies), hoop trail, comet, asteroid belt crystals; the Sun as a
destination with five attractions. Next, in order:
1. **Riding one rocket together in open space** (build 127 shows friends' rockets and spacewalkers; boarding one shared
   rocket out there, with the shared-rocket seats, is next). On the iPhone: two devices in one room, both fly to 🌌.
2. **More Sun:** a third district (secret passages under the platforms, observation stations, sun creatures to befriend),
   a Sun coaster at the Moon coaster's scale.
3. **More space:** a second station with rooms inside, asteroid caves to float into, satellites to find, a nebula.
4. Speed: measure the Sun and open space on the real iPhone (Performance Test while there).

## Story friends (build 128)
Eighteen original friends inspired by the family's pictures (shows and films Dawson loves; the real characters belong to
other companies, so these are our own). Next: ask the family which ones Dawson likes best, and give the singers a little
stage with lights and a song; the puppies could play fetch. Toy Town measured +4% on desktop (within noise): check on the iPhone.
`tests/multiplayer.cjs` times out at its page-reload step on this machine for build 126 too (not the game): look at the test.

## Family request (build 124): walk-through, overlapping and floating things — continue
Build 124 rebuilt the drawing friends as round toys, made the Ferris wheel a walk-in ride, moved every Earth climbing set out
of her path and removed the learning-game screens (nothing opens `learn.js` now; delete it and its tests in a later build).
`tests/adventures-browser.cjs` fails at its map-picture check (`.mpT svg`) on builds 123 and 124: update the test to the current map.
 The planet ray scan found nothing in her path. Next: a picture tour
of Earth for objects that overlap each other. Ask the family for pictures of
any spot still wrong. On the iPhone: ride the Ferris wheel and meet the drawing friends (Adventure Trail bridge, Sunny
Seaside, Lab Gardens, Art Plaza).

## Active family request: the next thirty creations
Build 121's sixteen additional residents and build 122's next thirty are integrated. All 128 native checks, the actual touch/PAW, cleanup/revisit and save/reload tours and the full desktop gameplay suite pass. The build-120 versus build-122 performance audit runs as the opt-in `performance-audit` GitHub Actions job (`tests/perf/family-friends.cjs` over all 46 homes, matched shown/hidden rounds and area-entry shader audits) and writes `tests/PERFORMANCE_BUILD122.json`. Keep both confirmed twin pairs distinct; use `FAMILY_FRIENDS.md` for all fifty-three family characters, including the original seven.

## Creatures and pets (CREATURES.md): every destination DONE (builds 107–117)
Build 120 adds seven family-drawn world residents, separate from the collectible pets. On the real iPhone, visit Toy Town,
Art Plaza, Sunny Seaside, Happy Farm, Balloon Hills, Frosty Peaks and Lab Gardens; hear their greetings and try both tapping
them and the big paw. Ask the family for names when the daughter chooses them. Desktop checks do not establish iPhone speed.

Still open there: S2 (creatures sleeping and playing with each other) and S6 (Play Together: show each player's followers on the
others' screens). Earth's woods frames spread ±50 ms between runs on desktop: pool many rounds before judging a change there.

## The attraction checklist
`ATTRACTIONS.md` is the permanent list (the family's request, 2026-11-18). Work through it from the first row that is not DONE.
- (build 200) Volcano Island's coaster fork is done (🌊/🔥). The hot spring's bubbles (build 201) and the lava raft (build 202) are done. The walk round the crater rim is done too (build 219, a cable car up from the lookout). The lookout's 🔭 telescope is hands-on too (build 220). Turtle Beach's nests are hands-on too (build 221: shoo the seagull with a JUMP). The sandcastle too (build 222: carry the sand, JUMP to pat it on). (build 223) Pictures: feature tests run with drawing off (`DDW_FLAGS=&norender`) had been saving blank purple screenshots over the real ones (27 files). 22 were put back from their last drawn version in git; every test now skips its screenshots with drawing off. The five that never had a drawn picture (`beach-kite`, `mercury-sunbeams`, `sun-sail`, `uranus-ringrun`, `venus-melt`) got one from a drawn run of their tests, all passing. Treasure Cove's digging too (build 223: the parrot leads to each hidden cross, ▼ digs). The little crater's 💨 too (build 224: the smoke ring jump). The hot spring was already hands-on (build 201's bubbles): every island spot has now had its hands-on pass. Next: planet spots whose tap only says a fact. Audit (build 225): most such taps are signs for things that are already hands-on (the trampolines, bounce pads, castles, the funhouse, Jupiter's pads). Truly watch-only: the Moon station's radio dish (done, build 225: CALL EARTH) and its pretend dome (done, build 226: a room inside, built on the planet itself as a doll's-house cut-away, so the planet keeps its areas: the bunk, the air machine and the little garden, each with ▼; `moon-home` checks it. Lumi's home moved 3 m to the right, because her 🐾 spot was exactly on the dome's door). (build 227) Pluto's Charon was a tap-only sky fact; now it dances (◀ ▶ round a star, face to face; `pluto-charon` checks it). (build 227) ATTRACTIONS row 5 is DONE. (build 228) Row 6, Saturn's Ring Raceway: ring ice to hop with JUMP; free drive stops with 🐾; passing stars, pads and ramps is found even in slow frames. Next on row 6: polish only. (build 229) Row 7, the Star Blaster: you choose the drop with JUMP and puff the brakes on the way down for a soft landing. (build 230) Row 8, the Ice Palace: the ballroom's snow dance to copy (◀ ▶ JUMP). The throne is still a 3-second sit: a hands-on idea is a royal wave to the snow dancers. (build 231) Row 9, the skating rink: skate a circle (a sparkle trail) and ▲ no longer jumps off the ice. (build 232) Row 10, Neptune's bungee: ▲ climbs (it jumped), 🐾 rides back down, hold ▲ for somersaults. Check other rides for the same ▲-is-also-JUMP problem: a ride that reads ▲ from the stick but is not marked `stick` (search `stick(k).y` in rides without `R.stick`). (build 233) Row 11, the Big Sky Dive: ▲ steers (it opened the parachute), 🐾 the star shape. (build 234) Row 12, the climbing walls: ▲ climbs (it let go), the summit flag. (build 235) Row 13, the trampoline park: the bounce meter and bell (no ▲ bug: not a ride). (build 236) Row 14, Pluto's inflatable park: bounce a song on the musical pads. (build 237) Row 15, Venus's log flume: duck the branches with ▼ (no ▲ bug there). (build 238) Row 17, Neptune's wind swings: lean ▶ ◀ to pump, catch the three wind stars. (build 239) Row 18: no ▲-is-also-JUMP ride left (all checked); Uranus bowling: aim the roll (every kick was a strike) and Polar moved off the ball's 🐾 spot. More of row 18 to polish later (the Mars rover, the Venus volcano, the dust devil...). (build 240) Row 19, open space: catch the comet's ice (the comet had nothing to do). (build 241) Row 20, the Sun: turn the solar panel to the sun lamp (the Light Lab was tap-and-watch; the prism and the ice still are: ideas: ◀ ▶ turn the prism to aim the rainbow at a picture; slide the magnifying glass over the ice). (build 242) Row 21, the volcano coaster: wave at the sea animals from the glass tunnel. Every ATTRACTIONS row has now been visited once; next: polishing rounds. (build 243) The Light Lab's prism is hands-on (aim the rainbow at the cloud). (build 244) The ice is hands-on too (slide the magnifying glass): the whole Light Lab is hands-on. Next polish ideas: more of row 18, then again from row 1. (build 245) The polishing round restarted at row 6 (rows 1–5 are DONE): pass the racers on the Ring Raceway. (build 246) Row 7 inspected and DONE; row 8: echo the ice bells. (build 247) Row 9: spin on the ice (🐾 on the rink). (build 248) Row 10: dive for the moon pearls (▼ on the bungee cord). (build 249) Row 11: the parachute flare (JUMP just before landing). (build 250) Row 12: the quick crack (a route choice on the big wall). (build 251) Row 13: trampoline tricks (▼ seat drop, 🐾 spin). (build 252) Row 14: hide and seek with the bouncy friend (and two pets moved off the surprise room). (build 253) Row 15: the brink at the top of the log flume's giant drop (JUMP pushes the log over). (build 254) Row 16: rocket boosters on the giant Moon coaster (JUMP at the orange rings). (build 255) Row 17: the glide and three landing rings after letting go of a wind swing. (build 257) Row 19: the hoop trail flown in order (the next hoop glows, a whoosh at each, laps), and open space prepares its materials on arrival (no first-turn freeze). (build 258) Row 20: the Sun's flare coaster has three stars to catch with JUMP. (build 259) Row 21: Volcano Island's rock slide has a fork (hold ▲ for the jump ramp and its star). The polishing round has now been over all 21 rows. Second round started at the first row not DONE: (build 260) row 6, Saturn's Ring Raceway has PAINT ARCHES (a lane each: the kart turns green, yellow or pink). (build 261) Row 8: the Ice Palace's snowflake machine puffs big snowflakes to catch (walk or JUMP). (build 262) Row 9: the winding ice trail has six ice crystals to catch with JUMP. (build 263) Row 10: the bungee no longer pushes her off after 12 s on the board (a hidden timer); it waits, with a reminder. Worth a look in the next rows: any other ride that starts or ends by itself after a wait. (build 264) Row 11: the Big Sky Dive no longer drops her after 8 s at the top; it waits, with a reminder, and 🐾 floats her back down. Next: row 12, then onward, looking for anything still only to watch (left on row 8: the ice throne is still tap-and-sit). Also: check the remaining rides for the same ▲-is-also-JUMP problem (three in a row had it: the bungee, the sky dive, the climbing walls). Other sky bodies that only talk when tapped: the Moon's Earth ('wave hello'), Saturn's and Uranus's rings (signs), the Sun's surface; a hands-on idea for the Moon's Earth: wave with ▲ and Earth waves its lights back at night-side cities, and Neptune's windsock (a sign in the windy swing park, which is already hands-on). Next on row 5: look for any other district or island spot that is still only tap-and-watch (grep for `say(` handlers with no control).
  When riding together, the fork is not offered yet: sending the chosen way to friends would let them take it too.
- (build 205) Row 5's third pass reached the planets' fact spots: Saturn's rings (203), Olympus Mons (204) and the Sun's Earths (205) are hands-on now. The little crater (206) and Fix-It Station (207, row 19's second station) are done too. The Planet Hop (208), the solar sail at its top (209) and the Corona Path from the launch tower (210) are this pass's new Sun districts. Next: row 20, more Sun districts (the ground is full: use the sky, as the sail does).
- Pluto's rainbow tower (`plutoRainbowTower`, build 92) is switched off: make it lighter (it was 7–15 % slower in view), then turn it on.

## Speed found in the 2026-11-18 measurements (do these first)
Desktop, software rendering; milliseconds per frame, build 69 (before) → build 72/73:

| Spot | Build 69 | Now |
|---|---|---|
| Mercury: Hall of Infinite Mirrors (+231) | 130 | 198 |
| Mercury: other funhouse rooms (+260 to +310) | | +15 to +28% |
| Jupiter: busiest spots (+150 to +205) | | +7 to +14% |

- **Mercury's Hall of Infinite Mirrors:**
  - the mirror copy of her character is about 55 draw calls (the maze's mirrors cost the same, as they have since build 67: spot +150 has 114 calls);
  - next: a lighter "mirror double" (one merged mesh made from the character: no fur and no separate parts), used by the maze and the hall.
- **Jupiter:** merging still pieces in 30 m zones changed nothing (most pieces are tappable or moving). Next: shared hit boxes for taps, so the visible pieces can merge.

## THE FAMILY'S GAME-WIDE REQUEST (2026-11-18): every attraction up to the Moon coaster / Jupiter playground standard
Bigger, more interactive (steer, jump, climb, choose routes, collect, secrets), each planet unique, easy for a 5-year-old who cannot read,
and NEVER slower. Work through this list one item per cycle (inspect, fix, expand, interact, test, measure, checkpoint):
1. **Speed first.**
   - Jupiter's busiest new spots were 10–20% slower in build 70. Build 72 thins the slides; measure again.
   - Then measure Mercury, Venus, Pluto, Uranus, Saturn, Neptune and Mars (spots on the walking line, build N−1 against N: `pplanet.cjs`-style).
   - Fix any view that got slower.
2. **Mercury:** the mirror maze itself (area 2) is still the build 67 hall:
   - make it a real maze with branching corridors, rotating mirror walls, hidden doors and coloured light per section;
   - connect it into the funhouse;
   - add more funhouse rooms (a crawl tunnel, a forced-perspective hallway).
3. **Earth:** inspect every activity and district.
   - Go through the Toy Town / Art Plaza / farm / pier / hills / trail / Sky Kingdom attractions.
   - Bring the biggest ones up to standard: more levels, routes and interactions.
4. **Saturn:** the raceway is still one ring (3 laps, lanes, boosts, stars, 2 jump ramps).
   - Add a second (outer) ring route chosen by lane at a fork, a tunnel, and a loop.
   - Add free-drive and easy-race modes as two big picture buttons.
5. **Uranus:**
   - Ice Palace: add a second floor of rooms, a frozen bookcase secret passage, and an underground ice tunnel network.
   - Rink: add steering in depth (z) and winding ice trails beyond the oval.
6. **Neptune:** bungee: pick a gentle or a big cord (two jumping boards). Sky dive: more cloud routes and floating platforms.
7. **Mars:** more climbing routes (a second wall with a cave tunnel through it), and a bigger trampoline network.
8. **Pluto:** more inflatable structures (a second tower, an inflatable maze, a matching game).
9. **Venus:** a branching route on the flume (left or right at a fork), and better animated water (scrolling foam, waterfalls).
10. **Moon / Jupiter:** polish (keep as the benchmarks).

## Build 70 follow-ups (do first)
- Run the full smoke test on build 70 and fix anything it finds.
- Jupiter speed: the busiest new spots (x +150 to +205) measured about 10–20% slower than build 69 (desktop). Try:
  - hiding far zones by distance;
  - lighter slides (fewer segments; this was tried but not yet committed);
  - fewer ball-pit balls.
- Measure Mercury the same way (`/tmp` script `pplanet.cjs mercury`).
- Queued family requests:
  - Uranus: an explorable ice castle and a big skating area;
  - Neptune: a controllable bungee and skydive;
  - Mars: a big climbing wall with real climbing, and a trampoline park;
  - Pluto: a huge inflatable park;
  - Venus: a giant log flume;
  - Saturn: a giant launch ride and a drivable ring racetrack.

## Giant Moon coaster (build 69): check on the real iPhone
- Ride it from start to end on the iPhone: is it smooth all the way, especially the spiral lift, the tunnel and the cave? Use ⚙️ → Performance Test at the Moon station.
- Does the first-visit camera sweep (6.5 s) feel good, or too long?
- The coaster fills the Moon's 330 × 170 m area. If the Moon grows, the course (`src/coaster-course.js`, checked by `tests/coaster-course-check.mjs`) can grow with it.

## Shader gate: one clearcoat variant at Jupiter, Saturn and Neptune (since builds 66–68)
`tests/perf/planet-shaders.cjs` reports a `physical` (clearcoat) program compiled on arrival at these planets, rendered outside the main scene (output `srgb`, not the post target), probably a creature or portrait made for a ride. Find it and prepare it at start (`warmPaint` in `main.js`), measured. No wait was measured in build 69's run.

## Talk Together (build 62): needs the family
- Paste the NEW `firebase-rules.json` (Realtime Database → Rules → Publish). `?mpcheck` must say `allowed` for `write talking` and `write call message`.
- Try talking on two real devices (iPhone Safari + another phone): same Wi-Fi first, then one on mobile data. If mobile data does not connect, set up the free TURN relay (MULTIPLAYER.md) and put its URL in `src/mp-config.js`.
- On the iPhone, check that the voices come out of the loudspeaker (not the earpiece), and that game sounds still play.

## Camera after floating down from the whale
In the family's video (3:50), jumping off the whale above the Fluffkin House let the camera show the house wall for about 2 s while it caught up. Make the camera follow height faster while floating (`P.floaty`), measured. (2026-11-17: tried to reproduce in the test browser, but at its 1–2 frames a second she lands within half a second and the camera is fine; it needs a real phone, or a test that steps the game at 60 frames a second, before changing the camera.)

## Character portraits: read back without a GPU stall
The portraits (build 56) are drawn once at start-up and read with a synchronous `gl.readPixels`. Chromium logs "GPU stall due to ReadPixels" (the smoke test makes this one exception). Try `renderer.readRenderTargetPixelsAsync` into a render target, measured on the Pixel and iPhone. It must not undo the Android fix.

## PR #55: build 51 verified, ready for review
The planet graphics branch now includes main through build 50 and the build 51 flight/preparation fixes. PR #55 remains open; the user reviews and merges it.
- Sculpted planet scenery and the 330 m Moon/Mars are retained. Construction is sliced into short tasks, shaders are rehearsed before play, cancelled flights cannot move or hide Dawson later, and private ring textures are freed on departure.
- Desktop focused checks pass: 40 Node checks, 41 learning contracts, saved-world regressions, flight cancellation/retry, save reload/corruption, all nine planets and expanded activities, zero new shader variants/waits, and stable ring texture counts on repeat visits. See `DEVELOPMENT_LOG.md` and `PERFORMANCE_LOG.md` for limits and measurements.
- Final full smoke suite passed **195/195**, run alone, including save corruption recovery and zero console errors/warnings. Results and screenshots are committed with the build.
- Physical iPhone confirmation and future Earth graphics work remain separate tasks.

## Earth graphics (the graphics chat; build 53 onward)
A tour of every district found these still looking like placeholders. Do them in batches, each merged into one painted mesh (`earthkit.js`), measured and smoke-tested:
- **Water that is still a flat slab:** the duck pond and the Lab Gardens pond (the sea and the trail stream are done).
- **White patches on tree tops** in the woods, the farm and Frosty Peaks (x −160, −262, −524): check whether it is meant to be snow or blossom, or a fault in the far-tree model.
- **Art Plaza (x 801–930):** huge blank boards and plain round bushes.
- **Frosty Peaks (x −392):** very bare; snow drifts, icicles, pine trees.
- **Far hills** in the outer districts are single smooth blobs: add tree lines or layered ridges.
- Then the remaining toys built from plain cylinders and boxes (`c.cyl` is used 56 times in `expansion.js`).

## Waiting for the user
- **Build 59 Sprout on the real iPhone:** does Sprout's picture appear on the title screen, and is it smooth to play as?
- **Play Together, a world you share (build 56): paste the database rules once** (`firebase-rules.json`, step 3 of
  `MULTIPLAYER.md`), check that anonymous sign-in is on, then test on two real devices: build together, paint together,
  see a friend's pets, wave, leave and rejoin (the room keeps its world). The first push runs the new GitHub build.
- **Voice between phones on different networks needs a relay (TURN) server** (`VOICE_CONFIG.turn` in `src/mp-config.js` is empty): asked the family (2026-11-20) about a free Metered account. Also: `tests/voicechat.cjs`'s sound-level checks sometimes miss the once-a-second test beep on a slow machine (any build): sample for longer.
- **Paste the database rules once more (build 106: magic bubbles):** `firebase-rules.json` into the Firebase console.
- **Two real phones in one room (builds 100–106):** the shared rocket, the Moon coaster together, the outfit, and the Earth
  train together (one drives, the other taps the train at the station, ride, get off together), and the Venus log ride
  together (build 104). Desktop tests pass; never tried on phones.
- Multiplayer still to share: other multi-seat rides (Jupiter's rides, the Saturn karts); hugs, high-fives, dancing; co-op activities;
  the colouring pictures, karts, seeing a friend's creation in other
  places (nursery, art gallery), and a "friend is here" picture on the map.
- **Rooms refused ("Permission denied") on the phone (build 58):** open `…/discovery-world/3d/?mpcheck` and send the
  lines it shows — they name the database address, whether sign-in worked, and which read or write was refused.
- **Android/Pixel (PR #56, now build 57):** the parent's Pixel check looked good. After the next deploy, re-check the
  three character pictures, turning the phone, and a quality step on the Pixel — and the same on the iPhone.
- **Build 51 planet graphics and travel on the real iPhone:** try the countdown, all planets, Home/map during flight, and returning to a planet. Check startup and any visible pause with the in-game Performance Test. Desktop software-rendering results are recorded separately.
- **Build 50 bigger Moon and Mars on the real iPhone:** walk right to the end; any stutter when a new area appears? Use ⚙️ → Performance Test there.
- **Build 49 Balloon Hills on the real iPhone:** is the balloon fun to watch (the camera steps back), and can she reach the hill slide by PAW?
- **Build 48 rocket ride on the real iPhone:** PAW at the rocket, pick a planet, press the red button. Is the lift-off smooth (no freeze when the flame first appears) and is the button easy to press? Is her face visible in the window?
- **Build 41 native 3D nursery, learning and world props on the real iPhone:** try hatching, dragging snacks, sponge/brush rubs, finger drawing, applying a blanket/outfit, bedtime, closing and reopening. Check voice and calm mode. Desktop verification is recorded separately.
- **Build 40 on the real iPhone:** check the compass menu, saved adventures/book/gallery, calm learning, separate audio controls and the performance report. Desktop verification is recorded in DEVELOPMENT_LOG.md.
- **Is Low Power Mode on?** (asked after the build 36 report: a flat 30 fps everywhere). If not, look for another 30 fps cap.
- **iPhone report after build 39:** expect no 4↔5 bounce under the cap, graphics settling at the best level, the real build number in the title, and no background time counted as a freeze.
- **iPhone report #2:** ask for the in-game ⚙️ → Performance Test → Copy Test Results, with Low Power Mode off, after
  tapping "Test the voice". It shows whether the graphics level recovers (build 33), the real frame rate, and whether speech plays.
- **Confirm the squish fix (build 34b)** on the iPhone Home Screen app after turning the phone.
- **Real-device check of build 36** on the iPhone (and any iPad or Android device the family has): buttons, panels, framing, full screen on Android/iPad, the ⚙️ graphics modes. Emulation passed 10/10, but that is not a real device.

## 0. Bigger planets (the family's request, build 50 onward)
- Build 50's larger Moon/Mars are integrated into PR #55 together with build 51's planet graphics/travel fixes. Finish that PR's verification before expanding more planets.
- The untested larger Mercury/Pluto work is preserved in `docs/wip/build51_mercury_pluto.patch`. Its historical build number now collides with this PR: rebase/review it as build 55 or later, then build and test it before use. Do not apply it as part of PR #55.
- Done: the system (areas built when near, planets freed when you leave), the Moon and Mars (two new areas each).
- **Next, two per build, same pattern** (add to `PLANET_EXTRA` in `planets.js`; measure with `tests/perf/planets.cjs OLD NEW`):
  - **Mercury:** crater fields, light and shadow, a rock-shape matching game.
  - **Venus:** pretend floating cloud platforms and a cloud maze.
  - **Jupiter:** pretend storm platforms, wind and pattern toys, size comparisons.
  - **Saturn:** ring stations, ice sorting, an orbit toy.
  - **Uranus:** a tilt toy, rotation games.
  - **Neptune:** wind and air-current toys.
  - **Pluto:** ice caves, texture matching, the heart as a landmark.
- Later: a picture map for each planet (needs the user to try the big planets first).

## 1. Performance first (the game must not get slower)
- Make the randomized30fps/GPU diagnostic deterministic and investigate its C=0 versus C=3 variation. The actual adaptation code is unchanged from published main; build41 does not claim to resolve that inherited ambiguity.
- **Loading:** about 27 s on the software-rendering test machine (`tests/perf/ba.cjs`). Most of it is the whole-world draw
  rehearsal that prevents freezes. Spread it across the first seconds of play in small pieces (keep the freeze checks at 0).
- **The park and creature area are the heaviest views:** about 710k–735k triangles, 165–244 draw calls. Candidates:
  - more instancing for repeated park props;
  - low-detail versions of far creatures;
  - fewer fur shells on far creatures.
- **Draw calls:** checked after build 37. The park's biggest group is the carousel: sculpted ponies that blink and breathe on skeletons, plus the Blender carousel, so it can't be merged cheaply. The creature area's cost is the creatures. Your own creature costs about 39 draw calls everywhere (body parts, eyes, fur shells): a candidate for a lighter far-camera version.
- **Draw calls, next targets** (the castle front is merged in build 37; run `tests/perf/calls.cjs index.html X` to find more): merge other static clusters the same way. In the castle view, the remaining big groups are at x 398 (39 meshes) and x 403 (30 meshes; probably characters, so check before merging).
- **The x ≈ 454–462 long task (55–79 ms) on the walk into the Adventure Trail:** a CPU profile (build 49) shows no JavaScript run over about 18 ms there. The time is outside the game's code, probably the software renderer. Check whether the real iPhone ever reports a freeze there before doing more.
- **Occasional 50–60 ms long tasks on train trips** at varying places (x −317, 347, 458–463 in different runs). Investigated after build 37: no district building step takes more than 8.8 ms (measured with temporary per-step timing), and the rehearsal draw of a new district takes 1–7 ms. Likely garbage collection or test-machine noise. Next step: a CPU profile across a whole trip, looking for allocation spikes.

## 2. World expansion (streamed districts in `src/expansion.js`)
- **New regions to the left** (🎈 Balloon Hills done in build 49, at x −800 to −668): a dinosaur jungle next (the stairs, `EXP.xMin`, `TRAIN.x0`, `ZONES`, the path, the kerb and the save clamp move with each new region). Each needs:
  - a train station (extend `TRAIN.x0` and `STATIONS`);
  - a map picture;
  - gems;
  - 6+ unique picture-only activities.
- **Indoor spaces:** a hidden playroom and a toy-workshop interior (a new layer), with a door in the world, built only when entered.
- **More secret tunnels** (Woods ↔ Toy Town is done), and a picture "tunnel map" once one is found.

## 3. Creatures and pets
- **Pals react to each other** (wave, play) when two follow you. (The Adventure Trail pal, Clover the goat, was added in build 40.)
- **Idle variety:** sitting, sniffing, looking at you.
- **Followers step aside when you turn round.**

## 4. Graphics, animation, controls
- Low-detail trees for the far background hills.
- Softer sea shading.
- Nicer station platforms.

## Known issues
- **Two real 309–339 ms freezes** in the iPhone session (build 36), place unknown. From build 40 the report names the place: ask for a new report and fix what it shows.
- **One 835 ms long task** on a train trip (desktop, x 202) that did not reproduce.
- **The test browser is very slow** (software 3D), so a few smoke checks are timing-sensitive. Run the full test alone,
  and tap moving characters where they are (use `tapChar` or re-aim), never at fixed spots.

- **(build 161) `tests/perf/compare.cjs`: settle longer before measuring a place's first spot.** The first spot of a place varies by
  ±60 ms between rounds and is the one flagged lately (Frosty -326, Sunny Beach -50, Toy Town 560); reruns showed it the same
  each time. Measure it once more at the end, or wait a few seconds after the walk-through before the first measurement.

- **(2026-11-27, the family's picture) "Everything is dark now"**, which "fixed itself" a moment later. Build 178 found one
  real cause and fixed it: a new friend's picture is drawn into a corner of the game's own canvas (`newFriendPictures`, one per
  frame, e.g. for the dress-up strip); on a frame the game itself did not draw, the screen showed only that picture in the
  corner and the dark page behind (a drawn test of the Sun coaster caught exactly that: all dark purple with Sprout's picture
  in the corner). The world is now drawn again straight after each picture. Watch for reports; if it ever happens again,
  check the adaptive graphics level changes and leaving a room or the caves (G.roomCam / spaceLight) next.
