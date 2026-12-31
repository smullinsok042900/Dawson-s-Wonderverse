# Dawson's Discovery World 3D — development log

Completed changes and how each was tested, newest first. Each checkpoint says what was verified, how, and on what (desktop
browser vs. a real iPhone). The routine and rules are in `CLAUDE.md`; unfinished work is in `NEXT_TASKS.md`; measurements
are in `PERFORMANCE_LOG.md`.



## Checkpoint: build 308 — A FASTER FIRST OPENING

- **The rehearsal before Play** draws one triangle of each thing instead of all of it, into the kind of buffer the game really uses. Scenery slices, merging and texture sharpness are set before it, so nothing is sent to the graphics chip twice.
- **Baked into the page:** the friends' pictures (`src/friend-pictures.json`) and the low-detail trees. The trees are made anew at every build. When a creature or its drawing changed, `node build.mjs` leaves the pictures out with a loud warning and the device draws them as before; `DDW_BAKE=1 NODE_PATH=$(npm root -g) node build.mjs` makes them again (it opens a browser: not while something is measured). `node tests/shipped-page.mjs` fails on a page whose pictures are missing or old.
- **Creatures are sculpted in about half the time**, the same to the last bit.
- **sw.js** opens the saved copy at once and fetches a new build behind it; the first visit no longer downloads the page twice.
- **Tried and left out:** preparing in pieces after Play (jerky first minute), asking for shaders early (no gain), changing lamps (slower). Switches for tests: `?fullwarm`, `?drawfriends`, `?plainload`, `?netfirst`.
- **The speed comparison** (`tests/perf/compare.cjs`) now sets both builds to the same picture quality (level 1). Before, a build could be measured on a lower level because its start had been rougher; earlier numbers may carry some of that.
- `android-rendering.cjs` expected four friends where twelve stand since build 143 (the known "source image" fault): repaired.
- **Still open:** opening the game AGAIN gained only 1 to 4 s of about 25; the runs overlap.

### Tests of the final build 308
- Tests (desktop, software rendering): full smoke test alone 352/353; the one that failed asked for a PNG as the start screen's first picture, and the pictures now come as WebP. That check now asks that every one really shows, and passed in a second start of the test on the same file, so all 353 have passed; `multiplayer.cjs` alone 21/21; `rocket-together` alone passed;
  node tests 323/323; all 18 feature tests passed, among them `sw-update` (update, offline, saves), `dress-saves` (a save of build
  307 opens unchanged), `save-reopen`, `save-copies` and the full `android-rendering`. While about ten browsers ran at once,
  `save-reopen` ran into its 30 s reload limit and `animation-friends` saw a jump between two frames; beside build 307
  `save-reopen` passed (202 s against 307's 240 s), and alone `animation-friends` passed twice with 307's own numbers.
  Speed and loading times: see PERFORMANCE_LOG.md. Nothing here was measured on an iPhone.

## Checkpoint: build 307 — HIGH FIVES, A GIANT BEACH BALL, GIFT BOXES ON THE PLANETS, ANIMALS THAT WALK

- **High five** (`src/multiplayer.js`, `src/shared.js`, `src/main.js`): next to a friend a tap is a high five on both phones, further away it is still a tickle. It goes as an ordinary wave event to `h5:<id>`: no database rule change, older games ignore it. Standing right on top of a friend, the tap used to reach her own creature; the friend goes first now.
- **Ferris wheel, together:** a friend on it sits in a car of your own wheel (token `!f<0-9>` in the pets field; older games ignore it).
- **The giant beach ball** (`src/expansion-next.js`, Treasure Cove +184 to +241): her own walking pushes it, no button to learn. The ball, decorations and crabs are one small unlit mesh; nothing runs when she is away.
- **Gift boxes on four places** (`src/dress-gifts.js`): each gives one new thing for good; until then the shelf shows a gift box with a picture of the place where it hides.
- **Toy animals and following friends take steps** (`src/palwalk.js`): they slid and flipped before. Friends more than 48 m away cost no work.
- **In the Ferris wheel's car** she is 78 % of her size, so ears and hats stay under the roof.

- **Rides for a five-year-old who cannot read** (`src/getoff.js`, `src/ridecue.js`, `src/ridehelp.js`): one flag button in one fixed place gets her off every ride (JUMP used to throw her off by accident); the button that matters glows with a tapping hand and is the only one the voice names; while she steers, the ride lines up the other direction with the nearest star or hoop, never against her and never with hands off; an early JUMP is used at the right moment; the hot-air balloon stays up when she lets go; the sky dive lands softly by itself. Block squares are 46 px (were 34 x 30), sliding lays a row. A tap on a planet flies there. The tests that got off with JUMP now press JUMP (she must stay on) and then tap the flag.

- **The closed dress-up menu** left a third of its round dice and mirror buttons on the screen; it slides all the way out now (`tests/dress-closed.cjs`).

### Tests of the final build 307
- Tests (desktop, software rendering): full smoke test alone 352/352; `multiplayer.cjs` alone 21/21; `rocket-together` alone passed;
  node tests 305/305; all 55 feature tests passed. On the first round: `cove-beachball` (drawn) found that the 1.6 times bigger ball rolled
  away before the 🐾 offered its kick, and that a late jump pushed it; both fixed in the game. `trail-zip` missed one
  exactly timed jump while the machine was very busy and passed twice afterwards, unchanged. `dress-saves` was started without
  its old build; started rightly it passed: a save of build 306 opens unchanged. The speed runs at the cove and the farm and
  most feature tests ran before the last small changes (the ball's kick and jump, the closed dress-up menu); the tests
  those touch ran again on the final file. Speed: see PERFORMANCE_LOG.md. Nothing here was tried on an iPhone.

## Checkpoint: build 306 — A REAL RUN, ARMS UP ON RIDES, DROP TOWERS, A TIDIER EARTH

- **Her run and her rides** (`src/creatures.js`, `src/characters.js`, two values more in `src/main.js`): the foot on the ground now moves back with the ground and each step has a small leap (the feet used to cover a quarter of the ground she did, so they skated). On rides she looks about, sways, bobs with speed, and cheers with both arms when an open ride gets fast or drops. Only the picture of her body: her speed, her jump and the buttons are unchanged. `tests/animation-run.test.mjs` measures the feet.
- **Drop towers** (`src/expansion-next.js`, `src/wacky.js`): back after being taken out of 288 for speed. The still towers are part of the landing's ground (about 1,150 triangles, no draw call more); the balls are drawn only while they fall.
- **Overlaps 2** (`src/expansion.js`, `src/world.js`, `src/scenery-detail.js`, `src/follow-line.js`): Earth's 47 back-row trees come from a fixed seed with 23 keep-out stretches (each load used to place them afresh); the garage tree and the studio workbench moved. Friends change sides one at a time after a turn and stay out from under the arrow pad (with 15 friends: 1.56 of them under it on average before, 0 now).
- Tests: `multiplayer.cjs` waits until the second player has kept the room before it reloads her page.

- **Her legs keep time with the ground on every screen** (`src/main.js`): her steps were counted with at least a sixtieth of a second for every picture, so on a faster or uneven screen her legs ran ahead of her. They use the real time now.

### Tests of the final build 306
- Tests (desktop, software rendering): full smoke test alone 350/350; `multiplayer.cjs` alone 21/21; `rocket-together` alone passed;
  node tests 271/271; all 20 feature tests passed. On the first round three failed. `animation-smooth` found a real old fault
  (her legs ran ahead on fast or uneven screens; fixed, see above) and one of its checks needed full stride before it
  measured letting go; `animation-friends` judged the waving arm by the picture's length instead of the friend's own
  clock and looked for glances for too short a time (same limits, right clock); `panel-buttons` was the paint colours,
  already fixed in 305. Speed: see PERFORMANCE_LOG.md. Nothing here was tried on an iPhone.
- The first fixed tree seed made the Trail slower (+3.8 % over two runs, +10 % at 436 and 538): it gave the Trail 11
  trees where the random rows had 10 on average. Another seed with no crowded spot was picked, and the tests that walk
  among those trees ran again.

## Checkpoint: build 305 — A PAINTED SKY, FRIENDS THAT WAVE, BUTTONS FOR SMALL HANDS

Put together from five slices on build 304, each written by its own helper; the notes with every number are in the HELPER_*_NOTES.md files.
- **Sky and meadow** (`src/earth-sky.js`, `src/nature.js`): one picture painted at loading in place of the computed gradient; clouds, horizon glow, a rainbow that drifts in during the first minutes; flowers painted into the lawn's own tile (same size, same draw calls).
- **Friends notice her** (`src/boing.js`, `src/life.js`, `src/planet-life.js`, `src/critterkit.js`, `src/friends.js`, `src/creatures.js`): hello hop, a wave that ends by itself, her friend waves back only while she stands still and stops the moment she moves; whatever she taps squashes, springs up and wobbles to rest. Friends that hold something wave with the free hand (brush, block and wrench used to swing through their faces).
- **Touch controls** (`src/main.js`, `src/style.css`): one big arrow pad; every control follows its own finger; empty ground needs a real tap (lifted within a second, moved less than 18 px); near misses search rings of 14, 28 and 44 px from the inside out; buttons in panels at least 56 px (paint colours and blocks 48). The paint colours sit in two rows of five between the pad and the round buttons (made bigger, they first wrapped over the picture she paints; the full game test caught it, and `tests/panel-buttons.cjs` now checks that they never cover the picture, her or the controls). Two old bugs found on the way: 81 pets in a list that could not scroll, and four map pictures off the screen on two Android sizes. The devices check changed with the pets list: a real finger slides it and every tile must come fully into view.
- **Play Together** (`src/multiplayer.js`): the ride is one more word in what a friend sends (older games skip it, no change to the database rules); up to seven quiet tries to get back into the room after a reload (it was one). `?mpcheck` cleans up what it wrote and calls a private room list good.
- **Tests:** `tests/dressup.cjs` runs in four parts (`--parts`), with every check kept; it took over 30 minutes because its no-drawing switch never reached the page.

### Tests of the final build 305
- Tests (desktop, software rendering): full smoke test alone 350/350; `multiplayer.cjs` alone 21/21; `rocket-together` alone passed;
  node tests 260/260; all 42 feature tests passed. The first full smoke run had 347/350: the bigger paint colours lay over
  the picture; fixed, then run again from the start. The last two changes (the sky dome's triangles, where the colours
  sit) came after most feature tests, the speed runs and `multiplayer.cjs`; the five tests they could touch (panel-buttons,
  touch-controls at both sizes, devices, animation-friends) ran again on the final file. `multiverse` failed once: she had walked past the line, but the test compared a rounded position
  with it; it compares the exact one now, with the same line. Speed: see PERFORMANCE_LOG.md. Nothing here was tried on an iPhone.
- A cheaper sky dome (32 x 24 parts in place of 48 x 40) was tried and taken back: the glow and the rainbow vanished and
  the clouds became spikes. No test saw it, the before and after pictures did.

## Checkpoint: build 304 — FRIENDS SIDE BY SIDE, AN EASIER DRESS-UP MENU, A START OVER NO TAPS CAN SET OFF
- Three finished slices on top of build 303, together so that they need one full test run.

### Start over needs a three-second hold (touch helper's work)
- Start over and putting a copy back need a three-second hold after the first tap (`src/hold-sure.js` replaces
  `sure-tap.js`). Build 302's guard stopped double taps and quick rows, but a double tap, a pause of 1 to 5 seconds and one
  more tap still erased the game: measured, 4 of 4 runs.
- It acts when the finger lifts on the button, after 3 s by the finger's own times and 3 s of drawn frames (one frame counts
  250 ms at most, so a stall cannot pass for a hold). Sliding off, a second finger, a cancelled touch, a scroll or a hidden
  page starts again from the beginning. The copy made before erasing (build 300) is kept as before.
- To check on the real iPhone: holding must not bring up Safari's long-press menu.

### Fewer things inside each other (overlap helper's work)
- `tools/overlap-audit.mjs` sees inside merged scenery and counts two different things that share space: 171 → 129 on the
  19 planets, islands and dimensions; `--check` reports new ones. Many of the rest are meant (a post through a table), not all have
  been looked at yet. Moved: the trees in Upside-Down Land's houses and castle, 29 ground rocks, three mounds on Pluto.
- `src/follow-line.js`: pets, buddies, baby dinos, paw pals and baby Fluffkins share one line-up (they had three that did not
  know of each other). In the page at 844x390, frames with two friends inside each other: 6 friends 36.4 → 2.2 %, 15 friends
  99.3 → 8.1 %; with one inside her 13.9 → 1.5 % and 21.7 → 0 %. Bubbles on each other: 27.7 and 36.6 → 0 %.
- Left: after she turns round, friends still cross each other for a moment (walking left, 23 % of frames).

### An easier dress-up menu (dress-up helper's work)
- Picture cards about 81 → 103 px at 844x390, four across; bigger shelves and friends. The 🎲 is a big round button (86 px)
  beside her friend that wobbles now and then; a 🪞 above it turns her friend all the way round in a golden frame. While dressing,
  only the menu, these two and the ✔ show.

### Tests of the final build 304
- Tests (desktop, software rendering): full smoke test alone 350/350; `multiplayer.cjs` alone 20/20; `rocket-together` alone passed;
  node tests 244/244; all 27 feature tests passed; `tools/overlap-audit.mjs --check`: no new overlaps. Speed: see
  PERFORMANCE_LOG.md. Nothing here was tried on an iPhone.

## Checkpoint: build 303 — SWIMMING, A LIVING ROCKET, A SKY DIVE THAT LISTENS, MORE DRESS-UP
- Five finished slices (four made as builds 296 to 299, never published, and the sky-dive fix) on top of build 302, together so that they need one full test run.

### SWIMMING STROKES, LEANING BOATS AND A LIVING ROCKET (animation helper's work) (made as 296)
- Rides, the boat, the rocket and swimming move more like the real thing. In the water her friend now swims instead of
  hanging in a jumping pose: she lies into the way she swims, kicks her feet, every swim-up is one stroke of her arms,
  and floating still she treads water and bobs gently.
- On the train, the karts and the coasters she is pushed back into her seat as the ride speeds up and tips forward as it
  slows down.
- The sailboat leans softly into a turn and comes back up (it used to tip the instant ◀ ▶ was touched), lifts its bow as
  it picks up speed, and she rocks with it.
- The rocket: she walks and hops in, it trembles on the pad during the countdown, wobbles a little as it leaves the pad
  and steadies, sways gently coming down and settles onto its legs.
- `tests/rocket-cancellation.cjs` taps the pulsing 🚀 button with `force: true` (like `animation-rides.cjs`): it had
  failed 3 of 4 cases since the button started pulsing, the same before this build, because Playwright waits for a
  "stable" element that never stops moving. The checks themselves are unchanged.

### MORE COLOURS, PATTERNS, HATS AND SHOES; HEADPHONES THAT FIT (dress-up helper's work) (made as 297)
- Dress-up grew again: six more paint pots (20 in all: red, peach, deep green, deep blue, brown and night are new), four
  new patterns (zigzag, checks, little flowers and little moons, each with its own round picture), three new hats (a
  strawberry, a frog hat with a smile and a pirate hat with a white star, no skull) and two new pairs of shoes (sparkly
  glitter shoes and stripy candy boots). Each new hat has a real 3D shelf picture.
- Pictures taken inside the game (`screenshots/dressup-new-things-ingame.png`, five friends from five sides) showed the
  headphones' cups hidden inside Pip's big head. Headphones now measure each friend's head once, the first time they are
  worn, and sit just outside it (other hats are not widened).
- Play Together: the longest look code is still 54 letters; an older game drops an unknown pattern or pair of shoes and
  shows the rest. Nothing new runs per frame; no new material, shader or draw call.

### MARS'S CLIMBING PARK AND PLUTO'S INFLATABLE PARK WITHOUT A HITCH (iPhone helper's work) (made as 298)
- Walking up to Mars's climbing park or Pluto's inflatable park no longer gives a small hitch: both are now built a part
  per frame (Mars 5 parts: cliff; flag and gems; climbing and cave tunnel; trampolines; bounce meter and the rest. Pluto 6
  parts: song pads; obstacle course and tower; slide; bounce pit; tunnel and hide-and-seek; merge). The same objects are
  made in the same order, the area appears only when complete, and it is finished at once if she lands inside it.
- Node timing of the longest walking frame (desktop JavaScript only, not iPhone; median of 5, twice): Mars 10.0 / 12.9 →
  8.5 / 6.5 ms, Pluto 10.0 / 12.3 → 6.9 / 5.3 ms.

### MATTE ROCK INSTEAD OF SHINY BALLS ON THE MOON, MARS AND VENUS (graphics helper's work) (made as 299)
- The big round rocks on the Moon, Mars and Venus (the Moon's crater rim and floor, its mountain and cave hill, Mars's
  cave hill, Venus's 14 splash-pool rim rocks and 6 sandstone mounds) were shiny plastic balls (each its own
  clearcoat material). They are now matte rock with darker feet, paler tops and patchy crater spots, painted in vertex
  colours into the planet ground's existing material (`rockMounds()` in `control-rides.js`), and drawn together: 26
  separate balls became 5 meshes. The Moon cave's tappable mouth stays its own mesh.

### The sky dive answers her at once
- Turning round in the air took most of two seconds, and the path depended on how fast the device was (0.8 m sideways and
  0.9 m in height between 60 and 10 frames a second). Now the fall is worked out in steps of at most 1/60 s and she
  answers the joystick twice as quickly: the same turn moves her about 5 m instead of 2.7 m, and the path is the same at
  60, 30, 20 and 10 frames a second. The speed of the fall, the hoops and the parachute are unchanged.
  `tests/skydive-steer.test.mjs` is new (no browser needed).

### Tests of the final build 303
- Tests (desktop, software rendering): full smoke test alone 350/350; node tests 221/221; all 32 feature tests passed. Two of
  them first failed beside other jobs. `rocket-together` (landings 2.3 s apart, limit 2 s) missed its limit twice, then passed
  3 of 3 on this build and 3 of 3 on build 302: each phone lands when its own planet is ready, so a busy test machine
  spreads the landings. `moon-life` ran into Playwright's 30 s limit for reloading the page, on build 302 as well; it now
  has the 180 s limit the other tests use, and passes.
- `multiplayer.cjs` alone 20/20. Speed: see PERFORMANCE_LOG.md. Nothing here was tried on an iPhone.
- Known, not fixed here: "Start over" (build 302) is safe from double taps and quick rows of taps, but a double tap, a pause
  of 1 to 5 seconds and one more tap still erases. The next build asks for a 3-second hold instead.

## Checkpoint: build 302 — BUILT-LOOKING SCENERY, WHOLE OUTFITS FOR FRIENDS, SMOOTHER ARRIVALS
- Three finished slices (made as builds 292, 293 and 295, never published) on top of build 301, together so that they need one full test run.

### BUILT-LOOKING SCENERY AT NO EXTRA COST (graphics helper's work) (made as 292)
- Eighteen flat blocks around the game now look like real built things. The Volcano Island stairs are layered lava rock;
  the Mars canyon and the Moon's steps have rock layers and dusty tops; the toy house, the Fluffkin House, the barn, the hen house, the bubble houses and the upside-down houses
  have siding, corner posts, eaves and framed doors and windows. On Earth the Playhouse toys, the sledding steps, the
  Balloon Hills steps, the crystal cave, the paddock fence, the seaside counter and steps, the jetty and the pier are
  planked, stacked or stone-built. Snow edges wind in and out instead of a hard line, and the sea no longer flickers
  against the beach.
- Everything is painted into materials the game already had (`shadeFn`, `bevelBox`, `putBlock` in `src/spacekit.js`); no
  new materials or shader programs, and many separate pieces became one, so draw calls are the same or fewer.
- Uranus's Ice Palace keeps its old look: its new trims measured about 5 % slower right in front of it.

### FRIENDS SEE HER WHOLE LOOK; NEW OUTFITS (dress-up helper's work) (made as 293)
- In Play Together, friends now see each other's whole dress-up look: the body colour, the pattern and its second colour,
  the eye colour, and the clothes (tops, dresses, skirts and tutus, shoes), as well as the hats and glasses they already
  saw. The look travels as one short checked text (new optional player field `d`, at most 54 letters, each piece checked
  against this game's lists). An older game simply ignores it.
- **The family must paste `firebase-rules.json` into the database again** (MULTIPLAYER.md). Until then the game leaves
  `d` out by itself and friends see the outfit as before.
- Four new outfits (pajamas, a superhero suit, a striped jersey and sandals) and two new things to wear (headphones and a
  ladybug backpack).
- No extra draw calls for a dressed friend (20 on a friend's screen, the same as on her own); a friend's look is rebuilt
  only once they stop tapping (0.6 s).

### VENUS'S LOG RIDE AND PLUTO'S PARKS WITHOUT A HITCH (iPhone helper's work) (made as 295)
- Walking up to Venus's giant log ride or into Pluto's bounce-castle park no longer gives a small hitch. Both are now
  built a little at a time over a few frames (`venusLogRideSteps`, 6 parts; Pluto's bounce-castle park 5 parts and its
  icy plains 2), and they still appear only when complete; if she lands inside one it is finished in that frame. The same
  objects are made in the same order.
- Node timing of the longest walking frame (desktop JavaScript only, not iPhone): Venus 13.5 → 4.5 ms, Pluto 13.7 → 9.6 ms.
- Still one piece: Mars's climbing park and Pluto's inflatable park (other helpers' files).

### Start over cannot be tapped by accident any more
- Start over asked first, but any second tap erased everything, however fast: a double tap was enough. Now (`src/sure-tap.js`)
  the question must have been on the screen, untouched, for a second, and the finger must come down a second later too, so
  a double tap, a row of quick taps or a phone that is busy for a moment never erase anything. "Put this copy back" has
  the same protection. `tests/start-over-sure.cjs` is new.

### Tests of the final build 302
- Tests: all on the final build-302 file, desktop browser with software rendering, not on an iPhone. `node --test` 214/214.
  Full smoke test **350/350**, run alone. All 48 feature tests of the slices passed. Two needed another run:
  `multiplayer.cjs` failed one check beside other browser jobs (back in the room after a reload) and passed **20/20** alone;
  `start-over-sure.cjs` **7/7**, four times, after its own check for the restarted page was corrected (it looked before
  the page's load event). Speed: see `PERFORMANCE_LOG.md`.

## Checkpoint: build 301 — A SMALL ERROR NEVER ENDS HER GAME
- One error in any toy used to stop the whole world (the next frame was only asked for at the end of the last one), and the
  "Oops" screen, all words, covered it. Now the next frame always comes, the error is still reported, and nothing covers
  the game while the world moves.
- Only when five frames fail within three seconds, or the game cannot start, does the Oops screen show: a sleepy star and
  one big round ↻ button. Her game is saved first.
- Tests: all on the final build-301 file, desktop browser with software rendering, not on an iPhone. `node --test` 202/202.
  Full smoke test **350/350**, run alone. `calm-errors.cjs` **8/8**: after one failed frame she still walks and nothing
  covers the game; a stuck game shows the button with its arrow, and one tap starts it again with her progress.
  `save-copies.cjs` 12/12 and `save-reopen.cjs` passed. Speed: see `PERFORMANCE_LOG.md`.

## Checkpoint: build 300 — SAVE COPIES (a safety net for her progress)
- Everything she has found lived in one place with no copy: a damaged save or "Start over" lost it for good, and it could
  not move to a new phone. Now (`src/save-copies.js`, in IndexedDB, apart from the game's own save):
  - the start of each day she plays is kept by itself, for the last seven days;
  - the game from just before "Start over", or before an earlier copy is put back, is kept too (the last five);
  - ⚙️ lists the copies (two taps to put one back), saves a copy to a file, and opens one from a file. A wrong file, a full
    or a blocked storage changes nothing.
- The device is asked not to clear her game when space is short (not in Firefox, which would show a question).
- Numbered 300 because builds 292 to 299 were already taken by work still being tested; this one does not need them.
- Tests: all on the final build-300 file, desktop browser with software rendering, not on an iPhone. `node --test` 202/202.
  Full smoke test **350/350**, run alone. `save-copies.cjs` **12/12**: Start over with the real buttons, one tap only
  asks, two taps bring the erased game back, a copy goes out to a file and comes back, a wrong file changes nothing.
  `save-reopen.cjs` (close, reopen, damaged save) passed. Speed: see `PERFORMANCE_LOG.md`.

## Checkpoint: build 291 — PLAY TOGETHER INSIDE AND IN THE REEF (multiplayer helper's work)
- Two friends who go into the igloo, the lighthouse, the greenhouse, the space station or the secret tunnel together now
  see each other in there. Those insides are west of the database's position limit (-2000), so a friend inside was sent
  clamped to -2000 and each was alone. Now their position is sent 5000 m nearer with a '<' mark on the layer (like '^'
  past 9000) and unpacked back. No database rule change.
- Diving together in the Deep Reef, a friend breathes scuba bubbles as she does, and a swimming friend's ring is drawn
  under them instead of up on the grass.
- Checked and already working together: sailing, the rocket, the ball pit walk-across. Not done yet: a friend on the kart,
  the whale or the carousel is drawn seated without the vehicle.
- Outside a room nothing new runs (one comparison per sent state).
- Tests: all on the final build-291 file, desktop browser with software rendering, not on an iPhone. `node --test`
  198/198. Full smoke test **350/350**, run alone. `multiplayer-extra.cjs` **29/29**, run alone: it goes into the igloo
  with the real 🐾, walks with ▶ and ◀, dives with the real 🤿 and swims with ▶, and two friends see each other in there.
  `multiplayer.cjs` **20/20**, run alone. `space-together.cjs` 7/7. Neighbours with `&norender`: `insides.cjs` and
  `reef-dive.cjs` all passed.
- Speed (`tests/perf/compare.cjs seaside` against build 290, 4 runs, two in each order): −34 66.0 → 66.0,
  −50 63.5 → 63.0, −70 60.0 → 61.8, −88 63.5 → 64.2 ms; all spots +0.8 %, every spot "same" in every run. Outside a Play
  Together room nothing new runs.

## Checkpoint: build 290 — AN iPHONE CHECK-UP (mobile helper's work)
- When Safari refuses to restart the sound, the game no longer shows its "Oops" screen. It saves at once if the phone
  takes the 3D graphics away, and makes room for the save when the phone's storage is full. Mercury's mirrors, Venus's
  water and the tunnel pictures no longer pile up in memory trip after trip; pinching no longer zooms the page; adaptive
  quality steps down twice as fast under 22 fps.
- Landing on a planet and walking into its bigger areas is done in many small steps: an area is built a part per frame
  and appears only when complete (finished at once if she lands inside it), planet-wide things are built during the
  flight, and shapes go to the graphics chip a piece per frame into the existing warm-up target (no new shaders).
- `tools/phone-check.cjs`: ROBUST=1 checks (memory over repeated trips, background, refused sound, pinch, context loss),
  PHONE_WALK=0 / PHONE_PROFILES for running in parts, the portrait tip check and the median frame per place.
- Tests: all on the final build-290 file, desktop browser with software rendering, not on an iPhone. `node --test`
  198/198. Full smoke test **350/350**, run alone. Phone toughness check (`ROBUST=1 PHONE_WALK=0`, the iPhone 11 landscape
  profile, on the desktop): **all passed** (memory over repeated trips, going to the background and back, refused sound,
  pinch, a lost 3D context saving at once and showing Try again, no page errors). `save-reopen` passed run alone. Feature
  tests with `&norender`: mercury-maze, mercury-funhouse, saturn-rides, moon-life, sun-coaster, mars-climb-wait,
  uranus-palace-wait, jupiter-world, neptune-bungee-wait and phone-layout all passed.
- Speed against build 289 on all ten planets, two runs each (one in each order): every planet is faster, by 14.5 % (Venus)
  to 20.7 % (Moon) over all its spots, with the same draw calls. The numbers are in `PERFORMANCE_LOG.md`.

## Checkpoint: build 289 — THE GIANT BUBBLE WAND AND THE JELLY DRUMS (expansion helper's work)
- Bubble Universe, past the foam friend: a giant bubble wand stands by a tub of soap. Each 🐾 blows into it and the soap
  bubble swells in the ring; the third blow lets it float up into the sky, wobbling. Jump up into it (or tap it) and it
  pops into rainbow sparkles, with the fact that bubbles are always round.
- Squishy Jelly World's park: four smiling jelly drums in a row from big to little. Each 🐾 bonks the next one; it wobbles
  and sings its note (the big one low and slow, the little one high and quick), and after all four they play a little
  tune: big things sound low, small things sound high.
- Cost: the tub and ring join area 2's existing batch (0 new calls; the bubble is 1 call only while it exists); the drums
  are one unlit movers mesh (1 call, no per-frame work once still).
- Tests: all on the final build-289 file, desktop browser with software rendering, not on an iPhone. `node --test` all
  pass. Full smoke test **350/350**, run alone. New tests with the real 🐾: `bubble-wand.cjs` passed both with `&norender`
  and drawn. The drawn run first found a real bug: a bubble released next to her popped on her at once. Fixed, so it pops
  only when she jumps up into it or it is tapped, with a pink and blue rim so it is easy to see. `jelly-drums.cjs` passed
  with `&norender` and drawn, and its neighbours `jelly-hills.cjs` and `jelly-mould.cjs` passed. Pictures of both:
  `expand-shots.cjs bubble` and `drums`.
- Speed (`tests/perf/compare.cjs`, numbers in `PERFORMANCE_LOG.md`): the Bubble Universe against build 287 over 8 runs,
  all spots +0.2 %, every spot "same" (one run said "faster" at 206). The Squishy Jelly World over 4 runs, all spots
  −0.6 %, every spot "same".

## Build 288 was held back — THE GRAVITY DROP TOWERS (not shipped)
- The cheaper drop towers were tried as build 288, but against build 287 the spot where they are seen was still slower
  (spot 70 44.3 → 48.8 ms, +10 %, slower in all 4 runs; spot 90 +6 %; 3 more draw calls), so they stay switched off
  (`src/wacky.js`) and build 288 was not shipped. The expansion helper is making them cheaper again.

## Checkpoint: build 287 — SMOOTHER, MORE LIFELIKE MOVEMENT (animation helper's work) and a keyboard fix
- Her friend now moves more like a living toy: the walk eases in and out, steps keep pace with the ground (no sliding),
  turning round is a quick swing with a small lean, and she leans forward when she speeds up. A jump starts with a little
  crouch, stretches up, tucks at the top and lands with a soft squash and one small bounce; the second jump adds a happy
  spin (not with ⚙️ gentle movement). Ears, antennae and tails follow a moment behind, blinks are soft, she breathes and
  fidgets while standing, and settles into her seat on rides. Pets and wandering creatures turn, hop and land smoothly at
  any frame rate. Looks only: no speed, jump height, collision or physics value changed; no new materials or shaders.
- Fixed: after the 👗 panel was opened and closed, the keyboard arrows walked at speed 0 (`keys.scale` was set to false
  with the other keys). Phones were not affected. New `tests/dress-keys.cjs`.
- Tests (desktop, software rendering): animation-smooth 27/27, new dress-keys 5/5 (4/5 on build 286: the keyboard check
  after dress-up fails there, as it should), dressup 22/22, dress-together 4/4, train-together 6/6, dress-saves 4/4;
  node tests 193/193.
- Speed against build 286 (`compare.cjs`, both orders): seaside 4 runs, −34 87.0 → 84.8, −50 78.5 → 75.5, −70 78.3 → 77.3,
  −88 82.8 → 86.3 ms, all spots −0.8 %; moon 2 runs, all spots +0.8 %; woods 6 runs (two flagged one spot each, +21 % and
  +22 %, which the other runs did not repeat), −160 141.2 → 143.3, −185 156.3 → 155.3, −211 153.7 → 151.7,
  −240 154.2 → 148.2, −255 153.0 → 155.0 ms, all spots −0.6 %. Draw calls unchanged.
- **Full smoke test** (run alone, on this exact file): 350/350 checks passed. Not measured on an iPhone.

## Checkpoint: build 286 — PLAY TOGETHER: SHARED MOMENTS, COLOURS AND RIDING TOGETHER (multiplayer helper's work)
- When a friend in the same room sets off the Venus volcano, Neptune's diamond rain, Saturn's hexagon storm, the Moon
  Garden greeting, the jungle rain stick, the conch wave or the toy dominoes, everyone standing nearby sees and hears it
  too. Friends see the colour picked on the colours shelf. Riding the train together, the driver sits in their own seat.
  The room's 🚂/🚀 "go to my friend" pictures sit in the 👋 🫧 🚪 row so the door button always fits on a phone.
- Nothing new runs when not in a room (one property check in each hook). No database rule change.
- Tests (desktop, software rendering): multiplayer 20/20, multiplayer-extra 26/26 (its domino check now walks to the
  dominoes, 245 m in, as toy-dominoes.cjs does), space-together 7/7, train-together 6/6, dress-together 4/4,
  dress-saves 4/4, venus-volcano-garden 7/7, neptune-diamond-rain 10/10, saturn-hex-hop 8/8, saturn-moon-garden 12/12,
  jungle-puddles 13/13, turtle-conch-wave 11/11, toy-dominoes 10/10; node tests 193/193.
- voicechat: 33/34 or 32/34, run alone. The one or two checks that miss change from run to run (how loud a friend's
  voice arrives, or the 🗣️), and build 285 misses them the same way when run alone (33/34 twice). This machine's fake
  microphone and slow software audio make those level checks unreliable here; this build changes no voice code.
- Speed against build 285 (`compare.cjs`, both orders): venus 4 runs, 40 52.3 → 51.0, 60 51.3 → 50.0, 100 52.3 → 51.8,
  160 59.0 → 59.5, 236 53.5 → 54.3, 270 49.8 → 48.8 ms, all spots −0.9 % (one run flagged 40 and 60, the other three did
  not); jungle 2 runs, all spots −0.3 %, every spot "same". Draw calls unchanged.
- **Full smoke test** (run alone, on this exact file): 350/350 checks passed. Not measured on an iPhone.

## Checkpoint: build 285 — THE BALL PIT CAN BE WALKED ACROSS (the family's request)
- Walking over the ball pit's deep part used to start swimming and sink her, and climbing out the far side was hard, so she
  often ended up in the secret underground without meaning to. Now she walks across on top of the balls like the rest of
  the pit (`shaftCover` in `src/main.js`). She goes down only when she asks: ▼ (or the stick pulled down), the down
  picture bubble, or the 🐾 while standing on the deep part. Swimming back up, she stands on the balls again.
- Tests (desktop, software rendering): new `tests/ballpit-cross.cjs` 8/8, both without drawing and drawn, with the real
  ▶ ◀ ▼ and 🐾 (walk across with ▶ and back with ◀ staying on top, standing still stays on top, ▼ and the 🐾 dive, JUMP
  swims back up); caves 26/26, underground-camera 16/16, star-bits 19/19; node tests 192/192.
- Speed against build 284 (`compare.cjs underground`, 6 runs, three in each order): 5 m 128.8 → 132.2, 9.4 m 130.3 → 134.2,
  20 m 117.3 → 117.2, 40 m 103.7 → 103.2, 52 m 99.8 → 100.2 ms; all spots +1.2 %. Two single runs flagged one spot each
  (+13 %, +15 %) and neither repeated in the other five runs; draw calls unchanged. The only new work per frame is a few
  comparisons. Counted as the same speed. Seaside against build 284 (4 runs): every spot "same".
- **Full smoke test** (run alone, on this exact file): 350/350 checks passed. Not measured on an iPhone.

## Checkpoint: build 284 — A MUCH BIGGER DRESS-UP (the family's request; dress-up helper's work)
- Patterns and a second colour for her friend; 🎲 "surprise me"; 10 new things to wear, with real shelf pictures made from
  their own 3D models.
- A new 👕 shelf of whole outfits: tops and dresses (T-shirt, sailor top, spotty dress, sparkly gown, sweater, raincoat,
  overalls, swimsuit), skirts and tutus, shoes and socks. One tap wears, a second tap takes off.
- A new eye-colour shelf (12 colours; the first card gives back her friend's own eyes).
- Worn things on the same bone are drawn as one joined mesh: fewer draw calls (62 → 60 with four things worn), no new
  shader programs. Tops and shoes are painted into the body (0 extra draws).
- Saves: new fields `clothes` and `eyes`, cleaned on load; an old build's save loads unchanged (`tests/dress-saves.cjs`).
  Play Together shows her accessories and colour as before (clothes, pattern and eyes stay local, on purpose).
- Tests (desktop, software rendering): dressup ALL PASSED, dress-together, dress-saves (a build-283 save loads unchanged),
  reef-dive 21/21 (its surfacing check now reads the boat in the frame she is back in it and waits for the boat to stop
  before diving: holding ▲ sailed the boat on several metres on this slow machine; the same test passes on build 283);
  node tests 192/192.
- Speed against build 283 (`compare.cjs seaside`, 4 runs, two in each order): -34 73.0 → 70.8, -50 69.8 → 69.8,
  -70 68.3 → 68.3, -88 70.0 → 73.0 ms; all spots +0.3 %, every spot "same" in every run. Draw calls unchanged.
- **Full smoke test** (run alone, on this exact file): 350/350 checks passed. Not measured on an iPhone.

## Checkpoint: build 283 — FIVE NEW ISLAND AND WORLD ACTIVITIES (expansion helper's work)
- JUNGLE ISLAND: the rain stick and the puddle splash (rain, puddles to splash in, flowers open, a rainbow).
- TURTLE BEACH: the conch shell wave (blow the conch, a wave washes in and leaves treasures on the sand).
- TREASURE COVE: the tide pool peek (friends peek out of the pools).
- GIANT TOY UNIVERSE: the giant dominoes (push one, they all fall).
- SQUISHY JELLY WORLD: the rainbow jelly mould (three layers and a cherry).
- Every 🐾 spot is 2.2 m beside its thing so she does not hide it; small pieces were made bigger; checked in pictures.
- Held back: Wacky Gravity World's drop towers made the spot next to them 12.5 % slower (36.4 → 41.0 ms, every round), so
  they are switched off (`src/wacky.js`) until they are made cheaper.
- Tests (desktop, software rendering, norender): jungle-puddles 13/13, turtle-conch-wave 11/11, cove-tidepools 15/15,
  toy-dominoes 10/10, jelly-mould 13/13, reef-dive 21/21; node tests 147/147.
- Speed against build 282 (`compare.cjs`, both orders): jungle +0.8 %, turtle −0.6 %, cove −0.9 %, toy −0.9 %, jelly +1.7 %
  (all inside noise); wacky without the towers +0.2 % (2×2 runs; `PERFORMANCE_LOG.md`).
- **Full smoke test** (run alone, on this exact file): 350/350 checks passed. Not measured on an iPhone.

## Checkpoint: build 282 — SCUBA DIVING FROM THE BOAT: THE DEEP REEF (the family's request)
- While sailing the open ocean a 🤿 button sits under ⚓/🗺️. It dives her straight down from the boat into THE DEEP REEF
  (`src/reef.js`), a 400 m underwater world to swim all over (faster swimming there, ◀ ▶ and ▲, a blue sea haze, her scuba
  bubbles). Swimming up to the top for a moment, or tapping ⛵, climbs her back into the boat right where she dived.
- Ten things to do, every one answering a tap or the 🐾: the anchor rope under the boat; the CORAL SONG (six corals, one note
  each; all six plays a tune); the KELP FOREST with three shy seahorses to find; five BUBBLE RINGS to swim through; the
  SUNKEN SHIP's five gold coins (counted aloud) that open its treasure chest; the GLOW CAVE's five glow stones; the FISH
  FEEDER shell (a school swirls round her); the MANTA RAY's loop-the-loop; the SINGING WHALE; the CLAM CHOIR. Fish schools, a
  turtle and dolphins swim by. Ten new discoveries.
- Built the first time she dives, hidden when she is not there; static scenery is one batch; shared materials only.
  It reuses the underwater world's swimming (layer `sea`, `G.seaBounds` for its edges) and hides the old deep-pool world
  while she is in the reef.
- `tests/reef-dive.cjs` (new, the real controls): 21/21 — 🤿 on the boat, sinking, swimming with ▶, every activity with
  🐾/swimming, back up by swimming to the top (to the spot she dived) and with ⛵, no page errors. Pictures checked.
- Speed against build 281: +0.6 % overall (noise; `PERFORMANCE_LOG.md`). **Full smoke test** (run alone, on this exact
  file): 350/350 checks passed. Not measured on an iPhone.

## Checkpoint: build 281 — PLAY TOGETHER FIXES (the multiplayer review), AND THE 🚪 ALWAYS REACHABLE
- From the multiplayer review (`HELPER_MP_NOTES.md`): positions in the dimensions and islands fit the database rules; joining
  retries after a failed sign-in and a refused join leaves no room behind; a leaving friend's pets and pictures are freed;
  friends show only on the same planet, and a sailing friend shows in their boat; tickle a friend, and go to a friend with
  one picture; the test relay has a strict mode that checks the database rules.
- Found while testing: the room panel had grown taller and pushed the 🚪 leave button below the bottom of a sideways phone
  (390 px high), so it could not be tapped. The panel now scrolls inside the screen and its ✕ sits inside it.
- Tests (desktop, software rendering): `multiplayer.cjs` 20/20 (twice; build 280 also 20/20), `multiplayer-extra.cjs` 18/18,
  `space-together.cjs` 7/7, node tests 147/147. `train-together.cjs` still fails "B rides in its seat" as it did on build 280.
- **Full smoke test** (run alone, on this exact file): 350/350 checks passed.
- Speed: see `PERFORMANCE_LOG.md`. Not measured on an iPhone.

## Checkpoint: build 280 — VENUS'S VOLCANO GARDEN (whole-game review: Venus's last area had nothing to do)
- Venus's last area (220–330 m) had only six boulders and two pets. Now it has the VOLCANO GARDEN (ATTRACTIONS row 25):
  three little volcanoes beside the path (red, purple, gold) at 232, 239.5 and 260 m, away from the pets.
  - The 🐾 at a volcano (or a tap) wakes it: a deep BOOM in its own pitch and three puffs of sparkles in its own colours.
  - The first one says Venus has more volcanoes than any other planet. Waking all three gives a chime, sparkles from all
    three and the fact that Venus is the hottest planet, even hotter than Mercury. Each volcano and all three are
    discoveries, and they can be woken again any time.
- Speed work: the first version (lit cones, separate craters) measured slower between the volcanoes. The shipped version is
  one batch in the shared flat glow material with the light baked in. It looks the same in the pictures and costs nothing
  measurable. No new shaders.
- `tests/venus-volcano-garden.cjs` (new, the real keys): three volcanoes, the 🐾 wakes each one, all three is a discovery,
  walking through with ▶ (nothing in her lane), no page errors. Still passing: `venus-brink`, `venus-duck`, `venus-flume`,
  `venus-life`, `venus-melt`, `venus-stomp`, `venus-volcano`.
- Found by the first smoke run of this build: the gold volcano stood at 268 m, 2 m from the flower pegasus friend's home
  (270), so her 🐾 woke the volcano and not the friend. It is at 260 m now, and the new test checks that every volcano is
  at least 6 m from every friend's and pet's home on Venus.
- Also fixed, found by the non-browser tests (`node --test tests/*.test.mjs`, which had 6 failures and now pass 142/142):
  - Juno the Singer (moved in build 274) stood 3.3 m from the orange scribble friend, so the 🐾 could pick the wrong
    one. She is at 837.5 m now, clear of every friend and activity. `friend-hello` and `chalk-friends` still pass.
  - Five planet tests failed only because the tests' stand-in page has no `getElementById`; `planet-life.js` now checks.
- `review-paw-targets`: its two Mercury crater-camera checks failed while five helper sessions were loading the machine
  (on builds 274, 279 and 280 alike) and pass on a quiet machine: a timing effect of the load, not a change in the game.
- `tests/perf/compare.cjs`: Venus now also measures spot 236.
- **Speed** (`tests/perf/compare.cjs venus`, against build 279, measured with the gold volcano at 268; it moved 8 m after): the same speed, all spots +0.6 %; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 279 — NEPTUNE'S DIAMOND RAIN (whole-game review: Neptune's empty stretch)
- Neptune's last area began with about 35 m of empty ice before the skydive chamber. Now a dark storm cloud floats over
  the path there (ATTRACTIONS row 24).
  - The 🐾 under it (or a tap on the cloud) makes it shake and rumble and rain six sparkling diamonds into her lane.
  - They land on the ice with a little ting and stay there until she walks over them: no hurry, no timer.
  - Each one collected plays a rising note. All six give a chime, a sparkle and the spoken fact that scientists think it
    may really rain diamonds deep inside Neptune. It is a discovery, and then the cloud can rain again.
  - It does not rain again while diamonds are still on the ice.
- Speed work: the first, bigger lit cloud measured slower at its spot (see `PERFORMANCE_LOG.md`). The shipped cloud is
  smaller and uses the flat glow material the game already has, with its light baked into its colours, so it looks
  rounded but costs almost nothing. The six diamonds share one shape and that same material, and are hidden when none are
  out. No new shaders.
- `tests/neptune-diamond-rain.cjs` (new, the real keys): the cloud is in the empty stretch, 🐾 makes it rain, six diamonds
  land in her lane and stay, 🐾 does not rain again while they are out, walking over them with ▶ collects all six and
  gives the discovery, it can rain again, walking through with ▶ (nothing in her lane), no page errors. Still passing:
  `neptune-life`, `neptune-skydive-flare`, `neptune-skydive-star`, `neptune-skydive-wait`, `neptune-geyser`.
- `tests/perf/compare.cjs`: Neptune now also measures spot 236.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 278): the same speed, all spots +0.5 %, at the cloud −3.2 %.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 278 — SATURN'S HEXAGON HOP (whole-game review: Saturn's raceway end)
- Saturn after the Ring Raceway pad (about 250–310 m) was empty sand. Now it holds the HEXAGON HOP (ATTRACTIONS row 23):
  six lavender hexagon tiles on the path, 6.5 m apart.
  - Stepping on a tile lights it in its own colour with a rising note and a little sparkle. Lighting all six starts a
    "hexagon storm" of sparkles over every tile, a chime, and the voice says that Saturn's north pole really has a giant
    hexagon-shaped storm. It is a discovery; after 6 seconds the tiles go dim again for another go.
  - No reading needed, nothing to lose, no timer to beat (the 6 seconds is only the celebration before the reset).
  - The six tiles and their rims are ONE batch: lighting a tile changes the colours of its own top corners in place, so
    it is one draw call and no new shader.
  - A first version used sand-coloured tiles that were hard to see in the pictures; they are lavender now.
- `tests/saturn-hex-hop.cjs` (new, the real ▶): six tiles, walking over them lights all six and gives the discovery, each lit
  tile has its own colour, they go dim again, another go works, walking through the stretch (nothing in her lane), no page
  errors. Still passing: `saturn-rides`, `saturn-race-stop`, `saturn-moon-garden`.
- **Speed** (`tests/perf/compare.cjs saturn`, against build 277): the same speed, all spots −1.2 %, draw calls the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 277 — SATURN'S MOON GARDEN (whole-game review: Saturn's empty stretch)
- Saturn from about 165 to 220 m was empty sand. Now it holds the MOON GARDEN (ATTRACTIONS row 22): six of Saturn's real
  moons on glowing stands at her height, each with its own look (hazy orange Titan, snowball Enceladus, Mimas with its giant
  crater, two-coloured Iapetus, icy Rhea, potato-shaped Hyperion).
  - The 🐾 at a moon (or a tap) rings its own note, a glow ring circles it, and the voice says one thing about it. Meeting
    all six is a discovery ("Saturn has more than a hundred!").
  - Beside Enceladus an ICE GEYSER: stepping onto it shoots her about 6 m up (Saturn's strong pull) to a star. It fires
    when she steps on, not again each time she lands back on it; stepping off and on gives another go.
  - Placed so every 🐾 reaches its own thing: the moons are spaced round the cloud monkey's craft home, and the geyser is
    beside Enceladus, not in front of it (standing to greet the moon first launched her).
  - The moons and stands are one batch (one draw call); the glow ring is one small mesh.
- `tests/saturn-moon-garden.cjs` (new, the real keys): six moons greeted with 🐾, the discovery, the geyser height (6.2 m)
  and the star caught, she lands, no repeat launches, another go by stepping off and on, walking through with ▶ (nothing in
  her lane), no page errors. Still passing: `saturn-rides`, `saturn-race-stop`.
- **Speed** (`tests/perf/compare.cjs saturn`, against build 276): the same speed, all spots −0.8 % (next to the garden −3.5 %, one more
  draw call there for the glow ring); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 276 — THE JUNGLE'S TREES, STUMPS AND FLOWERS (whole-game review)
- The jungle's 22 trees had dark trunks, so from the side they read as a row of black poles. The trunks are now warm brown.
  Two bigger versions were tried first and measured against build 275: much bigger, lower canopies (+6.8 %), then thicker
  trunks 7.5 to 14 m tall with slightly bigger canopies (+6.3 %). Both filled more of the screen, and the screen area drawn
  is what costs on the phones, so the trees keep their old size and height; only the colour changed (no cost).
- The two dark boxes at the ends of the mud pit (the vine swing's start and landing) are round tree stumps with light
  rings on top, the same size, so she lands on them exactly as before.
- The 24 "jungle flowers" were single small dots. Now they are flowers: a stem, a yellow middle and four petals, on
  low-poly shapes (fewer triangles than the old dots).
- Tests: `ocean` (the vine swings across the mud onto the stump) and `review-paw-targets` (the first vine) still pass (with these stumps).
- **Speed** (`tests/perf/compare.cjs jungle`, against build 275): the same speed, all spots −1.9 % (the two bigger tree versions were +6.8 % and +6.3 % and were not
  kept); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 275 — THE MOON'S POLE FOREST THINNED, THE TREASURE COVE BECOMES A BEACH (whole-game review)
- **The Moon**: the coaster's support posts stood every 128 track points in near-white, and the track loops many times
  behind her, so the background was a "forest" of bright poles. Now every 256 points, in a soft moon grey: about half as
  many, and they sit back against the sky. (Same batch, same material.)
- **The Treasure Cove** was bare sand with 26 big dark-grey rocks. Now it is a real beach:
  - 16 smaller sandstone rocks;
  - 9 palm trees with coconuts along the back;
  - 40 shells and starfish on the sand;
  - three beach umbrellas with towels;
  - a big pink seashell: 🐾 or a tap and she hears the sea (wave sounds, "Shhh... listen!", a new discovery).

  All of it is in the landing's one batch (no new shaders, no new draw calls). The first version (12 palms, round shapes,
  about 24,000 triangles against 7,300 for the old rocks) measured +3.0 % against build 274, so it was made lighter: low-poly
  rocks, shells and coconuts, the palms' own light fronds, 9 palms (about 8,500 triangles). Then measured again.
- **Tried and dropped:** soft shading baked into every planet batch (darker toward the base). At gentle values it could
  not be seen (the toy blocks were 3 % darker on average), and stronger it only dulled the bright toy colours. Reverted.
- **The profile of arriving at a planet** with the processor slowed 4× (`prof-arrive` in the scratch tools): no single slow
  function; every frame is 150–300 ms and mostly drawing. So for the phones, the drawing work (pieces, triangles) is what
  to reduce.
- `tests/cove-beach.cjs` (new, the real keys): the 🐾 by the seashell plays the sea and says so, the treasure map still
  answers, she walks with ▶ past all the new beach things. On build 274 it fails (no seashell). Still passing: `cove-parrot`, `islands`.
- **Speed** (`tests/perf/compare.cjs`, against build 274): the Moon −0.8 % (7 measurements each), the Treasure Cove +0.9 % (every median within 1 ms; the first, heavier version was +3.0 % and was made lighter);
  see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 274 — THE WHOLE-GAME REVIEW, FIRST FIXES (things on top of each other, buttons that did not answer)
The family asked for a thorough run through the whole game before anything else. `tools/audit-world.cjs` visited Earth
and every place in space (a picture every 25 m, the scene audit, solid props in her lane, page errors) and checked every
🐾 target: which ones she could never get with the paw because another thing sat on the same spot. No page errors
anywhere. What it found, and the fixes:
- **Friends and buttons that stood on top of each other** (the paw always picked the other one):
  - the Moon: Rocky stood on the moon-buggy button (Rocky moved 5 m along);
  - Mercury: Quartz-Kit and Sunny stood on the dome and the crater lookout (each moved 7 m along);
  - Saturn: the rings button was on the alien (moved 4 m);
  - Uranus: the one-tap ice stairs were on the ❄️ tunnel door (moved 1.5 m);
  - the Treasure Cove: the map post, the map and its red crosses stood on the alien (moved 4 m);
  - Earth: Juno the Singer stood on the first chalk friend (moved 3 m).
- **Double buttons**: the first jungle vine had two (the fact won, so the swing never started; now the swing starts and
  says the fact), the brick pile and the Block Builder had two, and the rainbow kite's post added a second, empty one.
- **Mercury's crater lookout** kept the camera on the crater after she walked away; now it eases back to her when she
  walks 6 m off.
- **The volcano telescope** could be started from 2–3.5 m away and then stopped at once; now she steps to the eyepiece
  (from farther away the voice says to climb the lookout).
- **Out of place on Earth** (from the pictures):
  - the "lone pink pole" in the castle plaza (x 422) was the old rainbow gate from when the world ended there: it stood
    across the path, so the side camera saw only its edge. It now faces the camera, a rainbow arch just behind the path;
  - the Art Plaza's Gallery button was an empty picture frame hanging in the air (x 798): it now stands on a wooden easel
    with a little painting in it (made of the shared blocks, no new shaders).
- After the fixes the paw check finds no unreachable target on Earth (111), the Moon, Mercury, Saturn, Uranus, the Toy
  Universe, the jungle and the cove.
- `tests/review-paw-targets.cjs` (new, the real keys and taps): the buggy, Rocky, Quartz-Kit, Sunny, the dome, the
  crater camera coming back, the cove map, the jungle vine swing (and its fact), the telescope from the far end of the
  lookout and JUMP stopping it. On build 273, 8 of its checks fail.
- Tests that needed the new positions: `mercury-life` (where she stands to meet Sunny and Quartz-Kit), `islands` (she
  looks through the telescope from the lookout). `chalk-friends` failed on builds 273 and 274 alike: it read the message
  8 frames after she arrived, but the greeting comes about a second later; it now waits for the greeting (up to 15 s).
- Still passing: `parks`, `sky-kite`, `islands`, `cove-parrot`, `moon-life`, `mercury-life`, `multiverse`, `ocean`,
  `saturn-rings`, `chalk-friends`.
- **Speed** (`tests/perf/compare.cjs`, against a control build): the same speed (Mercury −0.6 %, the Treasure Cove −2.2 %, the Art Plaza −2.5 %); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- **iPhone 11 and iPhone 12** (the family's request): new `tools/phone-check.cjs` opens the game with those phones' screen
  profiles, checks every button and JUMP, and measures a walk with the processor slowed 4×: all pass, memory the same as
  build 273 (desktop imitation, not a real iPhone; see `PERFORMANCE_LOG.md`).
- Not measured on an iPhone.

## Checkpoint: build 273 — URANUS'S ICE PALACE WAITS FOR HER (ATTRACTIONS row 8, third round)
- **The ice throne** stood her up by itself after 3 seconds. Now she sits as long as she likes; JUMP, 🐾 or ◀ ▶ hops her
  down, and after 4 seconds a voice says once: "Press JUMP to hop down from the throne."
- **The crystal hall**: ringing a wrong crystal started her over from the smallest. Now it keeps the crystals she already
  rang, and the next one glows to show her (with a spoken hint now and then). No losing.
- `tests/uranus-palace-wait.cjs` (new, the real keys): she is still on the throne after 6 seconds, the real JUMP and the
  real ▶ hop her down; two right crystals, one wrong, then the rest: the wrong one keeps her two and the next one glows,
  and the secret door opens. On build 272 it fails (she was stood up after 3 seconds). Still passing: `parks`,
  `uranus-snowdance`, `uranus-bells`, `uranus-icecrystals`.
- (This build was first finished in an earlier cloud machine that was replaced before it was pushed; it was redone and
  re-tested from scratch here.)
- **Speed** (`tests/perf/compare.cjs uranus`, against a control build): the same speed; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 272 — SATURN'S RACE: THE PAW STOPS IT (ATTRACTIONS row 6, third round)
- **The Ring Raceway race** held her in for all three laps: with no keys the kart cruises on by itself, and only the free
  drive could be stopped. Now 🐾 stops the race too, whenever she wants: "Pit stop! What a drive!", the kart drives back
  down to the pad and she steps off. The race's spoken start says so ("Press the paw when you want to stop").
- `tests/saturn-race-stop.cjs` (new, the real keys): 🐾 at the kart starts a real race (with the two racers, not a free
  drive), ► drives a little, 🐾 stops it before the laps are done and she is off by the pad; 🐾 starts another. On build 271
  it fails (the race ran all three laps). Still passing: `saturn-ice`, `saturn-paint`, `saturn-pass`, `saturn-rides`.
- **Speed** (`tests/perf/compare.cjs saturn`): the same speed (against build 271 all spots +0.9 %, the same spread as a control build with no game change, +0.7 %; against that control all spots −2.6 %, every spot faster); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Note after build 271 — the second round of ATTRACTIONS is complete (no new build)
- Row 21, Volcano Island, inspected with no change: everything there waits for her; the smoke ring that floats away puffs
  up again, the lava bounce is a short safety hop back to the rim, and the lava raft's speed is hers.
- The second round (builds 263–271) looked through every row for things that acted without her choosing (rides that let
  go, pushed or tipped her by themselves, rides that ended after a few seconds of stillness, things that were lost if she
  was too slow) and changed them to wait for her, each with a real-keys test that fails on the build before.
- Next: a third round from the top of `ATTRACTIONS.md`, and the speed task "her own character" in `NEXT_TASKS.md`.

## Checkpoint: build 271 — THE SUN'S LIGHT LAB WAITS FOR HER (ATTRACTIONS rows 19 and 20, second round)
- **Row 19, open space**, inspected (no change): the autopilot flies only to a place she picks on the map and the arrows
  take over at once; the kind tether is a safety net; every station activity is hers to start and stop.
- **Row 20, the Sun's Solar Light Lab**: the prism, the solar panel and the magnifying glass each let go of her by
  themselves after ten seconds without a touch, ending what she was doing. Now she keeps hold; once, the voice says
  "Press JUMP when you want to let go", and JUMP or 🐾 lets go when she wants.
- `tests/sun-lab-wait.cjs` (new, the real keys): at each of the three, 🐾 takes hold, 14 s with no touch she still holds it
  and has heard the hint, and the real JUMP lets go. On build 270 it fails (all three let go at 10 s). Still passing: `sun-prism`, `sun-panel`, `sun-ice`, `sun`.
- **Speed** (`tests/perf/compare.cjs sun`, against build 270): the same speed (all spots −0.9 %, every spot within +2.8 %, the same draw calls); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 270 — URANUS: NO LOST DIAMONDS, AND THE BOWLING WAITS (ATTRACTIONS row 18, second round)
- Row 18's rides (the Mars rover, dust devil, Neptune geyser, Jupiter storm surf, Saturn hexagon climb, Pluto heart sled)
  were inspected: each ends only when she presses JUMP, so they stay as they are.
- **The diamond rain**: a diamond she did not catch in the air vanished when it reached the ground, so getting eight was
  a race against the rain. Now it lands with a little sparkle and waits on the ground, twinkling, until she walks over it;
  the shower is over when she has all twelve.
- **The bowling**: aiming is a ride she could leave only by rolling, and after 6 s it rolled the ball for her. Now it
  waits: once, the voice says "Press JUMP to roll the ball! Or ◀ ▶ to walk away", and ◀ ▶ walk away without rolling.
- `tests/uranus-diamond-wait.cjs` (new, the real keys): she taps the cloud, walks away, the diamonds land and are still
  there 8 s later; she walks over them and gets all twelve ("diamond collector!"), then a tap starts another shower. On
  build 269 it fails. `uranus-bowl-aim`'s last step is now: left alone 10 s the ball waits and the voice reminds her; the
  real ◀ walks her away with no roll (on build 269 it fails). `uranus-diamonds` now picks up the resting diamonds before
  the next shower. Still passing: `uranus-diamonds`, `uranus-bowling`, `uranus-life`.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 269): the same speed (all spots −0.5 %, every spot within ±2.9 %, the same draw calls); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 269 — NEPTUNE'S SWINGS WAIT FOR HER (ATTRACTIONS row 17, second round)
- **The wind swing and the double swing** used to put her off by themselves after 8 s without a push: the only way off
  was to stop playing, and a pause to look around ended the ride. Now she decides: **▼ hops off** (a press is counted as
  it happens, so a quick tap is never missed). Sitting still just lets the swing slow down and she stays on; once, after
  8 s, the voice tells her "Press ▼ to hop off the swing." Left alone the wind swing now really slows down (the wind's
  little push used to outweigh the slowing, so it kept swinging high); the wind button still blows it high.
- `tests/neptune-swing-wait.cjs` (new, the real keys: e = 🐾, ▼): on both swings, 14 s with no push, she stays on, the
  swing slows and the hint plays; the real ▼ puts her safely on the ground beside the swing, and she stays off. Run on
  build 268 it fails (she was put off at 8 s). `neptune-swing-stars` now ends with the real ▼ instead of waiting to be
  put off; `control-rides` and the smoke test press ▼ to get off. Still passing: `neptune-swing-stars`, `neptune-swing-rings`, `control-rides` (one run of `control-rides` missed the sky-dive steering check by a hair, 2.0 m against a 2 m bar, in code this build does not touch; run again it passed, 2.5 m, as it did on build 268).
- Also decided (no change): row 14, Pluto's rainbow tower stays switched off (no free space on Pluto's three areas, and
  it was slow); row 15, the Venus brink's 4 s tip is kept (the ride moves by design, it stops her getting stuck, and
  riding together relies on it).
- **Speed** (`tests/perf/compare.cjs neptune`, against build 268): the same speed (all spots −0.5 %, every spot within ±2.7 %, the same draw calls); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 268 — MARS'S BOUNCE RACE, FORGIVING (ATTRACTIONS row 13, second round)
- **The bounce race** (five little trampolines in area 2): each one she lands on lights its ring, and all five lit win.
  But a landing out of order (going back one, or skipping one) put EVERY lit ring out again: a little "you lost", which
  the game does not do. And from the right-hand end she could never win: her first landing, on the fifth trampoline,
  counted as out of order and put them out. Now the rings light in any order, from either end, and a lit ring stays lit
  until the race is won (then they go out for another go, as before), with a little sparkle on each ring as it lights.
- `tests/mars-bounce-race.cjs` (new, the real keys): from the right-hand end, holding ◀, the rings light 5, 4, 3, 2, 1
  and she wins; after the win the rings go out for another go; from the left, three lit, then back with ◀ and no ring
  goes out; then ▶ on to the end wins again. Run on build 267 too, it fails those checks (the old rule). `control-rides` (its bounce race check, left to right), `mars-bounce-meter` and `mars-tramp-tricks` still pass.
- **Speed** (`tests/perf/compare.cjs mars`, against build 267): the same speed (all spots −1.2 %, every spot within ±3.4 %); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 267 — MARS'S CLIMBING WALLS WAIT FOR HER (ATTRACTIONS row 12, second round)
The same kind of fix as build 264's sky dive: things that happened by themselves, without her choosing.
- **Both walls climbed her on by themselves.** On the giant wall (30 m) and the rainbow wall (16 m), 3 s without the
  joystick and she climbed on slowly by herself, all the way to the top. Now she holds on and waits as long as she likes
  (resting, not climbing), with one friendly reminder after 5 s ("Push up to climb! Press JUMP to let go."). ▲ climbs,
  JUMP lets go, as before; the quick crack, the ledges, the cave tunnel, the gems and the flag are unchanged.
- **The zip line started by itself** 1.6 s after she rang the bell on the rainbow wall. Now the bell says to walk to the
  red handle and press 🐾 (that way was already there), and it waits, with one reminder after 12 s.
- `tests/mars-climb-wait.cjs` (new, the real keys): on each wall, with ▲ let go she stays at the same height for 10 s of
  game time, with the reminder; ▲ climbs again; JUMP lets go; at the top of the rainbow wall no zip by itself, the
  reminder, then real ▶ to the handle and real 🐾: the zip line to the landing mat. `control-rides` (the zip-line check now presses 🐾 by the handle), `mars-climb-flag` and `mars-climb-crack` still pass.
- **Speed** (`tests/perf/compare.cjs mars`, against build 266): the same speed (all spots −0.4 %; spots 140 and 46, measured again alone, the same or faster); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed (a first run had 349/350: the smoke test's Ferris wheel check waited only 4 s for the wheel to lift her, and it needs about 1.2 s of game time, which took 3.1–4.6 s in the test browser in builds 266 and 267 alike; that wait is now 10 s, with the same check, and the second run passed every check).
- Not measured on an iPhone.

## Checkpoint: build 266 — MORE DRESS-UP CHOICES (18 new things to wear, and paint pots)
The family asked for "more customization options for the characters". The 👗 dress-up menu had 23 things; now it has 41,
and a new shelf of paint pots.
- **New hats and head things:** a cowboy hat, a beanie, a chef's hat, a wizard hat, a halo, cat ears, bunny ears, bear
  ears and bobbly antennae. **New silly faces:** a red clown nose and a curly moustache. **New necklaces:** a flower lei,
  a collar with a jingle bell, a bandana. **New back things:** angel wings and dragon wings (both flap), a snail shell, and
  a balloon on a string that bobs above her. All original, simple toy shapes; each has its own picture made from its 3D
  model (`tools/make-accessory-pictures.cjs`), like the others.
- **The shelves:** hats, bows (and the halo), ears (new), glasses, silly (the moustache, the red nose and the mask), necklaces,
  wings, and other (backpack, rocket pack, shell, balloon). The tab row scrolls sideways when the shelves do not all fit.
- **Paint pots** (the last shelf): her friend's own colour first, then 14 bright colours. One tap paints her friend, with
  a chime; the colour is kept per friend in the save (`world.styles`, the same place the creature studio uses), so it
  survives a reload and nothing old is lost.
- `tests/dressup.cjs` (updated): for every playable friend, every new thing shows its own picture on its own shelf, one
  tap wears it on the right bone, a second tap takes it off, a whole outfit fits; the paint pots paint her friend and the
  first pot brings back the own colour; the menu still fits iPhone, Android and iPad sizes with buttons of at least 46 px.
  ALL PASSED.
- **Speed** (`tests/perf/compare.cjs toytown`, against build 265, two runs in each order): the same speed (all spots +0.1 %; spot 560, the first spot after loading, read slower at first, but measured again second it was +0.5 %); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 265 — FIXES FROM THE FAMILY'S SCREEN RECORDINGS (star bits, the underground camera, the jelly hills and bridge)
The family sent four screen recordings from the iPhone. Each one is fixed here, with its own test (desktop, software rendering).
- **"The stars you collect disappear when you get close to them"** (and, flying the sky whale over the park, not one star
  bit could be seen below). The star bits (the ⭐ counter) were one instanced group, and two things threw the whole group
  away: the scenery slicer put it into the start area's slice (taken off the scene whenever the start area is out of
  view), and three.js culled it by a sphere measured once around the start area. So away from the start the star bits
  vanished as she walked up to them. Now only the star bits near her are drawn (packed at the front of the group, so
  fewer are drawn than before; as far out as the camera sees, further on the whale), the group is never sliced or culled
  as one, and a star bit she touches pops up and spins away. Saved star bits are unchanged. `tests/star-bits.cjs` (new):
  walking up with the real ▶ to star bits all along the park and underground, each stays drawn every moment until she
  touches it; it pops and is gone; from the whale over three parts of the park every uncollected star bit in view is drawn.
- **Underground, walking left past the Pet Workshop, a big purple earth wall covered half the screen.** The camera had no
  stop at that end. Now it stops near the end wall: `tests/underground-camera.cjs` (new, real ◀, three screen sizes): the
  earth covers at most the left quarter (behind the joystick), she is at about 28 % across, the workshop near the middle,
  and further along the camera follows her as before.
- **The Squishy Jelly World's jelly hills: she walked straight through them, inside the see-through jelly.** Each hill had
  only a flat top in its middle, 1.4–3.2 m up, too high to step onto. Now the hills' round tops are what she walks on (thin
  steps along each dome, and she is caught on top if she is ever just under it), and a jump onto a hill still bounces her.
- **The wobbly bridge over the jam: walking back, she walked inside the bridge, down in the jam.** A 1.5 m gap before the
  far candy end dropped her into the jam, too low to climb back up; a 10 cm gap between the pieces let her drop out of
  standing for a frame and slip in under the next piece; and on a slow frame the sag spring could swing a piece through
  her. Now the far end touches the last piece, the pieces' floors touch, the spring runs in small steps with a limit, she
  is caught on top if she is just under a piece, and if she ever lands in the jam she splashes back up onto the bridge.
  `tests/jelly-hills.cjs` (new, real ▶ ◀ and JUMP): over all the hills and back, always on top; JUMP on a hill bounces;
  along the bridge and back, always on top; landing in the jam splashes her back up.
- `caves` and `multiverse` (the Deep Caves; the four wormhole worlds, the jelly world included) still pass.
- **Speed** (`tests/perf/compare.cjs underground` and `jelly`, against build 264, four runs each, two in each order):
  the jelly world faster at all six spots (all spots −3.1 %); underground all spots −0.7 % at first (5 +1.7 %, 52 +3.4 %), then spots 5 and 52 measured again alone, thirteen runs of each build: 5 393.5 → 375.2 ms, 52 383.8 → 366.5 ms (the same or faster); draw calls the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 264 — NEPTUNE'S BIG SKY DIVE WAITS FOR HER (second round, ATTRACTIONS row 11; a fix)
- Row 11, the Big Sky Dive: inspected again (the balloon up, steering, the hoops, the wind gusts, the cloud islands, the
  star shape, the parachute, the flare and the target all work; `control-rides`, `neptune-skydive-star` and
  `neptune-skydive-flare` pass).
- **Bug fixed (the same one as the bungee in build 263):** 8 seconds at the top of the balloon dropped her into the dive
  by itself: a hidden timer and a dive she had not chosen, about 70 m up. And there was no way back down without diving
  (🐾 at the top dived too). Now the balloon waits as long as she likes; after 12 s a friendly voice reminds her once
  (JUMP to dive, or 🐾 to float back down); 🐾 at the top floats her back down in the balloon.
- **Tested** (desktop, software rendering): `tests/neptune-skydive-wait.cjs` (new, with the real keys): the reminder comes
  and she stays at the top; 20 s more and she still waits; the real 🐾 floats her down with no dive; the real JUMP dives and
  she lands. `control-rides`, `neptune-skydive-star` and `neptune-skydive-flare` still pass.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 263, four runs, two in each order): all five spots −1.8 % (64 −5 %, 95 −6 %, 150 +2.6 % at first; spot 150 measured again alone, eight runs: the same, 148 → 148 ms median); draw calls the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 263 — NEPTUNE'S BUNGEE WAITS FOR HER (second round, ATTRACTIONS row 10; a fix)
- Row 10, the bungee: inspected again (the gentle, big and giant boards, steering for stars, bouncing, the balloons, the
  flips and the moon pearls all work; `control-rides`, `neptune-bungee-flips` and `neptune-bungee-pearls` pass).
- **Bug fixed:** standing on the jumping board for 12 seconds pushed her off by itself: a hidden timer (against the
  no-timers rule) and a jump she had not chosen, from 24 or 34 m up. Now the board waits as long as she likes; after 12 s
  a friendly voice reminds her once (JUMP to jump, or 🐾 for the lift back down). She jumps only when she presses JUMP.
- **Smoke test updated to match:** its Neptune bungee check never pressed JUMP and relied on that push; it now presses
  JUMP on the board, as a player does. The check itself (up the 24 m tower, upside down on the cord, a bounce, back to the
  ground) is unchanged.
- **Smoke test timing fix:** its first run gave 349/350: "in the stopped train, the picture strip of stations appears"
  looked once, 0.8 s after the train stopped, and at 1–2 fps the strip came a frame late (the next step, which taps a
  picture in that strip, passed). It now waits for the strip (up to 10 s), as the testing notes ask; the same condition.
  The smoke test was then run again, alone, on the same file.
- **Tested** (desktop, software rendering): `tests/neptune-bungee-wait.cjs` (new, with the real keys): the reminder
  comes and she stays on the board; 20 s more and she still waits; the real 🐾 takes the lift down with no jump; the real
  JUMP jumps and she lands safely. `control-rides`, `neptune-bungee-flips` and `neptune-bungee-pearls` still pass.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 262, four runs, two in each order): all five spots together 0.7 % faster; spot 64 (+2.8 % in the four runs) measured again alone, eight runs: 164.9 → 166.1 ms (+0.8 %, the noise); draw calls the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed (the second run, after the train-strip timing fix; the first run was 349/350, see above).
- Not measured on an iPhone.

## Checkpoint: build 262 — ICE CRYSTALS OVER URANUS'S WINDING ICE TRAIL (second round, ATTRACTIONS row 9)
- Row 9, the skating rink: inspected again (steering across the ice, the hoops, stars and musical ice, skating a circle,
  spinning, the winding ice trail all work; `parks`, `uranus-rinkcircle` and `uranus-rinkspin` pass). No bug found. On the
  winding ice trail the only thing to do was choose the speed.
- New: ICE CRYSTALS. Six glowing crystals hang just above the trail, one after each ice arch. JUMP as she skates under one
  and she hops up and catches it (a sparkle and a rising note). Skating under without a hop just passes it: nothing is
  lost, and they are all back on the next skate. All six: a fact about why Uranus looks blue-green. The crystals are one
  shared shape with the area's material, made on her first skate and shown only while she skates.
- Found in testing: the first version only counted a catch if she was high in her hop at the moment she reached the
  crystal. With few frames a second (the drawn test, and maybe a slow phone) a hop can be over between two frames, so one
  crystal of six was missed. Now a JUMP pressed in the last 0.6 s before the crystal counts too.
- **Tested** (desktop, software rendering): `tests/uranus-icecrystals.cjs` (new, drawn and no-drawing) with the real keys:
  nothing made before the first skate; the six crystals appear when she skates; a skate with no JUMP catches none and they
  hide at the end; a slow skate (◀) with the real JUMP under each one catches all six; the fact; she ends on the ground;
  no new shader, no errors (screenshot `screenshots/uranus-icecrystals.jpg`). `parks`, `uranus-rinkcircle` and
  `uranus-rinkspin` still pass.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 261, four runs, two in each order): all six spots together 1.3 % faster (3566 → 3518 ms summed over the four runs); one spot 1.5 % slower (within the noise); draw calls the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 261 — CATCH THE SNOWFLAKES in Uranus's Ice Palace (second round, ATTRACTIONS row 8)
- Row 8, the Ice Palace: inspected again (the throne, the crystal hall's secret door, the snow dance, the ice bells, the
  stairs, the slide and the tunnel doors all work; `uranus-bells`, `uranus-snowdance` and `uranus-rinkspin` pass). No bug
  found. The snowflake machine upstairs was still tap-and-watch.
- New: CATCH THE SNOWFLAKES. The machine now puffs four big six-armed snowflakes up into the air. They drift slowly down
  along the balcony and settle on the floor, where they wait (no hurry, no losing). She walks ◀ ▶ to each one to catch
  it, or JUMPs to catch one still in the air: a sparkle and a rising note each. All four: a fact about why snowflakes have
  six arms. The machine puffs a new set for another go. The snowflakes are one shared shape with the area's material,
  made only the first time the machine is used.
- **Tested** (desktop, software rendering): `tests/uranus-snowflakes.cjs` (new, drawn and no-drawing) with the real keys:
  nothing made before the machine is used; the real 🐾 puffs four flakes; the real JUMP catches one in the air; the rest
  settle and wait; walking (◀ ▶) catches all four; the fact; a new set for another go; no new shader, no errors
  (screenshot `screenshots/uranus-snowflakes.jpg`). `uranus-bells`, `uranus-snowdance`, `uranus-rinkspin` still pass.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 260, four runs, two in each order): all six spots together 3.2 % faster (902.0 → 873.3 ms summed means); every spot the same or faster; draw calls the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 260 — THE PAINT ARCHES on Saturn's Ring Raceway (second polishing round, ATTRACTIONS row 6)
- Second round, starting at the first row not DONE (row 6). Saturn's Ring Raceway inspected again: the race, free drive,
  boost pads, stars, jump ramps, the outer ring route and its loop, ring ice and passing the racers all work
  (`saturn-rides`, `saturn-ice`, `saturn-pass` pass). No bug found.
- New: THE PAINT ARCHES. Three glowing arches stand side by side across the track, one per lane: green inside, yellow in
  the middle, pink outside. She picks a lane with ▲ ▼ and drives through its arch: a splash of paint and the kart's body
  turns that colour. All three colours gives a fact about the colours of Saturn's rings. Works in the race and in free
  drive. The arches are part of the track's glow batch already there (no new mesh, no new shader); the colour change
  rewrites 24 colours in the kart's own mesh.
- **Tested** (desktop, software rendering): `tests/saturn-paint.cjs` (new, drawn and no-drawing) in free drive with the
  real keys: ▲ to the outside lane → pink; ▼ to the inside lane → green; back to the middle → yellow; the fact after all
  three; 🐾 ends the drive; no new shader, no errors (screenshot `screenshots/saturn-paint.jpg`). `saturn-rides`,
  `saturn-ice` and `saturn-pass` still pass.
- **Speed** (`tests/perf/compare.cjs saturn`, against build 259, four runs, two in each order): all six spots together 1.2 % faster (817.5 → 807.5 ms summed means); no spot more than 1.1 % slower; draw calls the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 259 — THE FORK IN THE ROCK SLIDE on Volcano Island (polishing round, ATTRACTIONS row 21)
- Row 21, Volcano Island: inspected (the volcano coaster with its fork, splash and sea animals, the hot spring, the
  lookout and its telescope, the geyser, the lava raft, the little crater: all work; `islands`, `volcano-crater` and
  `volcano-raft` pass). No bug found. The ROCK SLIDE down from the lookout was the one thing there with nothing to do.
- New: THE FORK. Partway down the rock slide a second chute curls up into a JUMP RAMP. Holding ▲ as she reaches the fork
  takes the ramp: it throws her up through the air, through a star, and down onto the end of the slide. Letting go keeps
  her on the low chute as before. Both ways down is a discovery. The ramp is part of the area's batch (no new mesh); the
  star is one small mesh, made on her first slide and shown only while she slides.
- **Tested** (desktop, software rendering): `tests/volcano-rockslide.cjs` (new, drawn and no-drawing) with the real keys:
  no star before the first slide; ▶ off the lookout starts the slide and with no ▲ she stays on the low chute; holding
  ▲ takes the ramp, up into the air, through the star; both ways is the discovery; she lands at the end on the ground and
  the star hides; no new shader, no errors (screenshot `screenshots/volcano-rockslide.jpg`). `volcano-crater` and
  `volcano-raft` still pass.
- **Test fix:** `tests/islands.cjs` used `drawn` without defining it (since the blank-screenshot fix after build 223), so
  it stopped with an error at its first screenshot and its island checks had not been running. Defined it; it now runs
  to the end: 14/14 (Volcano Island, Turtle Beach and Treasure Cove all work).
- **Speed** (`tests/perf/compare.cjs volcano`, against build 258, four runs, two in each order): the same (four runs, two in each order; means 258 → 259 over all six spots −0.5 %; spot 285 at +4.9 % and spot 248 were measured again alone, eight runs, four in each order: 285 −0.8 %, 248 +2.1 %); draw calls the same everywhere; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.
- This finishes the polishing round over all 21 rows of `ATTRACTIONS.md`.

## Checkpoint: build 258 — CATCH THE SUN STARS on the Solar Flare Coaster (polishing round, ATTRACTIONS row 20)
- Row 20, the Sun: inspected (the bounce park, the twisty slide, the Planet Hop, the solar sail, the launch tower, the
  corona path, wind surfing, the Light Lab, the giant Sun coaster: all work; `sun`, `sun-sparkles` and `sun-planethop`
  pass). No bug found. Of them, the small SOLAR FLARE COASTER in the bounce park was the one ride with nothing to do.
- New: CATCH THE SUN STARS. Three golden stars now hang just over its track (the top of the lift hill, the top of the
  loop, the top of the camel hill), shown only while she rides. The car slows over each hilltop, the voice calls "JUMP!",
  and JUMP as the car passes under a star catches it (a chime and a burst of sparks; "1 of 3"). All three on one ride:
  the solar-flare fact. A JUMP anywhere else does nothing; a missed star is back next ride.
  The first version made the three stars with the area (hidden until a ride): the coaster spot measured 11 % slower in
  all four runs (the same draw calls; the cause was not found). Now the stars, and where they hang on the track, are
  made on the first ride only: until then nothing is added to the Sun.
- **Tested** (desktop, software rendering): `tests/sun-flarestars.cjs` (new, drawn and no-drawing) with the real space
  key: no stars made before the first ride; three appear when it starts; a JUMP far from them catches nothing; a ride with no JUMP catches none and
  the stars hide again; JUMPs under each star catch all three and give the fact; the car slows to 8 m/s at the hilltops;
  the ride still comes home; no new shader, no errors (screenshot `screenshots/sun-flarestars.jpg`). `sun`,
  `sun-sparkles` and `sun-planethop` still pass.
- **Speed** (`tests/perf/compare.cjs sun`, against build 257): the same (four runs, two in each order; means 257 → 258 over all ten spots +1.3 %, the coaster spot 165 135 → 137 ms; spots 20 and 300, at +6 % and +4 %, were measured again alone, eight runs, four in each order: −1.4 % and −2.8 %); draw calls the same everywhere; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 257 — THE HOOP TRAIL, flown in order, and no more first-turn freeze in open space (polishing round, ATTRACTIONS row 19)
- Row 19, open space: inspected (free flight, spacewalks, the stations, the comet, the belt, the cave, the baby stars: all
  work; `open-space`, `space-comet-ice`, `space-cave` and `space-babystars` pass). Two bugs found and fixed:
  - The hoop trail checked one point a frame, so a fast rocket (or a slow frame) could pass through a hoop without it
    counting. It now checks the rocket's whole path since the last frame (as the comet ice does).
  - The first time she turned the rocket in open space, the Sun and the planets' rings were compiled then (2–3 new
    shaders mid-flight, a small freeze; build 256 did it too). Open space now prepares all its materials as she arrives.
- New: THE HOOP TRAIL, polished. The eight hoops are flown in order: the next one pulses and glows, so she can see where to
  steer (◀ ▶ ▲ ▼, and ⏫ ⏬ for up and down), and each one gives the rocket a WHOOSH of speed. All eight: a cheer, then the
  trail lights down again for another lap; every lap gets a cheer (no clock, no losing: a star rating for speed was tried
  and dropped, as the rules say no timers). Brushing a hoop's rim counts too.
- **Tested** (desktop, software rendering): `tests/space-hoops.cjs` (new, drawn and no-drawing) flies two laps with the
  real controls (the arrow keys, and the ⏫ ⏬ buttons held with the pointer): out of order does not count, the next hoop
  pulses, the lap and its cheer, the WHOOSH at each hoop, the trail lighting down again, a second lap, no new shader, no
  errors (screenshot `screenshots/space-hoops.jpg`). `open-space` (24/24), `space-comet-ice`, `space-cave` and
  `space-babystars` still pass.
- **Speed** (`tests/perf/deep.cjs`, against build 256, now with a 'hoops' spot behind the first hoop; eight rounds, four
  with each build first): the same at every spot (means of eight rounds, 256 → 257: start 25 → 24.5, Jupiter 17 → 17, Saturn 18 → 18, Moon 40.5 → 39.5, fixit 33.3 → 33, comet 30 → 30.3, hoops 34.8 → 32.3 ms); draw calls the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 256 — THE STOMP PUMP for the Venus volcanoes (polishing round, ATTRACTIONS row 18)
- Row 18, the older small activities: the Venus landing area inspected (the two volcanoes and their lava stars, the
  thermometer, the melting table): all work (`venus-volcano`, `venus-melt` and `venus-life` pass). No bug found. Of the
  row's activities, pumping the volcano was the least hands-on: five taps on the volcano.
- New: THE STOMP PUMP. An orange pedal now stands beside each volcano (3.6 m to its left, away from the melting table),
  joined to the volcano by a pipe. She JUMPs onto it: a PSSHH and a puff of steam, and each stomp pumps the volcano just
  like a tap (the lava rises in the crater, it rumbles and glows); the fifth: BOOM, the eruption and its five lava stars to
  collect. She can stand on the pedal and keep jumping. Walking past at the ground does nothing, and tapping the volcano
  still works too. (`space.js`: a real platform with an on-landing hook, freed with Venus like the other platforms there.)
  The first version had the pedal as its own moving mesh that squashed down, plus a mesh for the base and pipe: +2 draw
  calls by the volcanoes, and spot 60 measured 3 % slower on average in 6 of 8 runs. So the pedal, base and pipe are now
  part of the landing area's one props mesh (no extra draw call, no new shader); the steam puff shows the stomp instead.
- **Tested** (desktop, software rendering): `tests/venus-stomp.cjs` (new, drawn and no-drawing) with the real keys: a pump
  by each volcano, walking past with ▶ does not pump, five real JUMPs onto the pedal are five stomps (she stands on it in
  between), the lava rises with each, the fifth erupts with five lava stars, no new shader, no errors (screenshot
  `screenshots/venus-stomp.jpg`). `tests/venus-volcano.cjs`, `tests/venus-melt.cjs` and `tests/venus-life.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs venus`, against build 255, eight runs, four in each order): spot by spot the same (40, 160 and 270 within 1 %; 60 and 100 measured 2–3 % slower in the first eight runs, so they were measured again, eight more runs, four in each order: 60 about 3 % faster and 100 within 1 %, both within the noise); draw calls the same everywhere; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 255 — LANDING RINGS for Neptune's wind swings (polishing round, ATTRACTIONS row 17)
- Row 17, the wind swings, inspected: pumping with JUMP or by leaning ◀ ▶, the wind stars, the wind button, the double
  swing and letting go all work (`control-rides` and `neptune-swing-stars` pass). One weak spot: after letting go she
  only hopped about 3 m (Neptune's strong pull) and always came down in the same place, so the "fly" had nothing to do.
- New: THE GLIDE AND THE LANDING RINGS. Letting go at the top now starts a short glide: the wind carries her about two
  seconds down to the cloud cushion, starting faster the higher she swung, and ◀ ▶ in the air slows her or carries her
  further. Three glowing rings lie on the cushion: pink (near), green (middle) and gold (far). Coming down on one rings its
  note with sparkles and "Bullseye!"; all three: the fact that Neptune is so far away that sunlight takes four hours to
  get there. Landing between the rings is just a soft landing (no losing). The rings are one small mesh with the shared
  glow material (no new shader). (`planets.js`: the glide is a ride, so it is the same on a slow phone.)
- **Tested** (desktop, software rendering): `tests/neptune-swing-rings.cjs` (new, drawn and no-drawing) with the real
  keys: three goes without steering (the real JUMP lets go at the top, the glide, a soft landing on the cushion, between
  the rings), then steering with ◀ ▶ in the glide onto the pink, the green and the gold ring, the fact, no new shader, no
  errors (screenshot `screenshots/neptune-swing-rings.jpg`). `tests/neptune-swing-stars.cjs` and
  `tests/control-rides.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 254, four runs, two in each order): the same or a little faster: means 64 159 → 158, 95 163 → 161, 150 156 → 153, 186 146 → 146, 320 124 → 121 ms; the same draw calls; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed (the wind swing still swings higher and higher).
- Not measured on an iPhone.

## Checkpoint: build 254 — ROCKET BOOSTERS on the giant Moon coaster (polishing round, ATTRACTIONS row 16)
- Row 16, the giant Moon coaster, inspected: the 4.7 km ride, the spiral lift, the loops and corkscrews, the crater, the
  tunnel and the cave (with their camera), the 🏁 and 🔁 buttons and riding together all work (the smoke test's whole ride
  and `coaster-together` pass). No bug found. It was the one big coaster with nothing for her to do: she only watched
  (the Volcano Island and Sun coasters have stars to grab).
- New: ROCKET BOOSTERS. Glowing orange and yellow rings now stand round the track on its three booster stretches (part of
  the coaster's one skeleton mesh: no new draw call, no new shader). A little before each one the voice says "Rocket
  booster ahead! Press JUMP for a BIG BOOST!"; JUMP (or 🐾) as the train comes to the rings fires a rocket boost: a whoosh,
  a rising tone, sparks from the back car, and about a third more speed that fades over about 3 seconds. JUMP anywhere else
  only gives a hint. Three boosts in one ride: the fact that the Moon has no air, so the astronauts used rockets to land on
  it and fly home. Missing one is fine: the boosters still push the train as before (no losing). (`moon-coaster.js`, and
  one line in `main.js`'s coaster ride: the track's speed is multiplied by the boost, which is 1 on every other coaster.)
- **Tested** (desktop, software rendering): `tests/moon-boost.cjs` (new, drawn and no-drawing) with the real keys: 🐾 boards
  at the station, JUMP away from the rings gives no boost, JUMP at each booster boosts (speed ×1.34 at most), three boosts:
  the fact, the train comes home to the station, a ride without JUMP has no boost and takes a little longer (185.4 against
  183.6 s), no new shader, no errors (screenshot `screenshots/moon-boost.jpg`). `tests/coaster-together.cjs`,
  `tests/sun-coaster.cjs` and `tests/volcano-coaster.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs moon`, against build 253, four runs, two in each order): the same: means 20 165 → 162, 30 135 → 132, 50 132 → 137 (+4 %, inside the run-to-run spread: one round was 143 → 130), 66 135 → 134, 79 133 → 133 ms; the same draw calls; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed (the whole 4.7 km Moon ride still ends at the station).
- Not measured on an iPhone.

## Checkpoint: build 253 — THE BRINK on Venus's log flume (polishing round, ATTRACTIONS row 15)
- Row 15, the log flume, inspected: both forks (the waterfall shortcut and the crystal cave), the stars, the rapids
  splash game, the three branches to duck, the flowing water, the big splash and riding together all work
  (`venus-flume`, `venus-duck` and `log-together` pass). No bug found. The giant final drop was the one part with
  nothing to do: the log just went over.
- New: THE BRINK. At the top of the giant final drop (30 m up, after the high water bridge) the log stops right at the
  edge and teeters, with the splash pool far below, and the voice says "Press JUMP to push the log over the edge!".
  JUMP gives it a big push: over it goes, faster from the very first moment, with a burst of spray and the fact that
  Venus has a giant mountain, Maxwell Montes, taller than the tallest mountain on Earth. Or she just waits: after 4
  seconds the log tips over by itself ("Here we gooo!"), so the ride is never stuck and there is no losing. Riding
  together, the friend's log simply pauses there too. (`planets.js`: a few lines in the ride; no new mesh.)
- **Tested** (desktop, software rendering): `tests/venus-brink.cjs` (new, drawn and no-drawing) with the real keys:
  the brink sits at the top of the final drop and away from the branches, waiting alone teeters then tips over by
  itself and still splashes (no fact), the real JUMP pushes it over at once (the fact, the splash, a quicker ride), no
  new shader, no errors (screenshot `screenshots/venus-brink.jpg`). `tests/venus-duck.cjs`, `tests/venus-flume.cjs` and
  `tests/log-together.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs venus`, against build 252, four runs, two in each order): the five spots were the same, except spot 100 (a view by the road, away from the flume), +8 % on average over the four runs; it was then re-measured on its own three times (51 + 19 more runs in each build), while this machine slowed down and sped up for both builds alike (single runs 134–730 ms): the last, quietest pass gave 240 → 242 ms on average (medians 201 → 164); same speed, same draw calls; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed (the log ride still reaches 30 m and splashes down).
- Not measured on an iPhone.

## Checkpoint: build 252 — HIDE AND SEEK in Pluto's inflatable park (polishing round, ATTRACTIONS row 14)
- Row 14, the inflatable park, inspected: the musical pads and their song, the obstacle course, the tower, the soft
  climbing wall, the giant slide, the bounce pit and hoops, the puffy tunnel and the matching game all work (`parks` and
  `pluto-song` pass). The surprise room at the end of the tunnel was tap-and-watch (the bouncy friend jumps once).
- **A fix:** two Pluto pets lived right there: the baby yak exactly on the surprise room (326) and the ice squirrel at 316,
  so 🐾 at the surprise room played with the yak instead. They now live just before the bounce pit (290 and 296), still by
  the inflatable park (`pluto-life` still finds all nine).
- New: HIDE AND SEEK. After the surprise, the bouncy friend says "Hide and seek!" and hides behind one of three puffy pink
  mounds by the tunnel (part of the park mesh: no new draw call); it peeks out, bobbing, and gives a little giggle every
  few seconds when she is near. She walks there and presses 🐾 (the button shows 🙈; tapping the friend works too): it pops
  up giggling and hides again somewhere else. 🐾 at an empty mound does nothing (look again: no losing). Three finds: the
  fact that Pluto has a giant heart-shaped plain of ice. The friend is the same mesh, now marked as moving.
  (`big-parks.js`, `planets.js`.) The ATTRACTIONS note's "lighter second tower" stays for later (the first try was 7–15 %
  slower in view).
- **Tested** (desktop, software rendering): `tests/pluto-hideseek.cjs` (new, drawn and no-drawing) with the real keys:
  🐾 at the surprise room starts the game, 🐾 at the wrong mound finds nothing, walking with ◀ ▶ to where the friend peeks
  and 🐾 (🙈) finds it three times, the fact, no new shader, no errors (screenshot `screenshots/pluto-hideseek.jpg`).
  `tests/parks.cjs`, `tests/pluto-life.cjs` and `tests/pluto-song.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs pluto`, against build 251, four runs, two in each order, then spot 320 alone eight more times): the same speed (spot 320, by the new mounds, re-measured: 217 → 216 ms on average; draw calls the same or fewer); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 251 — TRAMPOLINE TRICKS in Mars's trampoline park (polishing round, ATTRACTIONS row 13)
- Row 13, the trampoline park, inspected: the three trampolines by the wall (hold ▲ to bounce higher), the feather / rocket
  switch, the hoops, the stars, the bounce meter and its bell, the canyon trampoline and the bounce race all work
  (`mars-bounce-meter` and `control-rides` pass). No bug found. In the air ▼ only made her squat and 🐾 only tickled her.
- New: TRAMPOLINE TRICKS on the big ground trampoline. The first time she bounces high, the voice: "press ▼ for a seat
  drop, or the paw for a spin!". ▼ in the air: a SEAT DROP: she drops fast (sparkles behind her), and the landing throws
  her higher than a normal bounce (17.8 m instead of 11.7). 🐾 in the air (the button shows 🌀): a SPIN (her twirl; the 🐾
  spot sits just beside her, with no hint ring, as on the Uranus rink). Both tricks: a trick show and the fact that Mars is
  red because its dust is rusty. Not on the feather setting (soft bounces). On the ground nothing changes.
  (`control-rides.js`; the trampoline helper takes an optional landing hook.)
- **Tested** (desktop, software rendering): `tests/mars-tramp-tricks.cjs` (new, drawn and no-drawing) with the real keys:
  🐾 is not the spin on the ground; ▼ in the air drops her fast; the seat drop throws her higher (11.7 → 17.8 m); 🐾 shows
  🌀 in the air and spins; both tricks: the fact; no new shader; no errors (screenshot `screenshots/mars-tramp-tricks.jpg`).
  `tests/mars-bounce-meter.cjs` and `tests/control-rides.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs mars`, against build 250, four runs, two in each order, then spots 221 and 276 alone, and spot 221 alone again): the same speed (spot 221 measured three times: one gap of about 6 ms in favour of build 250 did not repeat; draw calls the same); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 250 — THE QUICK CRACK on Mars's giant climbing wall (polishing round, ATTRACTIONS row 12)
- Row 12, the climbing walls, inspected: ▲ ▼ ◀ ▶ climb (▲ no longer lets go, build 234), JUMP lets go (onto a ledge if
  there is one), the ledges, the cave and its tunnel, the gems, the flag, the rainbow wall and its zip line all work
  (`mars-climb-flag` and `control-rides` pass). No bug found. The ATTRACTIONS note asked for a route choice on the big wall.
- New: THE QUICK CRACK, a second way up. A dark crack with chalk marks runs up the right side of the big wall (part of the
  wall's own mesh). Steer into it with ▶: the voice says "the quick crack!", and holding ▲ in it she climbs almost twice
  as fast (4.3 m/s instead of 2.4), with little chalk puffs. Climbed from the bottom all the way to the top: "up the quick
  crack all the way!" and the Valles Marineris fact (Mars's giant canyon). The left way up, with its ledges and cave, is
  unchanged. (`control-rides.js`.)
- **Tested** (desktop, software rendering): `tests/mars-climb-crack.cjs` (new, drawn and no-drawing) with the real keys:
  the middle climbs at the ordinary speed, ▼ climbs back down, ▶ into the crack at the bottom (the voice), ▲ in the crack
  much faster, up the whole crack to the top, the fact, no new shader, no errors (screenshot
  `screenshots/mars-climb-crack.jpg`). `tests/mars-climb-flag.cjs` and `tests/control-rides.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs mars`, against build 249, four runs, two in each order): the same speed (every spot's mean within 2%, spot 90 faster; draw calls the same); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 249 — THE PARACHUTE FLARE on Neptune's Big Sky Dive (polishing round, ATTRACTIONS row 11)
- Row 11, the Big Sky Dive, inspected: the balloon up, JUMP to dive, steering ◀ ▶ ▲ ▼ through the hoops and gusts, the
  cloud islands (JUMP dives on), 🐾 the star shape, JUMP or 18 m opens the parachute, the 📷 view and the target all work
  (`neptune-skydive-star` and `control-rides` pass). No bug found. Under the parachute JUMP did nothing.
- New: THE FLARE. Nearly down under the parachute (below 3.6 m), a note and the voice: "Nearly down! Press JUMP now!".
  JUMP pulls the cords: the parachute tips up and she floats down feather-soft (0.9 m/s instead of 3), with "a feather-soft
  landing!" (and "BULLSEYE, and feather-soft!" on the target) and the drag fact. JUMP higher up only says "Not yet!" (no
  losing: a landing without the flare is the normal one). No new mesh: the parachute only tilts. (`control-rides.js`.)
- **Tested** (desktop, software rendering): `tests/neptune-skydive-flare.cjs` (new, drawn and no-drawing) with the real
  keys: JUMP high up only says "not yet"; the cue near the ground, JUMP, a soft landing (0.9 m/s) and the fact; without
  the flare a normal landing (3 m/s); no new shader; no errors (screenshot `screenshots/neptune-skydive-flare.jpg`).
  `tests/neptune-skydive-star.cjs` and `tests/control-rides.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 248, four runs, two in each order, then spots 186 and 320 alone eight more times): the same speed (spots 186 and 320 re-measured: 161 → 153 and 130 → 130 ms; draw calls the same); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 248 — DIVE FOR THE MOON PEARLS on Neptune's bungee (polishing round, ATTRACTIONS row 10)
- Row 10, the bungee, inspected: the lift, the gentle / big / giant boards (◀ ▲), JUMP off, ◀ ▶ for the stars, JUMP at the
  bottom to bounce, the balloons, ▲ flips and 🐾 back down by the lift all work (`neptune-bungee-flips` and
  `control-rides` pass). No bug found. ▼ did nothing on the cord.
- New: DIVE FOR THE MOON PEARLS. Below each board's lowest point floats a glowing moon pearl, a little too deep to reach
  (about 1.6 m below). Holding ▼ on the cord makes her dive: the cord stretches about 2.5 m further, and she grabs it. One
  pearl per board (gentle, big, giant): a chime and "2 more: try another board"; all three give the fact that Neptune's
  big moon Triton goes round it backwards. One pearl mesh, shown only during a jump (the same material type as the
  balloons). The voice says "Hold ▼ to dive down to the moon pearl!" when she jumps. (`control-rides.js`.)
- **Tested** (desktop, software rendering): `tests/neptune-bungee-pearls.cjs` (new, drawn and no-drawing) with the real
  keys: a jump without ▼ misses the pearl (lowest 9.2 m, the pearl at 7.6 m), holding ▼ dives to 6.8 m and grabs it; the
  gentle (◀) and giant (▲) boards' pearls; the fact; the pearl hidden after the ride; no new shader; no errors
  (screenshot `screenshots/neptune-bungee-pearls.jpg`). `tests/neptune-bungee-flips.cjs` and `tests/control-rides.cjs`
  still pass.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 247, four runs, two in each order): the same speed (means within ±3% both ways; draw calls the same); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 247 — SPIN ON THE ICE on Uranus's skating rink (polishing round, ATTRACTIONS row 9)
- Row 9, the skating rink, inspected: ◀ ▶ glide, ▲ ▼ steer across the oval (▲ no longer jumps, build 231), the hoops,
  stars, musical ice, the winding trail and the sparkle-trail circle all work (`uranus-rinkcircle` and `parks` pass). But
  🐾 on the ice did nothing special (it tickled her or played with a pet if one was near).
- New: SPIN ON THE ICE. On the rink the 🐾 button shows 🌀: she does a skater's twirl, leaves a ring of glowing sparkles on
  the ice (the sparkle trail's own dots: no new mesh) and a rising note plays (three notes going up). Three spins give the
  fact: Uranus spins too, but it lies on its side, so it rolls round the Sun like a ball. A friend or pet nearer to her still
  gets the 🐾 first (the spin's 🐾 spot sits just beside her, with no hint ring). Off the ice nothing changes.
  (`big-parks.js`; `main.js` gives the planets a `tickle` hook for the twirl.)
- **Tested** (desktop, software rendering): `tests/uranus-rinkspin.cjs` (new, drawn and no-drawing) with the real 🐾 key:
  🐾 is not the spin off the ice and shows 🌀 on it, one spin leaves a ring of sparkles and does not jump, three spins give
  the fact, ◀ still glides afterwards, no new shader or mesh, no errors (screenshot `screenshots/uranus-rinkspin.jpg`).
  `tests/uranus-rinkcircle.cjs` and `tests/parks.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 246, four runs, two in each order, then spots 60, 270 and 320 alone eight more times): the same speed (spots 60, 270 and 320 re-measured: 200 → 202, 162 → 163, 143 → 146 ms; draw calls the same); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 246 — ECHO THE ICE BELLS in Uranus's Ice Palace (polishing round, ATTRACTIONS rows 7 and 8)
- Row 7, Saturn's Star Blaster, inspected: JUMP spins it faster, ▶ ◀ switch the view, at the top JUMP chooses the drop,
  JUMP on the way down puffs the air brake, and the gentle and wild pads; every key already does something, and
  `tests/saturn-blaster-drop.cjs` passes. Nothing to fix; it is marked DONE.
- Row 8, the Ice Palace: the five ice bells in the secret music room were tap-and-listen (any five taps gave the fact).
- New: ECHO THE ICE BELLS. Ringing a bell starts a little bell song: the bells glow and play it. She copies it by walking
  to each bell (◀ ▶) and ringing it (🐾, or a tap). Right: a longer song next (3, then 4, then 5 notes); a different
  bell just plays the song again (no losing). The third song gives the fact that a bell rings because it wobbles very
  fast and shakes the air: that is sound (and space, with no air, is silent). The bells can now be rung with 🐾 (only
  once the room is open). No new mesh: the bells glow with their own material. (`big-parks.js`.)
- **Tested** (desktop, software rendering): `tests/uranus-bells.cjs` (new) with the real ◀ ▶ and 🐾: a bell starts the
  song, a different bell plays it again, all three songs copied, the fact, no new shader, no errors (screenshot
  `screenshots/uranus-bells.jpg`). `tests/parks.cjs` and `tests/saturn-blaster-drop.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 245, eight runs, four in each order, then spot 320 alone four more times): the same speed (means within a few ms; spot 320 alone 137 → 134 ms, draw calls the same); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 245 — PASS THE RACERS on Saturn's Ring Raceway (polishing round, ATTRACTIONS row 6)
- The polishing round starts again from the first row that is not DONE (rows 1–5 are DONE): row 6, the Ring Raceway.
  Inspected: driving, lanes, boosts, ramps, the outer route, the loop and the ring ice all work (`saturn-rides`,
  `saturn-ice`). The two friendly racers were only scenery: passing them meant nothing, and one started behind her.
- New: PASS THE RACERS. Both racers now start a little ahead of her on the grid. Overtaking one gives a beep-beep and the
  voice cheers ("You passed the red racer!"); passing both gives the fact that the inside lane is the short way round,
  just like Saturn's inner rings, which race round Saturn faster than the outer ones (the kart really does go round
  faster on the inside lane, ▼). No new mesh: sounds and the voice only. The race fact mentions passing the racers.
- **Tested** (desktop, software rendering): `tests/saturn-pass.cjs` (new) with the real keys: cruising, the racers stay
  ahead at first; holding ► and ▼ (the inside lane) she overtakes both, the fact; the race still finishes; no new
  shader; no errors (screenshot `screenshots/saturn-pass.jpg`). `tests/saturn-rides.cjs` and `tests/saturn-ice.cjs`
  still pass.
- **Speed** (`tests/perf/compare.cjs saturn`, against build 244, four runs, two in each order): the same speed: eight runs (four in each order) within ±3% at five of the six spots and +5% at 95; that spot alone, eight more runs: build 245 4% faster on average (the machine was busy during some of them; the steady rounds 136 → 134 ms); the new code only runs during a race, which none of these spots has; draw calls the same everywhere; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 244 — SLIDE THE MAGNIFYING GLASS in the Sun's Light Lab (polishing round, ATTRACTIONS row 20)
- The Light Lab's ice was the last tap-and-watch piece there (tap it and it melted by itself).
- New: SLIDE THE MAGNIFYING GLASS. The glass now hangs from a little rail; 🐾 by the ice and she takes hold of it, ◀ ▶
  slide it. It gathers the sunlight into one bright spot below it, and only while the spot is ON the ice does the ice
  melt (a soft hum, the ice shrinks and spreads); melted, it is a puddle and the fact says a magnifying glass gathers
  lots of sunlight into one hot spot. The ice comes back a few seconds later; with the glass slid away it stays frozen.
  JUMP or 🐾 lets go (or ten seconds without a press). The glass is a small batch with the lab's own shared material and
  the spot a little circle like the shadow lamp's (no new shader). (`sun.js`, `lightLab`.)
- Fixed on the way: the prism and the ice now always speak their fact when tapped, even while she still holds another
  lab piece (`tests/sun.cjs` taps all four in a row).
- **Tested** (desktop, software rendering): `tests/sun-ice.cjs` (new) with the real keys: the ice does not melt by
  itself, 🐾 takes hold of the glass, ◀ slides it over the ice, the ice melts (the fact), it comes back, with the glass
  slid away (▶) it stays frozen, JUMP lets go, no new shader, no errors (screenshot `screenshots/sun-ice.jpg`).
  `tests/sun.cjs` (17), `tests/sun-prism.cjs` and `tests/sun-panel.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs sun`, against build 243, four runs, two in each order): the same speed: means of four runs within −5% … +4% at every spot (the Light Lab at 320: 144 → 145 ms); two more draw calls at the Light Lab only (the sliding glass and its bright spot, 67 → 69); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 243 — AIM THE RAINBOW in the Sun's Light Lab (polishing round, ATTRACTIONS row 20)
- Every row of ATTRACTIONS.md has been visited once (build 242), so this is a polishing round. The Light Lab's prism was
  still tap-and-watch (tap it and a rainbow fan shows for four seconds).
- New: AIM THE RAINBOW. 🐾 by the prism and she takes hold of it; ◀ ▶ turn the rainbow fan. A little rain cloud floats
  beside the prism: shine the rainbow on it and it lights up with a sparkle of colours (the fact: real rainbows need
  sunshine AND rain, because every raindrop is a tiny prism), then it floats on to the next of three spots to aim at.
  JUMP or 🐾 lets go (or ten seconds without a press). The cloud is a small ball like the bulb (no new shader).
  (`sun.js`, `lightLab`.)
- **Tested** (desktop, software rendering): `tests/sun-prism.cjs` (new) with the real keys: 🐾 takes hold, ◀ ▶ light the
  cloud (the fact), the cloud moves on, and aiming finds it at all three spots; JUMP lets go; no new shader; no errors
  (screenshot `screenshots/sun-prism.jpg`). `tests/sun-panel.cjs` and `tests/sun.cjs` still pass.
- **Speed** (`tests/perf/compare.cjs sun`, against build 242, four runs, two in each order): the same speed: means of four runs within about ±4% at every spot (the Light Lab at 320: 134 → 134 ms), one more draw call at the Light Lab (the rain cloud, 66 → 67), the same everywhere else; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 242 — WAVE AT THE SEA ANIMALS from the volcano roller coaster (ATTRACTIONS row 21)
- Inspected the volcano roller coaster: the lift, the lava chamber, the glass tunnel, the loop, the stars, 🏁, 🔁 and the
  🌊/🔥 fork all work (`tests/volcano-coaster.cjs`). Under the water the turtles, manta rays, octopus and jellyfish
  were only to watch, and 🐾 there only said "no star here".
- New: WAVE AT THE SEA ANIMALS. In the glass tunnel, 🐾 waves at a sea animal (one she has not waved at yet comes
  first if it can be seen, up to 48 m; otherwise the nearest within 30 m), and it waves back: the turtle and the manta
  ray do a flip, the octopus spins, the jellyfish puffs up, with a sound and a sparkle. Waving at all four kinds gives the
  fact that sea turtles breathe air like us. The voice says "Tap 🐾 to wave at them!" when the train goes under.
  Above the water 🐾 still only collects stars. No new mesh or material (the animals move what they already have).
- **Tested** (desktop, software rendering): `tests/volcano-wave.cjs` (new) with the real 🐾: no wave above the water,
  waves under the water, all four kinds wave back (the fact), the ride goes on to the end, no new shader, no errors.
  `tests/volcano-coaster.cjs` still passes.
- **Speed** (`tests/perf/compare.cjs volcano`, against build 241, four runs, two in each order): the same speed: means of eight runs (four in each order) within ±1% at four of the six spots and +1% to +4% at 248 and 285, where eight more runs of those two spots alone gave +2.6% and +1.7%; the sea and the new code are not even on screen there (it starts with the sea's own visibility check), so that is this machine's noise; draw calls the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 241 — TURN THE SOLAR PANEL TO THE SUN in the Sun's Light Lab (ATTRACTIONS row 20)
- Inspected the Sun: every ride that reads ▲ there (the launch tower, the wind surfing, the solar sail) is marked so ▲
  never jumps off; the bounce park, the coasters, the planet hop, the mirrors, the corona path and the secret sparkles
  all work (`tests/sun.cjs` 17/17). The Solar Light Lab was still tap-and-watch.
- New: TURN THE PANEL TO THE SUN. 🐾 by the solar panel and she takes hold of it; ◀ ▶ tip it on its post. The more it faces
  the lab's sun lamp, the faster the fan spins (it keeps spinning after she lets go); facing it straight on lights a
  little light bulb, and the fact says that is why solar panels are tipped toward the Sun. The lamp moves when the
  shadow lamp is tapped, so the panel has to be turned again to follow the light. JUMP or 🐾 steps away (or ten
  seconds without a press). The panel is its own small mesh now, with the blades' material; the bulb is a small ball
  like the lamp (no new shader). (`sun.js`, `lightLab`.)
- **Tested** (desktop, software rendering): `tests/sun-panel.cjs` (new) with the real keys: 🐾 takes hold, turning with
  ◀ ▶ raises the power until the bulb lights (and the fact), JUMP steps away and the fan keeps going, the shadow lamp
  (real 🐾) moves the light and the bulb goes out, turning again lights it again, no new shader, no errors (screenshot
  `screenshots/sun-panel.jpg`). `tests/sun.cjs` 17/17.
- **Speed** (`tests/perf/compare.cjs sun`, against build 240, four runs, two in each order): the same or faster (four runs: every spot within +2%, most faster); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 240 — CATCH THE COMET'S ICE in open space (ATTRACTIONS row 19)
- Inspected open space: free flight, the map's autopilot, landing, spacewalks, Star Station (inside too), the hoop trail,
  the belt's crystals, the asteroid cave, the lost baby stars and Fix-It Station all work (`tests/open-space.cjs` 24/24).
  The comet was the one place with nothing to do but hear a fact.
- New: CATCH THE COMET'S ICE. Six big ice sparkles ride along the comet's glowing tail, left and right of it (they move
  with the comet as it goes round the Sun). Steer the rocket through them (◀ ▶ turn, ▲ faster, ▼ slower): each one a
  rising note; all six: the fact that comets come back round the Sun again and again (Halley's Comet about every 76
  years). The rocket's whole path since the last frame is checked, so a slow frame cannot fly straight over one. The
  comet's hello now says to fly through the tail. The sparkles use Star Station's star shape and material (no new
  shader). (`deepspace.js`.)
- **Tested** (desktop, software rendering): `tests/space-comet-ice.cjs` (new) with the real arrows: six sparkles on the
  tail, steering through them catches all six and gives the fact, no new shader, no errors (screenshot
  `screenshots/space-comet-ice.jpg`). `tests/open-space.cjs` 24/24.
- **Speed** (`tests/perf/deep.cjs`, which now has a 'comet' spot inside the tail, against build 239): the same (eight rounds, four in each order: every spot within ±2%); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 239 — AIM THE ROLL at Uranus's upside-down bowling (ATTRACTIONS row 18)
- Inspected row 18's older activities. The ▲-is-also-JUMP check (from builds 232–234) over every ride that reads ▲:
  all are marked (the dust devil, the icy geyser, the storm surf, Saturn's hexagon, the heart sled, the zip line, the
  glider, the rocket rides, the bubble, the telescope...) or have no JUMP of their own; none is left.
- Found two bugs at Uranus's bowling: every kick was a STRIKE (the pins checked only how far down the lane the ball was,
  never where across it), so there was nothing to try; and Polar the polar cub lived 2 m from the ball, so 🐾 beside the
  ball befriended the cub instead of bowling. Polar now lives at 50 (nothing else is there; `uranus-life` updated).
- New: AIM THE ROLL. Tap the ball (or 🐾 beside it) and she crouches behind it; a glowing arrow sweeps slowly across the
  lane; ▲ ▼ move it (then it stays put), JUMP or 🐾 rolls. The ball now knocks only the pins it really meets, and a
  falling pin topples the pins right behind it: down the middle is a STRIKE, at the edge two or three fall ("Roll
  again!"), and the next roll can clear the rest ("All the pins down!"). Six seconds without a press and she rolls it
  anyway. The arrow is two small meshes in the pins' kind of material (no new shader). (`space.js`, Uranus.)
- **Tested** (desktop, software rendering): `tests/uranus-bowl-aim.cjs` (new) with the real keys: 🐾 starts the aim and
  the arrow sweeps, ▲ ▼ move it and it stays, rolled at the edge only some pins fall (not a strike), the next roll
  clears the rest, down the middle is a STRIKE, left alone it rolls anyway, no new shader, no errors (screenshot
  `screenshots/uranus-bowl-aim.jpg`). `tests/uranus-bowling.cjs` now aims down the middle with the real ▲ ▼ and rolls
  with the real JUMP (it used to call the kick directly): all passed. `uranus-life`, `uranus-ringrun`,
  `uranus-diamonds` all passed.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 238, four runs, two in each order): the same (eight runs: every spot within ±2.5%, ups and downs mixed); see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 238 — LEAN TO PUMP and THE WIND STARS on Neptune's wind swings (ATTRACTIONS row 17)
- Inspected the swings: JUMP pumps (▲ is JUMP there too, as meant), letting go at the top flies her onto the cloud
  cushion, the wind button's gust, the double swing with the Neptune friend and the windsock all work
  (`tests/control-rides.cjs`'s three Neptune swing checks passed). Nothing wrong found.
- New: LEAN TO PUMP, like a real swing: hold ▶ as the swing goes forward and ◀ as it comes back, and it goes higher
  (leaning out of time gives no push; JUMP still pumps too). THREE WIND STARS float along the front of the arc, each
  higher than the last, only while she swings (they move to whichever of the three swings she sits on); swing up to
  each to catch it (a rising note and sparkles; a slow frame that jumps over the top of the swing still counts). All
  three in one ride: the fact (Neptune has the fastest winds of all, faster than a jet plane, far faster than any storm
  on Earth). Each star is a small mesh in the shared glow material (no new shader). (`planets.js`, `neptuneWindSwings`.)
- **Tested** (desktop, software rendering): `tests/neptune-swing-stars.cjs` 7/7 drawn (6/6 with drawing off), with the
  real keys and no JUMP at all: 🐾 sits on the swing, leaning out of time gives no push, leaning in time swings it high
  and catches all three stars and gives the fact, with no more input it slows and she gets off, no new shader, no errors
  (screenshot `screenshots/neptune-swing-stars.jpg`). The first drawn run failed its out-of-time check by one frame
  (0.017 s of push as the test's keys caught up with a turn at 1–2 fps, against 7.3 s leaning in time); the check now
  allows under 0.3 s, and the rerun measured 0.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 237, four runs, two in each order): the same or faster;
  see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 237 — DUCK THE BRANCHES on Venus's log flume (ATTRACTIONS row 15)
- Inspected the flume: the two lifts (up to 30 m), steering ◀ ▶ for stars, JUMP for a splash, the waterfall shortcut,
  the rapids splash game, the crystal-cave fork and the splash pool all work (`tests/venus-flume.cjs` all passed). No ▲
  bug: on the log ▲ is JUMP, which is meant to splash; ▼ did nothing on the log before.
- New: DUCK THE BRANCHES. Three low leafy branches (two posts and a bar with leaf puffs) hang across the channel on flat
  stretches that every route passes (one on the high channel before the first fork, two near the end). Press or hold ▼
  as the log comes and she leans back flat under the branch (a happy tone). Forgetting is only a leafy BONK (a boing and
  a giggle; the first time the voice says to press ▼): the ride goes on, no losing. Ducking all three in one ride: the
  fact (Venus is the hottest planet of all, hotter than an oven, even though Mercury is closer to the Sun). The branches
  are one batched mesh in the shared material (no new shader). (`planets.js`, the Venus log flume.)
- **Tested** (desktop, software rendering): `tests/venus-duck.cjs` 5/5 drawn (4/4 with drawing off), with the real keys:
  three branches on routes every log passes, a ride without ▼ bonks all three and still reaches the end, a ride holding
  the real ▼ ducks all three and gives the fact, no new shader, no errors (screenshot `screenshots/venus-duck.jpg`).
  `tests/venus-flume.cjs` all passed (both forks, the rapids game, the long way).
- **Speed** (`tests/perf/compare.cjs venus`, against build 236, four runs, two in each order): the same or faster; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 236 — BOUNCE A SONG at Pluto's inflatable park (ATTRACTIONS row 14)
- Inspected the park: the six musical bounce pads, the obstacle course, the 14 m tower with its bouncy ledges and soft
  climbing wall, the giant slide, the bounce pit and hoops, the puffy tunnel and surprise room, the matching game and the
  squish maze all work. The soft climbing wall reads ▲ too, but that ride has no JUMP of its own and cannot be left
  mid-climb, so ▲ does no harm there (unlike builds 232–234).
- New: BOUNCE A SONG. 🐾 by the musical pads starts Twinkle Twinkle (C C G G A A G, on the pads' own notes). A glowing
  ring floats over the pad to bounce on next; bounce on it (steer ◀ ▶; the same pad twice just means bouncing again) and
  the ring moves on. A wrong pad only sings its own note and the song waits: no losing. All seven: a chime, sparkles over
  every pad and the fact (Pluto is so far away that from there the Sun looks like a very bright star).
  (`big-parks.js`, `plutoInflatablePark`.)
- **Tested** (desktop, software rendering): `tests/pluto-song.cjs` 6/6 drawn (5/5 with drawing off), with the real keys:
  🐾 starts it, a wrong pad does not move the song on, steering with the real ◀ ▶ onto each ringed pad plays all seven
  notes and gives the fact, no new shader, no errors (screenshot `screenshots/pluto-song.jpg`). `tests/parks.cjs` all passed.
- **Speed** (`tests/perf/compare.cjs pluto`, against build 235, four runs, two in each order): the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 235 — THE BOUNCE METER at Mars's trampoline park (ATTRACTIONS row 13)
- Inspected the three trampolines by the climbing wall, the canyon trampoline, the bounce race and the feather/rocket
  switch. No ▲ bug here: these are not rides, she walks on them, so ▲ is meant to jump, and holding it as she lands
  bounces higher (as the voice says). Nothing else wrong found.
- New: THE BOUNCE METER. A tall white pole with yellow marks every 4 m stands behind the right end of the big ground
  trampoline, with a golden bell at the top (18 m), all part of the park's mesh. A red ball (one small mesh) slides up
  the pole to the highest point of her bounces. Normal bounces stay below the bell (about 11.7 m); hold ▲ as she lands and
  the big bounce reaches the bell: a ding, a chime, sparkles and the fact (on Mars you weigh only about a third of what you
  weigh on Earth, so you bounce almost three times higher). Back on the ground for a moment, the meter starts again.
  (`control-rides.js`, `marsClimbPark`.)
- **Tested** (desktop, software rendering): `tests/mars-bounce-meter.cjs` 7/7 drawn (6/6 with drawing off): normal
  bounces move the ball to her height but not to the bell, holding the real ▲ rings the bell and gives the fact, the meter
  starts again on the ground, no new shader, no errors (screenshot `screenshots/mars-bounce-meter.jpg`).
  `tests/control-rides.cjs` all passed.
- **Speed** (`tests/perf/compare.cjs mars`, against build 234, eight runs, four in each order): the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 234 — MARS'S CLIMBING WALLS: ▲ climbs (it let go), raise the flag at the top (ATTRACTIONS row 12)
- Inspected the big wall (30 m), its ledges and cave tunnel, the gems and the rainbow wall with its zip line. Found the
  same ▲-is-also-JUMP bug as the bungee and the sky dive, and here it was worse: on both walls JUMP means "let go", and
  you climb with ▲, so a real ▲ press (the iPhone's ▲ button) let go of the wall at once (on build 233 she let go at
  0.34 m). Only her slow climbing by herself, after 3 s without a key, still got her up. The old tests set the stick in the game
  without pressing a key. Now both walls are arrow-steered rides (`R.stick`): ▲ climbs, only JUMP lets go.
- New: RAISE THE FLAG. At the top of the big wall stands a flag pole (part of the wall's mesh) with a red flag at the
  bottom (one small mesh, the shared paint). Each 🐾 by the pole pulls the flag a step higher with a rising note; the
  fourth: it flies at the top and waves, a chime, a burst of sparkles and the fact (the biggest mountain on Mars, Olympus
  Mons, is about three times taller than Mount Everest). More 🐾 just make it flutter. (`control-rides.js`, `marsClimbPark`.)
- **Tested** (desktop, software rendering): `tests/mars-climb-flag.cjs` 8/8 drawn (7/7 with drawing off), with the real
  keys: 🐾 starts the climb, holding ▲ climbs without letting go, all the way to the top (30 m), four 🐾 hoist the flag
  (1, 2, 3, 4) and give the fact, a fifth keeps it up, no new shader, no errors (screenshot `screenshots/mars-climb-flag.jpg`).
  The climb part on build 233: let go at 0.34 m. `tests/control-rides.cjs` all passed.
- **Speed** (`tests/perf/compare.cjs mars`, against build 233, eight runs, four in each order): the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 233 — THE BIG SKY DIVE: ▲ steers (it opened the parachute), the star shape (ATTRACTIONS row 11)
- Inspected the dive: the balloon, the hoops, stars, cloud islands, wind gusts, the 📷 view and the target all work. Found
  the same bug as the bungee's: the joystick's ▲ steers away in the dive, but a real ▲ press also counted as JUMP, so
  steering ▲ while falling opened the parachute straight away, and on a cloud island ▲ (walking back) dived her off. The
  old test set the stick in the game without pressing a key. Now the dive is an arrow-steered ride (`R.stick`): ▲ ▼ only
  steer; JUMP dives and opens the parachute as before.
- New: THE STAR SHAPE. 🐾 while falling: she spreads out like a star (a wobble and a trail of little white puffs) and
  the air holds her up for about two seconds (fall speed about 5 m/s instead of about 9.5), time to steer for a star.
  The first time: the fact (spread out like a star and the air holds you up: that is how sky divers slow down; the real
  Neptune has no ground at all, it is a giant ball of gas and ice). 🐾 at the top or on an island still dives, as before.
  (`control-rides.js`, `neptuneSkyDive`.) No new mesh.
- **Tested** (desktop, software rendering): `tests/neptune-skydive-star.cjs` 9/9 drawn and with drawing off, with the real
  keys: JUMP dives, ▲ steers away without opening the parachute, 🐾 makes the star shape (measured 9.7 → 4.9 m/s) and gives
  the fact, JUMP opens the parachute and she lands, no new shader, no errors (screenshot
  `screenshots/neptune-skydive-star.jpg`). The same test on build 232 fails the ▲ check (the parachute opened at 69 m).
  `tests/control-rides.cjs` all passed.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 232, eight runs, four in each order: the first four were
  unclear): the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 232 — NEPTUNE'S BUNGEE: ▲ climbs (it jumped), ride back down, somersaults (ATTRACTIONS row 10)
- Inspected the bungee: the two boards, the giant tower, the stars and the balloon rebound game all work. Found a bug: a
  real ▲ press on the low board also counted as JUMP (outside rides ▲ is a jump), so instead of climbing to the giant
  board she jumped off the low one. The old test set the key in the game without pressing it, so it never saw this. Now
  the bungee is a ride steered with the arrows (`R.stick`): ▲ climbs, only JUMP jumps.
- New: 🐾 on the board rides the lift back down without a jump ("Not today? The lift takes you back down."); the board
  still jumps by itself after 12 s as before. On the cord, hold ▲ and she tucks and somersaults (a rising note and a
  sparkle per flip); let go and she straightens up; three flips: a chime and the fact that Neptune has the fastest winds
  of any planet. (`control-rides.js`, `neptuneBungee2`.) No new mesh: the flips only turn her.
- **Tested** (desktop, software rendering): `tests/neptune-bungee-flips.cjs` 11/11 drawn and with drawing off, all with the
  real keys (🐾 = e, JUMP = space, arrows): ▲ climbs to the giant board and does not jump, 🐾 rides back down, JUMP jumps,
  ▲ flips (three: the fact), letting go straightens her, the ride ends on the ground, no new shader, no errors (screenshot
  `screenshots/neptune-bungee-flips.jpg`). The same test on build 231 fails the ▲ and 🐾 checks. `tests/control-rides.cjs`
  27/27.
- **Speed** (`tests/perf/compare.cjs neptune`, against build 231, four runs, two in each order): the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on this exact file before it went on the branch): 350/350.
- Not measured on an iPhone.

## Checkpoint: build 231 — SKATE A CIRCLE on Uranus's rink, and ▲ no longer jumps there (ATTRACTIONS row 9)
- Inspected the rink: gliding ◀ ▶, steering ▲ ▼ across the oval, hoops, stars, musical ice and the winding trail all work.
  Found a bug: on the rink ▲ steered AND jumped (the ▲ key is also JUMP outside rides), so she left the ice, the steering
  (which only worked below 2 m) stopped and she dropped back to the middle line. Now ▲ on the rink ice only glides
  (`main.js` upAction skips the jump while `G.onRinkIce`), and the steering works up to 4 m so a JUMP hop keeps her place.
- New: a short trail of glowing sparkles follows her skates on the oval (24 dots in one mesh, moved in place; each fades
  after 3 s). Skating one whole loop round the oval (the game adds up the angle she goes round; skating across the middle
  does not count) gives a chime, a ring of sparkles and the fact: Uranus is the coldest planet, about minus 224 degrees. (`big-parks.js`,
  `uranusRinkFun`.)
- **Tested** (desktop, software rendering): `tests/uranus-rinkcircle.cjs` 7/7 drawn: the trail follows her, a loop skated
  with the real ◀ ▶ ▲ ▼ keys gives the fact, holding ▲ glides without leaving the ice, no new shader, no errors (screenshot
  `screenshots/uranus-rinkcircle.jpg`). `tests/parks.cjs` all passed.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 230, four runs, two in each order): the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone, on the build before it went on the branch; the same file
  byte for byte): 350/350 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 230 — COPY THE SNOW DANCE in Uranus's Ice Palace (ATTRACTIONS row 8)
- Inspected the palace: the throne, the crystal hall, the stairs, the slide, upstairs and the tunnel doors are hands-on; the
  ballroom was tap-and-watch (a tap made the snow dancers spin faster). Now 🐾 (or a tap) in the ballroom: she stands in the
  middle of the dancers and a big glowing arrow above them shows a move, ◀, ▶ or ⬆, with its own note. She copies it with ◀,
  ▶ or JUMP (a hop) and everyone twirls that way; a different move only flashes the arrow again (no losing). Four moves: a
  chime, a rainbow sparkle and the fact (Uranus spins tipped over on its side, so it rolls round the Sun like a ball); she
  stops by herself. 🐾 stops at any time. (`big-parks.js`, `uranusIcePalace`.)
- Also: PR #154 was merged before build 229's smoke test had finished; it then passed (349/349), and the result went into
  PR #155.
- **Tested** (desktop, software rendering): `tests/uranus-snowdance.cjs` 9/9 drawn (8/8 with drawing off): real 🐾 starts it,
  a wrong real key only shows the move again, four moves copied with the real ◀ ▶ and JUMP keys give the fact, she stops by
  herself, 🐾 stops, no new shader, no errors (screenshot `screenshots/uranus-snowdance.jpg`). `tests/parks.cjs` (the whole
  palace, Pluto's park and the rink) all passed. The smoke test has a new check.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 229, four runs, two in each order): the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 350/350 checks passed (one more than before: the new snow dance check).
- Not measured on an iPhone.

## Checkpoint: build 229 — THE STAR BLASTER: YOU CHOOSE THE DROP (ATTRACTIONS row 7)
- Inspected: the ride ran itself after the spin (the drop came by itself after 2.2 s at the top, and the fall had no
  control). Now at the top it waits for JUMP ("So high! Press JUMP when you want to DROP!"; it still drops by itself after
  8 s). On the way down each JUMP puffs the air brake: about a second of gentle floating (a puff of cloud). Slow at the
  bottom (slower than 13 m/s) is a feather-soft landing with a chime, a sparkle and the fact (Saturn is huge but made of
  light gas, so you would weigh about the same as on Earth); a fast landing just bounces ("Puff the brakes on the way down
  for a soft landing!"): no losing. The numbers were tried first in a small simulation: one press about every second is
  enough, pressing nothing is not.
- Also: PR #153 was merged before build 228's smoke test had finished; it then passed (348/348), and the result went into
  PR #154.
- **Tested** (desktop, software rendering): `tests/saturn-blaster-drop.cjs` 11/11 drawn and with drawing off: it waits at the
  top, real JUMP drops, real JUMP presses on the way down give the soft landing and the fact, the ride ends; a second ride
  with no presses drops by itself and just bounces; no errors (screenshot `screenshots/saturn-blaster-drop.jpg`).
  `tests/saturn-rides.cjs` all passed. The smoke test has a new check.
- **Speed** (`tests/perf/compare.cjs saturn`, against build 228, four runs, two in each order): the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 349/349 checks passed (one more than before: the new Star Blaster check).
- Not measured on an iPhone.

## Checkpoint: build 228 — RING ICE on Saturn's Ring Raceway (ATTRACTIONS row 6; row 5 marked DONE)
- Row 5 (every district's activities) is marked DONE: every Earth district, island spot and the planets' talk-only spots
  have had their hands-on pass (builds 118–227). On to row 6, the Ring Raceway, which was already full (race, lanes, boosts,
  ramps, the outer route, the loop, free drive).
- Inspected: JUMP did nothing in a race; and stars, boost pads and ramps were only found if the kart was inside a tiny
  window on some frame, so on a slow frame (below about 16 fps) it could jump right past them. Fixed: passing each one is
  now found from where the kart was to where it is.
- New: six tumbling chunks of ring ice on the main track. JUMP hops the kart (about 1.5 m); hopping over a chunk sparkles,
  and five hops give the fact (Saturn's rings are billions of chunks of ice and rock, from sand-sized to house-sized).
  Bumping one only slows the kart and knocks the chunk away for a moment, with "Press JUMP to hop over the ice!" (no
  losing). In free drive JUMP hops too, so 🐾 now drives back down (it was JUMP); the voice says so.
- Found on the way: the first version dropped the race's top-speed and lane records; the old `saturn-rides` test caught it.
- **Tested** (desktop, software rendering): `tests/saturn-ice.cjs` 9/9 drawn (8/8 with drawing off): the ice is there, one
  bump only slows the kart, five real JUMP presses hop five chunks and give the fact, the race still finishes, free drive
  JUMP hops and 🐾 stops it, no new shader, no errors (screenshot `screenshots/saturn-ice.jpg`); `tests/saturn-rides.cjs`
  all passed. The smoke test has a new check.
- **Speed** (`tests/perf/compare.cjs saturn`, against build 227, four runs, two in each order): the same; see
  `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 348/348 checks passed (one more than before: the new ring ice check).
- Not measured on an iPhone.

## Checkpoint: build 227 — THE PLUTO AND CHARON DANCE (ATTRACTIONS row 5)
- Charon, Pluto's big moon in the sky, was tap-only ("They dance around each other."). Now 🐾 under it (or a tap on it)
  brings a little Charon down (grey with its dark red cap) and a star shines between them. ◀ ▶ swing them round the star,
  always face to face; she goes round a small circle and Charon a big one, because Pluto is heavier. Each time round: a
  note and a sparkle; three times round: the fact (they really go round a point between them, face to face, and one dance
  takes them about six days), then she stops by herself. JUMP stops at any time. (`space.js`, Pluto's landing.)
- Also: PR #152 was merged while build 226 was still being tested; build 226 then passed its smoke test (346/346) and the
  results went into PR #153.
- **Tested** (desktop, software rendering): `tests/pluto-charon.cjs` 9/9 drawn (8/8 with drawing off): real 🐾 starts it,
  real ▶ swings them, they stay on opposite sides face to face, real ◀ three times round gives the fact, she stops by
  herself, JUMP stops, no new shader, no errors (screenshot `screenshots/pluto-charon.jpg`). The smoke test has a new check.
- **Speed** (`tests/perf/compare.cjs pluto`, against build 226, both orders): mean 30 142 → 146, 44 145 → 143,
  60 152 → 153, 95 148 → 145, 199 170 → 165, 320 170 → 166 ms, draw calls the same: the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 347/347 checks passed (one more than before: the new Charon check).
- Not measured on an iPhone.

## Checkpoint: build 226 — INSIDE THE MOON STATION (ATTRACTIONS row 5)
- The Moon explorer station's pretend dome only talked ("A pretend moon station!"). Now 🐾 at the dome (or a tap on it or
  its door) opens its front away like a doll's house and she stands inside: a floor, a curved back wall, a round window
  with stars and the little Earth. ◀ ▶ walk about; ▼ (or 🐾) helps at the nearest of three things: the bunk (the window
  shade comes down, sleepy stars float up, then "Good morning!" and the fact that a Moon day lasts about two weeks), the air
  machine (four pumps fill its gauge and spin its fan: there is no air on the Moon, so a moon home makes its own) and the
  little garden (three waterings grow a strawberry: plants need light, water and air, and astronauts have grown plants in
  space). All three: a cheer and a sparkle. JUMP goes back out of the door. Going in again after all three starts a fresh
  day. (`planets.js`, `moonHome`.)
- Built on the planet itself (NEXT_TASKS' second plan), not as a `rooms.js` room, so the planet keeps its areas: the room's
  meshes sit inside the dome and the dome, its door and its windows are hidden while she is in.
- Found on the way: the Moon friend Lumi's 🐾 spot was exactly on the dome's door, so 🐾 there greeted Lumi instead. Her
  home moved 3 m to the right (between the door and the radio dish); she still floats about there.
- **Tested** (desktop, software rendering): `tests/moon-home.cjs` 13/13 drawn (12/12 with drawing off): real 🐾 goes in,
  real ◀ ▶ walk to each thing, real ▼ presses do each job, the cheer, JUMP goes out (the dome closes), no new shader, no
  errors (screenshot `screenshots/moon-home.jpg`). The smoke test has a new check that the room is there.
- **Speed** (`tests/perf/compare.cjs moon`, against build 225, four runs, two in each order): mean 20 142 → 142,
  30 126 → 125, 50 129 → 129, 66 127 → 125, 79 126 → 129 ms, draw calls the same: the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 346/346 checks passed (one more than before: the new moon station check).
- Not measured on an iPhone.

## Checkpoint: build 225 — CALL EARTH with the Moon station's radio dish (ATTRACTIONS row 5)
- With build 224 every island spot had had its hands-on pass, so this build audited the planets for taps that only talk.
  Most are signs for things that are already hands-on; the Moon's explorer station had the watch-only ones. Its radio dish
  was tap-and-watch (a tap made it wobble and beep). Now 🐾 at the dish (or a tap) takes its controls: ◀ ▶ turn it, ▲ ▼ tilt
  it, and the dish really turns to point where she aims. A beep gets faster as it points closer to the little blue Earth in
  the black sky; held on Earth a moment, the call goes through: beep beep, a sparkle, "Hello, little explorer on the Moon!"
  and the radio fact. Afterwards she lets go by herself; JUMP lets go at any time. (`planets.js`, the Moon's station;
  `space.js` hands the Moon's Earth to it as `G.moonEarth`.)
- Found on the way: the first version used the player before it was named in that part of the code (the test caught the
  error at once).
- **Tested** (desktop, software rendering): `tests/moon-dish.cjs` 9/9 drawn (8/8 with drawing off): real 🐾 takes the dish,
  real ◀ turns it, ▼ tilts it, aiming at Earth with the real arrow keys and holding puts the call through, she lets go by
  herself after it, JUMP lets go, no new shader, no errors (screenshot `screenshots/moon-dish.jpg`).
- **Speed** (`tests/perf/compare.cjs moon`, against build 224, both orders): mean 20 156 → 150, 30 132 → 127,
  50 131 → 128, 66 132 → 127, 79 133 → 128 ms, draw calls the same: the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 224 — THE SMOKE RING JUMP at Volcano Island's little crater (ATTRACTIONS row 5)
- 💨 on the little crater's rim was tap-and-watch (the crater puffs a smoke ring of sparkles). It still puffs, and now it
  starts a game: a smoke ring (twelve white puffs in a circle) comes up out of the lava under one stepping stone at a time
  and rises slowly, growing and turning. She hops onto that stone and JUMPS while the ring is round her: "Whoosh, through the
  smoke ring!". A jump with the ring still below her feet goes over it, and standing still lets it float away: it just puffs
  up again from the same stone (no losing, no timer). Three rings, one under each stone: a fact (some real volcanoes, like
  Mount Etna, blow giant smoke rings). (`islands2.js`, `littleCrater`.)
- **Tested** (desktop, software rendering): `tests/volcano-smokering.cjs` 9/9 drawn (8/8 with drawing off): real 🐾 💨 on
  the rim starts it, a ring comes up under the first stone, standing still it floats away and puffs up again, a real JUMP
  through it catches it, the next ring under the next stone, all three and the fact, no new shader, no errors (screenshot
  `screenshots/volcano-smokering.jpg`). `tests/volcano-crater.cjs` (crossing, the lava bounce, the puff) still passes.
- **Speed** (`tests/perf/compare.cjs volcano`, against build 223, both orders): mean 20 125 → 124, 32 131 → 126,
  135 134 → 130, 184 121 → 119, 248 122 → 125, 285 131 → 127 ms, draw calls the same: the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 223 — THE PARROT'S TREASURE HUNT in Treasure Cove (ATTRACTIONS row 5)
- The digging was tap-and-watch (three taps on any of the three red crosses, in any order). Now the crosses are hidden.
  Once she has read the treasure map, a green-and-red parrot flies out and hovers over the first hidden spot, and its cross
  appears; the parrot squawks when she is far away. She digs there with ▼ (or 🐾): three digs and a chest pops up, and the
  parrot flies on to the next hidden spot. Digging anywhere else: "Not here! Follow the parrot!" (🐾 or a tap); before the
  map: "Find the treasure map first, by the old boat!". The third is the big treasure: the parrot lands on it.
  (`islands2.js`, `digs`.)
- Found on the way: the first version of the change replaced the tide-pool area next to it by mistake (the test caught it
  as a page error at once); it was put back, and the source is checked to differ only in `digs`.
- **Tested** (desktop, software rendering): `tests/cove-parrot.cjs` 11/11 drawn with quick taps (10/10 with drawing off): crosses hidden and
  no parrot before the map, ▼ digs nothing before the map, real 🐾 at the map brings the parrot and the first cross only, ▼
  at the wrong spot does nothing, the parrot over the first spot, three real ▼ digs open a chest, the next cross shows and
  the parrot flies on, all three and the big treasure with the parrot on it, no new shader, no errors (screenshot
  `screenshots/cove-parrot.jpg`). `tests/islands.cjs` passes.
- Found on the way (drawn, at 1–2 frames a second): a quick ▼ tap could fall between two frames and be missed, because
  the dig looked at whether ▼ was held. Now every ▼ press (pad button, swipe down or key) is counted as it happens
  (`main.js`, `downAction`: `G.downTaps`), and each press digs once, even several between two frames. The test now uses
  instant taps.
- **Speed** (`tests/perf/compare.cjs cove`, against build 222, both orders, after that fix): mean 20 110 → 106,
  30 108 → 103, 130 104 → 103, 235 98 → 100 ms, draw calls the same (130 swings 34/38 in both builds: creatures walking
  past): the same; see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed. (A first run: 342/345. Biscuit the
  puppy trotted behind the playground slide's tube for all 14 tries to tap him, and the two follower checks after it
  failed with it. A fresh game checked by hand had him first under the finger every time, and nothing in this build touches
  him, the slide or the followers. The smoke test now tries up to 30 times and stands beside him again every 6: still a
  real tap with him first under the finger.)
- Not measured on an iPhone.

## Checkpoint: build 222 — CARRY THE SAND to the Turtle Beach sandcastle (ATTRACTIONS row 5)
- The sandcastle was tap-and-watch (each tap of the sand pile grew it a part). Now 🐾 at a patch of dark wet sand by the
  water (10 m from the castle, with a spade stuck in it) fills a red bucket; the bucket comes along beside her as she walks
  (real ◀ ▶) to the castle, and a real JUMP there tips it out and pats it on: the castle grows a part. Walking up is not
  enough, and a JUMP with no sand does nothing. Five trips: the walls, two towers, the big tower and the flag; finished: a
  rainbow sparkle and a fact (wet sand sticks together because the water holds the little grains together; dry sand just
  falls down). (`islands2.js`, `sandcastle`.)
- **Tested** (desktop, software rendering): `tests/turtle-sandcastle.cjs` 11/11 drawn (10/10 with drawing off): real 🐾
  fills the bucket, real ▶ carries it, no pat without a jump, real JUMP pats a part on, the empty bucket goes back, a
  jump with no sand does nothing, five trips and the fact, no refill once finished, no new shader, no errors (screenshot
  `screenshots/turtle-sandcastle.jpg`). `tests/islands.cjs` passes (its sandcastle check now carries five buckets).
- **Speed** (`tests/perf/compare.cjs turtle`, against build 221, both orders): the same everywhere (mean 112 → 116,
  117 → 115, 117 → 114, 102 → 103 ms; +1 draw call by the sandcastle: the bucket); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 221 — SHOO THE SEAGULL on Turtle Beach (ATTRACTIONS row 5)
- The three turtle nests were tap-and-watch (tap: three babies hatch and waddle to the sea). Now, as they hatch, a hungry
  seagull swoops in and circles over the nest, flapping. The babies huddle by their nest (no timer: they wait as long as she
  likes) until she JUMPS under the gull: it flaps away up into the sky (with a puff of feathers), and the babies waddle down to the sea.
  Walking under it is not enough. One gull, so one nest hatches at a time. All three nests: the fact (baby sea turtles hatch
  at night and crawl to the sea all by themselves). (`islands2.js`, `turtleLanding`.)
- Found on the way: the test's "no new shader" check first failed, but the new shader was a sculpted creature arriving in the
  background (its shaders are prepared then, on purpose), not the gull; the test now waits until that has settled. The gull
  also receives shadows like the rest of the beach, so it uses a shader the beach already has.
- **Tested** (desktop, software rendering): `tests/turtle-seagull.cjs` all passed drawn: real 🐾 at a nest, the gull
  circles, the babies huddle with no timer, another nest waits, walking under it does not shoo it, a real JUMP does, the
  babies reach the sea and the gull is gone, all three nests and the fact, no new shader, no errors (screenshot
  `screenshots/turtle-seagull.jpg`). `tests/islands.cjs` passes (its nest check now shoos the gull at each nest).
- **Speed** (`tests/perf/compare.cjs turtle`, against build 220, four runs, both orders): the same everywhere (calls the
  same); see `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 220 — THE TELESCOPE on Volcano Island's lookout, made hands-on (ATTRACTIONS row 5)
- The telescope was tap-and-watch (tap: the volcano puffs rainbow smoke). It still puffs, and now she LOOKS THROUGH IT: the
  view zooms (a real zoom, a 16° view from the telescope's eye, with a round dark edge), ◀ ▶ ▲ ▼ aim it, and three things
  are hidden out on the island to spot: a lava lizard sunning on the volcano's slope, a rainbow fish leaping high out of the
  lagoon, and a cloud shaped like a whale. A soft tick gets faster as the view comes close; holding the view on one finds it
  (a twinkle, a sparkle, the voice names it); all three: a fact (a telescope makes faraway things look big and close).
  JUMP stops looking. (`islands2.js`, `telescope`; `main.js`: a ride camera may now set a zoom, `G.camOverride.fov`, and
  the normal view comes back after.)
- Found on the way: through the first version (the camera slid forwards, no zoom) the fish was a speck and hidden behind the
  far shore, since the lagoon is dug into the ground: now a real zoom, aiming slower to suit it, and the fish twice as big,
  leaping higher over a fountain of drops. The three things were first in the lookout's batch and measured a few per cent
  slower in places (within the noise, but steady): they are now their own small mesh, drawn only while she looks.
- **Tested** (desktop, software rendering): `tests/volcano-scope.cjs` 14/14 drawn (12/12 with drawing off): real 🐾 at the
  telescope, the round edge and the zoom, real arrow keys aiming at each of the three in turn, all three and the fact, no
  new shader while looking round, JUMP brings the camera, its zoom and the screen back, a new look hides all three again.
  `tests/islands.cjs` passes (its telescope check now also stops looking with JUMP). Screenshot
  `screenshots/volcano-scope.jpg`: the rainbow fish through the telescope.
- **Speed** (`tests/perf/compare.cjs volcano`, against build 219, 3 rounds each, both orders): 20 138 → 135, 32 130 → 130,
  135 138 → 134, 184 125 → 123, 248 129 → 130, 285 141 → 130 ms: the same everywhere (calls the same).
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 219 — THE CRATER RIM WALK on Volcano Island (ATTRACTIONS row 5: "a walk round the crater rim")
- On the lookout, beside the telescope, a little yellow cable car now waits (tap it, or 🐾 🚡). It carries her up the long
  cable to the top of the big volcano (55 m). Up there she WALKS ROUND THE RIM with ◀ ▶ on a stone path, while the camera
  stands outside the rim and looks across the glowing crater with her. Six fire crystals sit round the rim: three she walks
  into, three float higher and need a JUMP (walking under one does not count). All six: the volcano puffs its rainbow smoke
  and a fact (a volcano's crater is the bowl at its top, where the hot lava comes up). Walking back to the cable car then
  takes her down to the lookout; ▼ beside the car takes her down any time. Nothing to read, no timer.
  (`islands2.js`, `craterRim`: the path, the stations and the cable are in the lookout's batch; the cabin and the six
  crystals are small meshes in the shared shiny paint, the crystals shown only while she is up there.)
- The first run found the high crystals out of reach (the jump peaked at 1.04 m, the catch needed 1.1 m): the rim jump is a
  little higher now (about 1.5 m) and a catch counts from 0.6 m.
- **Tested** (desktop, software rendering): `tests/volcano-rim.cjs` 14/14, drawn (and 12/12 with drawing off): real 🐾 on
  the lookout, real ◀ ▶ round the rim, real JUMP for the high crystals, walking under a high one does not count, all six and
  the fact, down by the cable car by itself and with ▼, the crystals back for the next trip, the camera back to normal, and
  no new shader on the way up or round the rim. Screenshot `screenshots/volcano-rim.jpg`: the stone path round the glowing
  crater, the cable-car station behind.
- **Speed** (`tests/perf/compare.cjs volcano`, against build 218, 2 rounds): 20 135 → 139, 32 137 → 139, 135 138 → 144,
  184 131 → 131, 248 153 → 149, 285 148 → 149 ms: the same everywhere (+1 draw call, the cable car). Up on the rim: 76, 105
  and 104 ms (front, left and back of the rim; 43–46 draw calls), lighter than the island's ground.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 218 — no more waits arriving on planets or coming home (freeze prevention)
- `tests/perf/planet-shaders.cjs` (the gate that every planet reuses shaders prepared before play) had been failing since at
  least build 212: Mars, Jupiter, Saturn, Uranus, Neptune and Pluto each made a shader while being built (Mars waited 1.2 s on
  desktop), and coming home made five more (30–200 ms each). Found one by one (each new shader's key compared with the ones
  prepared at start, and the materials that use it), and prepared while the loading screen shows (`main.js`, `warmPaint`):
  - the shared shiny paint as INSTANCED copies with their own colours (the Mars rover's rocks): Mars, Uranus, Pluto;
  - Jupiter's four big moons, which glow with their own picture (an emissive map);
  - Saturn's wide see-through rings (a clear plastic with no shine coat), also seen first from Neptune;
  - coming home: the Lab Gardens' and Art Plaza's own detail paints (the instanced leaves with their colours, the paint
    splats on the plaza), which are freed while she is in space and built again by the rocket pad: one tiny resident copy
    of each now keeps their shaders;
  - and the SHADOW shader of instanced coloured pieces: the warm-up draws with the shadows paused and its copies sit below
    the ground, so one shadow pass while loading now includes them (`warmShadows`).
  All of these are hidden copies of a few triangles; nothing on screen changes.
- **Tested** (desktop, software rendering): `tests/perf/planet-shaders.cjs` passes in full for the first time: all nine
  places add no shader, coming home waits for none, no errors, no ring texture leak (163 → 163).
- **Speed** (against build 217): Lab Gardens and Saturn the same at every spot; loading 30.7 → 31.4 s median of 6 (within
  the noise). Details in `PERFORMANCE_LOG.md`.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 217 — THE RING RUN on Uranus (ATTRACTIONS row 5's third pass: Uranus's rings made hands-on)
- Uranus's rings were tap-and-watch (tap the big upright rings in the sky: a fact). Now thirteen glowing rings stand upright
  over the bowling lane (x 33–88; Uranus has 13 rings, and they stand up because it is tipped on its side): the low ones she
  walks through, the high ones (2.6–3.3 m) she JUMPS through; walking under a high one does not count. Each ring she goes
  through turns gold and is counted ("Ring 5!"); all thirteen: the real rings in the sky shine and pulse, and a fact
  (Uranus rolls round the Sun on its side, so its rings stand up). 12 s later they are blue again, ready to run again.
  (`space.js`, Uranus: ONE mesh for all thirteen rings in the shared glow paint; a ring lights by recolouring its own
  vertices: no new shader, +1 draw call.)
- The first screenshot showed the rings edge-on (thin ovals) and pale against the ice: they now turn partly to the camera,
  are thicker, and the unlit ones are a strong blue.
- **Tested** (desktop, software rendering): `tests/uranus-ringrun.cjs` 6/6 (real ▶ walking through the low rings and real
  JUMP through the high ones (6 jumps); walking under a high ring does not count it; the sky rings and the fact; the rings
  reset). A drawn screenshot: two gold rings behind her, blue ones ahead, one high.
- **Speed** (`tests/perf/compare.cjs uranus`, against build 216, 2 rounds): 60 153 → 156, 80 150 → 155, 95 156 → 138,
  185 186 → 187, 270 171 → 170, 320 138 → 130 ms: the same everywhere (+1 draw call by the rings).
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 216 — CATCH THE SUNBEAMS on Mercury (ATTRACTIONS row 5's third pass: Mercury's giant Sun made hands-on)
- Mercury's giant Sun was tap-and-watch (tap: it sizzles and swells, a fact). Now a sleepy solar robot stands beside the
  path (x 64), and tapping the Sun (or 🐾 under it, x 58) also sends eight golden sunbeams drifting down over the path: they
  stop at different heights and wait there (no timer); the high ones (3.6–4.4 m) need a JUMP. She runs into them to catch
  them ("A sunbeam! 3 of 8!"; at four: "Some are up high: JUMP for them!"); each fills the robot's battery bar; all eight: the
  robot wakes up (its eyes light, it hops and spins) and a fact (solar panels turn sunshine into power, and Mercury gets more
  sunshine than any other planet). 20 s later it naps again and the Sun can send more. Tap the robot: it says what it needs.
  (`space.js`, Mercury: eight small beam meshes sharing one geometry (an instanced mesh would have needed a new shader), the robot in two small meshes, all in the shared paints;
  shown only near the robot: no new shader.)
- The first screenshot showed pale white sunbeams against Mercury's bright sky; now they are golden.
- The sunbeams were first one instanced mesh in the glow paint; nothing else draws that paint instanced, so it could need a
  new shader on Mercury: now eight plain meshes sharing one geometry. `tests/perf/planet-shaders.cjs`: Mercury and Venus
  build with no new shaders; the test still fails from Mars on (one physical shader per planet), exactly as on build 212
  (NEXT_TASKS "SHADERS").
- **Tested** (desktop, software rendering): `tests/mercury-sunbeams.cjs` 7/7, with drawing off and drawn (the real 🐾 under
  the Sun, real ◀ ▶ walking and JUMP to every sunbeam, five of them high enough to need a jump; the robot wakes; it naps
  again and the Sun sends more). Screenshot: the robot with its solar panel, golden sunbeams coming down.
- **Speed** (`tests/perf/compare.cjs mercury`, against build 215, 2 rounds): 60 166 → 158, 100 156 → 145, 150 199 → 189,
  180 168 → 172 ms: the same everywhere (+2 draw calls at 60, by the robot).
- **Full smoke test** (desktop, software rendering, run alone, on the final version with the plain beam meshes): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 215 — WHAT MELTS ON VENUS? (ATTRACTIONS row 5's third pass: the Venus thermometer made hands-on)
- The Venus thermometer was tap-and-watch (tap: the red climbs, a fact). Now beside it stands a little stone table with an
  ice cube, a chocolate bar, a crayon, a tin soldier and a rock, and a glowing hot rock past the thermometer. 🐾 by a thing
  picks it up (she carries it over her head: "What melts on Venus? Carry it to the glowing hot rock, then 🐾 to put it
  down!"); she walks it over and 🐾 puts it on the hot rock: the ice melts to water and steams away, the chocolate goes
  gooey, the crayon turns to blue wax, even the tin soldier melts ("Venus is hot enough to melt metal!"); the rock does NOT
  ("Rocks stay hard, even on Venus."). The thermometer climbs a step for each thing that melts; all four: a party and a fact
  (465 degrees, hotter than a pizza oven). 15 s later everything is back on the table. 🐾 away from the hot rock puts the
  thing back on the table; while she holds something, 🐾 always puts it down (so it never pumps the volcano next door).
  (`space.js`, Venus; six small meshes in the shared paints, shown only near the table: no new shader.)
- Found while testing: 🐾 near the volcano (x 40) pumped the volcano instead of putting the thing down; the first screenshot
  showed the carried things too small (now 1.6× bigger) and the full thermometer gone again before you could see it (9 s →
  15 s).
- **Tested** (desktop, software rendering): `tests/venus-melt.cjs` 12/12, with drawing off and drawn (real ◀ ▶ walking to
  the hot rock and 🐾 for each thing; the rock stays a rock; the thermometer; the party; everything comes back; putting
  down away from the hot rock); `tests/venus-volcano.cjs` still passes. A drawn screenshot: the chocolate bar over her head,
  the tin soldier, the rock and the crayon on the table.
- **Speed** (`tests/perf/compare.cjs venus`, against build 214): a first run flagged 270 (+15%, 46 → 46 draw calls, where
  the table is hidden 220 m away); measured again (3 rounds): 40 177 → 190, 60 180 → 186, 100 172 → 168, 160 206 → 198,
  270 166 → 154 ms (the old build alone 146–193 at 270): the same everywhere; +4 to +8 draw calls by the table.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 214 — BUMPER CARS on floor 3 of the Mercury funhouse (ATTRACTIONS row 4: DONE)
- The funhouse had three floors and 17 rooms to climb, jump, choose and collect in, but nothing to STEER. Now floor 3, in
  front of the endless corridor (240–256), is a bumper car floor: three little cars with poles to an electric net. Tap the
  yellow car (or 🐾 beside it) to get in ("Bumper cars! ◀ ▶ to drive, and BUMP the other cars! JUMP to hop out."); ◀ ▶ drive,
  the pink and the blue car drive about too; bump into one and BOING, it bounces away, she bounces back, sparks and a
  squish; the voice counts the bumps, and five is a party with a Mercury fact (a year there is only 88 days). JUMP hops out
  on floor 3. The cars only move while she drives and never bump her while she walks (`mercuryBumperCars` in
  `mercury-funhouse.js`; one batched mesh per car in the shared paints: no new shader; shown only near floor 3).
- **Tested** (desktop, software rendering): `tests/mercury-funhouse.cjs` 23/23 (5 new: 🐾 gets her in, real ▶ driving into
  a car is a BUMP, five bumps is a party, JUMP hops out on floor 3, the cars stay still while she walks). A drawn screenshot:
  she sits in the yellow car, "BUMP! Two!".
- **Speed** (`tests/perf/compare.cjs mercury3`, a new place: the funhouse's floor 3 at y 13): 242 152 → 150, 248 160 → 146,
  254 155 → 158, 270 157 → 169 ms (all "same"), +5 draw calls where the cars are in view. Off floor 3 the cars are hidden.
  Row 4's old "+15 to +28%" (against build 69): hiding the WHOLE funhouse (6 alternating rounds each) makes its spots
  SLOWER (240 ~124 → ~157, 270 ~135 → ~172, 300 ~128 → ~169 ms: its walls cover the planet's ground and sky), so the
  funhouse itself costs nothing in its own views; the difference is the planet-wide one (NEXT_TASKS "SPEED: Mercury
  against build 66"). ATTRACTIONS row 4: DONE.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 213 — the Mercury mirror maze's SIX MIRROR SPARKLES (ATTRACTIONS row 3: DONE)
- The maze had two routes (the ground with its rotating mirror walls, and the upper mirror gallery) but nothing to collect
  along them. Now six mirror sparkles shine in it: three on the ground route (by the entrance, between the rotating walls,
  and near the treasure) and three high in the upper gallery, where she JUMPS to catch them. The voice counts each one
  ("A mirror sparkle! 3 of 6!"), at three it hints at the other route, and all six give a rainbow burst and a spoken fact
  (`mercuryMirrorSparkles` in `mercury-funhouse.js`; one batched mesh in the shared glow paint: no new shader).
- **Tested** (desktop, software rendering): `tests/mercury-maze.cjs` 11/11 (5 new checks: six sparkles, the ground ones
  caught by walking, the high ones only by jumping, the count, all six).
- **Speed** (`tests/perf/compare.cjs mercury`, 4 rounds): 212 → 213 the same everywhere (60 214 → 188, 100 160 → 163,
  150 212 → 229, 180 192 → 208 ms). Against build 66 (before the maze) every spot is 16–20% slower, with FEWER draw calls.
  Is it the maze? Hiding the WHOLE maze (every mesh of its area, 6 alternating rounds each) makes those spots SLOWER, not
  faster: 150 ~178 → ~210, 180 ~132 → ~146 ms (its walls cover the planet's ground and sky behind them); its big hall alone:
  100 the same, 150 ~10 ms (~5%). So the maze costs nothing in its own views, and the +16–20% (also at 60 and 100, where no
  maze is in view) is planet-wide, since build 66 (NEXT_TASKS "SPEED: Mercury against build 66"). ATTRACTIONS row 3: DONE.
- **Full smoke test** (desktop, software rendering, run alone): 345/345 checks passed.
- Not measured on an iPhone.

## Checkpoint: build 212 — ONE SMOOTH UNDERGROUND: the cave stairs walk straight on into the Deep Caves; never stuck in her tunnels
- The family's words (with two iPhone pictures): "When you dig down in the underground you're just stuck and can't get out
  and the pet creator is now just hovering over stairs and when I said have stairs going down to the digging area and
  underground cave I meant I want it all to be one smooth underground not walk down stairs into a wall and then it
  teleports you".
- **One underground.** The Deep Caves (build 158) were a room far away from the world: at the foot of build 195's stairs she
  was moved there. Now they are really there, under the ground at the far right end of the underground: past the glass
  lift, six glowing steps go down 3 m (a glowing arch over the top), and at the foot of the stairs the caves simply go on:
  the glow-worm cave, the river, the dinosaur, the crystals and the digging wall, one long walk. No wall, no flash, no jump
  anywhere else, the same camera following her all the way; walking back left, she climbs the same stairs up into the
  underground. Inside, only what she stands on changes (the caves' own floor, river and digging wall), at a spot where both
  are the same flat floor (`rooms.js`: `slipIn` / `slipOut`, the caves' `seam`; `CAVE` and `STAIRS` in `underground.js`).
  The underground floor is now one block in a plain paint (see Speed). Nine lamps light the caves (they join the underground's pool of three nearest lamps: no extra lights, no new shaders).
  The caves are built the first time she comes down into the underground, and shown only near the stairs or inside.
- **The pet workshop stands on the floor again.** Build 195's stairs were at the left end, right under the pet machine (that
  is why it floated over them); that end has its whole floor back.
- **Never stuck in her tunnels.** Down in a hole she dug, without the shovel she could not dig or jump out. Now holding ▲
  climbs up any tunnel she has dug, like a ladder (with the shovel, ▲ into earth still digs up), and down below the cave
  floor without the shovel, 🐾 shows 🪜 "Climb out!": "Up you come! Out of your tunnels!", back up on the cave floor by the
  shovel's rock. Her tunnels, gems and saves are kept as before (the save keeps the place at the top of the stairs).
- **Tested** (desktop, software rendering): `tests/caves.cjs` rewritten for the one underground, 26 checks: the pet workshop
  on the floor; no button at the wall; real ▶ walking from the underground down the steps (-6 … -6.5 … -8.5 … -9) and on into
  the caves with no jump, no room camera and the caves already shown; everything in the caves as before (the mushroom, the
  river, the stepping stones, the dinosaur, the crystals, the shovel, digging forward and down, seen in her tunnel, the
  tunnel ceiling, the saved tunnels, 🐾 Dig!); NEW: the shovel put back, a hole three bits deep, ▲ climbs up it, 🐾 "Climb
  out!" there and it brings her up by the digging wall; real ◀ walking back up the stairs into the underground; the old way
  out (`rooms.leave`) still at the top of the stairs; no errors. 26/26 with drawing off and drawn.
- **Speed:** the first try measured SLOWER (underground 5 +16%, 9.4 +24%; caves +13% to +59%, draw calls
  41–48 → 94–124): under the park, the camera drew the park above behind the cave rock, and the old floor sheet lay on the
  floor block again over the left end. Fixed: in the caves the camera draws only what is underground (`caveLayers` in
  `main.js`: layer 7, every light on it too, so no shader is rebuilt), sees no further than 34 m and the sun's shadows are
  not redrawn; the underground floor is one block in a plain (not clear-coated) paint; the caves are shown only from x 54.
  Final (`compare.cjs underground` and the new `caves` place, vs build 211): all the same (underground 5 318 → 354, 9.4 351
  → 350, 20 414 → 397, 40 353 → 393, 52 306 → 326 ms; caves 6 180 → 186, 21 178 → 171, 42 170 → 163, 63 173 → 171, 81
  173 → 189, 95 213 → 222 ms, draw calls the same). Details in `PERFORMANCE_LOG.md`.
- **Full smoke test:** 345/345, run alone (this run covers build 211's Jupiter change too). `node --test tests/*.test.mjs`: 137 pass, 5 fail in `space-lifecycle.test.mjs`, the same 5 on build 211 (a test fake, see NEXT_TASKS); learning contracts and world regressions pass.
- Not measured on an iPhone.

## Checkpoint: build 211 — Jupiter's cloud banks draw unlit (ATTRACTIONS row 2: DONE)
- Jupiter's soft cloud banks and storm towers (one batched mesh) were drawn with the lit soft paint, which costs per pixel
  on the software renderer, and they fill much of the screen at +205 (the one spot still slower than build 69). They now use
  the shared unlit glow paint with their shading painted into the vertex colours (`space.js`, `SOFT_UNLIT`): the same look.
- **Speed** (`tests/perf/compare.cjs jupiter`, desktop, software rendering): 210 → 211 faster everywhere: 30 159 → 137,
  52 165 → 148, 60 168 → 148, 90 160 → 141, 150 164 → 141, 205 167 → 148, 320 136 → 127 ms. Against build 69 (the row's
  baseline, 4 rounds each): 30 156 → 136, 52 168 → 149, 60 175 → 155, 90 159 → 132, 150 156 → 139, 205 138 → 149 (+8%, within
  the noise: "same"), 320 141 → 131 ms. No spot is slower than build 69 any more: ATTRACTIONS row 2 is DONE.
- Its full smoke test ran together with build 212's (the same html plus the underground change).

## Checkpoint: build 210 — THE CORONA PATH high over the Sun (ATTRACTIONS row 20)
- At the top of the Sun's launch tower (gentle or BLAST mode), the voice now adds "Press ▶ to step out onto the Corona Path!"
  (and the gentle ride waits 5 s at the top instead of 2). ▶ steps her out onto a golden balcony 25 m up: "The CORONA PATH!
  The corona is the Sun's glowing outer air. Jump from ring to ring with ▶ and catch the sun gems!" Glowing corona rings
  lead on, 20 to 26 m up, in front of the wind-surf streams. After two rings the path SPLITS ("Jump UP to the high road, or
  drop DOWN to the low road!"): a jump reaches the HIGH road, walking off the edge drops her onto the LOW road (it starts
  right under the split ring's edge). Each road has three sun gems ("2 of 3 on the HIGH road!"). The roads join at the last
  ring: "You took the HIGH road and found 3 sun gems! Next time, try the other road!", and a long corkscrew slide (behind
  the wind streams) takes her down by the Light Lab. Both roads (two trips) is a discovery. The low road sits under the
  gaps of the high road, so a fall from the high road lands on it; a fall from the low road floats her gently down.
- How: `sun.js` (`coronaPath`, built with the launch tower's area; `launchTower` gets the ▶ step-out): one ring mesh, one
  slide, six gems, all in the shared unlit glow paint with their shading painted in. No new shaders.
- **Tested** (desktop, software rendering): new `tests/sun-corona.cjs`, 17 checks (all built; the gentle tower ride and the
  voice at the top; ▶ steps out onto the balcony; real jumps with ▶ to the first ring and the split; a jump UP onto the high
  road; its three gems counted, the low road's untouched; the join ring's words and discovery; the corkscrew slide to the
  ground by the lab; a second trip with the gems back; walking off the split with ▶ drops onto the low road; its gems and
  "BOTH roads"; a fall from the high road caught by the low road; a fall from the low road floats down; no errors): 17/17
  drawn and with drawing off. Its first run found the low road too far out to drop onto: moved back 2.5 m.
- **Speed** (`tests/perf/compare.cjs sun`, two new spots over the path, 270 and 300; both orders, averaged): 230 128 → 128.5,
  270 126.5 → 120.5, 300 120 → 121.5, 320 121.5 → 125.5 ms; the rest within ±3% except 60 (+8%, on the landing area, where
  nothing changed: area 3 is not even built there). Verdict: the same.
- **Full smoke test:** 345/345, run alone (the first run was 342/345: one test tap on Biscuit the puppy did not register, and the two checks after it need him following; tapping him works first time in build 210 and 209 in a separate check, as in build 91, so the check was rerun unchanged).

## Checkpoint: build 209 — THE SOLAR SAIL at the top of the Planet Hop (ATTRACTIONS row 20)
- Beside little Pluto, at the top of the Planet Hop (16.5 m up), a golden dock holds a shiny solar sail. Landing on the dock
  (or tapping the sail, or 🐾 ⛵) starts it: "The SOLAR SAIL! Sunlight pushes it along, like wind! Hold ▲ to fly up, ▼ to fly
  down, and catch the sun sparkles!" (real solar sails are pushed by sunlight). It carries her about 110 m along, high
  over the bounce park and the flare coaster (kept between 19.5 and 28.5 m: above everything there), and she steers up and
  down with ▲ ▼ to catch eight sun sparkles hanging at different heights ("A sun sparkle! 3 of 8!"). Then it glides her gently
  down to the ground just before the launch tower and the sail goes back to its dock. All eight: "You are a solar sailor!";
  otherwise the voice counts what she caught. Climb the planets to sail again.
- How: `sun.js` (`solarSail`, built with the Planet Hop): the dock and the sail are two meshes in the shared unlit glow paint
  with their shading painted in; the eight sparkles share one small shape and are shown only while sailing. No new shaders.
- **Tested** (desktop, software rendering): new `tests/sun-sail.cjs`, 10 checks (the sail on its dock beside Pluto; a real
  jump with ▶ from Pluto onto the dock starts it and the voice explains; steering with the real ▲ ▼ keys catches all eight,
  counted out loud; it stays between 19.5 and 28.5 m over the bounce park and the coaster; it lands on the ground before the
  launch tower; "solar sailor" and the sail back on its dock; a second sail; without steering it still lands safely and
  counts; no errors): 10/10 drawn and with drawing off. `sun-planethop` 12/12 again (its jumps now let go of ▶ once she
  has reached the shelf, so a slow frame cannot step past it).
- **Speed** (`tests/perf/compare.cjs sun`, both orders, averaged): spot 100 by the climb 131.5 → 136.5 ms (+4%, the same draw
  calls), every other Sun spot within ±4% or faster. Verdict: the same.
- **Full smoke test:** 345/345, run alone.

## Checkpoint: build 208 — THE PLANET HOP on the Sun (ATTRACTIONS row 20)
- Between the giant Sun coaster's station and the bounce park, the eight planets stand in order from the Sun, stacked as
  a zig-zag climb (Mercury lowest, Neptune highest, about 15 m up), each with a golden shelf in front of it. She jumps from
  shelf to shelf with the real controls; landing on a planet's shelf names it in the voice with one short fact and counts
  ("🔴 Mars! The red, dusty planet. 4 of 8!"), and the shelf lights up pale gold. All eight: "You hopped across the whole
  Solar System, from Mercury to Neptune!" Above Neptune, a secret: little Pluto, the dwarf planet. Walking up to it (or 🐾
  🪐) the voice explains: jump up the planets in order from the Sun. Jupiter has bands and its storm, Earth its seas, land
  and ice caps, Saturn its ring. Stepping off the top, she floats gently down in the Sun's low gravity.
- **A bug fixed on the way:** when she landed after a jump, the place's own "⭐ You jumped 3.6 metres high!" line (and its
  first-time hint) was said in the same frame as the landing's line, so the planet's name never showed and was never
  spoken. The jump line now waits its turn when the place has just spoken (within 0.4 s); the jump height is still measured
  (the smoke test's jump checks read it).
- How: `sun.js` (`planetHop`, built with the Sun's landing area), two meshes in the shared unlit glow paint with their light
  and shade painted in (no new shaders, nothing moves; the lit shelves are recoloured in place); `space.js`, `main.js`
  (`G.toastAt`). The climb stays clear of the coaster's track (checked against the track's points: the nearest is 2.6 m behind).
- **Tested** (desktop, software rendering): new `tests/sun-planethop.cjs`, 12 checks (all nine planets in order; the voice
  explains; 🐾 🪐; real jumps with ▶, letting go over the shelf, onto Mercury and then Venus; the count for Earth to Uranus;
  the shelves light; Neptune's whole-Solar-System cheer; Pluto; she stays put and the voice does not repeat; floating back
  down; no errors): 12/12 drawn and twice with drawing off. Before the fix it failed when the jump line talked over Mercury.
  `volcano-crater` 12/12 and `sun-mirrors` still pass.
- **Speed** (`tests/perf/compare.cjs sun`, a new spot 100 by the climb, both orders): averaged, the Planet Hop spot
  135.5 → 142 ms (+5%, inside the noise; calls 58 → 60), every other Sun spot the same. Verdict: the same.
- **Full smoke test:** 345/345, run alone.

## Checkpoint: build 207 — FIX-IT STATION, a second station in open space (ATTRACTIONS row 19)
- Further out than Star Station, past Mars, floats FIX-IT STATION: a little tower station with four solar panels on long arms,
  all four broken (dark, each with a blinking red light). It is on the 🗺️ picture map (🔧); the autopilot flies her there and
  the voice says: "Fix-It Station! Its solar panels are broken. Float out with 🧑‍🚀 and touch the blinking red lights to fix
  them!" On a spacewalk she floats with the jetpack arrows to each blinking light; touching it fixes that panel (it shines
  blue, the light turns green, "Fixed! 1 of 4"). All four: "You fixed Fix-It Station! ... Thank you, space mechanic!", and the
  station spins. The panels are within the spacewalk's kind tether of where the autopilot parks.
- How: `deepspace.js` (`buildPlaces`, `updatePlaces`, the map, the autopilot): two meshes in the shared unlit glow material with
  their light and shade painted in; the lights blink by recolouring the panels' mesh (no new meshes or shaders).
- **Tested** (desktop, software rendering): new `tests/space-fixit.cjs`, 14 checks (built, all broken; the 🔧 map picture; the
  autopilot parks close by; the voice explains; 🧑‍🚀 out; each of the four panels fixed by holding ▶, the real jetpack
  arrow, from 5 m away; the count out loud; the cheer and discovery; the station spins; 🚀 back in; no errors): 14/14 with
  drawing off and drawn. (In the fast mode the test first read the spacewalk a frame too early; it now waits for it.)
- **Speed** (`tests/perf/deep.cjs`, a new spot 35 m from the station, both orders): the first version in the lit shiny material
  was SLOWER there (+21%, and worse the other way round). Drawn unlit with painted shading: fixit 33 → 36 and 35 vs 35 ms
  (averaged 34 → 35.5, +4%), draw calls 25 → 27 (the station's two meshes); start, Jupiter, Saturn and the Moon the same.
  Verdict: the same.
- **Full smoke test:** 345/345, run alone.

## Checkpoint: build 206 — THE LITTLE CRATER on Volcano Island (ATTRACTIONS row 21: the crater walk)
- The big volcano is far behind the path (the coaster climbs it), so the crater walk is a little crater right on the path, after
  the rock slide (184 m). She walks up its rocky steps to the rim ("You climbed up to the crater! Look at the bubbling lava! Hop
  across on the stepping stones!"), and hops (▶ + JUMP) along three wide stepping stones over the glowing lava to the far rim
  ("You crossed the crater on the stepping stones! Hooray!"). Miss a stone and the pretend lava goes boing and carries her back
  up onto the rim she came from ("The pretend lava bounces you back out!"), whatever she presses, so she can try again. Crossing
  back the other way counts too. 🐾 on a rim (or a tap on the lava) makes the crater puff a ring of smoke.
- Made kind for little hands while testing: the stones are wide with 0.6 m gaps and nearly level with the rims (a first try with
  narrow, low stones: a held ▶ jump flew past them, and from a low stone she flew past the far rim); the rims' inner sides are
  solid, so she can't pass through the rock from the crater.
- **Bug fixed (found here, older than this build):** on the planets, "⭐ You jumped N metres high!" measured her height above the
  ground, not the jump: stepping onto a raised rim made the game say she jumped, and covered other words. A jump is now measured
  from where she took off, and only a real jump or bounce counts (`space.js`; jumps from the ground measure as before; the
  `smoke3d` jump-height checks still pass).
- How: `islands2.js` (`littleCrater`): one mesh in the shared unlit glow material with its light and shade painted in (like the
  Moon coaster), no new shaders; the lava is part of it.
- **Tested** (desktop, software rendering): new `tests/volcano-crater.cjs`, 12 checks (the crater is there; holding ▶ walks up
  the steps to the rim and the voice says so; walking off the rim drops into the lava and she is carried back to the same rim;
  ▶ + JUMP hops land on the stones and reach the far side without touching the lava; the cheer and discovery; 🐾 puffs a smoke
  ring; ◀ + JUMP back the other way counts again; no errors): 12/12 with drawing off and drawn.
- **Speed** (`tests/perf/compare.cjs volcano`, a new spot at 184 m, by the crater): the first version was SLOWER there (+11–16%,
  both orders). The cost was drawing the crater's pixels in the lit material (a separate mesh did not help); drawn unlit with
  painted shading, both orders: 184: 142 → 146 and 150 → 144 ms (averaged 143 vs 148), the other spots within ±8%. Verdict: the same.
- **Full smoke test:** 345/345 (desktop, software rendering), including the Moon, Jupiter and Earth jump-height checks.

## Checkpoint: build 205 — HOW MANY EARTHS FIT INSIDE THE SUN? (ATTRACTIONS row 5: the third hands-on pass)
- The Sun's fact spot (44 m) only said a fact. Now a glowing little Sun, cut open like a bowl, stands by the path between the
  sunbeam mirrors, with a tiny Earth on a stand beside it. Each tap on the Sun, the Earths or the tiny Earth (or 🐾 there) pours
  in another layer of little Earths from the bottom up ("The Sun is a star! How many Earths fit inside it? A hundred Earths!",
  "A thousand Earths!", "Ten thousand!", "A hundred thousand! Nearly full!"). The fifth layer fills it: "It's full! A MILLION
  Earths could fit inside the Sun! The Sun is a star, and it gives Earth light and warmth." One more tap empties it.
- How: `space.js` (the Sun): three meshes in the shared glow and shiny materials (the Sun bowl, the tiny Earth, and all 111 little
  Earths as one mesh drawn a layer at a time); no new shaders.
- **Tested** (desktop, software rendering): new `tests/sun-earths.cjs`, 9 checks (empty at first; 🐾 pours the first layer; taps
  on the bowl, the Earths and the tiny Earth pour more; no fact before it is full; the fifth layer draws every Earth; the fact
  and discovery; one more tap empties; no errors): 9/9 with drawing off and drawn. From the picture: the first bowl was small
  and pale against the golden ground; it is now bigger (1.2 m) and deep orange, and the tiny Earth bigger.
- **Speed** (`tests/perf/compare.cjs sun`, a new spot at 44 m), 2 rounds: 20: 183 → 184, 44: 189 → 178 (calls 61 → 63),
  60: 185 → 177, 140: 196 → 181, 165: 191 → 189, 230: 182 → 197, 320: 194 → 185 ms. Verdict: the same.
- **Bug fixed (found by the full smoke test):** a friend's hello could cover what another friend was saying. Friends who wander
  say "👋 Hello!" when she comes near; at Art Plaza, Rosa the Singer (next door to the Orange Scribble Friend) wandered close
  just as Dawson tapped the scribble, and Rosa's hello replaced the scribble's words. Now a hello waits until the speech bubble
  is free, then plays (`planet-life.js`). New `tests/friend-hello.cjs`, 5 checks: 5/5. With the fix taken out, it fails at
  "Rosa coming close does NOT cover the scribble's words", so the test really catches it.
- **Speed at Art Plaza** (`tests/perf/compare.cjs artplaza`, 2 rounds, both orders, since the build measured second was always
  slower): averaged, 813: 316 → 320, 845: 326 → 328, 860: 308 → 321, 880: 307 → 291 ms; draw calls equal. Verdict: the same.
- **Full smoke test:** 345/345 (desktop, software rendering) with the hello fix. (The run before the fix was 344/345: the Orange Scribble Friend check, where Rosa's hello covered its words.)

## Checkpoint: build 204 — HOW BIG IS OLYMPUS MONS? on Mars (ATTRACTIONS row 5: the third hands-on pass)
- The Olympus Mons spot on Mars (78 m) only said a fact. Now a little red Olympus Mons stands beside the path with an empty stand
  next to it. Each tap on the stand, the stack or the little volcano (or 🐾 there) drops one little Mount Everest onto the stack,
  with a boing ("One Mount Everest, the tallest mountain on Earth! Is it as tall as Olympus Mons? Tap again!"). At three the
  stack is exactly as tall as the little Olympus Mons: "Olympus Mons is as tall as THREE Mount Everests! The biggest volcano in
  the whole solar system!" One more tap clears the stack. The tap on the real mountain in the sky still tells the fact.
- How: `space.js` (Mars): two meshes in the shared shiny material (the volcano with its stand, and the stack, drawn one mountain
  at a time); no new shaders.
- **Tested** (desktop, software rendering): new `tests/mars-mons.cjs`, 8 checks (empty at first; 🐾 drops one; a tap on the stack
  and on the volcano drop the next; three are as tall as the volcano; the fact and discovery; one more tap clears; no errors): 8/8
  with drawing off and drawn. From the picture: the snowy tops showed only at the very tip; the snow now covers the top third.
- **Speed** (`tests/perf/compare.cjs mars`, a new spot at 78 m), 2 rounds: 46: 213 → 217, 64: 208 → 212, 78: 199 → 207
  (calls 47 → 49), 90: 215 → 201, 125: 223 → 212, 140: 241 → 219, 221: 228 → 222, 276: 215 → 211 ms. Verdict: the same.
- **Full smoke test:** 345/345 (desktop, software rendering). The first run was 344/345: "tap the sky whale: it sings" missed (the whale swims and the test browser draws only 1-2 frames a second). Tapped on its own, the whale sings in both build 203 and 204, so it was test timing, not the game. The check now waits for the camera to settle and tries up to 6 taps (each still a real tap on the whale); the rerun passed every check.

## Checkpoint: build 203 — BUILD SATURN'S RINGS (ATTRACTIONS row 5: the third hands-on pass, on the planets' older spots)
- Saturn's five ice lumps by the landing used to say "Ice from Saturn's rings! One!" when tapped. Now a little Saturn with no
  rings stands beside them. Each lump she hops onto (or taps) sends its ice flying over into the little Saturn, and its ring
  grows one icy band ("Ice for Saturn's rings! One band! Four more!"). All five: "You built Saturn's rings! They are made of
  millions of pieces of ice and rock!", sparkles and a spin. A tap on the little Saturn clears its rings to build them again.
- How: `space.js` (Saturn): two meshes in the shared shiny material (the planet with its pole, and the ring); the ring's five
  bands are one mesh, shown band by band by drawing more of it (no new shaders, no extra draw calls as it grows).
- **Tested** (desktop, software rendering): new `tests/saturn-rings.cjs`, 9 checks (no ring at first; four hops make four bands;
  the ring is drawn band by band; a tap on the fifth lump completes it; the fact plays and is counted; a lump counts once; a tap
  on the little Saturn clears it; no errors): 9/9 with drawing off and drawn. From the picture: the first sandy ring colours
  blended into Saturn's golden ground; the bands are now icy blue and white.
- **Speed:** characters measured first (NEXT_TASKS, "her own character"): every one of the 12 playable characters is now 14–22
  meshes (not the 33 found in build 138); what is left are the eyes' moving parts (pupils and lids) and face parts in different
  materials, so there is no further easy merge. Saturn (`tests/perf/compare.cjs saturn`, a new spot at 32 m by the little
  Saturn), 3 rounds: 32: 233 → 218 ms (calls 59 → 62), 62: 253 → 225,
  95: 217 → 203, 150: 208 → 204, 240: 204 → 200, 320: 195 → 204. Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 202 — THE LAVA RAFT on Volcano Island (ATTRACTIONS row 21: more on the island)
- In the island's third area, after the geyser, a glowing lava channel runs beside the path with a little stone raft (with a red
  flag) at its dock. A tap on the raft (or 🐾 by the dock) and she floats along the lava on it for about 50 m: hold ▶ to go
  faster, ◀ to go slower, and JUMP to hop. Three pink lava gems float above the lava: hop as she passes under one to catch it
  ("A lava gem! Two more!"); all three: "You caught all three lava gems! Hooray!". Lava bubbles go blorp. At the end she steps
  off onto the path and the raft goes back to its dock. Nothing can go wrong: she cannot fall in.
- How: `islands2.js` (`lavaRaft`, in the geyser area): the ride uses the same helper as the other planet rides (`rideTo`); the
  lava is one mesh in the shared glow material, the rim rocks and the dock are in the area's existing mesh, the raft is one mesh,
  and the three gems are shown only during the ride. No new shaders.
- **Tested** (desktop, software rendering): new `tests/volcano-raft.cjs`, 10 checks (the raft at its dock; a tap starts the ride
  on the channel; the gems show; JUMP catches all three; she steps off at the end; the raft is back; discoveries; ▶ doubles the
  speed; a ride with no jumping still ends safely; no errors): 10/10 with drawing off and drawn. Fixed from the pictures: the first
  rocky rim hid the lava and the raft from the path; the rim is now low and only along the far side, and the lava wider.
- **Speed** (`tests/perf/compare.cjs volcano`; a new spot at 285 m, the middle of the lava channel, added to the tool): run 1:
  20: 161 → 157, 32: 174 → 153, 135: 163 → 161, 248: 163 → 165 ms; run 2: 20: 171 → 163, 32: 167 → 160, 135: 170 → 164,
  248: 148 → 157, 285: 152 → 159. Draw calls +1 or +2 where the channel is in view. Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 201 — THE BUBBLE SPRING on Volcano Island (ATTRACTIONS row 21: more on the island)
- The warm hot spring by the landing was only a "soak" message. Now big warm bubbles rise from the bottom of the spring, wobble
  up and pop at the top. She jumps up into one to pop it herself (a pop and a sparkle; the voice counts "One! Two! Three!"), or
  taps it. Five popped: "You popped FIVE bubbles! A rainbow steam cloud!" and rainbow sparkles. The bubbles float above her head
  (from 1.7 m), so she has to jump; a normal jump reaches them all.
- How: `islands2.js` (`volcanoLanding`): three small bubble meshes in the shared shiny material (no new shaders), moved only
  when she is within 14 m of the spring and hidden otherwise.
- **Tested** (desktop, software rendering): new `tests/volcano-spring.cjs`, 8 checks (bubbles rise; standing in the water does
  not pop them; jumping into them pops and counts them; a tap pops one; five make the rainbow cloud; discoveries; far away they
  stop; no errors): 8/8 with drawing off and drawn. The first drawn run found a real case, a big bubble just touching her head
  while she stood still; the bubbles now pop only above 1.7 m. A drawn picture checked by eye.
- **Speed** (`tests/perf/compare.cjs volcano`, three runs; this machine was slower overall today, about 150 ms instead of 115):
  run 1: 20: 157 → 155, 32: 155 → 165, 135: 159 → 166, 248: 147 → 165 (marked slower, where nothing changed: the bubbles are hidden there);
  run 2: 248: 154 → 154, 32: 159 → 161, 135: 163 → 163, 20: 156 → 238 (one 496 ms reading at the first spot measured; the other
  rounds 162, 144, 149 against 146–171); run 3: 20: 168 → 159, 32: 166 → 166, 135: 181 → 163, 248: 157 → 148. Draw calls +3 only
  near the spring (the three bubbles). Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 200 — THE VOLCANO COASTER'S FORK: 🌊 THE WATER OR 🔥 THE FIRE? (ATTRACTIONS row 21)
- Coming out of the lava tunnel the track now splits in two. A few seconds before the fork the voice asks "The water or the
  fire? You choose!" and two big picture buttons appear, 🌊 and 🔥:
  - 🌊 the water way (as before, and what happens if she taps nothing): down into the lagoon and under the sea.
  - 🔥 the fire way (new): the train climbs 22 m up over the lagoon and flies through THREE FLAMING RINGS (a whoosh, sparks and
    "Through the fire ring! Two more!"; all three: "Through ALL THREE fire rings! WOW!"), then comes down onto the booster.
  Everything after the booster (loop, corkscrew, home) is the same track. The fire way is not offered when riding together with
  friends (their trains follow yours).
- How: `volcano-coaster.js` builds the second course once (a few ms, in its one-time jobs), joins it onto the booster with a
  gentle bend so there is no gap, and the ride simply switches to that track's arrays when 🔥 is chosen (the two are identical up
  to the fork). The new stretch (rails, ties, spine, rings and flames) is one mesh in the shared glow material: no new shaders.
- **Tested** (desktop, software rendering): `tests/volcano-coaster.cjs` now 25 checks (10 new: the question and buttons, water
  by default, 🔥 chosen, the track joins smoothly (largest step 0.50 m, no kink), the fire way stays above 6 m over the lagoon and
  never goes under the water, all three rings, home on the usual track, the usual track back afterwards): 25/25. Drawn pictures
  of the question and of the rings checked by eye.
- **Speed** (`tests/perf/compare.cjs volcano`, two separate runs): 20 m: 118 → 130 then 119 → 119 ms; 32 m: 113 → 118 then
  126 → 112; 135 m: 125 → 129 then 128 → 120; 248 m (beside the fire track): 116 → 115 then 116 → 119. Draw calls +1 only where the
  fire track is in view. Verdict: the same.
- **Full smoke test:** 345/345. (The first run had 344/345: the Painter Bunny check tapped the bunny where it had just walked away
  from, at 1-2 fps. The check now tries the tap up to three times, finding the bunny each time; it still needs the picture to change
  and the bunny to be found. The game was not changed.)

## Checkpoint: build 199 — STAR STATION'S SPACE KITCHEN AND SLEEPING POD (ATTRACTIONS row 19)
- Star Station is 20 m longer (40 -> 60 m) with two more rooms after Beep the robot:
  - THE SPACE KITCHEN: a tap on the food machine (or 🐾) and a snack floats out ("In space, food floats! Jump up and catch it!");
    it drifts up and about; she jumps into it to eat it ("Yum!"); three snacks: "A full tummy! Astronauts eat floating food!"
  - THE SLEEPING POD: she steps up onto the pod's bed (or taps it): the glass lid closes over her, a lullaby, Zzz rings float up and
    the lights dim; about five seconds later: "Good morning, astronaut!" and the lid opens.
  (`rooms.js`, `buildStation`; a few small meshes, built only when she goes inside.)
- **Tested** (desktop, software rendering): `tests/space-station.cjs` now 15 checks (the kitchen and the pod added): 15/15 with drawing off and drawn; `open-space.cjs` (24 checks) and `space-cave.cjs` pass.
- **Speed** (`tests/perf/deep.cjs`): the start: 23 → 25 ms; Jupiter: 17 → 17; Saturn: 17 → 17; the Moon: 41 → 38; draw calls the same (the rooms are built only inside). Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 198 — THE SUNBEAM MIRRORS on the Sun (ATTRACTIONS row 20: more on the Sun)
- On the Sun's landing area (30–74 m) a golden sun lamp shines a strong orange sunbeam along the walkway. Three mirrors stand in
  its way, each under a crystal on a little shelf. A tap on a mirror (or 🐾 beside it) tips it: lying flat, the beam passes over
  it; tipped up like a /, it throws the beam up into that mirror's crystal, which lights up and stays lit ("The sunbeam lights the
  crystal!"). The beam stops at the first mirror that is tipped up, so to reach the far crystals she sets the near mirrors flat
  again (the voice says so). All three: "All three crystals are shining! A golden sun fountain! You bent the sunlight with
  mirrors!" and golden sparks rise along the walkway. Two beam meshes, three mirrors, three crystals; the shared paint and glow
  (no new shaders). (`sun.js`, `sunMirrors`.) Pictures checked: the first beam was pale and vanished against the Sun's bright sky
  (now orange and thicker); the round mirrors faced the camera, so tipping hardly showed (now flat panels seen from the side);
  the crystals were above the picture (now 5 m up).
- **Tested** (desktop, software rendering): `tests/sun-mirrors.cjs` (new): 6/6 with drawing off and drawn (with 🐾 by each mirror: up lights its crystal; a later mirror gets no light while an earlier one is up; flat again lets the beam on; all three: the fountain). `sun.cjs` (17 checks), `sun-sparkles.cjs` and `sun-coaster.cjs` pass.
- **Speed** (`tests/perf/compare.cjs sun`, 1 round): 20: 181 → 183 ms; 60 (among the mirrors): 180 → 183, calls 56 → 64; 140: 206 → 193; 165: 198 → 199; 230: 188 → 180; 320: 183 → 183. Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 197 — THE COASTERS ARE THIRD PERSON AGAIN (the family: Dawson likes seeing her friend ride)
- The volcano coaster (build 164) and the giant Sun coaster (build 178) rode in first person: her creature hidden, the camera
  at her eyes. Dawson likes it in third person, so both now use the chase camera every other coaster uses (`fp: false`; the
  first-person camera code stays in main.js, unused): she sees her friend in the front seat, from behind and above. The other
  rides were already third person (the Moon coaster, boats, slides, skydive, star blaster, rockets).
- Inside the volcano and under the lagoon the chase camera follows close behind the train on the track: a new general hook,
  `C.closeCam` (stretches where a coaster wants the close camera, like a tunnel); the volcano coaster marks from about 45 m
  before each way in to about 45 m after the way out, so the volcano's rim never hides the train (pictures checked along the
  lift, the hole, inside the lava chamber, in and under the lagoon, the loop; and the Sun coaster's lift, top and loop).
- `volcano-coaster.cjs` and `sun-coaster.cjs`: the first-person check is now a third-person one (her creature shown, the camera
  following, not her eyes); "the view turns over in the loop" is now "the train goes upside down in the loop" (the chase camera
  never rolls). The checks that the camera is really inside the volcano and under the water stay.
- **Tested** (desktop, software rendering): `volcano-coaster.cjs` 16/16 and `sun-coaster.cjs` all passed, with drawing off and drawn; `coaster-together.cjs` (two browsers riding one train) passes on both coasters (it first timed out loading the second game, at 5 minutes on this machine, as `multiplayer.cjs` did: it now allows 10 minutes to load and 2 minutes per action; the game was unchanged).
- **Speed:** no place changes (only the ride camera); riding, her creature is drawn again as on every other coaster.
- **Full smoke test:** 345/345.

## Checkpoint: build 196 — INSIDE STAR STATION, and 🏠 from open space really goes home (ATTRACTIONS row 19)
- **A station with rooms.** In open space, at Star Station a 🚪 button appears (next to 🛰️, which still floats her outside).
  It takes her INSIDE: one long station she walks through (a room in `rooms.js`, `buildStation`; the rocket waits docked):
  the HATCH (out: back in the rocket at the station, everything as it was), the WINDOW ROOM (a big round window with Earth and
  stars outside; tap: "That is EARTH, our home planet!"), the FLOATING ROOM (soft gravity, a fifth of normal: `G.roomGrav`, a
  new hook in the game's gravity for rooms; she jumps and floats down slowly; five stars hang in the air to catch, all five:
  "You are a real astronaut!"), the CONTROL ROOM (three big floor buttons, red, blue, green; standing on each lights its screen;
  all three turn on the station beacon) and BEEP the robot (tap: a wave and a beep). The room is built only when she first
  goes in; inside, open space waits (its buttons hidden, her figure shown).
- **Bug found and fixed: 🏠 (or the map) from open space did not close it.** She was home on Earth, but the open-space sky,
  the rocket and its buttons stayed around her (picture taken on build 195). Open space now closes itself whenever she is no
  longer in it (except inside Star Station, and while a wormhole jump closes it itself).
- **Tested** (desktop, software rendering): `tests/space-station.cjs` (new): 12/12 with drawing off and drawn (the 🚪 appears at the station; inside she walks and is seen; the floating room's fall takes 1066 ms against 497 ms in the window room; five stars; three buttons light the beacon; Beep and the window answer; out of the hatch she is back in the docked rocket with its buttons; 🏠 from inside closes open space). `open-space`, `space-cave`, `space-babystars`, `multiverse` (wormholes) and `space-lifecycle.test.mjs` pass.
- **Speed** (`tests/perf/deep.cjs`): the start: 31 → 29 ms; Jupiter: 19 → 18; Saturn: 21 → 21; the Moon: 56 → 54; draw calls the same
  (the station's rooms are built only when she goes in). Verdict: the same.
- **Full smoke test:** 345/345 on the third run. The first two each missed one check that taps a moving character in a part of
  the game this build does not touch: "tap the sky whale" (it passed on the second run), then the Orange Leaf Friend's touch
  check on the farm (it had missed once on build 193 too). That check touched the friend once and read its words after a fixed
  150 ms pause; it now touches the friend where it stands and waits for its words (up to 3 touches; still a real touch and the
  real line), as CLAUDE.md asks of timing-based checks.

## Checkpoint: build 195 — STAIRS DOWN INTO THE DEEP CAVES, no more darkness in her tunnels, and a lighter character
- **The family's picture: "when you dig down in the underground cave you get stuck in darkness".** The dark rock panel that
  hides the empty space under the Deep Caves floor (it stands in front of everything) ran on to x 109, past the start of the
  digging wall at x 92; in a tunnel dug below the floor there she was behind it, and the screen went dark. It now stops where
  the digging wall starts. `tests/caves.cjs` got a check that would have caught it: down in her tunnel, a ray from the camera to
  her hits nothing in front of her (it fails on build 194: "blocked … at 10.7 of 12.6"; it passes now).
- **The family's request: "walk down some stairs to enter the deeper cave", not a button at the wall.** At the far end of the
  underground the floor now steps down five steps of half a metre (each with a glowing edge) to the glowing cave archway; at
  the foot of the stairs she walks straight into the Deep Caves. The 🕳️ "Into the deep caves!" button is gone (a tap on the
  archway says "Walk down the stairs into the deep caves!"). Coming back out, she arrives at the top of the stairs, so she
  never slips straight back in. The underground's ground follows the steps (`ugDrop` in `underground.js`, used by main.js);
  all five steps are one mesh and all five edges another. `caves.cjs` now walks the stairs (no button; down step by step; in
  at the foot; out at the top).
- **Speed: her own character (NEXT_TASKS "SPEED: her own character").** Pip's rainbow tail's six puffs are now ONE instanced
  mesh (each puff keeps its colour and its own little sway; one shadow instead of six), and the parts of both eyes that never
  move inside the eye (the whites, the glossy covers, the sparkles) are merged per material on the head (8 meshes -> 4; the
  lids and the iris still blink and glance). Meshes: Pip 27 -> 18 (shadow casters 7 -> 2), Zuzu 21 -> 17, Jelly 18 -> 14,
  Sprout 23 -> 19. Close-up pictures of all four, before and after, look the same (one first try lost the tail's curl: a
  call placed after a line comment; fixed and checked again).
- **Tested** (desktop, software rendering): `caves.cjs` 20/20 with drawing off and drawn (the new checks: no button; down the stairs step by step; in at the foot; out at the top; seen in her dug tunnel); `dressup.cjs` and `dress-together.cjs` pass (dress-together timed out once and passed on a second run); `toy-models.test.mjs` passes. `multiplayer.cjs` timed out the same way on build 194: with two games running at under 1 fps on this machine, a tap took longer than its 30 s default, the second page's load longer than 5 minutes, and a shared paint line longer than its 20 s wait. Given the same waits as `dress-together.cjs` (2 minutes per action, 10 minutes to load, a minute for a paint line), it passes 20/20 (the game was unchanged).
- **Speed** (`tests/perf/compare.cjs`, desktop, software rendering): every spot 7–12 draw calls fewer (her character).
  Mercury: 60: 487 → 331 ms (faster); 100: 204 → 214; 150: 253 → 230; 180: 311 → 314. Jupiter (7 spots): −10% … +6%, the same.
  Toy Town (5 spots): −6% … +7%, the same. The underground (new place in compare.cjs, with a spot on the stairs): 5: 621 → 617;
  9.4: 628 → 448 (faster); 20: 594 → 603; 40: 561 → 559. Verdict: the same or faster everywhere.
- **Full smoke test:** 345/345.

## Checkpoint: build 194 — CLIMB WITH THE GOAT on Balloon Hills (ATTRACTIONS row 5: the second hands-on pass)
- The mountain goat used to be "tap the goat, it hops up the rocks". Now the four mossy boulders are steps she can jump up onto
  (0.6, 1.4, 2.3 and 3.3 m high, just behind her path, like the toy-block stairs), and the goat always waits one rock above her:
  "Maa! Your turn! Jump up to me!", "Up, up! Jump to my rock!", "One more! Jump up to the top!" On the top rock they stand
  together: a bell rings, sparkles, "Ding! You climbed to the top with the goat!" When she climbs back down, the goat hops down
  to the bottom rock 2 s later for the next climb. A tap on the goat still makes it hop and says the game. (`expansion.js`.)
- **Tested** (desktop, software rendering): `tests/hills-goat.cjs` (new): 8/8 with drawing off and 8/8 drawn (a first run failed one check because the test read the top-of-the-rocks state a frame early; it now waits for it; the game was unchanged). The smoke test's tap on the goat still finds it; `toy-models.test.mjs` passes.
- **Speed** (`tests/perf/compare.cjs hills`, 1 round): −720: 354 → 200 ms (this machine's noise; the spot is 16 m from the rocks); −740 (at the rocks): 361 → 353; −756: 338 → 317; draw calls identical. Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 193 — THE COPYCAT DOLPHIN at Ocean Pier (ATTRACTIONS row 5: the second hands-on pass)
- The dolphin show used to be "tap the whistle, the dolphin leaps through the hoop". Now the dolphin is her copycat: while she
  walks along this stretch of the pier, it swims beside her in the sea; every time she JUMPS, it leaps too (its leap is centred
  where she jumped). Three pink hoops hang over the water: jump right by a hoop and the dolphin leaps through it ("Through the
  hoop! Two more hoops!"). All three: "All three hoops! What a clever dolphin! Splash party!" The whistle still makes it leap
  and says the game; a tap on a hoop says it too. (`expansion.js`; two more hoops, sharing one shape and one paint.)
- **Tested** (desktop, software rendering): `tests/pier-dolphin.cjs` (new): 7/7 with drawing off and 7/7 drawn (real jump-key presses; the smoke test's whistle tap still finds the dolphin); `hands-on.cjs` (fishing) and `toy-models.test.mjs` pass.
- **Speed** (`tests/perf/compare.cjs pier`, with a new spot at the hoops, −606; 1 round, all within 12%): −552: 350 → 328 ms; −584: 367 → 344; −606: 313 → 311 (calls 84 → 87: two hoops and the swimming dolphin); −620: 306 → 289. Verdict: the same (a little faster).
- **Full smoke test:** the first run was 344/345: the Orange Leaf Friend's touch check on the Happy Farm (untouched by this build; build 192 passed it with the same farm) missed its single tap at 1–2 fps; a second full run: 345/345. Logged as a one-off timing miss in that check; the check was not changed.

## Checkpoint: build 192 — LEAD THE DUCKLINGS HOME at the Happy Farm (ATTRACTIONS row 5: the second hands-on pass)
- The duck pond used to be "tap the mother duck, the ducklings swim after her". Now the three ducklings have wandered off along
  the farm (by the windmill, under the apple tree and by the tractor field), peeping and wobbling. She walks up to one and it
  waddles after her in a line ("Peep peep! A duckling follows you! Lead it home to the pond!"); she can lead several at once.
  At the pond each one hops in beside its mother ("One duckling home! Two more to find!"). All three: "All three ducklings are
  home! Quack quack! Thank you!", sparkles, and they swim round fast in a line. A tap on the mother duck asks for help, and
  once they are all home it sends them off to play again. Walking far away (40 m) sends any followers back to their spots.
  (`expansion.js`.)
- **Tested** (desktop, software rendering): `tests/farm-ducklings.cjs` (new): 9/9 with drawing off and 9/9 drawn (two earlier runs failed through the test's route: the pond lies between the ducklings, so walking past it sent one home early; the game was unchanged). `toy-models.test.mjs` passes; the smoke test's farm check (it taps the mother duck) still finds the ducks.
- **Speed** (`tests/perf/compare.cjs farm`, with a new spot at −500 by the lost ducklings; 4 rounds each): −420: 567 → 534 ms; −440: 543 → 544; −466: 582 → 569; −500: 555 → 567; −520: 565 → 613 (+9%, calls 121 → 119); draw calls the same (±2). Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 191 — THE NORTHERN LIGHTS ICE DRUMS at Frosty Peaks (ATTRACTIONS row 5: the second hands-on pass)
- The northern lights used to be "tap the star pole, all the ribbons dance". Now three glowing ice drums stand on the path
  (green, blue, pink, 0.7 m high, just behind her path like the toy-block stairs). She jumps up onto a drum: it rings its note,
  lights up, and its own colour of light starts dancing in the sky ("Green lights! Jump on the other drums too!"). Each colour
  dances for 15 s, and jumping on its drum again keeps it going. All three at once: "All three colours! The whole sky is
  dancing!", sparkles from the star, and the star spins. A tap on the star says what to do. (`expansion.js`; three drums.)
- **Tested** (desktop, software rendering): `tests/frosty-aurora.cjs` (new): 6/6 with drawing off and 6/6 drawn (the first run failed one check through a test mistake: the helper never moved her on from the first drum, so the lights faded; the game was unchanged); `hands-on.cjs` (snowballs) and `toy-models.test.mjs` pass.
- **Speed** (`tests/perf/compare.cjs frosty`, 3 rounds each): −326: 290 → 322 ms (+11%, draw calls identical); −336: 298 → 296; −346: 298 → 306 (calls 93 → 99: the three drums and their shadows); all within the 12% this machine varies by. Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 190 — THE BERRY CATCH in the Whispering Woods (ATTRACTIONS row 5: the second hands-on pass)
- The berry bush used to be "tap the bush, a berry vanishes into the basket". Now she takes the basket (a tap, or 🐾: it goes
  in her hand) and taps the bush: it shakes and a berry falls out, bouncing out to somewhere along the path, 1 to 3 m either
  side. She runs under it to catch it in the basket ("One! Caught it!"). A berry that lands just waits on the path; walking into
  it with the basket picks it up ("Picked it up!"), so there is no losing. Without the basket, the voice reminds her to take it.
  Six berries: "A berry party!", and 2.5 s later the bush grows six more. Walking far away (25 m) puts the basket back.
  (`expansion.js`.)
- **Tested** (desktop, software rendering): `tests/woods-berries.cjs` (new): 7/7 with drawing off and 7/7 drawn (five of the six berries caught in the air, one picked up from the path). The first drawn run timed out: at 1–2 fps a berry's 1.4 s fall can take 15–30 frames, longer than the test's 30 s wait; the waits are now longer (the game was unchanged). `woods-fireflies.cjs` and `toy-models.test.mjs` pass.
- **Speed** (`tests/perf/compare.cjs woods`, 4 rounds each): −160: 733 → 729 ms; −185: 687 → 623; −211: 715 → 636; −240: 818 → 905 (+11%, within the 12% this machine varies by, 45 m from the bush, draw calls 89 → 87); −255: 816 → 812; draw calls the same. Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 189 — ICE CREAM ORDERS at Sunny Seaside (ATTRACTIONS row 5: the second hands-on pass)
- The ice cream stand used to be "tap any tub, a scoop stacks". Now a picture bubble floats beside the stand showing the ice
  cream a friend wants: a cone with one coloured scoop, then two, then three. She taps the tubs to build it, bottom scoop first
  ("Strawberry! Now mint!"). A wrong flavour is named and not added ("That is mint! The picture wants strawberry."), so there
  is no losing. Just right: a chime and sparkles; a tap on the cone gives it to the friend ("Yum! Your friend loves it!") and a
  new order comes. Three orders: "You are a super ice cream maker!" A tap on the bubble says the order again. The bubble is
  hidden past 30 m. (`expansion.js`.)
- **Tested** (desktop, software rendering): `tests/seaside-icecream.cjs` (new): 7/7 with drawing off and 7/7 drawn; `hands-on.cjs` passes; `toy-models.test.mjs` passes.
- **Speed** (`tests/perf/compare.cjs seaside`, with a new spot at the stand, −34 m; 1 round, all within 12%): −34: 256 → 262 ms; −50: 256 → 257; −70: 257 → 258; −88: 256 → 251; draw calls the same (±5). Verdict: the same.
- **Full smoke test:** 345/345 (run again from the start after a container restart stopped the first run).

## Checkpoint: build 188 — THE COLOUR GAME at Art Plaza's light mixer (ATTRACTIONS row 5: the second hands-on pass)
- The light mixer used to be "tap a lamp, the statue changes colour". Now a paint blob floats over the statue showing a colour
  to make, and the voice asks for it ("Can you make yellow? Mix two lights!"). She switches the red, green and blue lamps until
  the statue matches: a chime, sparkles and "Yes! You made yellow!"; two seconds later the blob turns into the next colour
  (yellow, pink, light blue, white, then red, green, blue, round and round). All four mixed colours: "You made all the mixed
  colours! You are a colour scientist!" Any other mix just names its colour (there is no losing); a tap on the blob asks
  again. One extra sphere. (`expansion.js`.)
- **Tested** (desktop, software rendering): `tests/art-lightmix.cjs` (new): 7/7 with drawing off and 7/7 drawn; `art-song.cjs` and `art-balloon.cjs` pass.
- **Speed** (`tests/perf/compare.cjs artplaza`, 1 round, all within 12%): 813: 287 → 271 ms; 845: 292 → 276; 860: 279 → 271; 880: 276 → 258 (a little faster); draw calls the same (+1 at 860: the paint blob). Verdict: the same.
- **Full smoke test:** 345/345. (This build reached `main` with pull request #138 before its smoke test had finished; the smoke test then passed.)

## Checkpoint: build 187 — DRIVE THE MAGNET CRANE at Lab Gardens (ATTRACTIONS row 5: the second hands-on pass)
- The magnet crane used to be "tap, the magnet comes down, the can jumps up". Now she drives it: the arm is longer (13 m), and
  the magnet rides along it above her as she walks underneath. Five things wait on the ground: the can, the apple, the key, the
  teddy and the bell. A tap on the magnet (or a thing, or 🐾) lowers it onto the thing below: metal sticks ("Click! The key is
  metal, so it sticks! Take it to the bucket!"), the apple and the teddy don't ("The teddy does not stick. It is not metal.").
  She carries it to the bucket 🪣 at the end of the arm and taps again: "CLANG! The key is in the bucket. Find more metal
  things!" A drop anywhere else just puts it down there (try again). All three metal things in the bucket: a cheer, and 3 s later
  they all go back to their places. (`expansion.js`.)
- **Tested** (desktop, software rendering): `tests/lab-magnet.cjs` (new): 8/8 with drawing off and 8/8 drawn; `lab-bubbles.cjs`, `lab-rocket.cjs` and `toy-models.test.mjs` pass.
- **Speed** (`tests/perf/compare.cjs labgarden`, with a new spot at the crane, 765 m): the first version read +32% at 700 m (identical draw calls, 60 m from the crane: noise) and +12% at 745 m (+4 draw calls: the new toys and their shadows). The five small things and the bucket now cast no shadow (they sit on the ground, so their shadows hardly showed); then 700: 536 → 578 ms; 724: 537 → 543; 745: 531 → 492; 765: 602 → 597: all the same.
- **Full smoke test:** 345/345 (on the final version).

## Checkpoint: build 186 — THE SWINGING BLOCK TOWER in Toy Town (ATTRACTIONS row 5: the second hands-on pass)
- The block tower used to be "press the button, a block falls into place". Now the next block swings on a crane hook high over
  the tower (it swings a little faster as the tower grows). She taps the pink button (or 🐾 beside it) when the block is over
  the tower: a good drop lands on top ("Plonk! Now drop the next one on top!", then "Three blocks! Wait for it to swing over
  the tower..."); a drop beside the tower just tumbles off and bounces away ("Whoops! It missed the tower. Tap when the block
  is right over it!"), the tower stays and a new block comes, so there is no losing. Seven blocks: "SEVEN blocks! What a tall
  tower! Wobble wobble... CRASH!", the tower tumbles, and it starts again. The hook and its cord are hidden when she is more
  than 40 m away. (`expansion.js`.)
- **Tested** (desktop, software rendering): `tests/toy-tower.cjs` (new): 6/6 with drawing off and 6/6 drawn; `toytown-cannon.cjs` passes. `toy-models.test.mjs` caught the 🔒 in build 185's "Locked!" line (every emoji in expansion.js needs a toy model): it now says 🔑. `toy-glider.cjs` failed its "climb the blocks with real key presses" check on build 185 and 186 alike (185: one pass, one fail): at 1–2 fps a single JUMP press can fire before she moves and land her back on the same block; a frame-by-frame trace showed the game is fine: she lands on the block, but with ◀ still held she walks off its far edge within the same frame (about 1.45 m per frame), so the test never saw her standing there. The test now lets go of ◀ once she is up over the block, as a child would, with up to three tries per hop; she must still land on every block by hopping. Now all passed on build 185 once and on build 186 twice.
- **Speed** (`tests/perf/compare.cjs toytown`, 1 round, all within 12%): 560: 291 → 309 ms; 585: 307 → 301; 610: 299 → 284; 635: 304 → 318; 656: 241 → 230; draw calls the same (±2: the swinging block and its cord, hidden past 40 m). Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 185 — THE GOLDEN KEYS on the Adventure Trail (ATTRACTIONS row 5: every activity hands-on)
- The three treasure chests used to open with a tap. Now they are locked ("Locked! Find a golden key: on the lookout rocks, on
  the bridge, in the crystal cave!"), and three golden keys hide on the trail: on top of the lookout rocks by the telescope,
  over the bridge across the stream, and deep in the crystal cave. She walks into a key to pick it up (a jingle; "A golden
  key! Take it to a treasure chest!"); the keys she carries float over her head; a tap on a chest with a key in hand opens it
  ("Click! The key opens the chest!") and the surprise pops out as before. A used key goes back to its hiding place 6 s
  later, so she can play again. (`expansion.js`; three small key meshes.)
- **Tested** (desktop, software rendering): `tests/trail-keys.cjs` (new): 5/5 with drawing off and 5/5 drawn (the drawn run first failed 2 checks because the test used fixed pauses at 1–2 fps; it now waits for each pick-up, the game was unchanged); `trail-zip.cjs`, `adventures-browser.cjs` and `adventure-regressions.cjs` all pass.
- **Speed** (`tests/perf/compare.cjs trail`, 4 rounds each): run 1 read +17% at 452 m and +35% at 505 m (identical draw calls at 505); run 2: every spot the same (−12% … +7%), draw calls +2 only where a key is in view. Verdict: the same.
- **Full smoke test:** 345/345.

## Checkpoint: build 184 — POP THE BUBBLES at Lab Gardens (ATTRACTIONS row 5: every activity hands-on)
- The bubble fountain used to send bubbles straight up and away in 4 s. Now each tap blows ten bubbles that drift slowly and
  wobble over the path, staying low enough to reach with a jump ("Bubbles! Jump and pop them!"); she runs and jumps into them
  and each one pops with a sparkle; ten pops: "Pop pop pop! You popped ten bubbles!" and a party. They float away after 14 s.
- **Tested** (desktop, software rendering): `tests/lab-bubbles.cjs` (new): 4/4 drawn and with `?norender`
  (ten bubbles, slow and low, ten pops, no page errors); `lab-rocket` still all passed.
- Speed at Lab Gardens vs build 183: the same (two runs; `PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop, software
  rendering). Not tested on an iPhone.

## Checkpoint: build 183 — FOLLOW THE LIGHTS: play a song at Art Plaza (ATTRACTIONS row 5: every activity hands-on)
- The instrument circle used to make one sound per tap. Now the big drum also starts a little song: "Follow the lights! Tap
  the bar with the star!" A glowing star bounces over the xylophone bar to play next; she taps that bar and it plays its note
  and the star hops on to the next one; a wrong bar just plays its own note (no losing). Eight notes and the song is played:
  "You played a whole song! Bravo!", a burst of rainbow sparks, and the whole tune plays back. (`expansion.js`, one star mesh.)
- **Tested** (desktop, software rendering): `tests/art-song.cjs` (new): 5/5 drawn and with `?norender`
  (the drum starts it, a wrong bar keeps the star, the star moves note by note, the whole song, no page errors); `art-balloon`
  still all passed.
- Speed at Art Plaza vs build 182: the same at all four spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop,
  software rendering). Not tested on an iPhone.

## Checkpoint: build 182 — THE ASTEROID CAVE in open space (ATTRACTIONS row 19: "asteroid caves")
- A giant hollow asteroid (80 m across) floats just inside the asteroid belt, with a big round opening facing the Sun; it is
  on the 🗺️ picture map (🕳️) so the autopilot flies her there. She flies the rocket in through the hole: "Inside the asteroid
  cave! Look at the glowing crystals! Can you find the treasure?"; the inside walls glow with veins and big crystals of every
  colour, and in the middle floats a golden space treasure: flying up to it finds it (saved with her discoveries). The rock
  is solid: anywhere but the opening, the rocket is gently pushed back off the wall (a soft "tok").
- `deepspace.js`: two shells (the outside with the planets' painted material, the inside with the shared glow material turned
  to face inwards) and one batched treasure: no new shader. The test hook that places the rocket now also switches off the
  autopilot (it kept flying her away in the test).
- **Tested** (desktop, software rendering): `tests/space-cave.cjs` (new): 6/6 drawn and with `?norender`
  (on the map, the autopilot, the solid wall, in through the opening, the treasure, no page errors; the picture inside shows
  the big glowing crystals); `open-space.cjs` 24/24; `space-babystars` still all passed.
- Speed in open space vs build 181: the same at all four spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop,
  software rendering). Not tested on an iPhone.

## Checkpoint: build 181 — THE LOST BABY STARS in open space (ATTRACTIONS row 19: "secrets")
- Six little smiling stars are lost in open space, each near a different place: beside Jupiter, in Saturn's rings, by
  Neptune, by the Moon, out by Pluto and near the Sun. Flying the rocket (or floating on a spacewalk) up to one finds it: it
  does a happy twirl and floats home up into the sky, "A lost baby star! Thank you for finding me! 2 of 6"; they stay found
  (saved with her discoveries); all six: "You found every lost baby star! They are all home in the sky! Hooray!".
  (`deepspace.js`: one small batched mesh each, the shared glow material.)
- `tests/perf/deep.cjs` (new): an open-space speed A/B (the start, beside Jupiter, Saturn and the Moon), rounds alternating.
- **Tested** (desktop, software rendering): `tests/space-babystars.cjs` (new): 4/4 drawn and with `?norender`
  (six hiding, all found by flying up to them, still found after a reload, no page errors); `open-space.cjs` 24/24.
- Speed in open space vs build 180: the same at all four spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop,
  software rendering). Not tested on an iPhone.

## Checkpoint: build 180 — THE SUN'S FIVE SECRET SPARKLES (ATTRACTIONS row 20: "secrets")
- Five little glowing suns with rays are hidden all over the Sun: behind the rocket, on the highest golden stepping disc in
  the bounce park, under the end of the twisty slide, at the very top of the launch tower (reached by riding it) and behind
  the Solar Light Lab. Touching one finds it (a chime, a sparkle, "A secret sun sparkle! 2 of 5!"); they stay found (saved
  with her discoveries); all five: "You found all the Sun's secret sparkles! You are a Sun explorer!" and a party. The first
  time she lands, the voice tells her five are hiding. (`sun.js`; `main.js` now lets a place read what she has found.)
- Five small meshes with the shared glow material (no new shader), each in a different spot, so at most one or two in view.
- **Tested** (desktop, software rendering): `tests/sun-sparkles.cjs` (new): 4/4 drawn and with `?norender`
  (finding them, all five, still found after a reload, no page errors); the Sun's own test `sun.cjs` 17/17.
- Speed on the Sun vs build 179: the same at all six spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop,
  software rendering). Not tested on an iPhone.

## Checkpoint: build 179 — fewer draw calls on Volcano Island (speed)
- The volcano coaster's six stars are now drawn only during a ride, as the Sun coaster's are (build 178); before, they were
  drawn all the time wherever they were in view.
- **Tested** (desktop, software rendering): the whole volcano ride (`volcano-coaster.cjs`, with `?norender`) still all passed;
  riding it together (`COASTER=volcano coaster-together`, two browsers) all passed. Speed on Volcano Island vs build 178: the
  same frame times, 1–4 fewer draw calls at every spot (`PERFORMANCE_LOG.md`). **Full smoke test 345/345.** Not tested on an
  iPhone.

## Checkpoint: build 178 — THE GIANT SUN COASTER (ATTRACTIONS row 20: "a Sun coaster at the Moon coaster's scale")
- **The ride** (`src/sun-coaster.js`, built by the same track builder as the Moon and Volcano Island coasters; one
  continuous 920 m track, about a minute): from a golden station on the Sun's landing area (x 92, beside the path), round
  behind it and out over the edge of the golden platforms, THE SPIRAL LIFT 54 m up above the boiling Sun, THE BIG DROP,
  a long sweep through the first FLARE ARCHES (four giant glowing loops of sun-fire round the track: a whoosh and a shower of
  sparks as the train flies through each, "Through the SOLAR FLARE! WHOOSH!"), a LOOP-THE-LOOP, a BOOSTER, a long high run
  over the Sun's surface through more flare arches, a CORKSCREW, and home. Ridden in FIRST PERSON like the volcano coaster;
  six stars along the way (🐾); 🏁 / 🔁; riding together in Play Together (`G.coasters.sun`). The voice says it is a magic
  track: nothing can really go this close to the Sun. The small Solar Flare Coaster in area 2 is still there.
- Speed: the skeleton (spine, rings, arches, station) is one mesh; the detailed rails are streamed in pieces near the camera,
  as on the other coasters; the same shared glow material (no new shader).
- **The brief dark screen (the family's report, NEXT_TASKS):** a drawn run of the new test caught a frame that was all dark
  purple with Sprout's portrait in the bottom-left corner. A new friend's picture is drawn into a corner of the game's own
  canvas (`newFriendPictures`, one per frame); on a frame the game itself did not draw, that corner and the dark page behind
  were all the screen showed. The world is now drawn again straight after each picture (`main.js`; at most once per new
  friend, and the pictures are then kept). A screenshot probe opening the dress-up panel could not make it happen in either
  build here, so the evidence is the caught frame itself.
- The Sun coaster's six stars are drawn only during a ride (a first version showed them all the time: +3 to +6 draw calls on
  the whole Sun).
- **Tested** (desktop, software rendering): `tests/sun-coaster.cjs` (new): 11/11 drawn and with `?norender`
  (built, boards, first person, the lift to 54 m, all four flare arches, the loop, the booster, 6 of 6 stars, home, the normal
  camera back, no page errors; the picture after the first flare arch now shows the track and the Sun, no dark frame); riding
  together on it (`COASTER=sun coaster-together`, two browsers) 5/5; the Sun's own test `sun.cjs` 17/17.
- Speed on the Sun vs build 177: the same at all six spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** on the final
  version (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: test fix — `tests/android-rendering.cjs` runs again (NEXT_TASKS)
- It read `src/main.js` for `function renderPortraits() {`, which became `function renderPortraits(kinds = ...)` in build 101,
  so it stopped before testing anything; and the portrait code it copies now calls `freeObject` (build 107), which its test page
  did not have. The source matching now finds the function either way, and its page has the same `freeObject`. What it checks
  is unchanged. Result (desktop, software rendering): both default checks PASS (portraits: identical pixels, broken-copy
  recovery, renderer state; the resize flash and quality changes). The optional `FULL_GAME_CHECK=1` part still needs updating
  to the twelve-friend start screen (NEXT_TASKS). No game change (no new build).

## Checkpoint: build 177 — THE SPLASH on the Volcano Island coaster (ATTRACTIONS row 21)
- Where the train plunges into the lagoon, a big wave of spray goes up all round it (white and blue drops), with a splashing
  sound and a little shake, and the voice cries "SPLASH! Into the water we go!"; where it bursts back out of the water, a
  smaller splash. (`volcano-coaster.js`: the ride's own tick watches the train cross the water's surface.)
- **Tested** (desktop, software rendering): `volcano-coaster.cjs` has a new check (two splashes on the ride, in and out):
  the whole ride 16/16 drawn and with `?norender`; riding together on the volcano coaster (two browsers) still all passed.
- Speed on Volcano Island vs build 176: the same at all four spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345**
  (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: build 176 — sea creatures under the volcano lagoon (ATTRACTIONS row 21); row 18 PLAYABLE
- **Row 18 (the older small planet activities) is now PLAYABLE:** builds 166–175 made ten of them hands-on (the Mars rover,
  the Venus volcano, the Mars dust devil, the Neptune geyser, Uranus bowling, the Great Red Spot, Saturn's hexagon, the
  diamond rain, Pluto's heart sled, the Moon flags), each with its own browser test. What is left are things far away in the
  sky or a spoken fact, with nothing to steer.
- **The Volcano Island coaster's underwater part** (`volcano-coaster.js`): as the train runs through the glass tunnel she now
  sees THREE SEA TURTLES gliding round with their flippers out, TWO BIG MANTA RAYS flapping slowly, an OCTOPUS waving its arms
  on a rock and FIVE GLOWING JELLYFISH bobbing up and down, as well as the fish and the coral. The voice says "Look at the
  turtles, the fish and the coral!". Each creature is one mesh with the coral's glow material (no new shader), in the
  underwater group: drawn and moved only while the camera is near the lagoon.
- **Tested** (desktop, software rendering): `volcano-coaster.cjs` has a new check: at least three kinds of sea creature come
  within 24 m of the camera under the water (all four did): the whole ride 15/15 drawn and with `?norender`; the underwater picture shows a jellyfish beside the tunnel.
- Speed on Volcano Island vs build 175: the same at all four spots, identical draw calls (`PERFORMANCE_LOG.md`). **Full smoke
  test 345/345** (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: build 175 — MOON EXPLORER: her flag, her colours, four little flags (ATTRACTIONS row 18)
- **Before:** a tap raised the flag once, and nothing more.
- **Now** (`space.js`): the first tap raises the big flag ("Tap it to change its colour, then plant little flags in the
  glowing rings!"); each tap after that gives it a new colour (red, blue, green, yellow, purple) with a little sparkle. Four
  softly pulsing glowing rings lie beside the path across the landing area; 🐾 in one plants a little flag in her colour with
  a puff of moon dust ("A flag! Find the next glowing ring!"); all four: "You explored the Moon! Four flags, all yours!" and a
  party.
- One mesh for the four rings and four small flag meshes (shown only once planted).
- **Tested** (desktop, software rendering): `tests/moon-flags.cjs` (new): 4/4 drawn and with `?norender`
  (the flag goes up, a new colour, four little flags planted, no page errors); `moon-life` still all passed.
- Speed on the Moon vs build 174: the same or a little faster at all five spots (`PERFORMANCE_LOG.md`). **Full smoke test
  345/345** (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: build 174 — THE HEART SLED on Pluto's ice plain (ATTRACTIONS row 18)
- **Before:** the 🐾 on Pluto's ice plain only said a fact (running across it slid a little).
- **Now she sleds** (`space.js`): a tap (or 🐾 on the ice plain) and she sits in a little pink heart-shaped sled; ◀ ▶ ▲ ▼ push
  it and it GLIDES on the ice: it keeps going after she lets go and slows only a little, and bumps gently off the edge of the
  plain with a "tok"; five pink ice hearts bob on the plain; each one she slides over chimes; all five: "You found all of
  Pluto's hearts! Pluto loves you!" and a party. JUMP hops her out onto the path.
- One sled mesh and five small heart meshes (one shared material), drawn only while she sleds.
- **Tested** (desktop, software rendering): `tests/pluto-sled.cjs` (new): 7/7 drawn and with `?norender`
  (into the sled, it keeps gliding after a push, all five hearts, it stays on the plain, JUMP out, no page errors). The first
  drawn run failed the glide check because the test waited a fixed 1.2 s (only 1-2 drawn frames here); it now waits for the
  frames, like the other ride tests, and the check is unchanged. `pluto-life` still all passed.
- Speed on Pluto vs build 173: the same at all six spots, identical draw calls (`PERFORMANCE_LOG.md`). **Full smoke test
  345/345** (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: build 173 — CATCH THE DIAMOND RAIN on Uranus (ATTRACTIONS row 18)
- **Before:** a tap on the diamond cloud made diamonds fall for 3 s, out of her reach behind the path.
- **Now she catches them** (`space.js`): a tap (or 🐾 under it) and the cloud drifts to and fro over the path, raining twelve
  diamonds that fall slowly forward onto the path; she runs ◀ ▶ (and jumps) to catch them under the cloud; each catch chimes a
  little higher; four: "Four diamonds!"; eight in one shower: "You are a diamond collector!" and a party; fewer: "5 diamonds!
  Tap the cloud for more!". Tap again for another shower. The same ten diamond meshes as before (no new meshes).
- **Tested** (desktop, software rendering): `tests/uranus-diamonds.cjs` (new): 4/4 drawn and with `?norender`
  (the rain starts, she catches eight, the shower ends and a tap starts another, no page errors); `uranus-bowling` still all passed.
- Speed on Uranus vs build 172: the same at all six spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop,
  software rendering). Not tested on an iPhone.

## Checkpoint: build 172 — CLIMB SATURN'S HEXAGON STORM (ATTRACTIONS row 18)
- **Before:** a tap on the stepped six-sided storm made its steps spin faster for 4 s.
- **Now she climbs it** (`space.js`): a tap (or 🐾 beside it) and she hops onto the bottom step. Every step turns, each the
  other way to the one below, and carries her round; ◀ ▶ walk her round the step, JUMP hops her up to the next step, ▼ hops
  back down. A storm star waits on each of the five steps (walk round to it); at the very top she stands on the dark eye:
  "You climbed the six-sided storm!"; all five stars: "What a climber!" and a party. JUMP from the top (or ▼ from the bottom
  step) hops her back onto the path.
- The stars ride on the steps (five small meshes, one shared material), shown only while she climbs.
- **Tested** (desktop, software rendering): `tests/saturn-hexclimb.cjs` (new): 7/7 drawn and with `?norender`
  (onto the bottom step, carried round, walked to every star and up every step, the top, ▼ down, JUMP back to the path, no
  page errors); `saturn-rides` still all passed.
- Speed on Saturn vs build 171: the same at all five spots, identical draw calls (`PERFORMANCE_LOG.md`). **Full smoke test
  345/345** (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: build 171 — SURF THE GREAT RED SPOT on Jupiter (ATTRACTIONS row 18)
- **Before:** a tap on the Great Red Spot made the storm spin faster for 4 s.
- **Now she surfs it** (`space.js`): a tap (or 🐾 on the path beside it) and she hops on a little puffy cloud that the storm
  carries round and round its oval. ▲ steers her in toward the dark eye (smaller circles, faster, and the storm spins harder),
  ▼ back out to the foam rim; five storm stars float at different distances from the eye around the oval, each a rising
  note; all five: "You surfed the giant storm and caught all the storm stars!" and a party. JUMP hops her back onto the path.
- The stars are five small meshes with one shared material and the cloud board is one mesh, drawn only during the ride.
- **Tested** (desktop, software rendering): `tests/jupiter-stormsurf.cjs` (new): 6/6 drawn and with `?norender`
  (carried round, ▲ in, all five stars, JUMP back to the path, no page errors); `jupiter-world` still all passed.
- Speed on Jupiter vs build 170: the same at all seven spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop,
  software rendering). Not tested on an iPhone.

## Checkpoint: build 170 — UPSIDE-DOWN BOWLING on Uranus (ATTRACTIONS row 18)
- **Before:** a tap on the striped planet ball (Uranus rolls on its side "like a ball") made it roll a little way and back.
- **Now it is a bowling game** (`space.js`): tap the ball (or 🐾 beside it) and she kicks it away from her; it rolls down
  the ice lane, its stripes turning exactly as far as it goes, to FIVE ICE PINS 36 m away; each pin it reaches clonks, wobbles
  and falls over; all five: "STRIKE! All five pins! Hooray!" and a party; only some: "3 pins! Roll again!" and the rest stay
  down until she knocks them over too. The ball rolls itself home after each roll; after a strike the pins stand up again.
- The pins are ONE instanced mesh with the same kind of material as the game's coins (no new shader).
- **Tested** (desktop, software rendering): `tests/uranus-bowling.cjs` (new): 7/7 drawn and with `?norender`
  (five pins standing, the kick rolls it away from her, STRIKE, five pins on the ice, the ball rolls home, the pins stand up,
  no page errors); `parks` (the Uranus ice palace, rink and trail) still all passed.
- Speed on Uranus vs build 169: the same (two runs; `PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop, software
  rendering). Not tested on an iPhone.

## Checkpoint: build 169 — RIDE THE ICY GEYSER on Neptune (ATTRACTIONS row 18)
- **Before:** a tap on the icy geyser (Triton's fountains) shot a plume up for 3 s.
- **Now it is a ride** (`space.js`): a tap next to it and she steps onto the vent; the fountain shoots up under her and
  carries her high, bobbing on top. HOLD ▲ and it shoots higher (up to 18 m); let go and it slowly sinks; ◀ ▶ lean the
  fountain to either side; four snowflake stars hang at 4, 8, 12 and 16.5 m, two on each side, each a rising note; all
  four: "You caught all the snowflake stars!" and a party. JUMP hops off and she floats gently down.
- The stars are four small meshes with one shared material, drawn only during the ride.
- **Tested** (desktop, software rendering): `tests/neptune-geyser.cjs` (new): 5/5 drawn and with `?norender`
  (carried up, ▲ higher and sinks when let go, all four stars, JUMP floats her down, no page errors); `control-rides`
  (the Neptune and Mars rides) still all passed.
- Speed on Neptune vs build 168: the same at all five spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** (desktop,
  software rendering). Not tested on an iPhone.

## Checkpoint: build 168 — RIDE THE MARS DUST DEVIL (ATTRACTIONS row 18)
- **Before:** a tap made the dust devil twirl faster for 4 s.
- **Now it is a ride** (`space.js`): a tap next to it scoops her up; she twirls round and round inside the whirl, which
  grows taller the higher she goes. ▲ spins it faster and lifts her (up to 13 m: Mars gravity is low), ▼ lets her sink,
  ◀ ▶ steer the whirl across the sand; four glowing red-dust sparkles hang at 3.5, 6.5, 9.5 and 12 m beside it, each a rising
  note; all four: "You twirled through all the dust sparkles! What a whirl!" and a party. JUMP lets go and she floats gently
  down. Afterwards the dust devil drifts back to its place.
- The sparkles are four small meshes with one shared material, drawn only during the ride.
- **Tested** (desktop, software rendering): `tests/mars-dustdevil.cjs` (new): 6/6 drawn and with `?norender`
  (scooped up, ▲ higher, steered through all four sparkles, JUMP floats her down, it drifts home, no page errors);
  `mars-rover` still all passed. (A first try placed the sparkles where the swaying whirl happened to be when she tapped it,
  so they moved from ride to ride; they now have fixed places.)
- Speed on Mars vs build 167: the same at all seven spots, the same draw calls (`PERFORMANCE_LOG.md`). **Full smoke test
  345/345** (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: build 167 — PUMP THE VENUS VOLCANO, catch the lava stars (ATTRACTIONS row 18)
- **Before:** a tap on one of the two Venus volcanoes made it puff sparks for 3 s.
- **Now she pumps it** (`space.js`): each tap (or 🐾 beside it) builds the pressure: a deeper rumble each time, the screen
  shakes a little more, the crater glows brighter and pulses faster, the volcano trembles and the lava rises in the crater;
  the voice says "Pump the volcano!", "Rumble rumble!", "It's getting hot!", "One more!". The fifth tap: BOOM, it erupts and
  throws FIVE GLOWING LAVA STARS in high arcs that land beside the path; she walks and jumps to each to collect it (a rising
  note each); all five: "You caught all the lava stars!" and a party. Both volcanoes do it.
- The stars are five small meshes with the crater's own lava material (no new shader), drawn only while stars are out.
- **Tested** (desktop, software rendering): `tests/venus-volcano.cjs` (new): 5/5 drawn and with `?norender`. The first drawn run
  found a real bug: the pause between taps counted down only on drawn frames, so at 1–2 frames a second (or on a slow phone)
  a tap between frames was ignored. The pause now uses the real clock.
- Speed on Venus vs build 166: the same at all five spots (`PERFORMANCE_LOG.md`). **Full smoke test 345/345** on the final
  version (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: build 166 — DRIVE THE MARS ROVER (ATTRACTIONS row 18: the older small planet activities)
- **Inspected** the older tap-and-watch activities on Venus and Mars (the two Venus volcanoes, the thermometer, the Mars
  rover, the dust devil, Olympus Mons). The rover was the best one to make hands-on: before, a tap made it drive 12 m and
  back by itself.
- **Now she drives it** (`space.js`): a tap next to it puts her on the deck; ◀ ▶ drive it across Mars between the landing
  area and the dust devil and beyond (x +20 to +104; the six wheels turn exactly as far as it goes, it turns round when she
  changes direction, red dust puffs behind); 🐾 swings the arm down and SCOOPS UP a shiny Mars rock when one is beside it
  (four coloured rocks, blue, green, purple and gold, beside its track); all four: "You found all the Mars rocks!" and a
  party, then the rocks come back. JUMP hops off. If she leaves it somewhere and walks away, it drives itself home.
- The four rocks are one instanced mesh (one draw call). `main.js`: a ride can now have its own 🐾 (`ride.onPaw`).
- **Tested** (desktop, software rendering): `tests/mars-rover.cjs` (new): 7/7 drawn and 7/7 with `?norender` (climb on, ▶ and ◀ drive, scoop all four
  rocks, JUMP off, it drives itself home, no page errors).
- Speed on Mars vs build 165: the same at all seven spots (`PERFORMANCE_LOG.md`; a first version cost a draw call even far
  away, fixed). **Full smoke test 345/345** on the final version (desktop, software rendering). Not tested on an iPhone.

## Checkpoint: build 165 — Turtle Beach made beautiful (the family's report: "terrible graphics, they don't look like turtles, no water")
- **Real turtles** (`turtleModel` in islands2.js): a domed shell with a dark rim and a pattern of plates down the middle and
  sides, a pale belly, a neck and a head with big friendly eyes (with a shine), pink cheeks and a smile, four flippers that
  paddle, a little tail. The big sea turtle (3 m) and the baby turtles (now half as big again) use it.
- **The sea**: the beach now has a sea along its whole length: the sand slopes down under blue water from just behind the
  path, a white foam line rolls at the edge and waves roll in. The big turtle waits in the shallow water and SWIMS through the
  sea with her on its shell (paddling, bobbing, a trail of foam); the baby turtles waddle down the sand and into the water.
- **The flat green blobs** on the sand were the planets' "craters" in the island's green: islands no longer get craters.
- Checked in pictures (desktop, software rendering) and `islands.cjs` (all passed); `volcano-coaster.cjs` still all passed.
- **Builds 162–165: full smoke test 345/345** (desktop, software rendering); riding together on the Moon coaster 6/6 too; speed
  on Volcano Island, Turtle Beach and the Moon: nothing slower (`PERFORMANCE_LOG.md`).

## Checkpoint: build 164 — THE VOLCANO ISLAND ROLLER COASTER, in first person (the family's request)
- **The ride** (one continuous 1.5 km track, about 1½ minutes; `src/volcano-course.js`, built by the same track builder as the
  Moon coaster): the station on Volcano Island → a long sweep to the volcano → THE GIANT CLIMB, a chain-lift spiral round the
  OUTSIDE of the volcano to 74 m (the island and the sea below) → THE DIVE through a hole in the volcano's side → round and
  down inside the LAVA CHAMBER → a twisting LAVA TUNNEL → out through a hole on the far side → THE DROP into the lagoon →
  UNDER THE WATER in a glass tunnel → up and out → a BOOSTER → a LOOP-THE-LOOP → round → a CORKSCREW → home to the station.
- **The volcano is really hollow** (`src/volcano-coaster.js`): an outer cone of rock (lighter rock, glowing lava streaks, a
  glowing crater) with real holes cut where the track goes in and out (a rocky rim and a glowing ring round each); inside,
  an inward-facing rock wall lit orange from below with glowing veins, a glowing LAVA LAKE that shimmers, lava flecks, lava
  falls down the walls, 26 hanging rocks, rock pillars standing in the lava; the lava tunnel's walls glow with veins and rings.
- **The underwater world**: the lagoon is dug into the island's ground; a sandy seafloor bowl, 70 corals (round, branching),
  kelp, sea anemones, rocks and four big underwater rocks, sunbeams down through the water, 30 fish swimming round (one
  instanced mesh), bubbles; the track runs in a clear GLASS TUNNEL with white rings; under the surface the water all round
  turns sea-blue (the scene's own fog, closer and blue, only while the camera is under the water).
- **The first-person ride camera** (main.js, reusable: any coaster with `C.fp`): her eyes in the front seat, looking along the
  track ahead; the camera's "up" follows the track (smoothed: loops and corkscrews turn the view, never jerk; gentler in the
  calm comfort mode); her own creature is hidden from her camera only. Getting off brings the normal third-person camera
  back (not rolled). The rest of the game's camera is unchanged. `camOverride.up` lets any ride camera roll.
- **Things to do on the ride**: six STARS along the track (the voice says when one is coming; 🐾 or JUMP grabs it; all six: "You
  are a coaster star!"), the 🏁 button gets off at any time, and after the ride a 🔁 button rides again.
- **Riding together** works on any coaster now (the one where you are: the Moon's or Volcano Island's): friends board the same
  train in their own seats and see each other (on a first-person coaster you are hidden only from your own camera).
- **Fixed on the way**: the island sky dome stayed centred on the path, so a ride camera far behind it (the climb, 200 m
  back and 74 m up) was outside the dome and saw a black disc; the dome now follows the ride camera.
- **Speed**: everything is painted in the one shared unlit material (no new shaders) and batched; the chamber's inside and the
  underwater world are drawn only when the camera is near them; rails stream in 120 m pieces near the camera; the one-time
  work is done 4 ms per frame; the coaster is built only on Volcano Island and freed when she leaves.
- Tests: `tests/volcano-coaster.cjs` (14 checks: the whole ride round, first person, outside, inside with the chamber drawn
  and the camera inside, underwater with the world drawn and the camera under the surface, the loop, the stars, home, the
  normal camera back, 🔁): all passed. `COASTER=volcano tests/coaster-together.cjs` (5 checks, two browsers): all passed.
  Pictures: `screenshots/volcano-coaster-*.jpg`.

## Checkpoint: build 163 — a way back down from the top of the lighthouse (the family's report)
- "There's no way to go back down the stairs in the lighthouse": the lamp-room floor covered the whole tower, so at the top
  she could not get back onto the stairs. Now the lamp room is open at its left end, where a yellow SLIDE POLE goes all the
  way down to the ground floor: walking off that end, tapping the pole or 🐾 "Slide down the pole" slides her down
  ("Wheee!"). The stairs up are unchanged.
- `tests/insides.cjs`: a new check (walk off the lamp room's left end: down the pole to the ground).

## Checkpoint: build 162 — fly the hot-air balloon (every activity hands-on: Balloon Hills)
- Standing next to the hot-air balloon, a tap (or 🐾) puts her in the basket: HOLD ▲ to fire the burner (a flame, a roar)
  and it rises; let go and it slows and sinks gently; ◀ ▶ drift with the wind. Three stars float at different heights (low,
  middle, high): "What a balloon pilot!" It comes down to a soft landing; JUMP hops out. Tapped from further away, it still
  floats up and down by itself (as before; the smoke test's Balloon Hills check uses that).
- `tests/perf/compare.cjs`: the first spot of a place now settles 9 s (not 3) before it is measured (NEXT_TASKS, build 161).
- New test `tests/hills-balloon.cjs` (6 checks): passed with `&norender`. Backup: `backups/3D_build161_index.html`.

## Checkpoint: build 161 — aim the ball cannon (every activity hands-on: Toy Town)
- The ball cannon used to put every ball in the hoop by itself. Now she aims it: standing by it, ▲ ▼ tilt the barrel and a
  dotted line shows where the ball will fly; tap the cannon (or 🐾) to fire. The ball really flies (gravity): through the
  hoop, SWISH; a miss bounces off the board or the ground, and the voice says which way to aim ("a little higher with ▲" /
  "a little lower with ▼"). Three swishes: "You are a super shooter!" The hoop is reached by a wide range of the barrel's
  swing (about a quarter of it), so it is easy to get.
- New test `tests/toytown-cannon.cjs` (4 checks; it fires, listens to the hint and adjusts, like a child): passed with
  `&norender` (three swishes in six shots); drawn too. **Full smoke test 345/345** (desktop, software rendering). Speed: Toy
  Town the same (`PERFORMANCE_LOG.md`).

## Checkpoint: build 160 — roll the snowballs for the snowman (every activity hands-on: Frosty Peaks)
- Tapping the little snowball (or 🐾) now gives it to her to PUSH along the snow: the further it rolls, the bigger it grows
  (it spins as it rolls). Big enough ("Push it to the snowman!"), she pushes it to the snowman and it goes on: the big
  bottom, then the middle, then the head; then tapping the snowman adds the carrot nose and the hat. Tapping the snow pile
  still builds it quickly too (kept: the adventures' "snow_built" event and its test).
- New test `tests/frosty-snowman.cjs` (4 checks): passed drawn and with `&norender`. **Full smoke test 345/345** (desktop,
  software rendering). Speed: Frosty Peaks the same (`PERFORMANCE_LOG.md`).
- `tests/adventures-browser.cjs` (from build 40) had two checks from before later builds: the map tiles are pictures (img)
  since the map-thumbnail build, and fishing is hands-on since build 144 (take the rod, cast, wait for the bite, reel in).
  Both steps now do what the game does; the checks are the same (a picture on each tile, a real catch). It passes again.

## Checkpoint: build 159 — catch the fireflies (every activity hands-on: the Whispering Woods)
- The firefly jar used to let ten fireflies swirl by themselves. Now tapping it (or 🐾) lets six fireflies out along the
  woods path, glowing and drifting; she catches each by walking or jumping into it (the high ones need a jump) or by tapping
  it: it zips back into the jar, and the jar glows brighter; all six: "the jar glows like a lantern!" Tap again for
  another go.
- New test `tests/woods-fireflies.cjs` (6 checks): passed with `&norender` (all six caught by walking and jumping).
  Backup: `backups/3D_build158_index.html`. Drawn run passed too. **Full smoke test 345/345** (desktop, software rendering).

## Checkpoint: build 158 — THE DEEP CAVES and digging her own tunnels (the family's request)
- "Make the underground underneath the ball pit way bigger, add different caves she can go through and explore, and a
  shovel so she can dig her own cave tunnels she can actually explore." A glowing cave mouth at the far end of the
  underground (x 5.6) leads into THE DEEP CAVES (rooms.js, 120 m long, its own camera that follows her up and down):
  - the GLOW-WORM CAVE: a ceiling of glowing lights, stalactites, glowing mushrooms; a bounce mushroom throws her up onto a
    high ledge with a glowing gem;
  - the UNDERGROUND RIVER: stepping stones across, a waterfall behind; falling in splashes her back to the bank (no losing);
  - the DINOSAUR CAVE: a giant skeleton in the rock (tap: RAWR); the CRYSTAL GROTTO: big crystals that chime (tap or walk by);
  - THE DIGGING WALL: she takes the SHOVEL (in her hand) and digs into a wall of earth 26 m wide and 12 m deep: walking into
    the earth digs forward (two bits, her height), ▼ digs down (she falls into the hole), ▲ digs up, a tap on the earth
    digs there, 🐾 "Dig!" digs. What she digs is really gone: she walks, falls and climbs (single steps, by herself)
    through her own tunnels; the earth is the tunnel's ceiling (no jumping through it). Ten gems hide in the earth. Her
    tunnels and gems are kept in the saved game (`world.exp.digs`, `world.exp.digGems`).
- Engine: `G.roomGround` (a room's ground below its floor: the river, the digging wall) and `roomCam.viewH` (a big room
  shows part of itself and follows her) in main.js; dynamic 🐾 buttons in rooms; the earth is one instanced mesh; its walls
  and floors are rebuilt only when she digs.
- New test `tests/caves.cjs` (14 checks): all passed, drawn and with `&norender`. Pictures: `caves-glow.jpg`,
  `caves-dino.jpg`, `caves-dig.jpg`.
- **Full smoke test of builds 153–158: 345/345** (desktop, software rendering). Speed vs build 152: Sunny Beach, Ocean Pier
  and Lab Gardens the same or faster (`PERFORMANCE_LOG.md`).

## Checkpoint: build 157 — into the greenhouse; the pond off its door (the family's picture and request)
- **Overlap:** Lab Gardens' colour pond (r 3 at 684, -4.9) ran into the front of the first greenhouse and right across its
  door. It is now beside the greenhouse, smaller (676, -3.8, r 2.1), with Hoppy the frog moved to its edge; checked: it
  clears the dome and the door (`insides.cjs`), and the picture shows the door clear.
- **The greenhouse room** (rooms.js): each greenhouse's door (🐾, or a tap on the door or the glass) takes her inside: glass
  walls and ribs, planter beds full of flowers, potted plants, butterflies. THE WATERING CAN: she takes it (it is in her
  hand), waters the three little sprouts, and each grows into a big flower; all three: "All three flowers are blooming!"
  Walking out (the can stays inside) brings her back to that greenhouse's door.
- Verified (desktop, software rendering): `insides.cjs` all passed, drawn and with `&norender` (5 new checks); pictures
  `greenhouse-outside.jpg`, `greenhouse-flowers.jpg`. Ocean Pier speed with its lighthouse vs build 152: the same
  (-552: 276 → 284, -584: 291 → 304, -620: 259 → 252 ms).

## Checkpoint: build 156 — three more islands (the family's request: "create more islands")
- New `src/islands2.js` (Volcano Island, Turtle Beach, Treasure Cove), added to `islands.js` (their place on the sea, their
  sky and light, their creatures), `space.js` (their landing grounds), `planets.js` (their areas) and the 🗺️ sea map (five
  places now). Each is reached by boat and has hands-on things to do:
  - 🌋 **Volcano Island:** black sand, a big smoking volcano behind with a glowing top; a warm bubbling HOT SPRING (walk in);
    lava-rock stepping stones with stars; THE LAVA-ROCK CLIMB up to a lookout where the TELESCOPE makes the volcano puff
    rainbow smoke; THE ROCK SLIDE back down; THE GEYSER that carries her up on its water jet past a star (she floats down).
  - 🐢 **Turtle Beach:** three TURTLE NESTS (tap: three baby turtles hatch and waddle down to the sea); a RIDE on the big
    sea turtle's back along the shore past starfish stars; a SANDCASTLE she builds tower by tower to the flag.
  - 💎 **Treasure Cove:** big rocks, an old wrecked boat, a TREASURE MAP (three red crosses); DIG at each cross (three
    taps): chests pop up, the third is the big treasure; tide-pool stepping stones and a lookout rock with stars.
- New test `tests/islands.cjs` (13 checks, sailing there with the map, landing, and every activity): all passed with `&norender`.

## Checkpoint: build 155 — getting into the lighthouses (the family's report: "you can't enter the other lighthouse either")
- On Sunny Beach the lamp and the door were both 🐾 targets at the very same spot, and 🐾 chose the lamp (the light
  shone, no door). Now 🐾 is the door, and the lamp is tapped. Also, tapping ANYWHERE on either lighthouse's tower takes
  her inside (she taps the tower, not the little door).
- Checked in an iPhone-sized browser with real touches (desktop, software rendering): a tap on the tower and 🐾 at the
  door both take her inside, on Sunny Beach and at Ocean Pier; no page errors.

## Checkpoint: build 154 — a lighthouse at Ocean Pier (the family's pictures: "the lighthouse is still gone")
- The family's pictures were all taken at Ocean Pier, by the crates and the dolphin hoop, where there was no lighthouse
  (the game's only one stands on Sunny Beach). Now Ocean Pier has its own: a tall red-and-white striped lighthouse on
  the shore beside the crates, on a rocky base, with round windows, a balcony railing, a glowing lamp (tap it: its beam
  sweeps over the sea) and a red door that takes her into the lighthouse room (the stairs up to the great lamp). Coming
  out puts her back at the pier.
- Checked in an iPhone-sized browser (desktop, software rendering): it stands beside the crates (`screenshots/pier-lighthouse.jpg`),
  in and out work, no page errors. `insides.cjs` has two new checks.

## Checkpoint: build 153 — fly the Sunny Beach kite yourself (every activity hands-on)
- The kite used to fly up by itself when tapped. Now tapping it (or 🐾) gives her the kite string (a spool in her hand, a
  string up to the kite). RUNNING along the beach lifts it higher and higher (the further she runs, the higher: about 30 m
  to the top); standing still, it drifts down gently and never crashes. Running toward the town it climbs past three
  stars over the beach (low, middle, high): "Your kite touched all three stars!" Tap the kite again to put it back on its
  pole (walking far away does it too). Shared paint, no new shaders.
- New test `tests/beach-kite.cjs` (5 checks): passed with `&norender`. Backup: `backups/3D_build152_index.html`.

## Checkpoint: build 152 — the farm tractor is hands-on (every activity hands-on, district by district)
- The toy tractor used to drive across the field by itself when tapped. Now tapping it (or 🐾) puts her in the driver's seat:
  ◀ ▶ drive it along the field (wheels turn, puffs from the pipe, it turns round), and each of the four pumpkins she drives up
  to hops into the red trailer behind ("one! two! three!"); all four: "You harvested all the pumpkins!" JUMP hops off; the
  tractor goes back home and the pumpkins grow back. Batched in the shared paint (no new shaders).
- New test `tests/farm-tractor.cjs` (7 checks): passed drawn and with `&norender`. The smoke test's farm check still runs it.
- Backup: `backups/3D_build151_index.html`. **Full smoke test 345/345** (desktop, software rendering). Speed: nothing slower on
  the farm, the tractor's own spot included (`PERFORMANCE_LOG.md`).

## Checkpoint: build 151 — the Ocean Pier sailboat sails too (the family's report: "sailing on the boat still isn't working")
- The picture was at Ocean Pier: its blue sailboat only sailed a loop by itself when tapped. Now tapping it (or 🐾) puts her
  in a boat out on the open ocean, like the Sunny Beach boat, and 🏠 at Home Harbour brings her back to the pier where she
  set sail (`G.sail(from, backX)`; Sunny Beach still comes home to Sunny Beach).
- Verified (desktop, software rendering): `ocean.cjs` all passed, with two new checks (the pier boat sails, and home is the pier).
- **Full smoke test of builds 147–151: 345/345** (rerun; the first run had 344/345: one family friend's touch check at Sunny
  Beach missed once in the long run, and passed when checked on its own twice and in the rerun).

## Checkpoint: build 150 — the tunnel picture is clear (the family's picture from the iPhone)
- The picture of where a secret tunnel leads looked broken and speckled on the phone. It sat at the same depth as the round
  stone disc behind it (and the rock bulged to almost that depth at its bottom), so the two flickered through each other.
  Now a stone RING frames the picture (nothing behind it at that depth), and the picture sits well in front of the rock.
- **The lighthouse room's stairs had two gaps** (found by the new test): at the first landing the next flight began just past its
  edge, so turning there dropped her back onto the flight below; the second landing ended before the stair. Both now overlap.
- **"The lighthouse is still gone":** the picture was of Ocean Pier (the crates with the gem, the dolphin-show hoop), not
  Sunny Beach; the lighthouse is on Sunny Beach, the beach nearest home (checked there in an iPhone-sized browser).
- Verified (desktop, software rendering): `insides.cjs` 12/12 (drawn and with `&norender`), `multiverse.cjs` 65/65 (the brick
  house room and toy box), `hands-on.cjs` and `ocean.cjs` all passed on build 149; unit tests 142/142. Pictures checked:
  igloo, lighthouse lamp room, tunnel, brick-house room.

## Checkpoint: build 149 — real rooms inside (the family's request: "like walking into an actual house")
- **The igloo and the lighthouse** (new `src/rooms.js`): the door takes her INTO A ROOM of its own (no see-through bubble):
  walls, a floor and a ceiling all round, with a frame around the open front so nothing outside is ever seen. The camera
  (`G.roomCam`, in `main.js`) fits the room and follows her inside it.
  - Igloo: walls of ice blocks curving into the dome, ice windows, the round doorway, a crackling fire on a fur rug (🔥 warm up),
    hot cocoa on an ice table (☕), a baby penguin asleep in its snow bed (🐧 a sleepy peep), little lanterns.
  - Lighthouse: a tall tower room, red stripes, round windows on the sea; three flights of stairs back and forth (she just
    walks: each stair steps her up) to the lamp room, where she lights the great lamp and its beam sweeps round.
  - Walking out of the door, or 🐾 at the door, takes her back outside right at the door. Rooms are built the first time
    she goes in (batched, in the shared paint: no new shaders), on their own layer 'room', far from the world; hidden
    otherwise. Saving while inside saves her outside the door (also for the secret tunnel: it saved her at x -5000).
  - Outside, the old in-place inside parts are gone (lighter districts); the doors now register through the district,
    so they are removed with it (they were added again each time the district was rebuilt).
- **"The tunnel doesn't work"** (the family's picture): in the secret tunnel the camera stayed at the far end of the world
  (a white wall and rainbow posts) while she was in the tunnel. Now the camera follows her into the tunnel and stays with
  her all the way through. The test only checked where she was, not what the camera showed: it now checks the camera too.
- **Her brick house in the Giant Toy World:** going in, the camera steps into the house and frames the room (her own
  brick back wall and windows, the side walls, the roof as the ceiling, a frame around the front in her colour). It is
  furnished: bed, table and chairs with a cake, rug, lamp, bookshelf, a picture, and a toy box that pops its toys out (🧸).
- Tests: `tests/insides.cjs` rewritten for the rooms (the camera inside each room, climbing to the lamp, the fire, cocoa
  and penguin, out again); `tests/multiverse.cjs` checks the brick-house room camera and the toy box.

## Checkpoint: build 148 — the black square by the fishing stand (the family's picture from the iPhone)
- **Cause:** the fishing rod's reel (build 144) was given its material settings one level too deep, so its metalness was an
  object, not a number. On the phone that drew broken pixels, and the glow pass spread them into a big black square with a
  pale edge. Fixed at the reel. The toy-material maker now only takes a number for metalness, so this mistake cannot happen again.
  The glow and final picture passes also clamp every pixel to a safe range, so one bad pixel can never grow into a square.
  None of this changes the shader count or the work per frame.
- **"It doesn't let you cast, it just puts the rod back"** (the family's report). Two causes:
  - Pressing 🐾 a second time put the rod back.
  - The invisible water that catches the tap covered only the sea near the shore. A tap further out missed it, so she
    walked off and the rod went back on its stand.

  Now 🐾 casts while she holds the rod (and reels in a bite), and the whole sea out to the horizon catches the tap (the
  bobber still lands within reach). The same goes for snowballs: 🐾 again throws a ready snowball at the middle of the
  target. The hands-on test used to call the tap code directly, which is why it missed this. It now presses 🐾 and taps
  the real screen far out on the sea, like a finger.
- **The lighthouse** in the second picture is build 146 (the one on the iPhone now); build 147, waiting to be merged, draws it solid.
- Verified: unit tests 142/142; the page builds. Checks on the page itself follow after the full smoke test.

## Checkpoint: build 147 — fixes from the family's report on the iPhone (boat and lighthouse)
- **"You still can't sail on the boat":** the bell at the end of the pier (right on her path, and what 🐾 picked, being the
  nearest) still ran the old action: the empty boat sailed away by itself. Now the bell, the boat and 🐾 all put her in the
  boat and sail out onto the ocean (checked: tapping the bell → she is on the ocean).
- **"The lighthouse is gone":** since build 146 the tower was always drawn as see-through (for when she goes inside), even at
  full opacity; on some phones' lighter graphics settings that can make it vanish. Now it is drawn solid, and see-through
  only while she is inside (the igloo the same). Checked: no part of the tower is see-through outside; desktop, software
  rendering (the iPhone itself was not available here).

## Checkpoint: builds 144–146 — the family's requests: REALLY DO THINGS, GO INSIDE, SAIL THE OCEAN TO JUNGLE ISLAND
Tested together (one full smoke run for all three). Desktop, software rendering; not tried on the iPhone.
- **Build 144: hands-on activities (from the family's pictures).** `G.hold(obj)` (main.js) puts a tool in her hand, whichever
  friend she plays.
  - **Fishing (pier):** she takes the rod from its stand; taps the water where to cast (the bobber flies out on its line and
    lands there); waits; the bobber dips and splashes ("A bite!"); a quick tap reels it in and the catch flies into the
    bucket; too slow and the fish swims away. Walking off puts the rod back.
  - **Snowballs (Frosty Peaks):** she taps the snow pile and packs a snowball in her hand, then taps the target where to throw
    it; it flies there and leaves a splat; the middle is a BULLSEYE.
  - **No hovering animals:** the barn animals walk out of the barn on the ground (a waddle) and back in; the hen and the
    hollow-log critters stand on the ground (`groundToy`); the seal lies on its rock (it follows the rock's rounded top).
  - **The owl path:** big owl pictures on posts that light up one after another after the owl call (they were tiny).
  - **Birds really fly:** the seagulls and the boat's gull have wings that flap (bursts, then a glide), face the way they
    fly and bank into turns (`flyingBird`).
- **Build 145: SAIL THE OCEAN (`ocean.js`) TO JUNGLE ISLAND (`islands.js`, `jungle.js`).** Tap the beach boat and she sails
  out: ◀ ▶ steer, ▲ ▼ faster/slower, 🗺️ picture map (the boat sails there itself), dolphins, ⚓ lands, 🏠 Home Harbour back to
  the beach. Islands are places of the planets engine (built when she lands, freed when she sails away), with a dock and her
  boat instead of a rocket pad. Jungle Island: vine swings over a mud pit (JUMP as she swings forward), stepping stones
  across the river, walking THROUGH the waterfall into a hidden crystal cave with a treasure chest, treehouses with a rope
  ladder, a rope bridge and a zip line; pets Coco (monkey) and Rio (parrot).
- **Build 146: GO INSIDE, and REAL TUNNELS.** The lighthouse (a door; the front turns see-through; winding stairs to the lamp
  room) and the igloo (a fire, a rug, cocoa, a sleeping baby penguin). The secret tunnels: the mouth shows a picture of where
  it leads (no black hole); she walks through a lamp-lit tunnel (cut open toward us) and comes out at the far end.
- **What the tests found and fixed:** the island signs used a helper that did not exist in the island's areas, so two areas
  did not build; the first BULLSEYE was hidden by the "discovered" note; the rope bridge's rising planks dropped her (now she
  steps up) and a 1.25 m gap before the second treehouse (now the planks reach both decks); the snowball target emoji 🎯, the
  bite ❗ and the lighthouse 🗼 had no 3D toy model (the toy-model rule): 🌟, 🐟 and 💡 instead.
- **Faster testing, the same checks:** `?norender` (tests only), `tests/perf/compare.cjs` (automatic extra rounds), notes in
  CLAUDE.md.
- Tests: `hands-on.cjs` 14/14, `ocean.cjs` 15/15, `insides.cjs` 9/9 (all passed), unit tests 142/142; **full smoke test 345/345** (the build-146 page; desktop, software rendering).

## Checkpoint: build 143 — EVERY FRIEND ON THE START SCREEN (family request) and the SKY KINGDOM'S RAINBOW KITE
- **The family asked for every character to be choosable from the start**, not just four. The start screen now shows all
  twelve (Pip, Zuzu, Jelly, Sprout, Puffle, Luna, Bloop, Zip, Glimmer, Pompom, Bibble, Cosmo) in two rows of picture
  buttons with their names; a tap picks one (saved). The eight newer friends' pictures were only drawn when the dress-up
  panel opened: on the very first start they are now drawn one per frame while the start screen shows (about 30 s on this
  slow desktop test machine; the names show at once), then saved, so every later start shows all twelve at once. The four
  quick buttons at the top stay; 👗 has everyone too.
- **The rainbow kite** (Sky Kingdom, cloud path x 41; ATTRACTIONS row 5): tap it and she rides it on its string: ◀ ▶ swing her
  across the sky in a big arc, ▲ lets the string out (higher and wider), ▼ pulls it in; six stars to catch; JUMP lets go
  and she floats gently down onto the clouds. Its first test found the page did not load (three parts positioned with
  `Object.assign`, which three.js does not allow): fixed. Pictures showed a one-colour sail and a kite resting too high to
  see: now rainbow stripes, resting low over its post.
- Tests: the new `tests/sky-kite.cjs` (5 checks) all pass; the start screen checked in the browser (12 pictures, a pick is
  kept after a reload, no errors); unit tests 142/142; **full smoke test 345/345**. `tests/android-rendering.cjs` fails before
  and after this build: it looks for `function renderPortraits() {` in the source, renamed in build 101 (NEXT_TASKS).
  Desktop, software rendering; not tried on the iPhone.

## Checkpoint: build 142 — Lab Gardens: RIDE THE ROCKET (ATTRACTIONS row 5)
Lab Gardens is full (activities every few metres), so instead of a new ride squeezed in, its big rocket (x 730: until now it
only flew up empty when you pressed the button) became a ride with real controls. Tap the rocket and she climbs on (she stands
at its front, easy to see). **Each JUMP pumps it** (up to three; the more pumps, the higher: about 8.5, 13.5 or 18.5 m); **▲
launches** (or it launches by itself a moment after the last pump). Up it goes past three stars; at the top **the parachute
opens** and she **steers it down with ◀ ▶** to two more stars, landing softly; the rocket glides back onto its pad. JUMP on
the parachute hops off (she floats down gently). The pink button still launches the rocket empty, as before.
- The first test found the two side stars too far apart for anyone to catch both (the parachute fell past the second one):
  the parachute now sinks more slowly (1.6 m/s) and steers a little faster, and the stars are closer (726, 11 m and 733, 6 m).
- Tests: the new `tests/lab-rocket.cjs` (7 checks) all pass. The first full smoke run was 344/345: Rosa the Singer (Art Plaza,
  not changed in this build) got her first hello from 🐾 instead of her song, because the touch before it had not registered in time;
  `craft-friends.cjs` alone then passed with no failures, and **the full smoke test run again: 345/345**. Desktop, software
  rendering; not tried on the iPhone.

## Checkpoint: build 141 — Art Plaza's PAINT-POT BALLOON (ATTRACTIONS row 5)
The audit (build 118) listed Art Plaza next for a ride. Between the sticker wall and the spin art (x 813) stands a striped hot-air
balloon with a paint-pot basket. Tap it and it floats her up over the plaza and drifts along to the far end (x 899), where
it comes down softly. **▲ climbs, ▼ sinks** (3 to 11 m), JUMP hops off (she floats down gently). Six paint drops float at
different heights (5.5 to 10 m); each one she catches sings a note, and catching all six **paints a big rainbow across the
sky** (it stays). She rides at the front of the basket, so she is easy to see. One mesh for the balloon, one per paint
drop, one for the rainbow (hidden until painted). `tests/activity-spots.json` has its 🐾 spot (813).
- Tests: the new `tests/art-balloon.cjs` (7 checks: ride, lift-off, ▲ ▼, steering to all six drops, the soft landing, the
  rainbow, JUMP and floating down) all pass (twice); unit tests 142/142; **full smoke test 345/345**. Desktop, software
  rendering; not tried on the iPhone.

## Checkpoint: build 140 — speed: character parts baked together
The first step of NEXT_TASKS "SPEED: her own character". Parts of a character that never move apart are now baked into one
geometry (`baked()` in `characters.js`): one draw call instead of several, the same look.
- Her bunny (`creatures.js`): the two gold goggle rings in one mesh, the two lenses in another (4 → 2).
- The friend characters (`characters.js`): Pip's goggles (two rings and the bridge in one mesh, the two lenses in another: 5 → 2), each
  side's two wing pieces in one mesh (4 → 2), and every eye's two small sparkles in one mesh (2 → 1 per eye).
- A first try made the mirrored wing look darker (baking a mirrored piece turns its front side inward): mirrored pieces now
  keep their winding, and the close-up pictures of build 139 and 140 match.
- What still costs the most in her character (eyes: 6–7 parts each, the mouth, the tail puffs) moves on its own (blinking,
  glancing, swaying), so it cannot simply be baked; NEXT_TASKS keeps the idea of fewer, shared parts for later.
- Tests: unit tests 142/142, `dressup.cjs` all passed, **full smoke test 345/345**. Desktop, software rendering; not tried on the iPhone.

## Checkpoint: build 139 — the giant toy balls no longer block her way (family report)
The family reported that in the Giant Toy Universe the giant bouncy balls blocked her path, so she could not walk on. Since
build 135 the balls were solid (she bumped into them and had to jump on top): too hard for a 5-year-old. Now walking into a
ball **hops her up onto it by herself**, like a low step (a new `hopMax` on a solid, in `main.js`; the toy balls use 5 m),
and the ball's bounce carries her on to the next one and past the line. The balls are still solid: she never walks through
one. Walking back with ◀ works the same way.
- Tests: `multiverse.cjs`: the old check "a giant ball stops her" is replaced by "walking into the giant balls never stops her:
  she hops up onto them (never through them) and gets past the last one", plus the same walking back. The ball-to-ball check
  now clears the hop left over from the walk before it (it had pushed her off the first ball).
- **Her brick house moved** (the family: half of it was hidden behind the last giant ball): the house now stands at +92 with
  its builder (the 🧱 brick pile) at +90, in the open; the wind-up key and the clockwork parade took its old place (+75, +78.5).
  Her saved house is kept (only its place changed).
- Tests: `multiverse.cjs` 64/64; unit tests 142/142; **full smoke test 345/345**. Desktop, software rendering; not tried on the iPhone.

## Checkpoint: build 138 — speed: the rocky planets' rocks, and what the Sky Playground really costs
From the ATTRACTIONS checklist (row 2: the Jupiter Sky Playground; row 4: the Mercury funhouse, both marked slower). A new
probe (`/tmp` helper, like `pplanet.cjs`) lists every mesh drawn in view, with its triangles and material.
- **Found on every rocky planet** (Mercury, Venus, Mars, the Moon, Pluto and the other non-gas places): each area's 9 soft craters and 8
  scattered rocks were 17 separate meshes, **each with its own new material**. They are now one batched mesh per area with the
  shared rough paint material (`space.js`, `buildArea`), on a lighter sphere (252 triangles instead of 720; they are low and
  flattened, so they look the same). A first try kept the 720-triangle sphere: 4–6 fewer draw calls, but +8–20k triangles in
  view (one batch is drawn whole, single rocks were skipped off-screen) and mixed frame times; the lighter sphere fixed it.
- **Mercury funhouse, the light game:** its four lamp cords were four meshes; now one.
- **Jupiter Sky Playground:** in view at +150 to +205 it adds only 9–14 of the 72–78 draw calls, most of them tap targets
  (earlier builds found merging those saves 1–3). The biggest cost in every view is **her own character, about 33 draw calls**
  (its parts are separate meshes): the most useful speed task for the whole game, now in NEXT_TASKS.
- Measured (PERFORMANCE_LOG): 4–6 fewer draw calls on Mercury and Mars, frame times the same or faster.
- Tests: `mercury-funhouse.cjs`, `mercury-maze.cjs` pass; unit tests 142/142; **full smoke test 345/345**. Desktop, software
  rendering; not tried on the iPhone.

## Checkpoint: build 137 — THE WACKY GRAVITY WORLD (the fifth dimension)
A fifth 🌀 wormhole (purple, teal and orange) leads to **the Wacky Gravity World** (`src/wacky.js`), where gravity changes from
place to place. One small new rule in `main.js`: `G.gravScale` (how strong gravity is here), next to build 131's `G.gravSign`
(which way it pulls). Each zone shows its colour (blue = floaty, purple = up, orange = flip), and the voice says what it does
the first time. Leaving the world puts gravity back to normal (`gravSign`, `gravScale`, `flipK`, `camLift`).
- **Moon-bounce meadow:** gravity almost gone (0.22): one jump goes about 7.6 m up, across bobbing floating rocks to a star.
- **The anti-gravity lift:** a purple column floats her up to a sky platform (12 m) and stops pushing once she is up (the first
  test found she bobbed in the column forever: fixed); a slide back down.
- **The flip corridor:** orange stripes flip gravity, so she falls up and walks on the ceiling head down; the next one flips her back.
- **The gravity wheel:** a giant ring she rides all the way round, upside down at the top.
- **The floating obstacle course** (low gravity, platforms that move sideways and up and down, carrying her) and **the gravity
  well**, a swirly pad that launches her about 18 m up in floaty gravity (four stars on the way).
- Creatures: the Zoomers; pets **Zoom** (a spring bug) and **Floaty** (a fox who floats).
- **Wormhole arrival:** the world now starts building under the warp swirl, and the swirl stays until the frames settle
  (0.9–4 s; never more than 8 s waiting for the build). Measured: the frames under the swirl stay light, but the biggest seen
  frame (about 5 s later, when she steps out of the rocket) is unchanged: see PERFORMANCE_LOG and NEXT_TASKS.
- Tests: `multiverse.cjs` 63/63 (11 new wacky checks), unit tests 142/142, **full smoke test 345/345**. Desktop, software rendering; not tried on the iPhone.

## Checkpoint: build 136 — THE SQUISHY JELLY WORLD (the fourth dimension)
A fourth 🌀 wormhole (pink, orange and green) leads to **the Squishy Jelly World** (`src/jelly.js`): a candy floor with jam
swirls and sugar sparkles, jelly-bean trees, and everything made of shiny jelly that SQUISHES and WOBBLES when she lands on it
(each piece squashes and jiggles back: a cheap scale wobble, no soft-body physics; one shared material per colour).
- **Jelly hills** to bounce across; a **giant jelly cube** that wobbles and giggles when tapped.
- **The wobbly bridge** over a jam river: each piece sags under her and jiggles, carrying her with it.
- **The jelly tower** to climb (stacked jellies) and **the jelly slide** down. The test found two problems, both fixed: at a
  slow frame rate a step could be skipped (the steps now touch and each can lift her two steps), and the slide started past the
  end of the top step, so walking on dropped her off the tower (now the slide starts on the top step itself).
- **The giant jelly trampoline park** (each bouncier than the last, stars higher and higher) and **the squishy jelly house** to
  walk into (a jelly sofa and a jelly bed; they only catch her while she is inside).
- Creatures: the Wobblers; pets **Gummy** (a gummy bear) and **Wiggle** (a jelly blob).
- Tests: `multiverse.cjs` 52/52 (10 new jelly checks).
- The first full smoke run (344/345) caught **Beepo the robot** (it rolls about) wandering close enough to the green scribble
  friend in Lab Gardens that the 🐾 picked Beepo: the 5 m rule did not allow for friends that wander. Now every new friend
  stands **5 m plus how far it wanders** from every older one (all three friend tests check it); 12 friends moved a little
  (Beepo, the rescue pups and the pig family along the farm, Waffles, Twinkle, Rosa). **Full smoke test after the fix: 345/345** (desktop, software rendering).

## Checkpoint: build 135 — the family's requests: fly up and down, toy fixes, the bubble house, the castle inside, HER OWN BRICK HOUSE
- **Open space: ⏫ ⏬** (hold to fly up or down; shown while flying). The wormholes float above and below the planets, so
  without these only the map could reach them.
- **Toy Universe:** the giant balls are **solid** (she bumps into them and jumps on top; before, she walked through them); the
  **wind-up train's engine and wagons are separate cars**, each sitting on the track and tilting with it, so the train climbs
  over the block bridge (before, it was one stiff piece that stayed straight).
- **Dawson's own brick house** (`src/lego.js`): tap the pile of giant bricks → the building screen: a 12 × 7 grid (the front of
  her house), 6 brick colours, a 🪟 window, the 🚪 door (she puts it on herself, along the bottom) and a 🧽 eraser. ✅ and the
  house stands in the world, built from her design: front wall, back wall (her own pattern, seen from inside), side walls in her
  favourite colour, a roof. With a door, 🚪 takes her inside (the front wall turns see-through, like a dollhouse) and out again.
  The design is kept on the device. Each wall is one instanced mesh.
- **The upside-down castle can be entered**: walking along the sky land into it she steps inside, upside down; the front is open
  like a dollhouse; for her the rooms stand the right way up (a throne, a long table, a chandelier); she hops up to a shelf
  with a treasure chest and a star.
- **Bubble Universe:** bubbles are **more visible** (a stronger, bluer film and a bright shine spot on each) and **the Big Bubble
  House**: a giant see-through bubble to walk into, three floors joined by stairs (a bouncy sofa, a bubble lamp, a fishbowl
  bubble, a bubble bed to bounce on), a lookout with a telescope and a star, and a slide out.
- Tests: `multiverse.cjs` 42/42 (new: ⏫ lifts the rocket; a ball stops her; the cars tilt on the bridge; she climbs the bubble
  house floor by floor; she walks into the castle and hops to its shelf; she builds her house by tapping the real building
  screen, goes in through her door and comes back out).
- **Build 135b** (the bubble speed fix, PR #117): `multiverse.cjs` 42/42 and **full smoke test 345/345** (desktop, software rendering).

## Checkpoint: build 134 — FRIENDS' ROCKETS IN OPEN SPACE REALLY SHOW (family report)
The family saw that in Play Together, friends in open space could not see each other's rockets. Cause: build 127 sent the
rocket in a new player field, `dk`; the family's Firebase database only accepts it after the rules are published again, and
until then the game (on purpose, so nothing else breaks) leaves it out — so the rocket never arrived. The test relay accepts
any field, so the tests could not see it. Fix: the rocket now rides in the pets text (`~x,y,z,turn`, under 60 letters), a field
every version of the rules accepts; receivers read it from there (or from `dk`). No rules change needed. Pets are not sent
while in open space (they wait in the rocket there anyway).
- `space-together.cjs` 7/7, with a new check that from open space only the fields of the older rules are sent (it would
  have failed on builds 127–133).

## Checkpoint: build 133 — THE BUBBLE UNIVERSE (the third dimension)
A third 🌀 wormhole (soft white, blue and pink) leads to **the Bubble Universe** (`src/bubble.js`): foam hills, giant bubbles
resting on the foam and drifting up through a pastel sky, and a very light, floaty pull (3.2 m/s², made-up).
- **Ride INSIDE a giant bubble**: tap the bubble blower; the arrows steer the bubble (it drifts gently up by itself), JUMP pops
  it and she floats softly down. Stars hang high up where only a bubble can reach.
- **Bubble trampolines** (they squish), **bubble houses** on giant bubbles that bob up and down — their floors really move and
  carry her — up to a cloud with a star, and **the bubble slide** (a soapy see-through tube) all the way down.
- **The bubble bus**: a giant bubble that floats her over three floating islands to the far stop.
- **The bubble pop garden**: walk into the little bubbles to pop them, each with its own note. The test found that at a slow
  frame rate a fast step skipped bubbles, and half of them were too high to reach: they are lower now and the touch is
  checked along the whole step (so a slow phone never misses one).
- One see-through material for every bubble; the still ones are batched. Creatures: the Bloopers; pets **Glub** (a fish in its
  own bubble) and **Foamy** (a soap-foam puppy).
- Tests: `multiverse.cjs` 33/33 (10 new bubble checks, with the real arrow keys and JUMP). **Full smoke test: 345/345** (desktop, software rendering).

## Checkpoint: build 132 — THE GIANT TOY UNIVERSE (the second dimension)
A second 🌀 wormhole (yellow, red and blue) leads to **the Giant Toy Universe** (`src/toy.js`): she is the size of a toy mouse,
the ground is a huge play mat, crayons stand like trees, a giant teddy and a toy house stand far away. It is one more entry in
`dimensions.js` (its own look, a bouncy 7 m/s² pull, the Tinkers) — the registry made this a plug-in.
- **Giant block towers**: each block is a real step, so she climbs them by walking, to a lookout with a star.
- **Giant bouncy balls**: land on one and it bounces her to the next (each a different note); the push is aimed at the
  next ball's middle (the first version fell short between the 2nd and 3rd: the test caught it).
- **The giant wind-up key**: tap it and a clockwork parade (duck, drum, mouse) marches across the mat.
- **The wind-up toy train she DRIVES**: ▶ faster, ◀ slower and backwards, over a block bridge, collecting stars.
- **The block mountain** to climb, with **the giant toy slide** all the way down; **the wooden toy coaster**; **the spinning top**;
  **the jack-in-the-box** that bounces her up to a shelf of giant toys.
- Pets: **Clicky** (a wind-up mouse with its key) and **Blocky** (a puppy made of toy blocks).
- Tests: `multiverse.cjs` 23/23 (the Upside-Down World's 14 and 9 for the toys, using real held arrow keys for climbing and driving). **Full smoke test: 345/345** (desktop, software rendering).

## Checkpoint: build 131 — THE MULTIVERSE BEGINS: WORMHOLES and THE UPSIDE-DOWN WORLD
The family's big request: wormholes in open space that lead to wild other dimensions. Phases 1 and 2 are done:
- **The dimension registry** (`src/dimensions.js`): each dimension is one entry (its look, gravity, wormhole place and colours,
  creatures) + its areas module (PLANET_EXTRA) + its landing ground (space.js). It streams like a planet: only one dimension
  is in memory, each area is built when she walks near it, all of it is freed when she flies away. Dimensions are not in the
  rocket menu (still 12 pictures); they are reached through wormholes.
- **Wormholes** (deepspace.js): a giant soft spiral (one small shader: no flashing, it never draws the other world), a
  glowing rim, a halo and a ring of sparks. A 🌀 picture on the 🗺️ map; the autopilot glides right in; flying into it starts a
  warp swirl over the screen, and she arrives. Home: the rocket menu, as from any planet.
- **The Upside-Down World** (`src/upside.js`, 330 m): over the meadow hangs a whole land upside down, 10.5 m up: grass, trees,
  houses, hills and mountains hanging down, a river flowing along the sky, a waterfall that falls UP.
  - **Gravity really flips** (main.js): `G.gravSign` turns gravity UP; `ceil` surfaces are landed on from below; jumps and
    small steps work mirrored; her figure turns over; no ground shadow; the camera stays upright and eases lower. Glowing ⬆️
    arrows make her fall up, ⬇️ arrows float her gently down. Help: a soft speed limit, never lost off the ends, the voice explains.
  - **Upside-Down Town** (hanging houses with porch ledges and stars), **the Hanging Castle** (towers point down: hop down
    four ledges to the star at the tip), **two-way islands** (stand on top or underneath; a bouncy pad below),
    **the Gravity Slide** (from the sky land to the meadow, turning her the right way up), **the Flip Coaster** (it loops up
    onto the sky land and races along it upside down), **the Sky Playground** (bouncy clouds: bounce down, fall back up).
  - Creatures: **Flipsies**; pets **Topsy** (an upside-down bunny) and **Dropsy** (a jelly drop that drips up).
- Picture check: the sky land was too high to see from the meadow (15 m): lowered to 10.5 m, everything scaled with it; the
  thick front edge that covered the view from up there became a thin grassy rim.
- Tests: `multiverse.cjs` 14/14; **full smoke test: 345/345** (its planet checks now visit the Upside-Down World too: aliens,
  activities, a 330 m place, only it kept in memory). Desktop, software rendering.

## Checkpoint: build 130 — DAWSON AND HER FAMILY
From the family's pictures (the photographs are not in the game; only colours, hair, glasses and clothes), built as round toys
like the story friends (`src/family.js`; the person builder gained glasses, beards, long, short and combed hair, a coloring
book and two little hero toys). They live together on the Adventure Trail, just past the zip line, and greet her by name:
- **Dawson** (ponytail, black long-sleeve top, red leggings, a hero toy in each hand), **Mom** (long dark hair, clear glasses,
  maroon plaid flannel over a black top, grey joggers, a coloring book), **Dad** (strawberry-blond hair, big beard, maroon
  T-shirt, grey sweatpants), **Aunt Ayla** (golden hair, lilac dress, mint cardigan), **Gigi** (short dark hair, blue T-shirt,
  long cream skirt), **Grandpa** (combed dark hair, black glasses, beard, navy jacket over a light blue shirt, jeans) and
  **Buck the Dog** (tan and black, floppy ears, a pink bandana).
- Each one speaks to Dawson ("Hi Dawson! It is Dad! I love you so much!") and plays when tapped (hug, twirl, sparkle, bounce).
- Placed clear of the trail's activity spots (read from the running game; `tests/activity-spots.json` now also lists the
  trail, the woods and the pier) and of every older friend; Grandpa was moved off the zip-line pole after a picture check.
- Tests: `family.test.mjs` 4/4; all 142 unit tests pass. **Full smoke test: 345/345** (desktop, software rendering).

## Checkpoint: build 129 — THIRTY MORE STORY FRIENDS (the family's second set of pictures)
Again original friends in the spirit of the shows in the pictures (the real characters belong to other companies), built
as round toys in the creature batch (`src/story-friends-2.js`, sharing build 128's parts):
- **Toy Town:** four fuzzy neighbourhood monsters (Fuzzle, Bopsy, tall Ziggy with antennae, Plum with a flower), and a toy
  clinic: Doctor Daisy in her white coat with Ellie the plush elephant (nurse cap), Rexy the plush dino and Tilly the plush giraffe.
- **Happy Farm:** a rescue pup team with helmets, hats, goggles and vests (Sparky the fire pup, Digger the builder, Zoom the
  pilot, Medic Mo, Splash the water pup), and a pig family (Papa with glasses, Mama, Poppy with a bow, baby Pip).
- **Sunny Seaside:** sea explorers in sailor hats (Captain Wally the walrus, Pip the otter, Shelly the turtle) and seaside
  friends (Twinkle the starfish, Pinchy the crab, Ollie the octopus in a sunhat, Shimmer the snail).
- **Lab Gardens:** Beepo, a little robot on one wheel with a screen face. **Balloon Hills:** five fluffy rainbow bunnies.
- 1,000–3,000 triangles each, one mesh, the shared creature material. Rescue pups use new hat and vest options of the puppy builder.
- Tests: `story-friends-2.test.mjs` 3/3 (it found Papa and Mama Pig on top of the purple bee friend and Beepo next to the green
  scribble friend: moved); all 136 unit tests pass; a picture tour of every home found Ollie inside the lighthouse (moved).
  The first smoke run failed the big-eared seaside friend's PAW check: the PAW button picks the nearest friend, and Ollie
  stood 4 m away. Every story friend (both batches) now stands at least 5 m from every older resident, and both tests
  check it (moved: Ollie, Twinkle, Pinchy, Shimmer, and from build 128 Princess Crystal, Snowball Buddy, Waffles and Pepper).
  The next smoke run failed the farm and Balloon Hills activity checks: some friends stood exactly on an activity's 🐾 spot
  (Sparky on the carrots, Zoom on the apples, Papa Pig on the ducks, Rose on the wind chimes), so the 🐾 picked the friend.
  Every activity spot was read from the running game (`tests/activity-spots.json`) and every story friend now stands at
  least 2.5 m from one (26 small moves); both friend tests check it. **Full smoke test after the fix: 345/345** (desktop, software rendering).

## Checkpoint: build 128 — EIGHTEEN NEW STORY FRIENDS; build 127 (open space together) included
The family sent pictures of characters Dawson loves from films and shows. Those belong to other companies, so (with the
family's OK) these are **original friends in the same spirit**, built as round toys like the drawing friends (`src/story-friends.js`):
- **Art Plaza, a pop-star trio:** Juno (purple braid, yellow jacket, microphone), Rosa (long pink ponytail) and Mina (dark buns).
- **Toy Town:** Grinny the Stripy Cat, a big blue-violet cat with a wide happy grin and a tiny top hat; Fluffy the pink poodle and Waffles the pug.
- **Frosty Peaks, a snow family:** Princess Crystal (ice-blue gown, snowflake wand), Snowball Buddy (a classic snowman with a
  scarf and bobble hat), Pinecone the Reindeer, Rowan the Mountain Guide and Blizzard the Husky.
- **Happy Farm and Balloon Hills, more puppies:** Skipper (blue), Ginger (red), Dotty (spots), Noodle (long), Patch (sheep pup), Sunny (golden) and Pepper (beagle).
- Each says hello when she comes near and plays when tapped (sing, twirl, bounce, sparkle, hug). One painted solid each
  (2,300–3,500 triangles, the same shared material: no new shader), streamed with its district like the drawing friends.
- Tests: `story-friends.test.mjs` 3/3 (all registered, finite, on the ground, under 3,600 triangles, one home each, apart);
  all 133 unit tests pass; a picture tour of every home (moved: the princess stood behind the big ice block, the cat by the crates).
  The first full smoke run (344/345) caught the princess standing on the family's snow sculpture friend, so its tap check
  failed; she and two singers (next to the orange scribble friend) were moved, and the unit test now checks every new home
  against every resident who already lived there (≥ 2.5 m). **Full smoke test after the move: 345/345** (desktop, software rendering).

### Build 127 — OPEN SPACE TOGETHER (friends' rockets and spacewalks) and pets on spacewalks
- **Play Together in open space:** friends in one room who fly up into 🌌 see each other's **rockets** out there (gliding
  smoothly between updates), and a friend on a spacewalk floats beside their rocket as themselves; back in the rocket, only
  the rocket shows. Friends are shown within 300 m in space (80 m along the path on the ground, as before).
- **How it is sent:** the rocket goes as one short text `dk` ("x,y,z,turn"), checked on arrival to be exactly four numbers;
  while out there, her own place is sent as a half-size offset from her rocket, so every number stays inside the database's
  limits (the tether keeps a spacewalker within 110 m). `firebase-rules.json` adds `dk` (text under 60 letters; the family
  must publish the rules once more, MULTIPLAYER.md). With older rules a phone in space simply drops `dk` and is not seen
  until it lands; nothing else changes.
- **Pets:** her chosen friend floats along on spacewalks in its own little bubble, never far away (the voice says so once),
  and waits in the rocket otherwise.
- Tests (desktop, software rendering): `space-together` 6/6 (two browsers, test relay with 120 ms delay), `open-space`
  24/24 (+ the pet check), Firebase rules emulator test adds two `dk` cases (not run here: no emulator).

## Checkpoint: build 126 — OPEN SPACE (fly the rocket, spacewalks, Star Station) and THE SUN; build 125's fixes included
The family's big request: make space itself a place to explore, let her get out of the rocket and float about, and make the Sun a destination with huge attractions. This build does the first verified phases of it.
- **🌌 Open space** (new `src/deepspace.js`): the first picture in the rocket menu. After blast-off she flies the rocket herself in a 3D solar system: ◀ ▶ steer, ▲ faster, ▼ slower (arcade flight, never stuck: a soft push keeps her out of planets, and the edge of the solar system turns her back). The **picture map** (🗺️) lists every planet, the Moon, Pluto, the Sun, Star Station, the hoop trail, the comet and the asteroid belt; tapping one starts the **autopilot**, which flies faster the farther the goal is (seconds, never minutes) and slows down on arrival; touching the arrows takes over again. Close to a planet, **🛬 lands** on it (the normal landing on its pad); from any planet's rocket, 🌌 goes back up, starting beside that planet.
- **Spacewalks:** 🧑‍🚀 lets her out in a **bubble helmet with a little jetpack**. The arrows float her about (relative to the camera, which stays close behind her), JUMP floats up, ⬇️ floats down; she slows down by herself (automatic stabilising) and turns to face where she drifts. A kind invisible tether: far from the rocket she drifts back toward it, and very far away she is brought back. 🚀 takes her back inside in one tap. No fuel, no air, nothing to lose.
- **Things to find:** **Star Station** near Earth (a big ring station with windows, solar panels and a glowing docking bay; 🛰️ docks and lets her out to collect 12 floating stars), **star jellies** (clearly made-up friendly space creatures that drift over when she floats near), the **hoop trail** near Mars (8 giant glowing hoops to fly through), a **comet** going round the Sun with its tail always pointing away from the Sun (and a spoken fact), and the **asteroid belt**, where sparkly **space crystals** float among the rocks to collect.
- **How it stays light:** a scaled solar system (hundreds of metres, not millions of km). The camera keeps its 600 m far plane: anything farther than 430 m is drawn pulled in to 430 m and shrunk in proportion, so it looks the same size (the skybox trick) and no huge distances reach the depth buffer. The asteroid belt is 32 sectors and only those near her are built (one painted mesh each, at most one new sector a frame). Everything out there is built in small slices during the blast-off and freed when she lands; the planet pictures are small canvas paintings made once.
- **☀️ The Sun** (new destination; `src/sun.js` and space.js): really a ball of super hot gas, so (clearly made-up, and the voice says so) magic golden platforms float above it, with a light floaty pull. Below: the slowly boiling surface (one small animated shader, soft and not too bright), giant pulsing prominences, rising embers, and the **Sunnies** (sunglasses!). Area 2: the **Sunspot Bounce Park** (six sunspot trampolines climbing up and down on golden pillars, floating discs, a secret super-bounce cloud with a hidden star, a twisty slide) and the **Solar Flare Coaster** (lift hill to 17 m, a big drop, a loop through a glowing flare arch, a camel hill; the car follows her round). Area 3: the **Solar Flare Launch Tower** (26 m: gentle mode with ▲ ▼, or the red button for BLAST mode), **Solar Wind Surfing** (a hoverboard on two glowing wind streams; ▲ ▼ switch streams; they split apart and join again; stars and rings), and the **Solar Light Lab** (a prism that makes a rainbow, a lamp that makes shadows long or short, a solar panel that spins a fan, ice that melts in the sunlight). All spoken, all pictures.
- **More of the family's pictures (planets):** the Moon's grey steps and its two crater blocks, the Mars canyon steps and mesa, and Pluto's inflatable pillars stand just behind her path now (she steps back onto them); Pluto's big trampoline stands back so its front roll no longer hides her feet; the Uranus Ice Palace balcony pillars stand back out of her path; the Uranus rink's top rail goes round the back only (the full loop crossed her path twice at knee height) and no fence post stands in her path.
- Fixed while testing: a landing from open space used the normal arrival code, which needs the rocket she left in; that rocket's place is freed while she is far away, so the landing failed. Open space now has its own landing. A tap on a map picture can never also press a button underneath.
- Tests (desktop, software rendering): `open-space` 23/23, `sun` 17/17; smoke: the rocket menu now has 12 pictures (+ 🌌 and the Sun). **Full smoke test: 345/345** (desktop, software rendering; it includes build 125's changes, so build 125 is shipped inside 126). Speed: see PERFORMANCE_LOG. Nothing here has been tried on an iPhone yet.

## Checkpoint: build 125 — fixes from the family's sixteen pictures
- **Barn:** the little door picture that floated high on the wall is gone; the barn has a real hayloft door with a white cross. Each door's white rail now slides with its door, so the animal that comes out never stands behind a rail left floating in the doorway. PAW still opens the barn.
- **Sled run (Frosty Peaks) and hill slide (Balloon Hills):** she used to slide down through empty air. Each now has a real chute along its path (a U-shaped trough with thickness, its floor exactly under her feet), on posts down to the ground: icy blue on the snow, pink on the hill.
- **Boats:** both boats sat on plain rounded boxes ("a slab on the water"); they have real hulls now (a curved, raised bow and a sloped stern) with a white rim.
- **Haystack:** the straw top hung off the side of the bales like a flat floating disc; it is a straw mound sitting on the top bale.
- **Playhouse:** the twisty tube slide came out through the brown toy chest; the chest stands beside the exit now. The little stage and the toy shelf stood over the Splash Pool; the stage is narrower and fits in the corner beside the pool, and the shelf is along the back wall past it.
- **Under the playhouse:** the pink heart sign that floated above the pet-maker's glass dome stands on a gold stalk on the dome; the machine's lever box stood inside the ring of stars and is moved just outside it (the smoke test's two lever taps follow it).
- **Lab Gardens:** trees grew through the greenhouse domes; no tree is planted inside a greenhouse now.
- **Moon (the family: "the character walks through the roller coaster platform"):** the station platform is solid underfoot; she steps up onto it.
- Checked on desktop: the shadow screen shows a dark shadow (the family's picture showed a colour turtle, from before build 123's fix). The fountain basin in one picture is not in the current game (the pictures were taken on an older version).

## Checkpoint: build 124 — drawing friends as round 3D toys, a walk-in Ferris wheel, no walking through steps
- The family asked for the drawing friends added by the other tool (builds 120–122) to be "actual 3D good characters". Twenty of them were flat paper cut-outs or balls with stick arms and line eyes; they are rebuilt as plush toys, keeping each drawing's own outline, colours, faces, ears, feet, names, homes, voices and play actions.
- **New `src/plush.js`:** `puff` turns a drawing's outline into a round pillowy body with exactly that silhouette (thin parts stay thin from the side) and a lighter tummy; `eye` makes shiny 3D eyes (white, big pupil, two sparkles, optional soft lid); `limb` makes chunky tapered arms, legs, ears and antennae with round mitten hands or bobbles; `boot`, `drawOn` (a smile or brow drawn on the round surface) and `blush`.
- **The nine doodle friends** (both pairs of twins, the pink bean, blue square, spiral eyes, orange big head, orange leaf): soft bodies in the drawing's crayon colour with a darker stitched seam, shiny eyes (the spiral eyes keep their spirals on white eye balls; the big orange friend's sleepy dashes became eyes with soft lids), chunky arms and legs with boots, floppy plush ears, loop feet and the sled as round runners, the frowns kept.
- **Keepsake friends** (green tuft, tall blue, big ears, flower): shiny eyes, chunky limbs, the flower's striped pot and the big-eared friend's bent ear are round instead of flat slabs; the tall friend is a light blue toy. **Marker friends** (blue, waving, long legs, teal, scribble): chunky arms, legs and antennae; the blue friend has shiny navy eyes. **Orange and green scribble friends:** shiny eyes inside the drawn loops, chunky legs with boots, bobble antennae, a tinted body.
- Still one painted mesh per creature with the shared material: no new draw calls and no new shader. Shapes went from 1,170–2,520 to 1,430–3,800 triangles (trimmed after the first version measured up to 5,240).
- **Ferris wheel (the family asked: she should really get into each car):** the cars are open now (floor, back wall, side windows, a low front rail, corner posts, roof) and big enough for her to stand in; the wheel stands a metre higher so the bottom car reaches the ground. Pressing the wheel turns the nearest car down to the ground and stops; she walks over and hops in, rides all the way round, and the wheel stops again for her to hop out. JUMP near the ground steps out; higher up the wheel hurries her car down (it used to drop her from the sky). The cars hang in front of the rim on a pin, never through it.
- **Things she walked through (the family: "solid appearing objects that the character walks through"):** a new desktop scan casts rays across her path every half metre along all of Earth. Every climbing set stood half in her path: the Balloon Hills wooden steps, the Frosty Peaks ice steps, the farm hay bales, the pier crates, the trail's climbing rocks and the Toy Town giant blocks. They stand just behind her path now (she walks in front of them) and she steps back onto them as she climbs (platform depth), with the telescope, slide mat, sled and paper plane moved with them. Five push buttons (rocket, fountains, light mixing, block tower) moved back too. The other hits were intentional (gems she collects, the ball pit she falls into, stepping stumps).
- **Floating activities removed (the family: "Dawson never uses them and they are plain and boring"):** the seven learning spots along the main street (a glowing pad with a toy floating above it) are gone, with their paw targets. The family then showed which screens they meant: the learning-game screens (a big 3D toy with two or four choices, and plain white cards on the iPhone). Nothing opens them now. Five quests used them; their steps are now places in the world (rainbow: Art Plaza; little gardener: Lab Gardens and the farm seed patch; toy train trip: ride to Toy Town; wonder gardener: the science lab and Lab Gardens; a home for a friend: woods and the cushion). Quest rewards are worked out from the steps each time the game loads, so each changed quest keeps its old steps (`was`): a quest already finished with the learning games stays finished and keeps its reward. The old `learn_*` events stay valid in saved games. The game code in `learn.js` is still there (and still tested) but nothing reaches it; it can be deleted in a later build.
- The leaf friend got a round hip where its long legs join the body, so tapping the middle of the friend touches it (the full smoke test caught a tap there slipping between the legs and reaching the craft bear behind), and small dark centres in its pupils (its light ochre crayon left the eyes looking blank).
- **Unit tests for the drawing friends** (`doodle-`, `keepsake-`, `marker-friends.test.mjs`): every identity check is kept (silhouettes, the twins' differences, smiles, frowns, curls, triangle marks, spiral eyes, ears, budgets of 3,000 and 3,500 triangles). The friends were fitted to them: the mouths, marks and pupils are drawn in each drawing's exact crayon colour and at its original places, and the shapes were trimmed to the budgets. Only the three "pale unfilled paper" checks changed, because that look is what the family asked to replace: they now check that the body is soft toy fabric in a lighter shade of the drawing's own crayon. The tests also caught that the puffed bodies' fronts faced inward (the camera saw the inside of the back half); fixed.
- Desktop (software rendering) checks: close-up pictures from three sides of all twenty friends; Ferris wheel boarding pictures; pictures of every moved set; a ray scan of all nine planets found nothing in her path (pictures of the Moon, Mars and Jupiter agree); toy-glider, trail-zip and world regressions pass; native unit tests 130/130 (including the saved-quest tests), the learning contracts (41 activities) and `adventure-regressions` pass; `adventures-browser` stops at its map-picture check (`.mpT svg`), which fails on build 123 too (a pre-existing test problem, noted in NEXT_TASKS); new smoke checks (boarding the wheel, standing on the car floor, JUMP steps out, no learning spots left). **Full smoke test: 345/345** (desktop, software rendering). Speed: see PERFORMANCE_LOG (no slower). Not yet seen on the iPhone.

## Checkpoint: build 123 — fixes from the family's iPhone pictures (on top of the 3D overhaul, builds 120–122)
- **Pets:** on a ride (Ferris wheel, carousel, zip line, paper plane...) they wait on the ground and run after her when she gets off; when she jumps they stay where she last stood (they used to float in the air beside or under her).
- **Zip line:** her hands are on the handle (it hung a metre above her head); the stars moved to match.
- **Shadow screen (Lab Gardens):** the shadows are dark on the iPhone too (Safari ignores canvas filters, so it showed colour pictures).
- **Train stops:** the platform stands beside the track with one yellow edge line (the pink and yellow tiles lay over the rail and looked like a keyboard).
- **Seesaw (Toy Town):** stands behind the path, so she walks past it instead of through the plank; she steps back onto it to ride.
- **Magnet crane:** the magnet hangs on a rope.
- **Dottie the dinosaur:** the "me" learning corner (a floating toy) stood where she lowers her head and stuck out of her neck; moved to x 393.6.
- **Meadow:** the two picture signs high above the block wall and the colouring board are gone (one showed behind the top buttons like a broken button).
- The Ferris wheel fix written first (rod, canopy, open basket) was dropped: the overhaul (builds 120–122, PR #104) had already rebuilt the wheel and its gondolas, and its version is kept.
- Tests (desktop, software rendering): `trail-zip` (its speed check now compares the ride's own speed; the old one measured wall-clock time at 1–2 frames a second): all passed. Speed: see PERFORMANCE_LOG. **Full smoke test: 342/342** (the first two runs: 341/342 — console warnings from the overhaul's scenery code giving plain materials sheen and clearcoat, removed; then the desktop ReadPixels driver note in a longer form the test's filter missed, filter widened for that ending only). Not tried on an iPhone.
- Still to look at (asked the family): which learning game showed plain white cards on the iPhone (every game shows its pictures on desktop); the little door high on the barn; the 3D learning pictures follow the world's adaptive sharpness (blocky letters on a busy phone).

## Checkpoint: build 122 — thirty further family creations, forty-six additions together
- **The next thirty creations are real 3D world friends:** decorated animals, Dad Duck, ponies, three separately colored bees, a friendly shark, and separate pumpkin/ghost figures. Three exact photo reuploads share one character each; twenty-seven unique later photos yield thirty principal figures. Both confirmed pairs of twins from build 121 remain separate, and the original seven drawing friends keep their homes.
- Six new residents live on Earth; three each live in the expanded areas of the Moon, Mercury, Mars, Venus, Saturn, Uranus, Neptune and Pluto. Jupiter's busy playground has no added residents. Planet homes build through `PLANET_EXTRA.sections`, use whole-planet offsets, and free their taps/updates with the planet. One home manifest supplies placement, registry destination, verification and the parent guide.
- Each added resident is one cached painted mesh using the existing material, no image/texture and no shadow pass. Models range from 1,296 to 3,280 triangles. Their existing-system greetings, dances, songs, bounces, hugs and sparkles need no new animation timers or user menus. Original photos stay outside the repository.
- **Desktop software-rendering verification so far:** 128/128 native checks, learning contracts (41 activities), both world regressions, all thirty actual touch/PAW/greeting/reaction checks, and the complete cleanup/revisit/shared-resource/choice/save/reload tour pass. All forty-six additions have been visually compared with their references. Review fixed the cup/wing join, two neck joins, dragon cheeks and clear inspection portraits; normal world captures retain the player.
- A Playwright locator tap stalled during input processing on a character that had already passed. The diagnostic used the same actual touchscreen route as model taps, checked `elementFromPoint` to ensure the paw really receives the touch, and retained the strict activity assertion; both the targeted check and complete thirty-character tour pass. No gameplay workaround was added.
- **Full desktop gameplay suite: passed on GitHub Actions** (`full-gameplay`, 60m 13s, Chromium/SwiftShader software rendering on a hosted Ubuntu runner), on the commit before the benchmark and documentation commits, which change no game code. The build-120 versus build-122 performance audit runs as the opt-in `performance-audit` job over all forty-six homes, with matched shown/hidden rounds in one unchanged scene and area-entry shader audits. No physical iPhone result is claimed. `FAMILY_FRIENDS.md` locates all fifty-three family friends, including the original seven. `3D_build122_index.html` preserves the preceding build-121 checkpoint.

## Checkpoint: build 121 — sixteen more family creations, including two pairs of twins
- All sixteen references become solid painted world residents: nine paper figures, the snow sculpture, yellow balloon, chalk person and the remaining asymmetric drawings. The two pink-paper figures and two brown long-eared figures are **separate twins**, as the family confirmed; both pairs live beside the Adventure Trail bridge.
- Each resident uses one cached merged mesh, shared paint, no texture and no shadow pass, with an existing dance, bounce, song, hug or sparkle reaction. Homes stream with nine Earth districts. The original seven friends, player choices and pets stay intact. `FAMILY_FRIENDS.md` gives their landmarks and rendered close-ups; original photos remain outside the repository.
- Desktop software-rendering verification: **90/90 native checks**, learning contracts (41 activities), both world regressions, and all sixteen actual touch/PAW/greeting/movement checks pass. The focused tour also passes unload/revisit, shader reuse, unchanged choices, saved progress and reload. Render review corrected the snow figure's connected blocky hat/arms and raised the Big-Eared Friend's inspection camera above a foreground crab's party hat.
- The test originally stood closer to the train station than the pink twin, so its approach now comes from the twin side. The save check also now preserves newly collected gems: the tour legitimately collects g8, and verifies the complete pre-reload gem list survives reload while retaining all earlier gems.
- This is the first source checkpoint of the family's queued batch. Full gameplay and before/after performance verification will cover the combined build 122 before its PR is marked ready. No physical iPhone result is claimed.

## Checkpoint: build 120 — seven of her own drawings come to life
- **Two chalk drawings and five marker drawings are now world residents:** Pink Chalk Friend twirls in Art Plaza;
  Green Chalk Friend plays copycat in Toy Town; Blue Drawing Friend sings at Sunny Seaside; Waving Drawing Friend
  waves and twirls on Happy Farm; Long-Legged Drawing Friend gives a gentle hug on Balloon Hills; Teal Drawing Friend
  jumps in Frosty Peaks; Scribble Drawing Friend makes colorful sparkles in Lab Gardens. They greet her nearby, turn
  toward her and respond to screen taps and the big paw. Descriptive names are temporary; the daughter has not named
  the first two yet. Their unusual eyes, teeth, tails, limbs, fingers, tummy doodle and pink whiskers are real geometry.
- **Same world-creature system, no new avatar or pet entries:** two focused model modules feed `planet-life.js`'s
  existing one-mesh/shared-paint batching and speech/reactions; each is owned, streamed and freed by its district.
  Green's copying stays within 1.2 m of home, clear of Toy Town's tower; Mo retains his original copying range. No
  save-format changes, new shader features, image downloads, paid services or new per-frame subsystem. Private source
  photographs stay outside the public repository. Build 119 is preserved in the pre-change build-120 backup.
- **Drawing and geometry review:** fixed the green creature's detached extra feet, open base tip and buried mouth;
  preserved its single curved base and placed the smile on the snout. Connected the waving friend's palm/feet.
  Actual-geometry raycasts check face visibility. All seven close-ups were inspected against the drawings. Two
  independent reviews found no blocking source/lifecycle/save issues.
- **Verified on desktop, software rendering:** 67/67 native checks, 41 learning contracts and both saved-world scene
  regressions passed. The focused real-game browser check passes all seven greetings, actual screen taps and paw
  actions, distinct movement, no collectible-pet panel, unloading/revisiting without duplicate residents/targets, shader
  reuse, unchanged player choices and saved progress after reload. Screenshots are included. Required native checks
  also exposed older missing ladder/knot/parachute toys and a missing Bézier method in the test fixture; fixed without
  weakening assertions. GitHub's native checks and build also passed.
- **Performance:** before/after measurements cover all seven homes and an unchanged park view; an additional same-scene
  farm check did not reproduce the unmatched-scene slowdown. Every shader creation was before the first area visit,
  with none on entering any of the seven areas. Exact timings, long-task observations and limits are in `PERFORMANCE_LOG.md` and
  the two build-120 JSON reports. No physical iPhone results are claimed.
- **Full smoke: 250/250 passed**, run alone in desktop Chromium/SwiftShader, including all fourteen new-resident checks
  and zero console errors/warnings. Its first run passed the new-resident checks but the old fixed 700 ms slide hold
  stopped at x=23.1, before the unchanged
  x>23.2 ride trigger. The test now uses its existing bounded, real-touch `holdUntil` helper and keeps both slide-start
  and original landing assertions. A focused real-touch retest passes start and landing (x=32.2, y=0); no game code
  changed for this automation timing correction.

## Checkpoint: build 119 — Toy Town's paper-plane glider
- **THE PAPER-PLANE GLIDER** (`ATTRACTIONS.md` row 5, Earth: the second district): at the end of Toy Town, four giant toy blocks make stairs (3.2 m wide each: one easy hop to the next); at the top she taps the big paper plane and glides back over the town. **▲ pulls up (slower), ▼ dives (faster)**, nothing held is a gentle glide down; six stars at different heights ("All six stars!"); she lands softly wherever the glide ends (the musical floor if she stays up long enough), or **JUMP hops off** and she floats down. A different kind of ride from the zip line: she chooses her own height and path.
- Tests (desktop, software rendering): `toy-glider` (new): she climbs the four blocks one hop at a time; tapping the plane starts the flight; ▲ climbs and slows, ▼ dives and speeds up; she lands in Toy Town; JUMP hops off and she floats down: all passed. (A first version had 2.2 m blocks; at the test's low frame rate a hop flew past the first block, so they were made as wide as the lookout rocks.) Shader programs after walking Toy Town: 147 in builds 118 and 119. Speed: see PERFORMANCE_LOG. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 118 — the Adventure Trail zip line (the Earth audit begins)
- **THE ZIP LINE** (`ATTRACTIONS.md` row 5, Earth: the first district brought up to standard): from the top lookout rock she jumps up onto a new wooden tower (one rock-step higher), grabs the red handle and rides a 40 m cable down over the treasure chests to a soft landing mat. **Hold ▶ to zoom, ◀ to slow down** (it never stops); **▲ lifts her legs for the high stars, ▼ stretches down for the low ones** (five stars, high and low in turn: she has to steer to catch them all; "All five stars!"); **JUMP lets go** and she floats down gently.
- Earth places can now use the arrow pad as a joystick (`api.stick`, the same as the planet rides), and a ride steered with the arrows (`ride.stick`) is not ended by ▲ (on Earth, ▲ used to mean "jump", which let go of the handle; found by the new test).
- The audit of the other districts: Toy Town has six activities (musical floor, block tower, bounce park, ball cannon, seesaw, balloons); the Adventure Trail had the fewest (a stream, the lookout rocks, three chests, the crystal cave) and no ride, so it came first.
- Tests (desktop, software rendering): `trail-zip` (new): she can jump from the lookout rock onto the tower; the handle starts the ride; ▶ is faster than ◀; ▲ steers and does not let go; the ride ends on the mat past the chests; JUMP lets go and she never falls faster than 3 m/s: all passed. Shader programs after walking the trail: 147 in builds 117 and 118 (a first version drew the stars as one instanced mesh and made one new shader, so they use the shared paint now). Speed: see PERFORMANCE_LOG. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 117 — living creatures and pets on Earth; lighter creature shapes; shared paint kept
- **THE WHISPERING WOODS ARE ALIVE** (the tenth and last destination of `CREATURES.md`): **Puffy**, a dandelion puffball who blows wishing seeds; **Shroomy**, a bouncing mushroom (tap: bounce high together); **Twiggy**, a little walking tree stump who makes flowers bloom around her. **Pets:** Prickles (a hedgehog), Dewey (a fawn), Dotty (a ladybug), Bandit (a raccoon kit), Splashy (an otter pup) in the woods, and **Sparkle**, a unicorn foal, on Balloon Hills. Built with the woods (and the hills) as she walks near, and freed with them; beside the existing Earth pals (Rusty the fox and the others).
- The creature system now works in Earth's places too (`lifeHere` in `expansion.js` gives a district's kit to `populate`); the 🐾 sheet has 60 pictures; Earth pets say "tap them" instead of "fly there in the rocket".
- **Lighter creature shapes (all planets):** small balls use fewer triangles and tiny details (eyes, spots) far fewer: the same look (pictures compared), 40–70 % fewer triangles a creature (Puffy 3,588 → 1,106).
- **Shared paint kept (an older problem found while doing this):** when she walked away from an Earth place, the game freed the shared paint used by many things (bridge, rocket, creatures), so it had to be rebuilt on the way back. Now shared paint and shared shapes are kept.
- First version measured slower where three woods creatures were on screen at once, so they are now 15 m apart (at most two in view) and Sparkle moved to the hills.
- Tests (desktop, software rendering): `earth-life`: all eight in the woods; Shroomy bounces; Sparkle on Balloon Hills, befriended with 🍓, follows her through the woods and to the park; walking far away and back rebuilds the woods with no doubles and no errors: all passed. Speed (Earth, builds 116 and 117, 22 samples per spot): woods −160 668.5 → 669.5 ms, −185 615 → 588, −211 573.5 → 581.5, −240 621 → 627, −255 634 → 649 (one or two more draw calls; each spot spreads ±50 ms between runs); Balloon Hills −740 234.5 → 236, −748 237 → 237.5, −756 239.5 → 236.5. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 116 — living creatures and pets on Pluto
- **PLUTO IS ALIVE** (the ninth destination of `CREATURES.md`): **Snowy**, a snowball kid who lobs a soft snowball at her ("Splat! Hee hee!"); **Lovey**, a little heart sprite who sends her hearts with a heartbeat; **Dot**, a tiny Charon moon who dances round and round her (Pluto and Charon dance around each other). **Pets** (frost fluffs and snowball pups): Fuzzy (a bouncing frost fluff), Snowball (a snow puppy with a blue collar), Cuddles (a bunny with a pink heart), Nibbles (an ice hamster), Nutty (an ice squirrel), Yaki (a fluffy baby yak). Seven near the landing (none on the ice-slide plain), two at the far end.
- The 🐾 pet-picture sheet grew to 54 pictures.
- Tests (desktop, software rendering): `pluto-life`: all nine there; Dot dances round her; Cuddles befriended with ✋ follows her on Pluto and home: all passed. Speed (Pluto, builds 115 and 116, eight rounds; spots +30, +60, +95, +320 added): +60 163.5 → 166.5 ms, +95 155.5 → 158.5, +199 181 → 183, +320 183 → 189.5 (two more draw calls where the far-end pets are in view); +30 is the landing spot (185–590 ms), not compared. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 115 — living creatures and pets on Neptune
- **NEPTUNE IS ALIVE** (the eighth destination of `CREATURES.md`): **Whirly**, a little whirlwind of blue rings who whirls the wind around her; **Bloop**, a big glowing jellyfish who flashes five colours with rising notes; **Echo**, a whale calf who sings a low whale song and then blows a spout. **Pets** (glowing blue floaters and friends): Glowbe (a glowing orb with little moons), Drifty (a small blue jellyfish), Breezy (a wind puppy with blown-back ears), Swish (a little sea dragon), Ripple (a wave bunny), Misty (a storm kitten with a lightning-yellow tail tip). Seven near the landing (none at the windsock or the icy geyser), two at the far end.
- Tests (desktop, software rendering): `neptune-life`: all nine there; Whirly whirls; Breezy befriended with ⚽ follows her on Neptune and home: all passed. Speed (Neptune, builds 114 and 115, eight rounds; spots +60, +95, +320 added): +95 177 → 182 ms (three creatures in view, four more draw calls), +150 174.5 → 173.5, +186 165.5 → 165, +320 130 → 133.5 (two more draw calls); +60 is the landing spot (160–560 ms), not compared. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 114 — living creatures and pets on Uranus
- **URANUS IS ALIVE** (the seventh destination of `CREATURES.md`): **Frosty**, a frost sprite who makes it snow around her when tapped; **Skatey**, an ice skater who twirls on the ice and then plays catch-me; **Brrr**, a shivery snowman who wobbles, sniffs and goes "ACHOO!" in a puff of snow. **Pets:** Flurry (an ice puppy), Flake (a floating snowflake), Polar (a polar bear cub), Slider (a baby penguin who slides on his tummy), Mitten (a seal pup), Tinsel (an icy firefly). Seven near the landing, about 15 m apart, two at the far end.
- Tests (desktop, software rendering): `uranus-life`: all nine there; Skatey twirls; Polar befriended with 🤗 follows her on Uranus and home: all passed. Speed (Uranus, builds 113 and 114, four rounds; spots +95, +185, +270, +320): +95 144 → 149 ms, +185 190 → 189.5, +270 156.5 → 156.75, +320 123 → 129 (two to four more draw calls where creatures are in view; +60 is the landing spot, 210–560 ms, not compared). **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 113 — living creatures and pets on Saturn
- **SATURN IS ALIVE** (the sixth destination of `CREATURES.md`): **Ringo**, a ring dancer who spins his hula hoop and dances (a twirl and a note) each time she jumps near him; **Shimmer**, a star sprite who sends a shooting star across the sky ("Make a wish!"); **Zoomer**, a little racer who plays catch-me. **Pets:** Halo (a puppy with a golden ring), Streak (a comet fox kit), Starla (a sky starfish), Chip (an ice-block kitten from the rings), Loop (a bird with a ring tail), Gem (a mouse with jewel ears). Seven near the landing, two at the far end.
- Tests (desktop, software rendering): `saturn-life`: all nine there; Ringo dances; Halo befriended with ✋ follows her on Saturn and home: all passed. Speed (Saturn, builds 112 and 113, four rounds; spots +60, +95, +320 added): +95 169 → 171 ms, +150 163 → 162, +240 143 → 139, +320 131 → 135 (two to four more draw calls where creatures are in view; +60 is the landing spot, 170–540 ms, not compared). **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 112 — living creatures and pets on Jupiter
- **JUPITER IS ALIVE** (the fifth destination of `CREATURES.md`): **Zappy**, a storm sprite (tap: a little lightning flash and a friendly rumble); **Swirly**, a red-spot swirl who spins round and round; **Big Puff**, a huge gentle cloud who floats over and gives her a puffy hug. **Pets:** Bobble (a balloon puppy), Wobble (a floating jelly), Bolt (a thunder chick), Nimbo (a cloud bear cub), Kite (a kite creature), Gusty (a wind bunny). Seven near the landing, two at the far end: none in the busy Sky Playground (Jupiter is the heaviest planet to draw).
- Tests (desktop, software rendering): `jupiter-life`: all nine there; Swirly spins; Bolt befriended with 🍓 follows her on Jupiter and home: all passed. Speed (Jupiter, four rounds each of build 111, build 112 and build 112 without the creatures): +60 223 / 223 / 213 ms, +90 215 / 221 / 226 (three creatures in view, four more draw calls), +150 206 / 211 / 218, +205 194 / 201 / 203, +320 149 / 167 / 173; the copy without creatures moves as much as build 112 at the places with no creature, so those differences are the measurement's drift; the creatures' own cost is about 5 ms where three are in view. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 111 — the big buttons out of the way; a clear microphone button
- **🏁, 🫧 and 💥 (the family's report):** the 🏁 (off the coaster) and the 🫧 (blow a bubble) sat at the top right, over ⚙️ and 🔊 when the top buttons wrap onto several rows on a phone. Now they (and the 💥 that pops your own bubble) sit in the bottom row, just left of 🐾, placed from where 🐾 really is (and again when the screen turns). Only one shows at a time (no 🫧 while riding; 💥 replaces 🫧 while she is in a bubble). The 💥 is the 🫧's size (bigger, it touched the adventure tab on small phones).
- **Talking:** the family's picture showed the voice button as 🔇: her own microphone was switched off, so her friend could not hear her (one tap turns it on). That speaker looked like "sound off". Now the button always shows 🎤, with a red line through it when the microphone is off, and the spoken message says so; if a friend talks while her microphone is off, a voice reminds her to tap 🎤 (at most once a minute). Between phones that are not on the same Wi-Fi, calls also need a relay (TURN) server, which the game does not have yet (`VOICE_CONFIG.turn` is empty): asked the family.
- Tests (desktop, software rendering): `buttons-layout` (new): on three phone sizes in a room, 🫧, 🏁 and 💥 are on screen and overlap no other visible button; the voice button shows 🎤: all passed. `bubbles-together` all passed. `voicechat`: 34/34 on build 111 in a quiet run; its sound-level checks (they sample a once-a-second test beep) sometimes miss it on any build (build 110 also failed two of them once), noted in NEXT_TASKS. **Full smoke test: 236/236.** Not tried on an iPhone.
- **Found by the full test and fixed:** the pet-friendship panel (✋ 🤗 🍓 ⚽) stayed open if she walked away, and a closed panel slid off the bottom of the screen but still caught taps: it covered the 🏁 in its new place. Now it sits above the bottom buttons, closes by itself (walking away, a ride, flying off, or after 12 s), and a closed panel lets every tap through. Speed (Earth, builds 110 and 111, both orders): park 12.2 → 11.8 ms of script, creatures 10.1 → 9.3, castle 12.2 → 14.1 (each spreads several ms; the change is buttons and styles only); 115 shader programs in both.

## Checkpoint: build 110 — living creatures and pets on Venus
- **VENUS IS ALIVE** (the fourth destination of `CREATURES.md`): **Nimbus**, a cloud person: tap for a sparkly shower and then a rainbow; **Puffo**, a mist creature who plays peekaboo (vanishes in a puff and pops up a few steps away, "Here I am!"); **Coral**, a sunset singer (five notes). **Pets:** Fluff (a mist lamb), Flutter (a sunset butterfly), Wisp (a cloud kitten), Bubbles (an air fish), Drip (a dewdrop), Puffin (a round sky-bird). Seven near the landing, about 15 m apart, two past the log ride.
- Tests (desktop, software rendering): `venus-life`: all nine there; Puffo hides and pops up elsewhere; Drip befriended with 🤗 follows her on Venus and home: all passed. Speed (Venus, builds 109 and 110, both orders; spots +60, +100, +270 added where the creatures are): +60 142 → 148 ms, +100 123 → 117, +160 168 → 168, +270 116 → 114 (each spot spreads about 30 ms; two to four more draw calls where creatures are in view). **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 109 — living creatures and pets on Mercury
- **MERCURY IS ALIVE** (the third destination of `CREATURES.md`): **Mo**, a shiny mirror creature: tap him and he copies her (she walks one way, he walks the other like a mirror, and he jumps when she jumps); **Sunny**, a sun-flower sprite who spins and shines; **Pip-Pebble**, a pebble person who makes a trail of stepping stones sparkle with rising notes. **Pets:** Cinder (a warm ember puff), Quartz (a crystal kitten), Glow (a glowing pebble), Flicker (a fire beetle), Sparky (a comet mouse), Blink (a lantern owl). Seven near the landing, spread about 15 m apart, and two on the open ground before the funhouse (a first placement, 12 m apart, put three in view at once and was measured slower).
- Tests (desktop, software rendering): `mercury-life`: all nine there; Mo copies her; Sunny spins; Quartz befriended with ✋ follows her on Mercury and home to Earth: all passed. Speed (Mercury, builds 108 and 109, both orders): +60 137 → 129 ms, +100 114 → 118 (two creatures in view, three or four more draw calls), +150 167 → 172 (no creature there: the measurement's own spread), +180 136 → 136. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 108 — living creatures and pets on Mars
- **MARS IS ALIVE** (the second destination of `CREATURES.md`): **Dusty**, a dust sprite who spins a little dust twirl when tapped; **Bongo**, a rock drummer: tap him and he plays a beat, then drums along each time she jumps near him; **Chime**, a crystal kid who sings four notes with coloured sparkles. **Pets:** Sandy (a big-eared dune hopper), Ruby (a puppy with a red crystal back), Pebbles (a turtle with a gem shell), Ember (a glowing beetle), Dusk (a moth), Wiggles (a sand worm). Built with each area of Mars as she walks, and freed with it.
- Befriended like the Moon pets (✋ 🤗 🍓 ⚽); they join 🐾 with real pictures and follow her everywhere.
- **Speed:** the creatures no longer cast shadows (their shadow pass cost a few milliseconds where one stood in view; measured). The Moon's creatures too.
- Tests (desktop, software rendering): `mars-life`: all nine there; Dusty spins; Bongo drums along when she jumps; Sandy befriended with ⚽ follows her on Mars and home to Earth: all passed. `moon-life` again: all passed. Speed (Mars, builds 107 and 108, both orders): +125 144 → 133 ms, +140 138 → 136, +221 132 → 131, +276 119 → 119 (one more draw call where a creature is in view). **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 107 — the lag fix (a memory leak), living creatures and pets on the Moon; pets come along everywhere
- **THE LAG (the family's report, "very laggy"):** a creature that was put away was taken out of the scene but never freed: her old friend after switching friends (which the dress-up menu invites), the models drawn for the 👗 pictures, and a friend's model in Play Together. Their shapes, their pictures and their bone textures stayed on the graphics chip for the whole game. Measured (desktop): three rounds through the friends left +51 shapes and +44 textures behind, every round more. Now they are freed (`src/dispose.js`), a moment after the new one is drawn (no shader is rebuilt, no pause); shared things (eye and mouth shapes, eye pictures, accessory and pet shapes) are kept. After the fix the same three rounds leave nothing behind (shapes 1,332 → 1,332, textures 114 → 114). Trips between planets were checked too: memory goes back down at home (one texture per trip, the rocket). Desktop frame times had not changed between builds 102 and 106, so the slowdown on the phone came from this growing memory, not from a slower frame. Not yet confirmed on the iPhone.
- **THE MOON IS ALIVE** (the first destination of `CREATURES.md`): three characters and six pets, each its own shape and way of moving, built with the Moon and freed with it.
  - **Rocky**, a rolling moon rock: tap him and he plays catch-me (rolls away, giggling). **Lumi**, a little lantern sprite: tap her and she lights up the stars and floats off to show you a hidden pet. **Boing**, a spring hopper: tap him and he bounces high ("jump with me!").
  - **Pets:** Moonpup (a glowing moon puppy), Hopscotch (a crater hopper), Stardrop (a floating star), Dustbun (a fluffy dust bunny), Orbit (a little planet with a ring of moons), Glimmer Snail (a snail with a glowing shell).
  - Every creature breathes, wanders near its home, turns to look at her, waves and says hello when she comes close, and wiggles and hops when tapped.
- **MAKING FRIENDS:** tap a pet: four big picture buttons (✋ pat, 🤗 hug, 🍓 treat, ⚽ play, and ✖ not now). One happy moment, a burst of hearts, and the pet is hers for good (saved).
- **🐾 FRIENDS:** the planet pets join the Earth pals in the 🐾 panel with real pictures made from their shapes (`tools/make-pet-pictures.cjs`); pets still to find are silhouettes. At most four friends follow at once (tap one to send it home, another to bring it).
- **PETS COME ALONG EVERYWHERE:** her following friends, the Earth pals too, now ride in the rocket and walk beside her on every planet (before, they waited on Earth). After a reload they are still hers, and a befriended pet is not waiting on its planet a second time.
- Cheap: one draw call per creature, the shared painted material (no new shader), light shapes (about 150 triangles a ball); only creatures within 45 m move.
- Tests (desktop, software rendering): `moon-life`: all nine creatures there; tap Rocky (he rolls away); Moonpup befriended with 🤗 and following on the Moon and home on Earth; 🐾 shows its picture and silhouettes; reload keeps it (and no second Moonpup); four at most: all passed. Speed (builds 106 and 107, both orders): Moon +30 130 → 127 ms, +50 126 → 121, +79 126 → 122 (one or two more draw calls where creatures are in view); Earth the same, with less memory. Also passed with the fix: `dressup`, `dress-together`, `multiplayer` 20/20, `bubbles-together`. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 106 — magic bubbles in Play Together
- **🫧 BLOW A BUBBLE** (a big button, only in a room): your friend puffs, and a shimmering rainbow bubble floats to the nearest friend (aim assist: the nearest one in front, else the nearest; forgiving). It grows round them, lifts them about four heights into the air, swaying; they wiggle inside; they can steer it a little with ◀ ▶; a big 💥 (or JUMP) pops it at once, otherwise it pops by itself after about 6 seconds. POP: a burst of little bubbles and sparkles, a fall, a soft bounce, dizzy stars and a cheer. Everyone in the room sees the same thing.
- **Sync:** one event per bubble (`{ t: 'bubble', by, to }`) and `b: 1` in the trapped player's own state; the trapped player's own phone moves them, so the float, the pop, the fall and the landing travel as the positions that are sent anyway. Remote bubbles are drawn round the friend's model and pop when their flag goes.
- **Fair and safe:** a 3 s wait between bubbles; 8 s safe after landing; never on rides, in the rocket, indoors or under water; the 🫧 switch in the room panel turns bubbles off for that phone. The Firebase rules have the new event type and field (publish them once more; until then the database refuses bubbles and nothing else changes).
- **Cheap:** one shared sphere painted with rainbow colours and the shared see-through material (no new shader); at most 8 bubble meshes, reused; nothing runs outside a room.
- Fixed on the way (found in the pictures): the 💥 button first sat over the floating character (moved to the right); the camera first used the rocket's framing and lost her above it (now the normal camera follows her up).
- Tests (desktop, software rendering): `bubbles-together` (two browsers, 120 ms network delay): no 🫧 outside a room; both see 🫧 in the room; A's bubble traps B; B floats above 4 m and A sees B up there in the bubble; B's 💥 pops it, A sees the pop, B lands and walks on; B safe straight after; B traps A, whose bubble pops by itself, A lands; no bubbles on the train; the 🫧 switch: all passed. `multiplayer` 20/20, `shared` 7/7. Speed (Earth, `ba.cjs`, builds 105 and 106, four rounds each in both orders): script ms per frame park 11.1 → 11.4, creatures 9.4 → 8.5, castle 10.5 → 12.1 (each build ranges about 3 ms there); 115 shader programs in both; the same draw calls. The new code that runs every frame outside a room was timed on its own: 0.016 µs (bubbles) and 0.010 µs (the room update), so the castle difference is the measurement's own noise. **Full smoke test: 236/236.** Not tried on two real phones yet.

## Checkpoint: build 105 — a dress-up menu that makes sense, and the Moon coaster's tunnel and cave camera
- **THE DRESS-UP MENU, redone like a children's dress-up game (the family's request):**
  - every button shows a REAL PICTURE of the thing it puts on, made from that thing's own 3D model (`tools/make-accessory-pictures.cjs` → `src/accessory-pictures.js`, 84 KB, built into the game; nothing is drawn while she plays). Before, the bow and the bow tie had the same 🎀, and several pictures were emojis that did not match;
  - six picture shelves: hats and crowns, bows and headbands, glasses and goggles, necklaces and scarves, wings and capes, other things. A shelf shows only its own things, and only the ones that fit this friend; a shelf with nothing that fits is not shown (no greyed buttons);
  - one tap wears it at once (a sparkle on the friend and a happy sound); the card glows gold with a green ✔; a second tap takes it off; the red ✖ button takes everything off; the big green ✔ closes; saved for each friend;
  - surprises not found yet show their picture greyed with a 🎁; a tap says where to find it ("Find it on the Moon!");
  - her friend is shown close up on the free right side of the screen (the camera comes close, and nothing in the world between the camera and her friend is drawn while dressing); swipe there to turn her round; the walking buttons hide while dressing;
  - three pictures were improved after looking at them: the tiara has a sparkling crest of gems, the flower crown bigger flowers, the party hat slim stripes (it looked like a cake). These are the real models, so they look better worn too.
- **THE MOON COASTER'S TUNNEL AND CAVE (the family's report, "both tunnels"):** pictures taken all the way into and out of both found four faults, all fixed:
  - inside, the camera's position shared a scratch vector with the look-ahead point, so it flew to just in front of the train and showed walls and supports (no train);
  - going in, the camera trailed 11 m behind, outside the rock or above the ground while the train was already inside: now it waits at the opening and follows in;
  - coming out, the high camera came back while the train was still inside the stone mouth, and on the steep climb out of the cave the camera was lifted out through the wall: now it follows until the train is out, and closer on the climb;
  - the dark disc that makes each mouth look dark from outside stood in the camera's way: the camera now waits just past it (the train is out of sight for about 0.2 s as it goes into the rock, like going into a tunnel).
- Tests (desktop, software rendering): `dressup` redone thing by thing: all 23 pictures present and different; on all twelve friends every thing on every shelf shows its own picture, one tap wears exactly it on the right bone (and marks it), a second tap takes it off, a whole outfit is worn together and fits (hat above the eyes, glasses at the eyes, necklace below, nothing huge); the red button; surprises; reload; the layout on an iPhone, a small Android phone and an iPad (fits, buttons ≥ 48 px, her friend beside the panel and not hidden by anything); ✔ closes. `dress-together`; tunnel and cave pictures (into and out of both). Speed (builds 104 and 105, both orders): Earth park 13.8 → 12.8 ms of script per frame, creatures 11.0 → 11.5, castle 13.4 → 13.6, 115 shader programs in both; Moon (two runs each) +30 274 and 174 → 183 and 163 ms (the 274 is noise), +50 180 and 160 → 159 and 162, +79 178 and 161 → 160 and 161, the same draw calls (a first try that drew the mouth darkness as its own mesh cost one draw call there, so it was put back in the coaster's mesh). **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 104 — the Venus log ride together (Play Together)
- **The log holds two.** Standing at the log station when a friend sets off, you hop in behind them (or tap the log while it is out); you ride the whole flume together (the waterfall shortcut and the crystal cave too, wherever the friend steers) and get out together at the end. A friend who stays at the station sees the log carry its riders. While a friend has the log, tapping it says to wait and hop in next time (a voice line).
- **Nothing new is sent or stored:** a friend on the log is known from where they are (on the water channel) and their riding flag. No new database rules. Outside a room the new code does not run; riding alone, the log is exactly as before (one extra check when you tap it).
- Also fixed the Venus flume test's crystal-cave check: the course grew since build 93 and the test steered ◀ too late for the cave fork (it now steers right after the first fork). The game was fine (the cave fork is at 49 % of the ride).
- Tests (desktop, software rendering): `log-together` (two browsers, the relay with 120 ms of network delay): one room; both at the Venus log station; A sets off and B hops in behind; on the way B's log carries A (0.25 m) with B in the seat behind, and A sees B in the seat behind; they get out together; no page errors: all passed. `venus-flume` (riding alone: the long way round, steering and stars, the waterfall shortcut, the splash game, the crystal cave): all passed.
- Speed (Venus, `pplanet.cjs`, builds 103 and 104, four rounds each in both orders): +160 216 → 218 ms, +190 221 → 226 (each build spreads about 15 ms there); the same draw calls. (+131, the first spot after landing, varies 291–625 and is not compared.) **Full smoke test: 236/236.** Not tried on two real phones yet.

## Checkpoint: build 103 — riding the Earth train together (Play Together)
- **The train is one shared train in a room.** When a friend gets on and drives (picks a station), every other screen moves its own train to the driver's seat, so it is the same train everywhere. Friends at the station tap the train (or its station) to hop on as PASSENGERS, in their own seats behind the driver (up to three); a passenger's tap while it is moving says "wait for the train to stop" (a picture voice line). Each one sees the others in their seats. When the driver gets off, the passengers get off with them at the same station.
- **Nothing new is sent or stored:** a friend on the train is known from what the room already carries (the riding flag, the train's height and track). No new database rules. Outside a room the new code does not run (the room update stops at its first line); in single-player the train has one extra check per frame.
- Tests (desktop, software rendering): `train-together` (two browsers, the relay with 120 ms of network delay): one room; A gets on and B's train follows A; B hops on in the seat behind; on the way B rides in its seat on the same train (on B's screen the train is where A is) and A sees B snapped into the seat behind; both get off at the 🌈 station; no page errors: all passed. The two test pages run at 1–2 fps a second apart, so the check compares each screen with itself in one frame.
- Speed (Earth, `ba.cjs`, builds 102 and 103, four rounds each, both orders): script ms per frame park 14.4 → 15.6, creatures 10.3 → 10.3, castle 14.2 → 14.6 (both builds range 12.8–17.4 in the park); 115 shader programs in both; the same draw calls. **Full smoke test: 236/236.** Not tried on two real phones yet.

## Checkpoint: build 102 — four more friends (twelve in all)
- **GLIMMER** a soft lavender crystal friend with glowing crystal shards on its head and back; **POMPOM** a round fluffy ball on big floppy feet with a tuft on top (bounces everywhere); **BIBBLE** a tall bean with huge round dish ears and curly antennae (waddles, ears flapping); **COSMO** a tiny deep-blue cosmic friend painted with stars and a swirl, with a gold planet ring round its middle. Each has its fitting points for dress-up.
- Tried and dropped: sculpting new friends in the background workers. It made each new friend's picture take 5–11 s to draw instead of about 1 s (measured), so the pictures are drawn one per frame as in build 101.
- Tests (desktop, software rendering): `dressup` on all twelve friends (every slot on the right bone, hats above the eyes, glasses at the eyes, 🧺, reload, surprises): all passed, with pictures. Speed (Moon, builds 101 and 102 alternately): +30 204 → 207 ms, +50 176 → 176, +79 170 → 168, the same draw calls. **Full smoke test: 236/236.** Not tried on an iPhone.

## Checkpoint: build 101 — dress-up and four new friends
- **DRESS-UP (👗):** big picture buttons only. Pick a friend; then 🎩 head, 👓 face, 🧣 neck, 🦋 back; one tap wears a thing, another tap takes it off; 🧺 takes everything off; swipe on the right to turn her round. Saved for each friend separately (and kept after a reload: the save loader checks every item).
  - 22 things to wear: crown, tiara, bow, party hat, flower crown, top hat, star headband, unicorn horn, space helmet; sunglasses, heart glasses, star glasses, round glasses, goggles, a mask; scarf, pearl necklace, bow tie, medal; butterfly wings, cape, backpack, rocket pack.
  - Five are SURPRISES found on planets (wrapped 🎁 until then): the helmet on the Moon, the star headband on Saturn, the flower crown on Pluto, the wings on Neptune, the rocket pack on Mars.
  - Each friend has its own FITTING POINTS (a bone, a place, a size and a tilt for each slot), so a hat sits on each head and glasses on each pair of eyes, and everything moves with her (it hangs from her bones). A friend with no sensible place for a slot does not offer it (its picture is greyed).
  - Each thing is one small mesh with the game's shared material (one draw call each, only while worn; no new shader).
- **FOUR NEW FRIENDS**, sculpted in the same way as the first four, each with its own shape, face and movement: **Puffle** the little cloud (floats, dangling raindrop feet), **Luna** the moon (soft craters, a star on an antenna, a crescent tail, floaty hops), **Bloop** the rainbow gumdrop (squishes and bounces), **Zip** the comet (a long swept tail that streams behind, leans into its zooms). They are sculpted only when someone picks them or the dress-up pictures need them (one per frame, then kept).
- **Play Together:** friends see your friend and your outfit (a short code in your player state). Rooms whose rules are older than build 101 refuse the field: the game then simply stops sending it (nothing else breaks). `firebase-rules.json` has the new field.
- Tests (desktop, software rendering): `dressup` (all eight friends: every slot on the right bone, the hat above the eyes, the glasses within 2 cm of the eyes; 🧺; reload; surprises) all passed, with a picture of each friend dressed (`screenshots/dress-*.jpg`); `dress-together` (two browsers: B sees A as Bloop in a crown and sunglasses, and sees the glasses come off) all passed.
- **Full smoke test: 236/236.** Desktop speed (Moon, builds 100 and 101 alternately, four times each): +30 199 → 197 ms, +50 175 → 174, +79 173 → 177, the same draw calls (an earlier run that looked slower was taken while a build was running at the same time).
- Measured: opening the panel 6 ms; the first time, each new friend's picture costs one pause of about 0.6–0.85 s on this desktop while it is sculpted (once; then kept). Next: sculpt in a background worker so there is no pause at all.

## Checkpoint: build 100 — the Moon coaster fixed, the station near the rocket, and the first SHARED rides (Play Together)
- **The Moon coaster (the family's report):**
  - "Some parts view it from under the cart": a ride probe (every frame of the whole 4.7 km ride) found the camera below the cart in 242 of 2,471 frames on build 99 (in the loop-the-loops and inside the mountain tunnel). Fixed: inside the tunnel and cave the camera never looks up from under the cart, and the smoothed camera never drops below it. Build 100: 0 frames (closest 0.9 m above her). The full smoke test now checks it on every run.
  - "It goes through solid structures": the probe found the train never touches anything, but the tunnel and the cave were drawn from the inside only, so from outside the train dived straight into bare rock (the mountain) and bare ground (the cave). Fixed: stone TUNNEL MOUTHS with a dark opening at the four places the track goes in and comes out (screenshots before and after); the camera now follows the track down into the tunnel and the cave before the entrance.
  - THE STATION moved from x 206 to x 80 (the rocket is at x 8): the first straight was shortened by the same 126 m so the rest of the track is unchanged, the lift climbs 5.5 m more, and the way home sweeps round behind the activities. The offline course check passes (clear of itself by 5 m, clear of the ground and the activities, out of the mountain).
- **SHARED RIDES (Play Together), the first step of the multiplayer upgrade:**
  - A new part of the room, `live`: one small record per vehicle (pilot, boarding or going, the planet, the start time on the room's one clock) and one per player's seat; both disappear by themselves when their player disconnects. Both transports (Firebase and the test relay) carry it; the relay can add network delay for tests.
  - **The shared rocket:** climb into the same rocket, each in your own seat with your face in your own window; the first one in picks the planet; the others press ✋ ready; ONE countdown for everybody; every passenger flies, lands and climbs out together, side by side; friends on the pad watch it go; a seat that disconnects frees itself. `rocket-together` (two browsers, 120 ms delay each way): lift-off within 0.22 s, landing within 0.04 s, all passed.
  - **The Moon coaster together:** standing on the platform when a friend's train sets off, you hop on in the next seat; each sees the other in their seat on the same train; while you watch, your train follows your friends. `coaster-together` all passed.
  - `firebase-rules.json` has the new `live` rules (`MULTIPLAYER.md` explains). Until the family publishes them, shared rides do not appear and everything else in a room works as before. The existing `multiplayer` test: 20/20.
- **Pluto: THE PUFFY SQUISH MAZE** (`parks` checks it). Bug found and fixed: the prize counted if she had ever been past it; it now counts only when she walks in through the walls.
- **Full smoke test: 236/236** (with the new check: the camera never under the cart, over the whole ride).
- Desktop (software rendering) speed: Moon the same (see `PERFORMANCE_LOG.md`). Not tried on an iPhone or with live Firebase.

## Checkpoint: build 99 — rotating mirror walls in the Mercury maze
- **Mercury mirror maze: TWO ROTATING MIRROR WALLS** on the ground route. They turn slowly round and round; while a wall faces her it blocks the way (a solid), then it turns side-on and she walks through. No timer: it opens again every few seconds, and a voice says to wait for the gap (`mercury-maze` all passed: blocked for a moment, then through both).
- Bug found and fixed before shipping: a wall counted as "passed" if she was ever to the right of it (for example after being moved there); it now counts only when she walks through it from the left.
- **Full smoke test: 236/236.**
- Desktop (software rendering) speed: Mercury maze spot 264 → 250 ms (4 runs each), +1 draw call (see `PERFORMANCE_LOG.md`). Not tried on an iPhone.

## Checkpoint: build 98 — a loop-the-loop on Saturn's outer ring
- **Saturn Ring Raceway: THE LOOP-THE-LOOP.** Near the end of the outer ring route, after its last star, the kart rides right round a glowing loop (with sparkles and a chime), then carries on round the ring (`saturn-rides` all passed: the outer route 3 times, 3 loops).
- **Full smoke test: 236/236.**
- Desktop (software rendering) speed: Saturn the same, draw calls unchanged (see `PERFORMANCE_LOG.md`). Not tried on an iPhone.

## Checkpoint: build 97 — the ice tunnel doors in the Uranus palace
- **Uranus Ice Palace: THE ICE TUNNEL DOORS.** Three round ice doors, each with its own picture: ❄️ on the palace ground floor, ⭐ upstairs, 🌙 out by the skating rink. Tap one: she dives into the ice tunnel (whoosh, sparkles, an echoing chime) and pops out of the next door (`parks`: ❄️ → ⭐ → 🌙 → ❄️, all passed).
- The game is seen from the side, so a tunnel behind the palace wall could not be seen; the tunnels are a short ride between doors instead of rooms to walk.
- **Full smoke test: 236/236.**
- Desktop (software rendering) speed: Uranus within the noise of build 96 (see `PERFORMANCE_LOG.md`). Not tried on an iPhone.

## Checkpoint: build 96 — the 📷 camera button on the sky dive
- **Neptune sky dive: THE 📷 PICTURE BUTTON.** It appears only during the sky dive (the joystick steers and JUMP opens the parachute, so the view needs its own button). Tap it for a HIGH VIEW looking down at her and the landing target; tap again (🔍) for the close view. It hides itself when the dive ends, however it ends (`control-rides` all passed).
- Found by the test and fixed: the first version only changed the view while falling (the waiting part of the ride returns early); the view is now set at the start of every ride step.
- **Full smoke test: 236/236.** Desktop speed: Neptune the same or slightly faster than build 95.
- Desktop (software rendering) only; not tried on an iPhone.

## Checkpoint: build 95 — the giant bungee tower
- **Neptune bungee: THE GIANT TOWER.** 10 m more on top (34 m) with its own red jumping board. On the top board, push ▲ to climb up to it; JUMP for a long fall (lowest point about 8 m), bounces, then she is lowered down (`control-rides` all passed).
- Bug found and fixed before shipping: the text used to insert the giant-jump code also matched in the sky dive, so a copy landed there and froze the sky dive at the top (`giant is not defined`). Found by the ride test; the copy is removed.
- **Full smoke test: 236/236.**
- Desktop (software rendering) speed: Neptune the same as build 94 (the tower pieces are part of the tower mesh). Not tried on an iPhone.

## Checkpoint: build 94 — the winding ice trail on Uranus
- **Uranus rink: THE WINDING ICE TRAIL.** Tap the snowflake gate at the rink's east end. She skates a long trail that winds far behind the rink and back, under six glowing ice arches that chime as she passes; ▶ faster, ◀ slower, JUMP hops (`parks`: 20 m back, top speed 9 m/s, all six arches).
- Speed: the first version (a flat ice ribbon over the ground and many snow banks) was 8–12 % slower where the trail is in view on desktop. It was slimmed three times: one mesh, thin arches, no ribbon (Uranus's ground is icy already), a few snow banks. Now within the noise (see `PERFORMANCE_LOG.md`).
- **Full smoke test: 236/236.**
- Test: the Pluto rainbow tower checks print SKIP while that tower is switched off, instead of failing.
- Desktop (software rendering) only; not tried on an iPhone.

## Checkpoint: build 93 — sky dive wind gusts, the flume's crystal-cave fork
- **Neptune sky dive: WIND GUSTS.** Three bands of white wind streaks; diving through one pushes her sideways, and she steers against it (`control-rides` all passed: 3 gusts, then a bullseye).
- **Venus flume: THE CRYSTAL-CAVE FORK.** Steer ◀ at the second arch, after the rapids, to ride through a sparkling crystal cave behind the mountain (`venus-flume` 6/6).
  - Bug found and fixed: on the fast rapids one big step (a slow frame) could jump right over the fork's narrow window, so the steering was never checked. Both forks now trigger on the first step at or past their arch.
  - The splash targets moved onto the rapids before the fork, with the last one on the right, so aiming at them never sends the log into the cave by accident.
  - Test fix: the flume test pressed JUMP only between 3.0 and 3.2 s of the ride (a window that can be skipped at 1–2 fps); it now presses once at the first frame after 3 s.
- **Full smoke test: 236/236.**
- Desktop (software rendering) speed: Neptune and Venus the same as build 92 (see `PERFORMANCE_LOG.md`). Not tried on an iPhone.

## Checkpoint: build 92 — bungee balloons, double swing, trampoline switch, splash game, rainbow wall
- **Builds 73–91** are recorded row by row in `ATTRACTIONS.md` (each with its own test and full smoke result).
- **Build 92** (desktop, software rendering; not tried on an iPhone):
  - Neptune bungee: THE REBOUND GAME. After the first bounce, three balloons appear around the cord's end; steer ◀ ▶ and bounce to pop them (`control-rides`: 3 popped).
  - Neptune: THE DOUBLE SWING. A wide seat shared with a little Neptune friend; JUMP pumps it higher; swing high together (`control-rides`: 1.15 rad).
  - Mars trampoline park: THE GENTLE / HIGH PICTURE SWITCH (feather or rocket). On the feather a bounce reaches 4.3 m, even holding ▲; on the rocket 30.7 m (`control-rides`).
  - Mars, area 3: THE RAINBOW WALL. A second climbing wall (16 m); the bell rings at the top, then the ZIP LINE takes her down to a landing mat (`control-rides`).
  - Venus flume: THE RAPIDS SPLASH GAME. Five targets beside the rapids; steer toward one and press JUMP to splash it (`venus-flume`: 5 of 5).
  - Pluto: a second tower (the rainbow tower with a spiral slide) is written and passes its tests, but is switched OFF. It was 7–15 % slower where it is in view, even after three rounds of trimming.
  - Test fix: the wind button check waits for the next frame instead of a fixed 300 ms (the test browser runs at 1–2 fps).
  - **Build 92 full smoke test: 236/236** (Biscuit's check passed this time).
  - Build 91 full smoke test: 233/236. All 3 failures come from one missed test tap on Biscuit; a separate run shows tapping him works.

## Checkpoint: build 72 — Saturn jump ramps, lighter Jupiter slides, smoke checks for the build 71 rides
- **Build 71** (merged in PRs #76 and #77):
  - Neptune: the bungee you control, and the Big Sky Dive;
  - Mars: the 30 m climbing wall climbed with the joystick, and the trampoline park;
  - Saturn: a 60 m Star Blaster, spun up with JUMP; the Ring Raceway you drive;
  - Venus: a log flume three times longer, steered;
  - Pluto: the inflatable park;
  - Uranus: the Ice Palace and a bigger rink.
  - Ride tests: `control-rides` 11/11, `saturn-rides` 5/5, `venus-flume` 3/3, `parks` 14/14.
  - Full smoke test **234/236**. The two failures were old checks for the build 68 versions of the Star Blaster (no JUMP presses) and the Mars trampoline (the old cliff edge). Both checks are updated in build 72 to test the new behaviour just as strictly.
- **Build 72:**
  - Saturn: two jump ramps on the outside lane (`saturn-rides` 5/5, 3 jumps in a race);
  - Jupiter: lighter slide half-pipes (8 sides; 120/160/260 segments).
- **Jupiter speed** (desktop, software rendering; average of 2 alternating runs; ms per frame):

  | Spot | Build 69 | Build 72 |
  |---|---|---|
  | +125 | 178 | 180 |
  | +150 | 163 | 176 |
  | +185 | 147 | 167 (build 70: +24%) |
  | +205 | 151 | 161 |
  | +240 | 170 | 167 |
  | +260 | 170 | 175 |
  | +300 | 160 | 151 |

  Still slower around +150 to +205: about 10 more draw calls. In NEXT_TASKS.
- **Not on the iPhone yet.**

## Checkpoint: build 70 — Jupiter Sky Playground, Mercury carnival funhouse, pink line removed
- **New modules:** `src/jupiter-world.js` and `src/mercury-funhouse.js`, built in the planets' areas 2–3 and freed when she leaves. The full list is in README.md.
- **Game changes:**
  - `P.sizeMul` (the giant-and-tiny room; it only applies on a planet);
  - the Jupiter super slide is now an open rainbow half-pipe (no extra shader, cheaper to draw);
  - the pink kerb along the front of the Earth world was removed (the family's screenshot).
- **Verified (desktop, software rendering):**
  - `tests/jupiter-world.cjs` **20/20**: the stairs and bridge; the launch pad onto the high island; the Candy slide; the musical floor; the ball pit; the elevator; bubbles; the secret; the colour game; bounce targets; the Floaty Bubble and its stars; the wind fan; the telescope; the Great Red Spot Slide through all 7 hoops; the Twister; a travel balloon; and that walking along the ground still reaches the old playground.
  - `tests/mercury-funhouse.cjs` **17/17**: every room, both lifts, the stairs, the slide and all six stars.
- **Speed (Jupiter, build 69 → 70):**
  - the spots with lots of new things in view are about 10–20% slower;
  - the others are the same or faster.
  - Recorded in NEXT_TASKS for the next build.
- **Full smoke test:** not run yet for this build (the family asked for it now); run it next.

## Checkpoint: build 69 — the GIANT Moon roller coaster
- **The family asked** for the Moon coaster to be made absolutely massive (10–20× bigger, hundreds of metres tall, minutes long), with a giant climb and first drop, loops, corkscrews, spirals, a mountain tunnel, a crater drop, a glowing cave, high sections and a finale. It had to work perfectly, be easy for a 5-year-old, and not make the game slower.
- **How big:**
  - the new course is **4.73 km long**: about 8× the build 68 coaster and about 14× the original (build 65);
  - **3 min 14 s** per ride at normal speed; the track tops out at **227 m** and dives to **22 m below** the ground;
  - it fills the whole Moon (330 × 170 m), which is the limit for now; the course can grow when the Moon does.
- **The ride, in order:**
  1. the station, then a spiral lift climbing round a 240 m glowing lunar spire;
  2. the 195 m first drop, loop 1 and a camel hill;
  3. a tunnel through a new lunar mountain, then corkscrew 1;
  4. a booster and a climbing turn to a high viewpoint;
  5. a plunge into a new enormous crater, out again, loop 2;
  6. a spiral descent and the glowing purple crystal cave underground;
  7. loop 3 and corkscrew 2 with camel hills;
  8. a long high run across the whole Moon;
  9. a finale spiral and corkscrew 3 back into the station.
- **How it is made** (`src/coaster-course.js`, `src/moon-coaster.js`):
  - **The course:** pieces plus fixed anchor points, sampled once every 0.5 m (position, direction, banking and speed) in about 8 ms.
  - **Every frame:** nothing is recalculated; the train only looks up the cached samples.
  - **Speed:** comes from height (energy), so it is slow over the tops and fast at the bottoms (11–34 m/s), with gentle brakes into the station.
  - **The structure (spine, towers, spire, mountain, station):** built in slices of 4 ms per frame, one mesh in all.
  - **Rails and ties:** streamed in 120 m pieces near her (2 while walking, 3 while riding; at most one piece built every 0.2 s), and freed again behind.
  - **Tunnel and cave walls:** drawn only when the camera is near them.
- **Riding:**
  - one tap on any car (or 🐾) boards; 🏁 gets off at any moment, at the station;
  - the chase camera is smoothed and sits low inside the tunnel and cave;
  - calm mode rides it at 62% speed;
  - no shaking or flashing; the first Moon visit shows a 6.5 s camera sweep of the whole coaster.
- **Speed work in this build** (desktop software rendering): the first version made the Moon station frames about 35% slower. Fixes:
  - **Painted light:** the whole structure is drawn with one cheap unlit material whose light and shade are painted into its colours;
  - **Less geometry:** half as many towers, no diagonal braces, a lighter spine, fewer beads and lighter rails;
  - **No new shaders:** the tunnel and cave walls are turned inside out instead of needing a new shader;
  - **Shader warmed at start:** the shared material is prepared on the loading screen, so landing on the Moon no longer has a shader pause (2.2 s before the fix).
- **Also fixed:** the Mars climbing wall's code (build 68) had been deleted by mistake while this coaster was being built (Mars would have stopped with an error). It is restored exactly as it was, and the planet shader check caught it.
- **Verified (desktop, software rendering):**
  - **Course check** (`tests/coaster-course-check.mjs`, also run by `node --test`): no gaps; never closer than 5.16 m to itself; clear of the ground, the activities and the mountain; 272 upside-down samples.
  - **A real browser ride from start to end:**
    - she reaches 227 m and −22 m and loops upside down;
    - she passes the booster, cave, crater, lift and tunnel sections;
    - she never goes backwards or jumps, and the camera stays near her;
    - she ends at the station and the camera is freed;
    - 🏁 works mid-ride, and the map works mid-ride.
  - **Full smoke test (run alone): 236/236 passed**, including the whole-ride coaster check (227 m top, −22 m bottom, loops, every section, back at the station) and the 🏁 skip.
  - **Not yet tried on the real iPhone.**

## Checkpoint: build 68 — Neptune: wind swings, bungee jumping and a skydiving chamber
- **The family asked** for swings the wind helps push, bungee jumping and a skydiving simulation chamber on Neptune. Neptune is now a big place (330 m).
- **Area 2, wind swings:**
  - three swings on a tall frame, a windsock, and white wind streaks blowing across;
  - tap a swing and the gusts push you higher and higher (measured up to 1.25 rad, about 72°), then it slows and you hop off.
- **Area 2, bungee tower:**
  - a 24 m tower with a lift and a jumping board;
  - the lift goes up, you walk out, "three, two, one, JUMP", and you fall upside down on a stretchy pink cord;
  - you bounce a few times, then are lowered gently to the ground (cannot hop out mid-air).
- **Area 3, skydiving chamber:**
  - a glass wind tunnel with a big spinning fan and rushing air;
  - you float in a skydiving pose, bobbing and turning; tap again to zoom higher;
  - after about 15 s the fan slows and you float down to the floor.
- **Game change:** any ride can tilt your character (`ride.roll`), not only the coaster.
- **Also in build 68 (asked while it was being tested):**
  - **The Moon roller coaster is much bigger, crazier and faster:**
    - a 32 m lift (was 16 m) and a giant drop;
    - TWO loop-the-loops, a camel hill, a turnaround, speed hills and a corkscrew helix;
    - top speed about 21.5 m/s (was 15); the lift itself climbs faster.
  - **Venus: a giant log ride:**
    - sit in a hollow log at the station; it floats up a lift to 18 m and winds along a high wooden water channel;
    - then it plunges down a giant drop into the splash pool: SPLAAASH (a big spray);
    - you step out by the pool and tap the log to ride again;
    - Venus is now a big place (330 m); the water is said to be pretend (real Venus is far too hot).
  - **Saturn: the Star Blaster:**
    - a 38 m striped tower with a ring of seats;
    - it spins faster and faster, shoots you up the tower ("WHOOOOSH"), hangs, drops you back down with a bounce, then slows to a stop.
  - **Saturn: the Ring Raceway:**
    - a giant Saturn hangs in the sky with real-looking ring bands, ice chunks and a racetrack round its rings (red and white kerbs, a chequered line);
    - a rocket kart on a launch pad flies you up, races two laps (hold ► to go faster), and flies you back down;
    - Saturn is now a big place (330 m).
  - **Mars: a giant climbing wall and a giant trampoline:**
    - a 22 m red rock cliff with colourful handholds and safety ropes at the end of the crater valley;
    - tap it (or PAW): she climbs up its front, faster while you hold ▲; at the top a flag and a cheer;
    - walk off the right edge and you fall onto a giant trampoline that keeps bouncing you about 12 m high (Mars gravity is low); walk off to stop;
    - measured: reached 22.3 m, then bounces of 18, 11.7 and 11.7 m.
    - (a mix-up found in the test ride: the ride was first named like the Sky Kingdom rope ladder, so the game moved her as if she were on the ladder; now named `rockclimb`.)
  - **Measured (Saturn test rides):** Star Blaster top 35.3 m at full spin; race 2 laps, top 43.5 m, 22 m/s; no page errors.
  - **Measured in test rides:** coaster top 33.1 m and 21.5 m/s; log ride top 18.8 m, top speed 17 m/s, splash; no page errors.
- **Rocket bug fixed** (found by the full smoke test): if a planet was chosen while she was still climbing into the rocket, the choice was quietly ignored and the rocket never left. The rocket now remembers it and blasts off as soon as she is inside. Verified: PAW at the rocket, choose the Moon at once, and she arrives.
- **A mistake found by the test ride:** a `//` comment in the middle of a line turned the rest of the line into a comment, so the skydiver did not move. Now fixed.
- **Verified (desktop, software rendering):** all three rides end to end, no page errors, screenshots; new smoke checks. **Full smoke test, run alone on the final build: 235/235.**

## Checkpoint: build 67 — an ice castle and a skating rink on Uranus; a funhouse mirror maze on Mercury
- **The family asked** for an ice castle and an ice skating rink on Uranus, and a funhouse mirror maze on Mercury. Both planets are now big places (330 m, `PLANET_EXTRA`).
- **Uranus, area 2: the ice castle:**
  - towers with pointed roofs, battlements with icicles and frosty windows;
  - steps up to a long rampart; walk off its right end and you whoosh down a see-through ice slide.
- **Uranus, area 3: the skating rink:**
  - a big oval rink with a fence, and three snowy skaters gliding round;
  - walk onto the ice, then let go: you keep gliding (measured 7.9 m) and leave sparkles.
- **Mercury, area 2: the funhouse mirror maze:**
  - a striped funhouse entrance and a hall with seven big mirrors that show YOUR character, funnily changed (tall, wide, tiny, giant, wobbly, upside down, squiggly);
  - one copy of your character is moved to the mirror you stand at;
  - three mirror doors stand across the way at an angle; they are solid until you tap them, then they spin up and open;
  - a golden star waits at the end.
- **Game change** (`main.js`): the planets can make a copy of your character (`makeCreature`, `creatureKind` in the space api).
- **Verified (desktop, software rendering):**
  - Uranus: slid down from the rampart; glided 7.9 m after letting go.
  - Mercury: a door stopped her at +17.4 m (door at +18); the doors opened and she reached the star; the stretched reflection is visible in the screenshots.
  - no page errors; new smoke checks. **Full smoke test, run alone: 219/219.**

## Checkpoint: build 66 — bounce castles on Pluto; a playground and a super-duper tall slide on Jupiter
- **The family asked** for super bouncy bounce castles on Pluto, and a playground and a super tall crazy slide on Jupiter.
- **Pluto and Jupiter are now big places (330 m)** through `planets.js` (`PLANET_EXTRA`), like the Moon and Mars. Their new areas are built as you walk near and freed when you fly away.
- **Pluto, area 2: three inflatable bounce castles** (pink, blue, giant rainbow):
  - walk onto the floor and you bounce by yourself, again and again; walk off the edge to stop;
  - with Pluto's tiny gravity the bounces reach about 6.5 m, 11.5 m and 18.5 m (measured), and you float down slowly; the floor squashes when you land;
  - Pluto's area 3 has icy spires and a sign back to the rocket.
- **Jupiter, area 2: the playground** (all by tapping, since Jupiter's strong gravity only allows tiny hops):
  - two swings that go higher and higher (about 10 s);
  - a merry-go-round you ride round and round;
  - a seesaw with a teddy;
  - a wobbly rocket spring-rider.
- **Jupiter, area 3: the super-duper tall crazy slide:**
  - a 30 m striped tower with a glass lift;
  - a see-through rainbow tube that spirals three times round the tower, then drops, corkscrews and wiggles about 90 m to the path, up to 13 m/s;
  - you cannot hop out of the lift.
- **Game changes** (`main.js`): slides can be given a faster top speed (`G.startSlide(path, { vmax, acc })`); rides marked `noExit` ignore PAW; the planets drive their own small rides (swing, merry-go-round, lift).
- **Cost:** only on those planets, only while those areas are built:
  - Pluto: 2 meshes per castle;
  - Jupiter: about 14 (the slide tube, the posts and tower as one mesh, the glass, the lift, the playground pieces batched).
- **Verified (desktop, software rendering):**
  - bounce heights measured;
  - a swing ride, and a lift-and-slide ride (top 30.1 m, slid to the end, about 23 s);
  - screenshots; no page errors;
  - new smoke checks for both planets. **Full smoke test, run alone: 208/208.**

## Checkpoint: build 65 — a giant roller coaster on the Moon
- **The family asked** for a giant roller coaster on the Moon.
- **Where:** in the Moon's crater valley (area 2), with the station by the path at +96 m (between the moon rocks and the end of the area). Tap the car, or PAW at the station.
- **The track** (about 330 m, built in `planets.js` `moonCoaster`):
  - a clicking chain lift up to about 17 m, then a big drop and a camel-back hill;
  - a full loop-the-loop (a little corkscrewed, so the track never meets itself) and bunny hops;
  - then a swoop round behind and a long return back to the station;
  - two pink rails, white ties and purple posts; ties and posts are one mesh.
- **The ride** (`main.js` `G.startCoaster`, `coasterRide`):
  - the chain lift is steady, then the speed comes from the height you have dropped (fast down the drop, slower over the hills, up to 15 m/s);
  - the car follows the track and turns over in the loop, and your character tilts with it (upside down at the top);
  - PAW cannot drop you out mid-air; the camera follows you behind the scenery;
  - at the end you step out at the station ("Tap the car to go again!").
- **Cost:** only on the Moon, only while its crater valley is built: about 12 draw calls (rails 2, ties and posts 1, car 1, station 8 small boxes).
- **Verified:** a ride in the test browser (desktop, software rendering) reached 16.9 m, went upside down at the loop's top and ended at the station, with no page errors; screenshots. A new smoke check rides it end to end. **Full smoke test, run alone: 199/199.**

## Checkpoint: build 64 — fixes from the family's 16 phone screenshots
- **Pictures the family disliked:**
  - (The station picture discs were removed for a moment by mistake; the family meant the colouring pictures. They are back.)
  - **The floating 👂** in the Whispering Woods is now a little wooden birdhouse on a post. Tapping it plays the owl call as before.
  - **The pier whale** was a flat grey blob. It is now a friendly blue whale with a pale belly, eyes and a tail fluke that waves; tapping it still spouts.
- **Overlaps:**
  - **Rocket:** its pad sat on the colour pond and over the path. The rocket moved 686 → 693, further back, and the pond moved back from the path.
  - **Toy Town:** the balloon basket stood in front of a house (balloons rose up its wall); it is now in the gap between houses (x 651.5).
  - **Farm:** the tractor is further from the fence.
  - **Stream bridge:** it is now a planked wooden bridge with edge beams (one mesh). The stream is as wide as the bridge, so no water shows on the path beside it, and the stepping stones are further upstream.
- **Looked odd:**
  - **The ice pond** is an oval, not a hard-edged rectangle.
  - **The shadow wall** has a purple frame and shows a bunny shadow from the start.
  - **The spin-art wheel** has paint and a pink rim from the start.
  - **The sticker wall** has soft polka dots.
- **The map (🗺️) shows real pictures:**
  - every place's button is a small real picture of that place (the house, the slide tower, the Ferris wheel, the castle, the hot-air balloon, the sailboat, the red barn, the igloo, the fox's burrow, the lighthouse, the bridge, Toy Town, the rocket…), with its emoji in the corner; it used to be the same generic drawing for many places;
  - the pictures are made by `tools/make-map-thumbs.cjs` and built into the game (`src/map-thumbs.js`, 16 pictures, 131 KB); re-run it when a place changes a lot.
- **The rocket's planet picker:** every planet is painted on a starry tile (Earth with land and clouds; cratered Moon, Mercury and Pluto with its heart; Mars with its ice cap; swirly Venus; Jupiter's bands and red spot; Saturn's and Uranus's rings; streaky Neptune) with its name under it, instead of a plain coloured ball. Drawn once on a small canvas when the picker first opens.
- **From the family's second set of 7 screenshots:**
  - **Grass and flowers** no longer grow on the path or the train track (both are kept clear).
  - **The colouring easels** (the "castle and rainbow" and "butterfly" pictures):
    - each part is now coloured then outlined in turn, so lines of hidden parts no longer show through;
    - the butterfly has real curved wings and antennae instead of overlapping ovals;
    - the colourable parts are the same, so saved colours stay.
  - **Trees inside rainbow arches:** the trees at 138 and 200 are moved back. The arch at 135 is removed: it stood half in the Wonder Lab's wall, with a bush in it.
  - **The Puzzles learning spot** shows a 🧩 puzzle piece instead of a pink 🧠 brain.
- **Cost:** the whale and the birdhouse are one mesh each (the whale's tail is a second); the 36 station discs are gone. Draw calls at the changed places are the same as build 63 (pier 66, woods 78, Frosty 78, trail 79, Lab 80 vs 84) and lower in the park and Studio.
- **Verified:** screenshots of every place (desktop, software rendering), no page errors; node checks 50/50; learning contracts. **Full smoke test, run alone on the final build: 198/198.** Smoke checks follow the moved rocket (PAW at x 692; landing at 695.5); the sky-whale tap is patient (it swims).

## Checkpoint: build 63 — zoomed out to see whole activities
- **The family asked** to zoom out more, to see more and do every activity.
- **Camera:**
  - 9 → 12.5 m away, 2.15 → 2.9 m up, aimed 1.95 m up instead of 1.15;
  - whole houses with roofs, the whole Block Builder wall, the top of the paint wall, the Ferris wheel and the hill steps now fit;
  - a little less of the train track shows.
- **Paying for the wider view:**
  - each sky cloud is one mesh (was 5);
  - the park kiosk is merged (32 pieces → a few);
  - inside each scenery slice, still pieces that look exactly alike and cannot be tapped are drawn as one mesh (607 pieces → 108 merged meshes);
  - a safety net (twice a second) restores the original pieces of a group the moment the game moves, hides, re-colours or reshapes one. On a walk through the world 10 groups were restored this way;
  - `?nomerge` turns merging off for comparison.
- **Measured (desktop, software rendering; `tests/perf/calls.cjs`, draw calls per frame, build 62b → 63):**

  | Spot | Build 62b | Build 63 |
  |---|---|---|
  | Park | 181 | 183 |
  | Studio | 131 | 149 |
  | Wonder Lab | 127 | 121 |
  | Castle | 188 | 195 |
  | Toy Town | 65 | 69 |
  | Frosty Peaks | 71 | 79 |

- **`tests/perf/ba.cjs`, build 62b → 63:**

  | Measure | Build 62b | Build 63 |
  |---|---|---|
  | Load | 31.0 s | 28.3 s |
  | Longest start-up stall | 21.7 s | 16.4 s |
  | Park, script ms/frame | 14.1 | 17.2 |
  | Creatures, script ms/frame | 12.8 | 9.2 |
  | Castle, script ms/frame | 17.8 | 15.4 |
  | Memory | 137 MB | 152 MB |

  - No long tasks in any view, and the map jump lost its 73 ms task. Shader programs are the same (114).
  - The extra memory is the original pieces, kept for the safety net.
- **Full smoke test, run alone: 198/198.**
- **Not yet tried on the iPhone.** Watch the Studio and Frosty Peaks: they draw the most extra. The adaptive graphics still lower quality by themselves if a phone runs slowly.

## Checkpoint: build 62b — overlaps from the family's video
- **The family sent a 6-minute screen recording** of the whole world on their phone and asked to fix everything that is messed up or drawn into something else. Every frame was reviewed at full size (one every 4 s).
- **Fixed:**
  - **Your character's things:**
    - the crown now sits ON the head (it floated above it);
    - the wand is held at the side (it floated 0.7 m away);
    - the balloons hang on short strings just above the head (they flew 3 m up, behind the buttons at the top).
  - **Start:** "Loading the 3D world…" no longer shows through the title card.
  - **Studio:**
    - the giant rainbow slide's exit ended inside the first xylophone keys; it now ends just before them;
    - the rainbow arch at x 51 had one foot in the sky ladder and half of it behind the paint wall; it is removed (the arches at 92 and 135 stay).
  - **Adventure Park:** the ABC learning spot stood under the Ferris wheel's leg. It is now in the clear gap beside the Fluffkin House (x 182).
  - **Race track:** its front kerb ran onto the path; the oval sits 1 m further back.
  - **Seaside:** the little boat was moored inside the pier's end; it is anchored 1.6 m further out.
  - **Gems:** three gems were lined up in front of the pier end, the igloo door and the tractor; they are moved beside them.
  - **Frosty Peaks:** the ice pond stuck out past the path towards the track (now trimmed). The sled-hill steps are icy blue, not grey boxes.
  - **Balloon Hills:** the hill's steps are wooden, not green boxes poking out of the green hill.
  - **West end:** the pink buffer at the end of the track merged with the pink first rainbow step; the buffers are wood-coloured now.
  - **Adventure Trail stream:** the water stops before the track, and the bridge has one railing at the back (the front one stood over the rails on screen).
  - **Toy Town tunnel:** it is centred in the gap between the houses. Build 61 had moved it the wrong way, into a house. The floating 🕳️ sign is gone: it showed as a black blob over the cave.
  - **🏠 markers in the world removed** (the family asked): the 🏠 signs at the ends of the Whispering Woods, Frosty Peaks, the farm, Ocean Pier and Balloon Hills, and the rainbow 🏠 portal at the end of the Art Plaza. The 🏠 button (top left) and the map take you home.
- **Not changed:**
  - Dawson steers the sky whale herself, so flying through the cloud castle is her choice.
  - When floating down from the whale near the Fluffkin House, the camera shows the house wall for about two seconds before catching up. That is a camera follow issue, noted in NEXT_TASKS.
- **Verified:** screenshots of every fixed place (desktop, software rendering, phone-sized screen, character with crown, wand and three balloons), no page errors; node checks 50/50, learning contracts. FULL_SMOKE_HERE

## Checkpoint: build 62 — Talk Together: live voices in Play Together
- **The family asked** for real, live voice between players of a multiplayer room (no text, no recorded messages, no other app), child-safe, on iPhone/iPad Safari and Android Chrome, without slowing the game.
- **What it is** (`src/voicechat.js`, wired into `src/multiplayer.js`):
  - **The call:** a WebRTC call between each pair of players in the room (a mesh: at most 3 calls per device). The audio is Opus (mono, ~32 kbit/s, FEC, DTX), always encrypted (DTLS-SRTP). Echo cancellation, noise suppression and automatic gain come from the browser.
  - **Call set-up:** through the room's own connection: `voice/<id>` (who has talking on) and a private inbox `sig/<id>` per player. The test relay forwards the same messages only inside one room.
  - **Controls:**
    - off by default; a grown-up allows it in ⚙️ (held): **🎤 Talking … On**;
    - in the room panel: 🎤▶ turns it on (the only moment the microphone is asked for); 🔈🔉🔊 volume (remembered); 🎤✖ turns it off;
    - beside 👫: a 🎤 button with a live red light, one tap mutes (🔇);
    - tap a friend's dot to block them (🚫): the call between you ends both ways, and their device stops calling until you undo it.
  - **Speaking lights:** a 🗣️ over a friend who talks, their dot glows in the panel, and my own 🎤 glows green. They are read from WebRTC's own audio level on a 150 ms timer, never in the frame loop.
  - **Repairs:**
    - a call in trouble gets an ICE restart after 3 s, and a new call after 12 s;
    - a friend who drops out of the room for a moment keeps the call (8 s grace);
    - a microphone taken away (phone call, background) is taken back when the game returns;
    - a reloaded game starts with talking off again.
  - **iPhone/iPad volume:** these ignore an audio element's volume, so the in-game volume goes through a Web Audio gain there. It falls back to the plain element if that stays silent.
  - **Nothing is recorded or stored.**
- **Database rules** (`firebase-rules.json`):
  - New `voice` and `sig` sections: only players in the room may write, and only the owner may read an inbox.
  - **Fixed an old mistake:** the build 56 rules used `numChildren()`, which Firebase rules do not have, so the full rules could never be published. The 24-line paint limit now uses the line numbers.
  - Checked on Firebase's own Realtime Database emulator: `tests/firebase-rules.emulator.mjs`, **26/26**.
- **Verified (desktop Chromium, software rendering, separate browser sessions with simulated microphones):** `tests/voicechat.cjs`, 34 checks: the live call connects in under a second; two-way Opus audio (packets and real sound level both ways); the voice plays out loud; speaking lights; mute → the friend hears true silence (level 0.0000), unmute → sound again; volume; blocking (and its messages ignored), unblocking; a stranger in another room can not reach the call; the room connection dropping while the voices keep flowing; a page reload and reconnecting; three players each hearing the other two; leaving, 🎤✖ and the grown-up switch all stop the microphone; the voice timer costs 0.16 ms per check; nothing in the save; no page errors. Final run: **34/34**. Also `node --test` (voicechat.test.mjs and all others) and the existing `tests/multiplayer.cjs`.
- **Also fixed in build 62 (found by the full smoke test, both older than this build):**
  - On a phone the top-right buttons wrap onto two rows since the fourth character (build 59). That caused two problems:
    - the Block Builder's tray sat under 🔊 and ⚙️, which hid its red block;
    - the empty corner of the button row swallowed taps on the world beneath (the sleepy owl could not be tapped).
  - Now only the buttons themselves catch taps. The block tray is a two-row strip placed just below the buttons, so it reaches neither 🔊/⚙️ nor the jump button.
- **Full smoke test, run alone on the final build: 198/198 passed** (screenshots and `tests/TEST_RESULTS.json` committed).
- **Smoke test updates (not weakened):**
  - The mechanic fox is tapped where it lives since build 60.
  - The Play Together check now expects 👫 to be shown, since the room service was set up in build 56. It still checks that nothing connects or downloads on its own, and that talking is off.
  - One narrow console exception: Chromium's own GPU-driver note "GPU stall due to ReadPixels". It comes from the character portraits' one-time readback at start-up (build 56, the Android fix). A better fix (asynchronous readback) is in NEXT_TASKS.
- **NOT yet tried on real phones or across different networks.** Two devices on the same home Wi-Fi should connect with the built-in STUN servers. Phones on mobile data or strict Wi-Fi may need the optional TURN relay (MULTIPLAYER.md, "Different networks").

## Checkpoint: build 61 — overlapping graphics fixed across the game
- **The family asked** to go through the whole game and fix every place where graphics overlap.
- **How they were found:** a new screenshot tour, every 16 m from x −826 to 940, plus the house (both floors), the castle, underground, the Sky Kingdom, the underwater world and the planets.
- **Fixed:**
  - **Ocean Pier (x −669 and −535):** the sea ended in straight cut edges at both ends. Grassy headlands now hide them, like the beach one.
  - **The Whispering Woods fox burrow (x −263):** gem g12 sat inside the burrow, on top of the fox. It is moved to x −259.5. Saved gems keep their id, so nothing is lost.
  - **The secret tunnels:** the floating 🕳️ sign touched the top of the rock dome. It now bobs clear above it.
  - **The Toy Town tunnel (x 612)** was pushed into the corner of a house and against the ball cannon. It is moved to x 609.6, and the tunnel from the woods arrives there.
  - **The learning spots** (🔢 🔤 🎨 🧩 🔬 🎵 🙂): the yellow "tap here" ring was drawn stacked in front of the spot's own glowing ring, so there were two rings on top of each other. Only the spot's own ring shows now.
- **Verified:** before and after screenshots of each place (desktop, software rendering), with no page errors.
- **Not yet tried on the real iPhone.**

## Checkpoint: restore (2026-11-16) — back to build 59 plus build 60; builds 61–77 undone
- **The family asked** to undo the graphics changes made by another session after build 59 (builds 61–77: terrain and mountains, instanced park trees, moving water surfaces, box collision and others, then a partial rollback that served a frozen copy of build 59 from `discovery-world/play59/`). They also asked to keep this chat's build 60.
- **Done as a normal merge (no history rewritten):**
  - `discovery-world/3d` is exactly build 60: build 59 plus the build 60 fixes (fireplace, water off the track, beach headland, fox, light eyes).
  - The files builds 61–77 added (`collision.js`, `terrain.js`, `worldcheck.js` and their tests) are removed.
  - The automatic rebuild (`.github/workflows/build-3d.yml`) is back as it was at build 59.
  - `discovery-world/index.html` points to `3d/` again.
- **Kept:** all backups (including `3D_build74_before_collision_repair_index.html`) and the `play59/` folder, so any Home Screen icon saved with that address still opens. That copy stays on build 59.
- **To find builds 61–77 again,** see the commits between `adcca07` and `3dbcd61` on `main`.

## Checkpoint: build 60 — graphics fixes from a whole-game tour, and a lighter carousel and critters
- **How the problems were found:** a screenshot tour of the whole game (`tour.cjs` in the session; every 20 m across the world, inside the house and castle, underground, the underwater world, the Sky Kingdom and every planet).
- **Fixed:**
  - **The fireplace:** the flames floated in front of a solid block, half a metre off centre. It is now a real fireplace: pillars, a mantel shelf, a dark recessed firebox with a softly flickering glow, two crossed logs and a stone hearth. The flames stand on the logs inside the opening and flicker up from their base.
  - **Water and ice over the train track:** the woods creek (x −226), the Frosty Peaks ice pond (x −361) and the Adventure Trail stream (x 450) all ran over the rails and the strip in front. They now stop just before the track.
  - **The beach's sea** ended in a hard straight cut where the woods begin (x −156). A grassy headland now hides the end.
  - **The fox** wandered into the wall of the pink building beside it. Its home is moved a little away.
- **Faster:**
  - The carousel ponies and the nine wandering critters now use light eyes (4 parts per eye instead of 8: no cornea gloss layer, one catchlight instead of three, no lower lid). These eyes are small on screen there, and they still blink and glance. Your own character, pets and following buddies keep the full eyes.
  - Measured: the carousel draws 126 → 78 parts, each critter 8 fewer, and the park view 230 → 198 draw calls per frame (desktop, software rendering; see PERFORMANCE_LOG).
- **Not yet tried on the real iPhone.**

## Checkpoint: build 59 — Sprout, a fourth main character
- **The family asked** for a fourth character, since up to four players can play together now and there were only three.
- **Sprout** (`characters.js`, `sproutSpec`) is an original leaf sprite:
  - a round, velvety mint-green body (the same kind of soft material as Pip's, so no new shader);
  - two leaf ears that point up like sprouting leaves and spring when it hops;
  - big violet eyes that blink and glance, like the others;
  - a pink flower on a stem on top of its head, which sways as it walks and spins when it jumps or giggles;
  - a curly leaf tail, rosy cheeks and a smile.
- One sculpted body on its own skeleton, like Pip, Zuzu and Jelly, with its own walk (a bouncy step, swinging arms, the flower swaying after everything else) and the same waves, looks and hops when idle.
- **Choosing it:**
  - It appears on the title screen and in the top bar (four pictures).
  - Its picture is drawn by the game like the others (the Android picture fix reads four pictures now).
  - Saves remember it, the 🎨 colour styles work for it, and its jumps are between Pip's and Zuzu's.
- **Multiplayer:** others see Sprout. A game that receives a character it doesn't know (an older or newer build) shows Pip instead of breaking.
- **Verified (desktop, software rendering):**
  - Screenshots of the title screen, standing and jumping.
  - No page errors, and no new shader programs (150 before and after choosing it, in `?test`).
  - Unit tests 47/47 and learning contracts 41/41.
  - Browser tests: see the PR.
- **Not yet tried on the real iPhone.**

## Checkpoint: build 58 and earlier (another session): see below

## Checkpoint: build 56 — Play Together, a world you share
- **The family asked** for multiplayer to become a truly shared world, not just player-position markers. The Firebase
  project they made is now in the game.
- **What the room shares (`src/multiplayer.js`, new `src/shared.js`):**
  - **the players** (build 55): each other's creatures, colours, pets;
  - **the Block Builder wall**: a block placed or erased on one device is written as `objects/b<i>` and applied on the
    others; remote blocks are noted and the wall is rebuilt once a frame (never one rebuild per block);
  - **the big paint wall**: finger lines are batched (at most 24 lines, sent about three times a second) as
    `objects/s<id>`, drawn on the other devices in the same wall coordinates, and 🗑️ writes a clear that erases the room's
    strokes for everyone;
  - **pets**: each player's pet recipes travel in their own player entry (`ps`), and up to two of a friend's pets walk
    behind them on your device;
  - **a 👋 wave**: an `events` entry, removed again after half a minute, shown as sparkles, a sound and a waving hand.
- **The room keeps its world:** objects are not deleted when a player leaves, so the tower and painting are still there
  when the same four-animal code is used again. Paint strokes are capped (60 batches, oldest dropped for everyone).
- **Small and safe:** `src/shared.js` holds every limit and check (block cell/type, paint colour and line, pet recipe, a
  wave) and `tests/shared.test.mjs` checks them without a browser. `firebase-rules.json` checks the same things again in
  the database: only the three small shapes are accepted, text is refused, each device writes only its own player entry,
  rooms hold at most 4. Rooms live under `dw3/rooms/<CODE>`, so an older game's rooms cannot collide.
- **Config:** `src/mp-config.js` now holds the family's Firebase project (the same values an earlier Copilot change had
  put in the 2D game, which has since been removed), so the 👫 button is no longer hidden. The database rules still have
  to be pasted once (`MULTIPLAYER.md`, step 3).
- **The build is now made on GitHub:** this environment has no terminal, so `.github/workflows/build-3d.yml` runs
  `npm ci` and `node build.mjs` when the 3D source changes, commits the rebuilt `index.html`, `mp-firebase.js` and
  `version.json`, and Pages publishes them. The service-worker cache name is now `dawsons-world-v56`.
- **How verified (and what is NOT):**
  - the pure rules were written to be checked by `tests/shared.test.mjs` (runs in the workflow; `continue-on-error`, so
    a failing check cannot stop the build);
  - `tests/multiplayer.cjs` gained four checks for the shared world (a block and a paint line crossing between two
    browsers, and a wave);
  - **not run here:** no browser and no Node in this environment, so neither the Node checks nor the two-browser test nor
    the smoke suite were run against this build. **Not measured:** no performance numbers (see below). They must be run
    on a machine with Node and Playwright, and then on two real devices as `MULTIPLAYER.md` says.
- **Performance safeguards (not measured):** with no room nothing is created at all (same code path as before, the only
  additions are no-op hooks); remote pets are limited to 2; a friend's arriving blocks cause at most one wall rebuild
  per frame; paint arrives in batches; nothing new is drawn per frame when alone.

## Checkpoint: build 58 — a refused room can no longer close the game; `?mpcheck`
- **Reported:** creating a room showed the purple "Oops! … Permission denied" screen. A Firebase rejection was reaching
  the page's unhandled-rejection handler, which replaces the whole game with that box.
- **Fix (`src/multiplayer.js`):** joining is wrapped (both around the transport's join and around the whole join), so a
  refusal speaks/shows a picture message and returns to the room panel; a small classifier names the likely cause
  (rules not pasted, sign-in off, no internet). Playing alone is untouched.
- **New `?mpcheck`:** a troubleshooting page inside the game. It prints the project and database address, whether
  anonymous sign-in works, and the result — with Firebase's own code and message — of reading `dw3`, reading a room's
  players, and writing a player and a block; the test room `AAAA` is removed afterwards. Nothing happens without the
  flag, and it is not part of normal play.
- **Rules simplified (`firebase-rules.json`):** the wildcard-key `matches()` checks were cosmetic; they are gone (key
  length and the data shapes are still enforced), so the ruleset is less likely to be refused when pasted.
- **Not verified here:** no browser or Node, so this was not run. An unauthenticated probe of the live database returns
  "Permission denied", which the rules intend — the signed-in `?mpcheck` result is what will show the real cause.
- **What `?mpcheck` showed on the live site (build 58):** project and database address match `src/mp-config.js`, and
  `sign-in: OK` (anonymous sign-in works), but every read and write under `dw3/rooms` returns `PERMISSION_DENIED`. So
  the published rules on that database are not the ones in `firebase-rules.json` (never applied, applied to Firestore,
  or applied to another instance). `firebase-rules-simple.json` was added as a minimal, hard-to-reject paste for that
  case; the full rules can follow once rooms work.

## Checkpoint: build 57 — Android/Pixel rendering fixes (PR #56 by zyzil)
- **Reported:** on a Pixel 10 Pro XL the character-selection pictures were blank and movement sometimes produced a black
  flash.
- **Portraits (`src/main.js` `renderPortraits`):** each of the three pictures is now read straight out of the WebGL
  drawing buffer with `gl.readPixels` (the old copy of the main canvas could come back empty on Android), its rows are
  flipped into the same 128×128 ImageData and encoded as before. Empty reads and a lost context are rejected, the render
  target, viewport, scissor and shadow state are restored in `finally`, and the pictures use the independent cache key
  `ddw3-portraits-readback-v1`, so pictures cached blank by the old path regenerate.
- **Black frames (`requestResize`/`checkSize`):** a resize clears the canvas, and the adaptive-quality step ran at the
  end of a frame — after the picture had been drawn. Window/visualViewport/orientation/visibility/ResizeObserver and
  quality changes now queue a single resize and apply it at the start of the next frame (boot sizing stays immediate; a
  queued request waits while the 3D playroom is open). Shadows, antialiasing, shaders, post-processing and the quality
  profiles are unchanged.
- **Tests:** `tests/android-rendering.cjs` added (portrait identity, empty-read recovery, rotation, adaptive resize,
  coalescing, playroom deferral, save preservation); `tests/smoke3d.cjs` now waits for the slide exit's intentional hop
  to reach the floor before its **unchanged** landing assertion.
- **Measured by the contributor (desktop, software rendering):** mixed timings, including slower samples and long
  tasks; warm-cache creature/castle draw calls and triangles match exactly; no new shader programs and no in-view
  resizes; full smoke 195/195 on their branch. **The parent tried the fork on the Pixel and reported it looks good.**
  Quantitative Pixel/iPhone performance was not measured, and this merged build was not re-run here.
- **How it was merged:** PR #56 was based on build 50, so it conflicted with main. `src/main.js` merged cleanly with the
  build 55/56 shared-world changes; the only conflicts were this documentation, the generated `index.html` (taken as
  build 56 and rebuilt from the merged sources by the build workflow) and one smoke-test wait line (the PR's). The
  combined build is **build 57**, so phones already on 56 update themselves.

## Checkpoint: build 55 — Play Together (online multiplayer, private family rooms)
- **The family asked** for 2–4 players on different devices and networks to see each other in the world.
- **How it works (`src/multiplayer.js`):**
  - The 👫 button opens big picture buttons: 🏠✨ Create and 🔑👫 Join.
  - **Create** makes a room whose code is four animal pictures (12 animals, 20,736 codes). The voice reads them out.
  - **Join** shows a 12-picture keypad; pressing the same four pictures joins.
  - ↩️ joins the last room again. 🚪 leaves.
  - No public lobby, no chat, no names.
- **The other players:**
  - Each other player's own creature walks, jumps and rides where they really are, drawn about 150 ms in the past between two received positions (interpolation), so movement is smooth.
  - Each player has one of four colours: a ring under them and a gem over their head.
  - Others are drawn and animated only in the same place as you (outside, house, same planet) and within 80 m.
- **What is shared:** movement only (position, facing, on the ground or riding, which creature, colour), 8 times a second while moving and every 2 s when still. Saves, pets, creations and rewards stay on each device; nothing is written to the saved game.
- **Connection problems:**
  - Phones lose and regain connections: the game says so, and puts you back in the room when it reconnects.
  - A player who vanishes is removed (Firebase on disconnect; otherwise after 20 s of silence).
  - After a reload, for example the automatic update from build 51b, the game rejoins the same room by itself.
  - A full room (4) politely says no.
- **Backend:**
  - **Firebase Realtime Database** with anonymous sign-in. The family chose it: free Spark plan, no card, works on cellular.
  - Firebase's code is a separate file, `mp-firebase.js` (314 KB), downloaded only on Create or Join. The game file stays the same size (8,971 KB), and solo and offline play are unchanged.
  - Until `src/mp-config.js` is filled in, the 👫 button is hidden.
  - Setup, security rules (rooms of at most 4, small number fields only), costs and two-device testing are in `MULTIPLAYER.md`.
- **The ⚙️ panel now shows the build number.**
- **Verified (desktop, software rendering), with two independent browsers (separate storage) through a local stand-in relay (`tests/mp-relay.cjs`, `tests/multiplayer.cjs`):**
  - create and join by the pictures;
  - each sees the other, smooth walking with no backward steps, jumping, different colours;
  - a dropped connection comes back in the room;
  - four players together (with light stand-in clients); a fifth is told the room is full;
  - closing the game removes the player for the others;
  - 🚪 leave, ↩️ rejoin, and rejoin by itself after a reload;
  - nothing in the save; no page errors.
- **Not yet verified:** the real Firebase service (this test machine cannot reach it, and the project does not exist yet) and real devices. The two-device steps are in `MULTIPLAYER.md`.

## Checkpoint: build 54 — Earth graphics, second batch: crates, hay bales, boulders, a rippling stream (2026-11-15)
- **The climbing stacks were plain blocks.** Now (`src/earthkit.js`, each stack ONE painted mesh):
  - Ocean Pier: planked wooden crates with frames, a diagonal brace and corner bolts (`crates`);
  - Happy Farm: straw-streaked hay bales tied with two cords, loose straw sticking out (`hayBales`);
  - Balloon Hills and the Adventure Trail lookout: lumpy boulders with cracks and a flat mossy top (`boulders`).
  - Every stack uses exactly the old boxes' sizes and places, so the steps you stand on (`c.plat`) have not moved.
- **The Adventure Trail stream** ripples and shades from pale to deep (`makeSea`), instead of a flat blue slab.
- **Verified (desktop, software rendering):** before/after tour screenshots, no page errors; full smoke test result recorded below when it finishes.
- **Not yet tried on the real iPhone.**

## Checkpoint: build 53 — Earth graphics, first batch: real Toy Town houses and a sea that moves (2026-11-15)
- **Why:** a tour of every district (28 stops, screenshots) showed the middle of the world is polished, while the outer districts still had placeholder shapes: Toy Town's houses were plain coloured blocks with a pyramid on top, and every sea was a flat blue sheet.
- **Toy Town houses** (`src/earthkit.js`, `toyHouses`): walls that darken towards the ground, a ridged roof with overhanging eaves painted in rows of tiles, a chimney, a framed door with a round window, a knob, a step and a striped awning, windows with cross bars, shutters and flower boxes, a flag on some. All nine houses are ONE mesh (painted colours), replacing 18 meshes. A little smoke rises from the chimneys while you are near.
- **The sea** (`makeSea`; the beach at x −86 and the Ocean Pier): pale shallows with foam at the shore, turquoise, then deep blue far out, with rolling waves that catch the sunlight. About a thousand points are moved each frame, only while the camera is near.
- **No new shaders when walking in:** both use the painted materials already compiled during loading (`warmPaint`). The shader count is the same at every stop of the tour (149; it was 148: one more is compiled during LOADING because the beach sea is part of the world from the start).
- **Verified (desktop, software rendering):** tour screenshots of Toy Town, the beach and the pier before and after; no page errors. Full smoke test, run alone on the final build: **195/195 passed**, no console errors or warnings.
- **Not done yet (next batches):** see `NEXT_TASKS.md`, "Earth graphics".
- **Not yet tried on the real iPhone.**

## Checkpoint: build 51b — updates arrive by themselves on the Home Screen app (2026-11-15)
- **The family's report:** the iPhone still showed build 48 while builds 49–51 were published. Cause: an iPhone Home Screen app is not reloaded when opened again; iOS brings the same running page back from the background, so the page check in `sw.js` never ran. (Separately, the Pages deployment of PR #55 failed and #57 fixed it: build 51 went live at 03:30 UTC on 2026-11-15.)
- **Fix:** `build.mjs` writes `version.json` (`{"build":"51b"}`). At start-up and each time the game returns to the front (`visibilitychange`, `pageshow`), `checkForUpdate` in `main.js` fetches it uncached; if the published build differs, it saves and reloads. It reloads at most once per published build (remembered in `sessionStorage`), and never without storage, offline, from a file, or inside a frame. The service-worker cache name is now `dawsons-world-v51b`.
- **Each build must keep `GAME_BUILD` unique** (the check compares it with `version.json`, which the build writes from it).
- **Verified (desktop, local web server, Playwright):** same build: no reload; newer build published: one reload; asked again: no second reload; no page errors. Node checks pass. The full smoke test was NOT run for this change (no gameplay code changed). **Not yet confirmed on the iPhone:** the phone must load this build once the old way (close the app fully and reopen) before the check exists there.

## Checkpoint: build 51 — smoother planet preparation and reliable flight cancellation (2026-11-15)
- Kept the planet graphics and build 50's larger Moon/Mars. Terrain and sky textures now build in scheduled slices instead of blocking a countdown or arrival in one large task. Golden geometry/pixel checks preserve their appearance.
- Startup rehearses planet sky, dust, sky bodies, rings, transparent ice and lightning materials in the rendering pipeline. Small resident representatives retain the shader programs when planets are freed. Loading no longer finishes before rehearsal completes, including the delayed startup compile pass and first-use metadata.
- Private Saturn/Uranus ring textures are disposed on unloading; shared painted skies and warm shader materials remain available for reuse.
- Flights await destination readiness. Home/map travel aborts pending construction and delayed flight callbacks, reveals Dawson and releases the launch lock. Failed preparation is cleaned up and can be retried.
- Fixed the smoke synchronization: the slide check waits for the intentional exit bounce to land; pet taps wait for three distinct settled animation frames and aim at the rendered pet. Assertions are retained, and a missing waiting pet is reported without aborting the rest of the suite.
- Verified on desktop: 40 Node checks; 41 learning contracts; saved-world regressions; shader regression across all nine planets and expanded activities (zero new variants, zero shader waits, no page errors); real controls for Home/map cancellation, direct-flight cancellation and retry after preparation failure. Each flight recovery check subsequently reached the real Moon.
- Performance: see `PERFORMANCE_LOG.md` for before/after timings and repeat profiling. These are SwiftShader desktop results, not physical iPhone measurements.
- Save lifecycle regression: valid reload retains pets, crown, wand and a progress marker; same-context and isolated corrupted saves start fresh; saving recovers without page errors. The full smoke corruption case now isolates its storage context, verifies the injected seed and waits for the ready screen instead of a fixed delay.
- Removed a redundant non-indexed conversion from Uranus crystals, preserving geometry and eliminating console warnings; a regression captures warnings during their construction.
- Full smoke suite run alone on the final rebuilt artifact: **195/195 passed**, including expanded Moon/Mars, actual rocket controls, save corruption recovery and zero console errors/warnings. Updated `tests/TEST_RESULTS.json` and all smoke screenshots. PR #55 remains open for the user to merge; physical iPhone confirmation is pending.

## Checkpoint: PR #55 conflict resolution — graphics work remains unfinished
- Merged main `02de466` into the planet graphics branch, preserving both the sculpted scenery and build 50's 330 m Moon/Mars, streamed areas, countdown preparation, distant-alien sleeping and departure cleanup.
- Adapted expanded aliens and rocket signs to the sculpted models. Expanded terrain covers the longer worlds; Mars sunset changes the shader sky through an explicit color callback. Shared painted materials survive unloading, and per-planet sky references are released.
- Regenerated the offline `index.html`; retained build number 50 from main. This checkpoint does not publish the graphics overhaul or merge PR #55 into main.
- Verified: build; all six `tests/*.test.mjs` files; learning contracts (41 activities); saved-builder/creature world regressions; independent review; focused desktop software-rendered browser check of all nine planets, expanded activities, rocket signs and cleanup on Earth (no page errors).
- Performance: before/after measurements are recorded in `PERFORMANCE_LOG.md`. Shader pauses and worse measured timings remain; this is not a performance-approved release or a physical iPhone result.
- Full smoke suite attempted alone: 42 checks passed, two failed (slide landing and pet tap), then the test aborted at `tests/smoke3d.cjs:142` because no waiting pet was found before accessing its `root`. These checks and the pet implementation are unchanged from main; no claim is made that they pass on either baseline. This checkpoint has no full smoke-test clearance. The focused planet integration check passed separately.

## Checkpoint: build 50 — bigger planets (the Moon and Mars first), only the current planet in memory
- **The family asked** for much bigger planets with many more activities, and above all no extra lag. This build changes the system first, then expands two places.
- **The planet system (`space.js`, new `planets.js`):**
  - Places are now up to 330 m long instead of 110 (places are 400 m apart).
  - Each new area is built only when she walks within 70 m of it, in small steps over several frames (terrain, then the activities, then shader compile, then shown).
  - When she flies away, the whole planet is freed: meshes, materials, tap targets, PAW targets and floors. Only the planet she is on is ever in memory.
  - The destination planet is built during the 3-2-1 countdown, not on arrival.
  - Aliens far from her (over 45 m) rest and cost nothing.
  - New scenery uses two shared unit shapes (a ball and a box), scaled.
  - A little rocket sign at the start of each new area takes her back to her rocket.
- **🌕 The Moon:**
  - **Crater Valley:** a giant crater with a bouncy middle (low-gravity bounce), and a pretend explorer station with a dish that "calls Earth" (a radio message takes about 1 s).
  - **Moon phases toy:** each tap moves the shadow: new, crescent, half, full.
  - **Collecting:** moon rocks for a sample box, counted.
  - **Moon Mountains:** big steps up to a star.
  - **Hidden cave:** glowing crystals light up when she walks by and sing when tapped (said to be pretend).
  - **Shape sorting:** round, square and triangle rocks into matching holes.
  - **The moon buggy** (real astronauts drove one).
  - **Footprints** stay in the moon dust wherever she walks (one instanced mesh of 40 prints; no wind on the Moon).
  - More Moonbeam aliens.
- **🔴 Mars:**
  - **Canyon Country:** two mesas to climb, with a view and the Valles Marineris fact.
  - **Five rocks that say what they are:** rust, layers, volcano, ice, river-rounded.
  - **An ice cave** (real Mars has underground ice).
  - **A blue sunset:** tap the sun and the sky turns blue (true on Mars).
  - **The Explorer Station** (said to be pretend): a door that opens, and a greenhouse where tapping the pots grows plants up to a tomato.
  - **The Ingenuity helicopter** flies.
  - **Count Mars's two moons.**
  - **A flag trail:** red, yellow, green, blue, in order, with unlimited retries.
  - More Marslings.
- **Verified (desktop, software rendering):**
  - No page errors.
  - Shader programs unchanged (138 in `?test`).
  - Every new activity reports its discovery.
  - She can walk up the Moon mountain (to 7 m) and the Mars mesa (6 m) by holding ▶.
  - After flying to Mars, the Moon is gone from memory.
  - New smoke checks: length, activities, one planet in memory, rocket signs.
- **Not yet tried on the real iPhone.**

## Checkpoint: build 49 — 🎈 Balloon Hills, a new region past the pier
- **A new streamed district** (`builders.hills`, x −800 to −668). Map tile 🎈, train station 🎈 at x −788, gems g19 (hilltop) and g20.
- **Activities (pictures, sounds and voice only):**
  - **Hot-air balloon:** tap or PAW, and it puffs up and floats gently back down. The camera steps back and looks up to watch (`G.camPull`, `G.camLift`).
  - **Kites:** tap one and it loops the loop.
  - **Grassy hill:** climb the steps and PAW on the rainbow mat at the top to slide down. Gem on the top.
  - **Mountain goat:** each tap is one hop up the rocks, counted aloud ("Hop! One!", "Two!", "Three!").
  - **Echo rock:** hello comes back softer and softer (loud and soft).
  - **Wind chimes:** long tubes sing low, short tubes sing high. PAW rings them all, low to high.
  - **Dandelions:** tap and the seeds blow away on the wind; they grow back.
  - A 🏠 sign takes you home.
- **The world end moved:**
  - The left rainbow stairs and Sky Kingdom gate moved from x −666 to −798 (`EXP.xMin` −698 → −830).
  - Train line `TRAIN.x0` −666 → −798.
  - Ground, path and the pink kerb extend to −836.
  - Saves restore up to −794.
- **Fixed on the way:** PAW at the top of the Frosty Peaks sledding hill never started the sled. PAW only reaches things within 3 m of her height, and the sled counted as ground level while she stood 4.8 m up. The sled and the new hill mat now carry their real height.
- **Investigated (performance): the "walk into the Adventure Trail" long task.** A CPU profile of that walk (`tests/perf` style, 200 µs sampling) found no JavaScript run longer than about 18 ms, while the browser reported a 70 ms task at x 454. So the time is not spent in the game's code; most likely it is the software renderer (SwiftShader) waiting on itself. Recorded in NEXT_TASKS; no change made.
- **Verified (desktop, software rendering):**
  - Every activity, the slide by PAW, the 🎈 station first on the line and the moved sky gate, all checked in a browser.
  - No page errors.
  - Screenshots of each spot.
  - New smoke-test checks (map, the six activities, the slide, station, sky gate).
- **Short screens:** the extra map picture and train station did not fit on 320 px tall phones. A short-screen layout fixes it (6 map columns, 44 px station buttons, the smallest comfortable touch size).
- **Test fixes (not game bugs):** Biscuit can stand behind the slide's tube for several seconds (more tries); the unicorn wanders (tap it where it is).
- **Full smoke test 189/189, devices 11/11** (desktop emulation).
- **Not yet tried on the real iPhone.**

## Checkpoint: build 48 — climb into the rocket, the big red button, a real lift-off
- **The bug the family found:** PAW at the rocket blew bubbles. The Lab Gardens rocket (build 45) was placed at x 698, exactly on the bubble fountain. Both had PAW targets at 698, and the fountain's came first in the list. The rocket and its pad now stand at x 686, between the frog pal (678) and the fountain. `ROCKET_PAD` follows it, so flying home lands at 688.5.
- **The rocket ride** is a new ride type in `main.js`, `P.ride = { type: 'rocket', phase }`:
  - **board:** she walks to the door, hops in and disappears. Her portrait shows in the round window as a sprite; the sprite shader is already warmed, so it needs no new shader. Crown, wand and pets stay behind (`G.playerHidden`).
  - **in:** the planet pictures appear. Picking one shows `#blastBtn`, a big pulsing red button with the chosen planet as a badge, and the voice says "Press the big red button!". PAW also presses it. JUMP or ✖ climbs out.
  - **count:** a three-second 3-2-1 with rumble (shake), smoke from the pad and the flame flickering on.
  - **lift:** the rocket accelerates up on a two-cone flame with sparks and smoke. The camera rides up with it, pulled back a little (`G.camLift`, `camT.rk`).
  - **land:** at the destination the rocket starts 26 m up and slows to a gentle touchdown with its flame and a puff of smoke. Then she climbs out beside it.
  - The timing uses the wall clock, so a slow screen doesn't stretch the ride.
- **Every rocket registers itself:** Earth's in `expansion.js`, each planet's in `space.js` (`registerRocket`; it is marked dynamic so scenery slicing never hides it). Because of this the same ride works from every planet. If no rocket is near (the old test path), the picker still flies you straight there.
- **Verified (desktop, software rendering):**
  - A scripted run of PAW → in → Mars → red button → countdown → lift → landing → out → fly home → ✖ climbs out: no page errors, shader programs unchanged (103 at real settings, 138 in `?test`), and no slow shader waits measured around the flight.
  - Screenshots at frozen moments of the countdown, lift-off, high flight and Moon landing.
  - The button sits beside the rocket and overlaps no control at 844×390 or 1024×768.
- **Smoke test:** new checks cover PAW entering the rocket (not bubbles), the red button appearing without flying, and the countdown then lift-off; plus landing and climbing out on the Moon. The planet tests now wait for the ride to finish (`flyTo`).
- **Also from the family's screenshots:**
  - **Uranus Rollers sank half into the ground.** The cube spun around its bottom edge. It now turns about its own middle and rises onto its corner as it tips (height = 0.4·(|cos θ|+|sin θ|) + 0.05), so it rolls like a real box. The antenna was removed: it would poke into the ground upside down. Measured: the lowest point over 10 s of rolling stays 0.05 m above the ground.
  - **Crooked farm roofs:** the barn, the chicken coop and the pink stand at x −35 had the same bug as the house roof (turned, then squashed along the wrong axis). They are now turned in the geometry first. Their base corners were checked numerically: true rectangles (barn 7.1 × 4.4 m over a 7 × 4 m barn).
  - **The crown and wand floated high above her on the whale:** she is drawn smaller on rides. They now follow her drawn body, its position and size (`G.playerBody`).
- **Test fixes (the game was not at fault):**
  - The marble-ramp tap check now waits until the camera has stopped moving.
  - The rocket check reads the phases the game itself ran (`G.rkLog`), because the slow test browser can skip the short test-mode countdown between frames.
- **Not yet tried on the real iPhone.**

## Checkpoint: build 47 — every planet its own place, with aliens; builds 46 fixes
- **The family asked** to land on the gas giants too, with fitting activities and different aliens.
  - The gas giants now have walkable swirly cloud ground in their own colours. The voice says, kindly, that each is really made of gas; gravity is still the real 1-bar value.
  - Every place has its own sky colour.
- **Aliens**, one kind per planet: Moonbeams (one-eyed hoppers), Sizzlers (spiky, sunglasses), Floaties (jellyfish), Marslings (three-eyed), Bloonies (balloons), Ringlets (spinning, ringed), Rollers (cubes rolling sideways), Windies (wisps), Heartlings (hearts). Tap one and it greets you with its own sound.
- **Activities that fit each planet:**
  - Moon: flag, five moon rocks to count, Earth.
  - Mercury: the sizzling Sun, a day/night button.
  - Venus: erupting volcanoes, a thermometer.
  - Mars: the driving rover, a dust devil, Olympus Mons.
  - Jupiter: the Great Red Spot, lightning, counting its four big moons.
  - Saturn: ring-ice stepping stones, the hexagon storm, the rings.
  - Uranus: a ball rolling on its side, diamond rain.
  - Neptune: a windsock and gusts that push you, Triton's geyser.
  - Pluto: the slippery icy heart, Charon.
- **Build 46:**
  - **The flying whale vanished:** it had been filed into a scenery section, which is hidden far from the camera. It is now marked as moving. Reproduced on build 45 after flying 160 m; fixed.
  - **The house roof was crooked from above:** the scale was applied before the 45° turn. The turn is now baked into the shape.
- **Verified (desktop):**
  - Full smoke test 180/180 (new: every planet has its alien and 2+ activities; the whale stays in the scene while flying).
  - Device test 11/11; unit tests 25/25; programs 103.
  - Jupiter's hop is measured by the game every physics step (a slow test frame could miss it).

## Checkpoint: build 45 — a warmer voice, and a rocket to the planets with real gravity
- **Voice:**
  - Picks the most natural installed voice: Premium, then Enhanced (on iPhone the quality is in the voice id), then kid-friendly names (Zoe, Ava, Nicky, Samantha…), never "compact".
  - Natural pitch (1.04, a little brighter on excited sentences, 1.1) instead of 1.15, which made synthetic voices sound more robotic; an unhurried pace (0.9–0.96); "..." becomes a pause.
  - ⚙️ lists the installed voices: tap one to hear "Hi Dawson! Let's go and play!" (remembered).
  - The panel tells grown-ups how to download the free Ava/Zoe (Premium) voices on the iPhone.
  - Real device check needed: voices differ per phone.
- **The space rocket** (`src/space.js`):
  - **Launch pad:** in the Lab Gardens (x 698). Tap the rocket or PAW for a picture menu: Earth (home), the Moon, Mercury, Venus, Mars, Jupiter, Saturn (with rings), Uranus, Neptune and Pluto.
  - **Each place:** its own scene at x 5000 + 200·i, built on first visit and hidden otherwise:
    - Moon: craters, Earth in the sky and a flag.
    - Mercury: the Sun huge in the sky.
    - Venus: a hazy yellow sky.
    - Mars: red dust and a rover to tap.
    - Gas giants: a floating platform in the clouds, with cloud bands below, the Great Red Spot, and Saturn's rings.
    - Pluto: the white heart and Charon.
  - **Every place:** a striped metre pole, and the voice reports each new jump height.
  - **Real gravity:** game gravity × (g / 9.81), with g = Moon 1.62, Mercury 3.70, Venus 8.87, Mars 3.71, Jupiter 24.79, Saturn 10.44, Uranus 8.69, Neptune 11.15, Pluto 0.62 m/s². For the gas giants g is at the 1-bar cloud tops; they have no surface, and the voice says you're on a floating platform.
  - **Measured jump heights** (same jump): Earth 1.7 m, Moon 11.1, Mars and Mercury 4.8, Pluto 29, Jupiter 0.5, Saturn 1.5, Venus 1.8, Uranus 2.0, Neptune 1.4 m.
  - **Earth** in the menu flies you home to the launch pad.
  - No console errors; programs 103.
- **Build 44** (speed fixes from the real iPhone report) passed 172/172 and 11/11, and ships together with this build.

## Checkpoint: build 44 — fixes from the real iPhone report (build 43)
- **The report:**
  - The flat 30 fps cap is gone (likely Low Power Mode before): castle, house and studio 56–60 fps, but park 44 and creature area 40 fps at the lightest level.
  - Frame work was only 4 ms, so the graphics chip is the limit.
  - One 274 ms freeze "(Art Plaza)"; area changes 59–108 ms; the pool works on the phone.
- **The lightest graphics levels (4–5) now draw less:**
  - trees go to their simple shape beyond 8 m (was 16);
  - no fur layers at all;
  - grass drawn at 70% / 50% of the phone amount.
  - Desktop triangles at level 5 (build 43 → 44): park 560k → 436k (−22%), creatures 669k → 469k (−30%), castle 476k → 404k.
  - Screenshots look nearly the same.
- **The Art Plaza freeze (caused in build 43):**
  - Removing the neighbourhood signposts meant nothing drew a picture sprite early, so the first one met in play (the 🏠 at the Art Plaza end) waited for its shader (`getProgramParameter`, 550 ms on desktop).
  - The start-up rehearsal now draws one sprite (and the sky stairs).
  - Verified: walking 760 → the stairs has 0 long tasks.
  - The new `tests/perf/shaderwaits.cjs` checks the whole train line, the sky, the pool and the underwater world: no shader waits anywhere.
- **The report shows the real build number** (build 43 still said 42).

## Checkpoint: build 43 — the family's list
1. **Camera zoomed out:** CAM_DIST 7.6 → 9.0, plus an automatic pull-back at the Block Builder (like the castle's), so the whole 12 × 5 m wall is on screen. Before, the top rows were cut off.
2. **No more activity signs:**
   - The 7 Learning Corner signposts are now **play spots**: a glowing, sparkling ring on the ground with the corner's 3D toy floating and turning above it. Tapping still opens the games.
   - The floating yellow cone (it covered things) is replaced by a glowing **"stand here" circle** on the path.
   - **Every activity nearby twinkles** now and then (shared particles).
   - The neighbourhood signposts are removed (the map and train show every place).
   - Train-station signs are smaller and lower.
3. **A real seesaw** (Toy Town, x 638): the near end dips down so you can step on; it rocks you between about 0.2 and 1.9 m with a teddy on the other end; JUMP at the top is a super bounce (reached 5.9 m).
4. **The world ends climb into the sky:**
   - **Rainbow stairs:** both ends (x 908 → 932 and −666 → −690) have 24 rainbow cloud steps (0.4 m, walkable) up to a landing at 9.6 m. A rainbow gate there takes you to the Sky Kingdom. The world is a little wider (EXP −698 … 940); saved positions are never restored inside the stairs.
   - **A bigger Sky Kingdom:** the cloud path runs on from x 8 to 45.6. New activities: the moon (tap it and 10 stars light up, counted), cloud sheep (rain, then a rainbow), colour balloons (pop one and it says its colour), and bouncy clouds up to a high cloud with a star. No new star bits, because saved star bits are stored by list position.
5. **Steer the sky whale:**
   - ◀ ▶ / sideways drag fly it anywhere over the world (11 m/s); ▲ ▼ fly higher and lower (6–32 m). Areas stream in as you fly.
   - ▲ no longer throws you off; JUMP hops off and you float down gently (fall speed capped).
   - The camera pulls back and looks down while flying.
   - After a long flight the whale swims home out of sight.
6. **The deep pool and the underwater world** (`src/sea.js`):
   - A Splash Pool next to the beach (x −12 to −4). Tap it to dive into a deep tiled pool (its own place at x 3000+, built on first dive, hidden otherwise).
   - Swim down; a tunnel at the bottom leads into a 120 m underwater world: colour coral, 4 fish schools, a sea turtle, an octopus that squirts ink, glowing jellyfish, a shipwreck with a treasure chest (count 5 pearls), a clam, dolphins, a big whale far away, starfish, crabs, a shrimp, seaweed and bubbles.
   - Swim up to the top of the pool to climb out.
- **Merged-code lessons:**
  - `c.sprite` is now `c.toy` (3D toy models).
  - Every emoji in `expansion.js`, `learn.js` and now `sea.js` needs a toy model; the test caught 💕, 🗺️, 🪸 and 🏊, even inside comments and messages.
  - `G.sea` is the beach's sea plane, so the underwater world is `G.deepSea`.
- **Verified (desktop):**
  - Every feature by script: builder wall fits; seesaw heights 0.17 → 1.88 and a 5.9 m bounce; both stairs climbed and the gate → sky; whale flew 43 m right and up to 25 m, ▲ kept the ride, JUMP → float; pool → tunnel → all 10 sea activities → climb out, with shader programs 104 → 104.
  - `ba.cjs` 42 → 43, two runs each: park 10.9 → 11.1, creatures 8.7 → 9.6, castle 8.7 → 9.7 ms average. Each view was faster in one run and slower in the other: within noise. 0 long tasks; programs 102 → 102.
  - Unit tests 25/25 (the toy-model test now also scans `sea.js`).

## Checkpoint: build 42 — freezes say where; Clover the goat; friends play together (built on top of builds 40 and 41 from main)
- **The performance report says where each freeze over 250 ms happened:** the place name (Park, Toy Town, Ocean Pier…), the house, castle or underground, any ride, or a learning game. The build 36 iPhone report had two real 309–339 ms freezes with no location.
  - Verified (desktop): two deliberate 400 ms freezes are reported as "(Ocean Pier)" and "(in the house)". Other examples seen: "Park", "Playhouse, riding the slide".
- **Clover the mountain goat 🐐** lives on the Adventure Trail (x 494), the only neighbourhood that had no pal. Three taps to befriend; follows you; appears in 🐾 (9 pals); the save accepts `goat`.
  - Verified (desktop): befriends and follows to the park; no console errors. Shader programs on that route are 103 with and without Clover (build 39 gives the same 103), so no new shaders.
- The report's build number is 42.
- **Friends who follow you play together:** when two or more pals follow you and you stand still, now and then two neighbours face each other and hop, with hearts and a giggle (no new objects or shaders).

## Checkpoint: build41 — 3D pet nursery, creative play and world improvements

- Three original nursery pets hatch through picture-led play. Feeding, bathing, brushing, catch, optional bedtime, per-pet room colors, saved outfits and blankets use the same sculpted 3D pets, toy materials and real furnishings as the existing game. No declining needs, waiting or absence penalties.
- A shared viewport moves the existing renderer into native playrooms and restores it on close. World simulation pauses; cache and input ownership remain separate. Artwork is saved compactly and applied to actual fabric and framed surfaces.
- All41 learning activities use native 3D toys while retaining levels, demonstrations, voice, rewards and interaction targets. Physical world animals, fish, shells, gems, flowers and prizes are native cached single-draw models. Picture navigation, clues and editable artwork remain interfaces/surfaces.
- Fixed saved-builder removal after scene reparenting, hidden/detached targets receiving taps, temporary-resource cleanup, feeding visibility, repeated/stale learning rewards, demo progress, drag/paint cancellation, overlapping drop targets, X phonics, calm toy motion and scaled tablet HUD overlap.
- Core rendering/creature work reductions and eight-view performance measurements are recorded in PERFORMANCE_LOG.md. Results vary by view; no universal speedup or physical-iPhone result is claimed.
- Verification on desktop software rendering:
  - Full world sweep: **158/159 assertions passed**, with no console errors/warnings. The remaining fixed-duration stair hold stopped at k≈.992 before the top. A targeted real-touch rerun passed the exact null-stair/y=4.4 criterion, plus partway stop and downstairs checks, using bounded condition-based holds. Game JavaScript was unchanged; the subsequent HUD-only correction retained the identical compiled JavaScript hash. The original full report is retained honestly in tests/TEST_RESULTS.json; resolution is in tests/BUILD41_TARGETED_RESULTS.json.
  - Native nursery browser checks passed for hatching, all care, 3D snack dragging, real mouse/touch drawing, blankets/outfits, sleep/wake, reload with old collections, four nursery layouts and home entry.
  - All41 native learning scenes passed, including distinct model semantics, calm motion, actual hidden/detached raycasts and renderer restoration.
  - Both existing adventure integration/regression suites passed.11 changed HUD viewport layouts passed; these were viewport resizing checks, not eleven separate device identities or physical-device results.
  -24 state/audio/render-work unit cases passed, plus builder/model-swap regressions,337 one-draw model checks,58 distinctions and learning source contracts.
- One offline build41 bundle, cachev41 and previous published backup retained. The user merges the single release PR; real-iPhone playtesting remains a follow-up.

## Checkpoint: build 40 — connected adventures, one release

- Eleven optional picture adventures connect Fluffkin rescue, companions, learning, regional activities, art and Ocean Pier treasure. Progress and rewards are saved by stable event IDs; repeated/out-of-order discoveries cannot duplicate prizes.
- A picture/voice discovery book records sea creatures and places. Home and Art Plaza galleries keep compact painting and building previews, with saved souvenirs and a cushion choice. The pattern reward starts a small moving train in the house.
- Regional additions include an owl search with visible and audible clues, persistent snow friend, varied deterministic fishing catches, reusable shell clue, harvest/feeding milestones, sea discoveries and learning flowers.
- Illustrated map destinations show discovered activity pictures. The paw prompt shares its target selection with the indicator. Optional guide controls are at least 44 px and hide while creative tool trays are visible.
- Independent voice/music/effect settings, calm effects and gentle controls retain the existing master mute. Calm bubble, float/sink and magnet activities retain static visible outcomes. Musical creatures, castle toys and marble bins use the music channel.
- Existing save key and fields remain intact. Completed rescues can retell their story through pictures without resetting rescued babies. A detached home display is removed from both scene traversal and outdoor tap targets.
- Verified on desktop Chromium / SwiftShader (not an actual iPhone):
  - Full existing game smoke suite: **159/159**, no console errors or warnings, including old save/reload, creatures, rides, painting, building, farm, pier and learning checks.
  - Final focused adventure integration and regression suites passed after the home-display, music-routing and narrow-screen follow-ups. They check real activity callbacks, save reload, guide restoration, rescue replay, home routing, calm learning, music sources, woodland persistence, train movement and creative tray access.
  - Pure adventure state **8/8** and comfort/audio **3/3** tests passed.
  - **11 unique emulated screen sizes** passed. An older-iPad screenshot exceeded the device harness's original 30 s capture allowance; its rerun with the same 240 s screenshot allowance as the smoke harness passed every unchanged game/layout/touch assertion. Device results are in `screenshots/devices/RESULTS.json`.
  - Before/after performance and earned-reward measurements recorded in PERFORMANCE_LOG.md and tests/PERFORMANCE_BUILD40.json. Shader count remains 101; far home display detaches.
- Built to one offline HTML file; service-worker cache version is build 40. Previous published HTML retained in backups.
- After merging the newer main: rebuilt the HTML; reran all 11 unit checks, both focused adventure browser suites, and all three graphics-cap scenarios successfully on desktop Chromium.
- Delivery: repository access is now installed and the combined release is uploaded as PR #46. Latest main fixes for the iPhone graphics cap are retained; the PR is left for the user to merge.


## Checkpoint: build 39 — fixes from the first real iPhone report of the new builds
- **The report (iPhone, iOS 18.7, Home Screen app, build 36, 844×390 at 3×):**
  - start-up 3.8–4.8 s; moving between areas 130–300 ms; worst test frames 38–78 ms; frame work 7.7–8 ms;
  - a flat 30 fps everywhere (even the light house interior), so the phone is capping it. Likely Low Power Mode; the user has been asked.
  - Voice works: the sound button was off, and "Test the voice" spoke and finished a sentence.
- **Fixed:**
  1. **Time in the background no longer counts as a frame.** The report showed a "10,412 ms freeze": the app was in the background while the results were copied.
  2. **A 30 fps cap is recognised by trying.**
     - On the iPhone, the automatic graphics went 4→5→4 under the cap: a worse picture for nothing.
     - Now, when frames are at about 30 fps and seem slow, the picture drops to the lowest level for 6 s. If even that isn't faster, it is a cap: back to the previous level, no more lowering while the cap lasts, and the build 33 "room to spare" rule may raise the quality.
     - If it IS faster, the device really is slow: one level lower than before, and the "room to spare" rule is switched off (it measures CPU time only).
  3. **The report shows the real build number** (it always said "build 26").
- **Verified (desktop):** `tests/perf/capcheck.cjs` feeds recorded frame times to the automatic graphics:
  - (A) a jumpy 30 fps cap like the iPhone's: one 6 s test, then the best picture (level 0);
  - (B) a genuinely slow device (22 fps): steps down to level 5;
  - (C) a GPU-bound device at 30 fps that is faster when lowered: test, then level 3 (60 fps).
  - The first versions of this logic failed (C) twice; both were fixed before this checkpoint.
  - `ba.cjs` runs with adaptive quality off, so it can't show this change.
  - The full smoke test result is recorded in the commit after this entry.
- **Build 38 (🌊 Ocean Pier) after merge:** full smoke test 159/159, device test 10/10.

## Checkpoint: build 38 — 🌊 Ocean Pier (merged as #44)
- New district (x -668 to -536) with 7 activities (fishing, tide pool, musical buoys, dolphin, treasure, sailboat, whale), crates and gems g17–g18, Splash the seal 🦭, and a 🌊 station (20 stations).
- Walking in: 0 long tasks, programs 101 → 101, 71 calls and 104k triangles.
- `ba.cjs` 37 → 38: no slower. Full smoke test 159/159; device test 10/10.
- An 835 ms long task happened once on a train trip (x 202) and did not reproduce in 2 more runs of each build: on the task list.

## Checkpoint: build 37 — the castle draws much less
- **Castle front merged:** 162 still, untapped parts of the build 16 castle front (steps, railings, shutters, flower boxes, climbing roses, hedges, topiary, lanterns, rose window, banners) are merged into one shape per *look-alike* material.
  - The code made a new material object for every part, so the parts are grouped by what the material looks like: type, colours, roughness, textures and so on.
  - The castle group goes from 213 meshes to 67. No new shaders, because the materials are the same.
- **Verified (desktop, software rendering):**
  - `tests/perf/calls.cjs` at x 398: 221 → 163 draw calls per frame (castle group 89 → 31).
  - `tests/perf/ba.cjs` 36 → 37:
    - castle calls 562 → 319; script ms/frame park 13.2 → 11.2, creatures 10.6 → 8.9, castle 11.8 → 9.9;
    - 0 long tasks; geometries 1514 → 1372; programs 101.
  - Before/after screenshots of the castle front show the same parts.
  - Full smoke test 155/155.

## Checkpoint: build 36 — one game for every phone and tablet (Apple and Android)
- **Screen fitting:**
  - The picture is drawn at the canvas's real on-screen size: no stretching (build 34b), with a ResizeObserver plus a twice-a-second safety check.
  - **Camera:** on screens squarer than about 2:1 (iPads are 4:3), the vertical view angle opens part of the way (38° → about 47–49°), so the sides stay in view instead of looking zoomed in. Phones are unchanged.
  - **Pixel budget:** the picture is drawn at no more than 1.0 M pixels on phones, 1.6 M on tablets and 3 M on desktops (Performance mode: 60% of that). Phones are already under it; dense tablet screens no longer draw 2–3× a phone's pixels.
- **Interface:**
  - `--ui` scale: 1 on phones (never smaller), up to 1.35 on tablets. Controls use transforms, so the arrow pad's direction maths still works.
  - Top buttons are at least 46 px. On narrow phones the right-hand group wraps onto a second row instead of running off the screen.
  - The 🗺️ and 🐾 panels size their tiles from the screen's width and height and wrap; the grown-ups' panel, title card and memory cards fit short screens.
  - The title label is hidden on touch screens (the bigger tablet buttons covered it).
  - The station strip wraps instead of scrolling (pictures past the edge were unreachable by touch) and opens below the top buttons.
  - The "turn me sideways" picture shows on every touch screen held upright, including tablets.
- **Platform:**
  - Full screen and a landscape lock where the browser allows them (Android Chrome, iPad Safari; not iPhone Safari, where the Home Screen app is the full-screen way). PLAY asks for full screen on touch devices in a browser tab; there is a ⛶ button in ⚙️.
  - Sound resumes after a call or an app switch on iPhone (the 'interrupted' state).
  - Every button is released when the app is hidden.
  - Device detection: iPad (which reports itself as a Mac), Android tablet vs phone, Home Screen app.
- **⚙️ Graphics:** Auto (measured frame times, as before) or a fixed Quality, Balanced or Performance mode, remembered on the device.
- **Verified (desktop Chromium emulation only — real iPhones, iPads and Android devices still need testing):**
  - `tests/devices.cjs` covers 10 screens: iPhone SE, iPhone 15, iPhone 15 Pro Max, iPad 7, iPad Pro 11, Pixel 5, Galaxy S9+, Galaxy Tab S4, a 640×360 Android and a 21:9 Android. **10/10 pass:**
    - the picture fills the screen unstretched;
    - every button is on screen, at least 45 px, with no overlaps;
    - the map, pets and station panels fit, including next to the top buttons;
    - holding ▶ walks, letting go stops, and JUMP jumps;
    - held upright, the "turn sideways" picture shows.
    - The first run found real phone problems (buttons 34–42 px, ⚙️ off screen on narrow phones); those were fixed. Looking at the screenshots found two more (the covered title label on tablets, the strip covering the second button row); those were fixed and the test now checks them.
  - `tests/perf/ba.cjs` 35 → 36, side by side: script ms/frame park 14.3 → 10.0, creatures 16.1 → 8.2, castle 12.9 → 12.2 (run-to-run noise is about ±4 ms on this machine); 0 long tasks; programs 101; memory unchanged.

## Checkpoint: build 35 — 🚜 Happy Farm
- **New region: 🚜 Happy Farm** (x -536 to -404, left of Frosty Peaks). Streamed like the other districts, with shared materials only. 11 picture-only activities:
  - **Barn:** the doors open and an animal says hello (horse, cow, goat, sheep, rooster, with its sound and name).
  - **Hen:** lays eggs; count to five and the chicks hatch.
  - **Rainbow sheep:** her wool changes colour and she says the colour.
  - **Haystack:** climb the bales and bounce on top; gem g15 floats above it.
  - **Vegetable patch:** seed → sprout → carrot → pull it up, and count.
  - **Apple tree:** apples drop into the basket; count to five.
  - **Windmill:** tap it to make it spin.
  - **Duck pond:** the ducklings follow their mother in a line.
  - **Toy tractor:** drives across the field and back.
  - **Mud puddle with piglets,** and cows mooing in the field.
  - **Gem g16** at the end of the path.
- **New pal: Truffle the piglet 🐷.** Three taps to befriend; follows you; appears in 🐾. The save accepts the new `pig` key.
- **Train:** the line is extended to x -534 with a 🚜 station (19 stations). The map gets 🚜 automatically from `DISTRICTS`.
- **Ground:** a lawn zone, the cobble path, the front rail and a few trees behind the fields.
- **Bug fixed:** Frosty Peaks' falling snow followed you onto the farm. It now only falls in Frosty Peaks.
- **Test fix:** the first walking check now waits for frames to settle. It failed once (1.9 m vs. more than 2) in the first seconds after start-up on the slow test machine.
- **Verified (desktop, software rendering):**
  - Walking into the farm from Frosty Peaks: 0 long tasks; shader programs 101 → 101; 90 draw calls, 270k triangles.
  - `tests/perf/ba.cjs` 34c → 35: script ms/frame unchanged (park 13.5 → 13.7, creatures 11.9 → 11.4, castle 13.2 → 14.0, all within run-to-run noise); 0 long tasks everywhere; memory 121 → 122 MB, programs 101 → 101.
  - Train to 🚜: whole line arrives, 19 picture tiles, 0 frames near an unbuilt district.
  - Screenshots of the barn, pigs, sheep, windmill and tractor look right.

## Checkpoint: build 34c (user request)
- **Removed the big pink wall** at x -1.5, by the train at the start of the playhouse (requested with a screenshot). It was the old left edge of the world. The world now continues left and the train runs through there, so it only blocked the view.
  - It was scenery only (no collision, nothing referenced it).
  - **Verified (desktop):** the view by the train is clear; walking left from x 1 reaches x -14 with no errors.

## Checkpoint: build 34b (urgent fix)
- **"Squished" picture on iPhone (reported with a screenshot):** when the phone turned, Safari could still report the upright size. The game then drew a tall picture and stretched it across the wide screen, so it looked blocky, zoomed in and too wide.
  - **Fix:** the picture is now sized from the canvas's real size on screen. It is rechecked every frame (a cheap comparison) and on orientation and visual-viewport changes.
  - **Reproduced and verified (desktop):** the browser was made to report the stale upright size after turning. Build 34 drew 292×633 onto an 844×390 screen; 34b draws 633×292.
- **Measuring scripts** are now kept in `tests/perf/` (`ba`, `walknew`, `train`, `soak`, `sweep`, `house2`, `movers`, `chunkchk`), so later sessions can reuse them. Run them from `discovery-world/3d` with the html file as the argument.

## Checkpoint: build 34
- **Express train:** picture trips longer than about 280 m speed up to 36 m/s (was always 20). The whole line takes about 42 s of game time, down from about 68 s. Short trips are unchanged.
- **Verified (desktop, `tests/perf/train.cjs`, before → after):**
  - trip home → 🌈: top speed 20 → 36 m/s, long tasks 1 (50 ms) → 0;
  - whole line 🌈 → ❄️: long tasks 0 → 0;
  - frames where you were within 25 m of an area that had not finished building: 0 → 0, on both trips.
  - On a phone each frame moves the train less and builds the same amount, so streaming has more margin there than on the test machine.

## Checkpoint: build 33
- **First real iPhone report (build 26):** no freezes, house about 134 ms, start-up 7 s. A flat 30 fps cap (most likely Low Power Mode), but the graphics were stuck at the lowest level.
  - **Fixed:** the stale level is forgotten (new key), and quality steps back up when capped with room to spare (frame work < 9 ms for 20 s).
- **Crown bug (introduced in build 25):** the crown, your shadow and the PAW hint were filed into scenery slices and hidden far from where they were made.
  - **Fixed:** they are marked dynamic.
  - **New test:** checks that no mover sits in a slice.
- **Luna gives a magic wand** (saved).
- **To verify next:** the iPhone report after this build. Expect a graphics level below 5 and frame work in ms. Ask for Low Power Mode off, to see the uncapped fps.

## Checkpoint: build 32
- **Added:**
  - Bolt the robot, Hoppy the frog and Kiwi the parrot (6 pals in all).
  - The secret tunnel Woods ↔ Toy Town.
- **Verified (desktop):** all three befriend and follow; 0 new shaders; the tunnel works both ways and builds the destination on arrival.
- **Tests:** map and station pictures are found by emoji; Biscuit is tapped from his left.
- **Full test:** the result is recorded in the commit after this entry.

## Checkpoint: build 31

**Added**
- **❄️ Frosty Peaks** (x -272 to -404) has 9 activities:
  - a sledding hill: climb the steps, tap the sled, slide down (it reuses the slide ride);
  - a snowman to build in 5 taps;
  - snowball toss at a target;
  - a slippery ice pond you glide across;
  - an igloo that glows warm;
  - northern lights;
  - waddling penguins;
  - Pebble the penguin pal;
  - falling snow.
- **Gems:** 2 more (14 total).
- **Train:** extended to x -402, with a ❄️ station.
- **🐾 My Pets panel:** shows each befriended friend. Tap to bring it along (💖) or send it home (🏠); friends not met yet show as ❓.
- **Followers:** they now walk in front of the path, each in its own spot, so they no longer overlap the workshop pets or each other.

**Verified (desktop)**
- **Bug sweep** over the whole world, both ways: never stuck, no console errors. The only detours were the intended slides, lift and ball pit.
- **Walk into Frosty Peaks:** 0 long tasks, 0 new shader programs.
- **Activities:** all 10 tappables run without errors.
- **Sled:** slides from y 4.5 at x -332 to the ground at x -345.
- **Ice:** you glide 2.1 m after letting go.
- **Pets panel:** toggles following.

## Checkpoint: build 30 (merged as #37)
- **Train:** runs the whole world with 17 stations, a picture strip and automatic trips; no teleport turn-arounds or pop-ins.
- **New regions:** 🏖️ Sunny Seaside and 🌲 Whispering Woods.
- **Pets:** Pinchy and Rusty.
- **Fixes:** left-side gems couldn't be collected; reloading lost progress in the new areas.
- **Full test:** 147/147.

## Checkpoint: build 29b (merged as #36)
- **Freezes fixed:** entering the house (2.9 s → 0), the Dino Kingdom and the castle (four 1–2.7 s stalls → 0). Causes: shader and driver rehearsal into the wrong kind of buffer, too few rehearsal spots, and late creatures.
- **New neighbourhoods:** four streamed neighbourhoods to the right with 23 activities, the 🗺️ map and 🏠 home.
