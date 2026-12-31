# Dawson's Discovery World 3D — performance log

Rule: the game must never get slower. Measure before and after every change on identical scenarios and add a row here.
**Desktop numbers come from a software-rendered browser and are NOT iPhone numbers.** Only the in-game report from the
real iPhone (⚙️ → Performance Test → Copy Test Results) counts as an iPhone measurement.

## Build 308, a faster first opening (desktop, software rendering; not iPhone numbers)
- Opening until she can walk, 9 Mbit/s, 85 ms, processor slowed 4 times, tapping Play as soon as it works (both orders):
  first visit 55.9 and 48.8 s -> 28.3 and 29.4 s; repeat visit mean 28.1 -> 23.7 s, but the runs overlap and against build 306
  the gain was only about 1 s: count on 1 s. Sent on a first visit: 11.9 -> 6.35 MB.
- After Play: longest freeze 1550 and 1533 -> 467 and 417 ms. First trip to all 20 places: longest frame 1183 -> 383 ms.
- Playing, `tests/perf/compare.cjs` against build 307, 2 runs per place, one in each order: toy -3.2 %, bubble -0.3 %, pluto -1.9 %, artplaza +0.8 %, seaside +1.1 %, trail -0.4 %. No place is slower.
- compare.cjs now sets both builds to picture quality level 1. Until build 307 each was measured on whatever level its own start had
  left it on (2 against 3 was seen), so older numbers may be off by that; frame times from here on are higher than in older entries.

## Build 307, high fives, beach ball, gift boxes, rides for small hands (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 306, 2 runs per place, one in each order (hills 6 runs, three in each order): cove +1.8 %, farm +2.0 %, seaside -3.5 %, saturn -4.8 %, hills +1.6 %.
- The first two hills runs said +7.8 %, more than the noise, so it was measured four more times: +1.6 % over all six;
  each spot swings by up to 20 % between runs of the same file there.
- The farm leaned to slower in both orders, inside the ±3 % noise; the script time there is lower than in 306
  (0.262 -> 0.213 ms a frame) and the draw calls are the same.

## Build 306, a real run, rides, drop towers, tidier Earth (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 305, 2 runs per place, one in each order: wacky +1.5 %, trail +2.0 %, seaside +1.4 %, artplaza -0.5 %, moon -3.3 %. (Wacky was measured before the tree
  rows got their new seed, which does not touch that place.)
- The drop towers draw nothing extra while no ball is falling.
- The back-row trees stand in the same places on every load now, so Earth's numbers no longer change from load to load
  because of them.

## Build 305, painted sky, waving friends, touch controls (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 304, 2 runs per place, one in each order; no spot flagged slower: seaside +2.3 %, Woods +1.3 %,
  Frosty +1.2 %, Art Plaza −2.5 %, Moon 0.0 %; draw calls the same (±3).
- The parts alone at the seaside: sky −1.5 %, meadow −3.1 %, waving friends +2.3 %. The seaside was slower in both looks at
  the whole build (+4.4 % before the sky was drawn after the solid things), so the waving is to be made cheaper next.
- New "Start-up parts" lines in Copy Test Results: when each part of opening the game ended, for this visit and two before.

## Build 304, friends side by side, dress-up menu, hold to erase (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 303, 2 runs per place, one in each order; no spot flagged slower: seaside −0.2 %, Upside-Down +0.2 %,
  Mercury −0.9 %, Moon +2.2 %, Venus −4.1 %, Pluto +0.4 %; draw calls the same (±1).
- The line-up for 21 followers costs 0.6 microseconds a frame in node and makes no objects.

## Build 303, swimming, rocket, sky dive, dress-up, matte rock (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 302, 2 runs per place, one in each order: seaside −0.2 %, Moon −2.9 %, Mars −2.3 %, Venus +2.8 %,
  Pluto −1.6 %, Neptune +2.6 %; draw calls the same (±1). Differences of about 3 % are the machine (the same file against itself: −2.6 %).
  One Pluto run was thrown away and made again: its first round came right after the machine restarted (twice as slow, for
  the old build).

## Build 302, scenery, whole outfits, smoother arrivals (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 301, 2 runs per place, one in each order; no spot flagged slower: seaside −3.5 %, Uranus +2.7 %, Toy +2.8 %,
  Venus −1.9 %, Pluto +0.2 %. The same file against itself measured −2.6 % on the same day, so differences this small are
  the machine. Earlier runs of the scenery slice alone against build 291: Toy +1.6 % (5 runs), Volcano +1.2 % (6 runs),
  Underground +1.2, Bubble +1.9, Mars −3.4, Pier −7.0, Woods, Frosty and Wacky −2.9, Trail −1.7, Hills −0.9, Farm +0.1,
  Upside-Down +0.2 %.
- Left out: new trims on Uranus's Ice Palace, about 3 ms (5 %) slower right in front of it.

## Build 301, a small error never ends her game (desktop, software rendering; `tests/perf/compare.cjs seaside`; not iPhone numbers)
- Against build 300, 8 runs, four in each order: −34 57.5 → 59.0, −50 56.0 → 57.4, −70 54.4 → 55.4, −88 57.8 → 59.1 ms;
  all spots +2.3 %, every spot "same" in every run, draw calls the same (±1). The first four runs averaged +5.4 %, so
  four more were made on a freshly started machine: −0.9 %. The change adds one function call and one true/false per
  frame and draws nothing, so the first four are taken as noise.

## Build 300, save copies (desktop, software rendering; `tests/perf/compare.cjs seaside`; not iPhone numbers)
- Against build 291, 4 runs, two in each order: −34 57.0 → 57.0, −50 54.5 → 55.8, −70 55.8 → 53.2, −88 56.5 → 55.5 ms;
  all spots −1.0 %, every spot "same" in every run, draw calls the same (±1). Nothing new is drawn; a copy is written
  once a day.

## Build 291, Play Together inside the houses and in the reef (desktop, software rendering; `tests/perf/compare.cjs seaside`; not iPhone numbers)
- Against build 290, 4 runs, two in each order: −34 66.0 → 66.0, −50 63.5 → 63.0, −70 60.0 → 61.8, −88 63.5 → 64.2 ms;
  all spots +0.8 %, every spot "same" in every run, draw calls the same (±1). The new work runs only for friends in a
  Play Together room.

## Build 290, an iPhone check-up (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 289 on all ten planets, two runs each, one in each order; each figure is the average over both runs.
  Every planet is faster at every spot. Adaptive quality is frozen during these runs, so this is not lower quality. The
  likely cause is freeing old textures and pictures between trips (not measured separately). Draw calls are unchanged (±1–2
  at a single spot).
  - Mercury 60 54.5 → 46.5, 100 53.5 → 43.5, 150 75.5 → 63.5, 180 55.0 → 48.5 ms; all spots −15.3 %.
  - Venus 40 58.0 → 46.5, 60 58.5 → 47.0, 100 53.5 → 48.5, 160 71.5 → 60.5, 236 60.0 → 51.5, 270 50.5 → 47.0 ms; −14.5 %.
  - Moon 20 50.0 → 39.5, 30 47.5 → 39.5, 50 51.0 → 38.5, 66 48.0 → 39.0, 79 50.0 → 39.0 ms; −20.7 %.
  - Mars 46 52.5 → 40.5, 64 49.5 → 37.5, 78 47.0 → 37.0, 90 45.0 → 36.5, 125 54.5 → 47.0, 140 56.5 → 47.5, 221 55.0 → 45.0,
    276 47.5 → 37.0 ms; −19.5 %.
  - Jupiter 30 48.5 → 42.0, 52 50.5 → 42.0, 60 52.5 → 40.0, 90 51.0 → 39.0, 150 54.0 → 42.0, 205 55.5 → 45.5,
    320 50.5 → 39.0 ms; −20.1 %.
  - Saturn 32 51.5 → 42.5, 62 52.0 → 41.5, 95 47.5 → 39.0, 150 51.0 → 41.0, 240 52.5 → 38.0, 320 48.5 → 42.5 ms; −19.3 %.
  - Uranus 60 58.0 → 46.0, 80 51.5 → 46.0, 95 51.0 → 44.5, 185 78.0 → 64.0, 270 56.5 → 46.0, 320 48.5 → 39.5 ms; −16.7 %.
  - Neptune 64 53.5 → 45.0, 95 53.5 → 47.5, 150 52.0 → 43.5, 186 51.5 → 41.0, 236 47.0 → 38.5, 320 43.0 → 36.5 ms; −16.1 %.
  - Sun 20 51.0 → 39.5, 44 45.0 → 38.0, 60 47.0 → 38.0, 100 46.5 → 40.5, 140 48.0 → 43.5, 165 54.0 → 43.0, 230 47.5 → 42.0,
    270 45.0 → 39.0, 300 47.5 → 40.5, 320 46.5 → 39.5 ms; −15.6 %.
  - Pluto 30 54.5 → 45.0, 44 53.5 → 45.0, 60 54.5 → 45.5, 95 54.5 → 43.0, 199 56.0 → 46.5, 320 60.5 → 47.0 ms; −18.4 %.

## Build 289, the giant bubble wand and the jelly drums (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Bubble Universe against build 287 (288 was held back), on the final file, 8 runs, four in each order: 20 44.9 → 44.8,
  50 46.9 → 46.4, 80 45.6 → 46.1, 140 49.5 → 48.4, 206 45.2 → 45.5, 230 45.8 → 46.1, 320 45.4 → 46.6 ms; all spots +0.2 %.
  Every spot was "same" in every run, except one "faster" at 206. Spot 206 (the wand) draws 3 to 4 more calls while a
  bubble is out.
- Squishy Jelly World, 4 runs, two in each order: 22 57.0 → 53.2, 50 52.5 → 50.8, 70 43.8 → 45.5, 140 50.5 → 49.2,
  202 47.0 → 48.0, 230 46.0 → 46.8, 298 47.8 → 47.0, 320 46.5 → 48.0 ms; all spots −0.6 %, every spot "same". These runs
  were made before the bubble fix, which does not touch the Jelly World.

## Build 287, smoother movement (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Seaside against build 286, 4 runs, two in each order: −34 87.0 → 84.8, −50 78.5 → 75.5, −70 78.3 → 77.3, −88 82.8 → 86.3 ms;
  all spots −0.8 %. Moon, 2 runs: all spots +0.8 %, every spot "same".
- Whispering Woods (many creatures, each with a little more movement maths), 6 runs, three in each order:
  −160 141.2 → 143.3, −185 156.3 → 155.3, −211 153.7 → 151.7, −240 154.2 → 148.2, −255 153.0 → 155.0 ms; all spots −0.6 %.
  The first run flagged −211 (+21 %) and a later one −240 (+22 %); neither repeated. Draw calls unchanged.

## Build 286, Play Together shared moments (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Venus against build 285, 4 runs, two in each order: 40 52.3 → 51.0, 60 51.3 → 50.0, 100 52.3 → 51.8, 160 59.0 → 59.5,
  236 53.5 → 54.3, 270 49.8 → 48.8 ms; all spots −0.9 %. One run flagged 40 and 60 (+13 %, +18 %); the other three did not.
- Jungle, 2 runs (one in each order): all spots −0.3 %, every spot "same". Draw calls unchanged. Outside a room the new
  work is one property check in each hook.

## Build 285, the ball pit can be walked across (desktop, software rendering; `tests/perf/compare.cjs underground`; not iPhone numbers)
- Against build 284, 6 runs, three in each order: 5 m 128.8 → 132.2, 9.4 m 130.3 → 134.2, 20 m 117.3 → 117.2,
  40 m 103.7 → 103.2, 52 m 99.8 → 100.2 ms; all spots +1.2 %. One run flagged 9.4 m (+13 %) and another 40 m (+15 %); neither
  repeated in the other five runs, and draw calls are unchanged. Seaside, 4 runs: every spot "same".

## Build 284, a much bigger dress-up (desktop, software rendering; `tests/perf/compare.cjs seaside`; not iPhone numbers)
- Against build 283, 4 runs, two in each order: -34 73.0 → 70.8, -50 69.8 → 69.8, -70 68.3 → 68.3, -88 70.0 → 73.0 ms
  (+12 % in one run, −3 % in another); all spots +0.3 %, every spot "same", draw calls unchanged (83/73/110/74).
  Worn things on one bone are one joined mesh (62 → 60 calls with four things worn); tops and shoes are painted into the body.

## Build 283, five new island and world activities (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 282, both orders: jungle +0.8 %, turtle −0.6 %, cove −0.9 %, toy −0.9 %, jelly +1.7 % (all inside noise).
- Wacky with the gravity drop towers: spot 90 36.4 → 41.0 ms (+12.5 %, in every round), so the towers are switched off.
- Wacky without them, 4 runs (2×2): 20 52.0 → 51.4, 90 34.9 → 34.9, 186 37.8 → 39.8 (one 55 ms outlier frame set), 320 35.6 → 35.6;
  all spots +0.2 %. Verdict: the same speed.

## Build 282, scuba diving into the Deep Reef (desktop, software rendering; `tests/perf/compare.cjs venus`; not iPhone numbers)
- Against build 281, 4 runs, two in each order: 40 45.2 → 46.5, 60 45.2 → 45.2, 100 44.2 → 44.0, 160 53.2 → 54.5,
  236 46.8 → 47.2, 270 46.0 → 45.0; all spots +0.6 %, inside run-to-run noise. Everywhere but the reef the only new work per
  frame is one early return; the reef is built only when she first dives and hidden otherwise.

## Build 281, Play Together fixes (desktop, software rendering; `tests/perf/compare.cjs venus`; not iPhone numbers)
- Against build 280, 4 runs, two in each order: 40/60/100 +0.6 % or less, 160 51.5 → 52.8, 236 45.0 → 46.2, 270 43.2 → 44.0;
  all spots +1.4 %, inside this machine's run-to-run noise (5–15 %). Helpers were running node work at the same time.
- Nothing new runs per frame when not in a room: the changes are in the Play Together code (active only in a room), two
  hooks in `main.js` and the room panel's CSS. Drawing code is unchanged, so this counts as the same speed.

## Build 280, Venus's Volcano Garden (desktop, software rendering; `tests/perf/compare.cjs venus`; not iPhone numbers)
- The comparison's Venus spots now include 236 (between the first two volcanoes); 270 is at the third.
- First version, lit cones plus a separate crater batch (2 draw calls): against build 279, 4 runs: all spots +1.0 %, at 236
  45.2 → 47.0 ms (+3.9 %), steadily 1–3 ms slower in every run. Not accepted.
- Shipped version: cones and craters in one batch in the shared flat glow material with the light baked into the colours.
  Against build 279, 4 runs, two in each order: 40 45.5 → 46.8, 60 45.8 → 46.0, 100 45.0 → 44.8, 160 54.2 → 54.0, 236 46.0 → 47.2,
  270 44.8 → 44.2 ms; all spots +0.6 %. Spot 236's mean comes from one slow run (50 ms) that also slowed spot 270; the
  other three runs were −1, +1 and +1 ms. Draw calls at 236: 44 → 47 (the volcanoes, and the 🐾 hint marker).
- Timing frames on the spot with the volcanoes shown and hidden: 236 41.1 vs 41.8 ms, 270 38.6 vs 38.8 ms (no cost to see).
- Verdict: the same speed.

## Build 279, Neptune's Diamond Rain (desktop, software rendering; `tests/perf/compare.cjs neptune`; not iPhone numbers)
- The comparison's Neptune spots now include 236 (the new cloud); before, they jumped from 186 to 320.
- First version, a big cloud of seven lit puffs: at 236, 41.9 → 46.3 ms (+10.6 %, one slow run; the typical frame 42 → 44 ms).
  Smaller, four lit puffs: 41.0 → 43.8 ms (+6.7 %), steady in all four runs. Not accepted.
- Timing frames on the spot with the cloud shown and hidden: the lit cloud cost about 1–2 ms a frame; the 🐾 hint marker
  next to it (+2 draw calls, there for every 🐾 item) cost almost nothing.
- Shipped version: the cloud uses the flat glow material with its light baked into the colours (lighter on top, darker
  underneath), so no lighting is worked out per pixel. Against build 278, 4 runs, two in each order: 64 51.0 → 52.6, 95
  51.4 → 52.0, 150 49.4 → 50.4, 186 47.0 → 47.2, 236 43.2 → 41.8, 320 41.0 → 40.4 ms; all spots +0.5 % (spot 64, 170 m from
  the change, +3.1 % from one slow sample of 60 ms). Draw calls at 236: 32 → 35 (the cloud and the 🐾 hint marker).
- Verdict: the same speed.

## Build 278, Saturn's Hexagon Hop (desktop, software rendering; `tests/perf/compare.cjs saturn`; not iPhone numbers)
- Against build 277, 4 runs, two in each order (8 measurements of each build).
  Means (277 → 278): 32 47.5 → 45.8, 62 47.9 → 47.4, 95 44.1 → 44.6, 150 46.1 → 46.5, 240 48.2 → 45.6, 320 44.2 → 45.0 ms;
  all spots −1.2 %. Draw calls the same (the six tiles are one batch; lighting a tile changes its colours in place).
- Verdict: the same speed.

## Build 277, Saturn's Moon Garden (desktop, software rendering; `tests/perf/compare.cjs saturn`; not iPhone numbers)
- Against build 276, 4 runs, two in each order (10 measurements of each build with the comparison's own extra rounds).
  Means (276 → 277): 32 48.3 → 48.6, 62 49.5 → 48.3, 95 47.3 → 44.4, 150 48.0 → 46.3, 240 47.6 → 48.4, 320 45.7 → 48.1 ms;
  all spots −0.8 %. Draw calls the same except next to the garden (150: 51 → 52, the glow ring).
- Spot 320 (+5.3 %) is 110 m from the garden, which draws nothing there; its measurements are scattered in both builds
  (43–54 and 43–56 ms). Spot 150, next to the garden, is −3.5 %.
- Verdict: the same speed.

## Build 276, the jungle's trees, stumps and flowers (desktop, software rendering; `tests/perf/compare.cjs jungle`; not iPhone numbers)
- Against build 275, 4 runs each time (two in each order).
- First version, much bigger and lower canopies (trees 6 to 11 m): all spots +6.8 % (40: 44.8 → 48.8, 300: 41.4 → 45.0 ms).
  Not accepted.
- Second version, thicker trunks 7.5 to 14 m tall with slightly bigger canopies: all spots +6.3 % (240: 45.6 → 50.1 ms).
  Not accepted. Draw calls were the same and triangles fewer in both: the cost is the screen area the leaves and trunks fill.
- Shipped version, the trees at their old size and height with only a warm trunk colour, plus the round stumps and the petal
  flowers (fewer triangles than the old dots): 20 → 300 means 46.6 → 46.2 (40), 46.2 → 45.2 (140), 48.8 → 49.4 (162),
  46.6 → 45.0 (240), 43.6 → 42.6 (300) ms; all spots −1.9 %. Verdict: the same speed.
- **Lesson for the graphics work:** on this game, more screen area covered by scenery costs more than more triangles. Make
  things look better with colour, shape and detail at the same size, not by making them bigger.

## Build 275, the Moon's poles and the Treasure Cove beach (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Against build 274 (the only differences are these two changes), runs in both orders.
- The Moon (half as many coaster posts), 4 runs (7 measurements each). Means (274 → 275): 20 40.9 → 40.4, 30 41.9 → 41.0,
  50 40.7 → 40.9, 66 41.1 → 40.3, 79 40.7 → 41.0 ms; all spots −0.8 %.
- The Treasure Cove, first version (12 palms, round shapes, about 24,000 triangles against 7,300 for the old rocks),
  4 runs: all spots +3.0 % (spot 30 medians 36.5 → 38.5). Not accepted: made lighter (low-poly rocks, shells, coconuts and
  fronds, 9 palms, about 8,500 triangles). The lighter version, 4 runs (7 measurements each): 20 37.4 → 38.0,
  30 36.9 → 37.3, 130 35.7 → 38.1 (two measurements of 41 and 43; medians 36 → 37), 235 38.3 → 36.1 ms; all spots +0.9 %,
  every median within 1 ms. Draw calls the same (35/34/29/29).
- Verdict: the same speed, within this machine's run-to-run spread (a control build with no change measured ±0.7–2.8 %).
- Tried and dropped: baked soft shading in every planet batch (no cost per frame, but it could not be seen).

## Build 274, the whole-game review, first fixes (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Measured against a CONTROL (build 273's code with only the build number changed), runs in both orders.
- Mercury (Quartz-Kit, Sunny and the crater camera moved), 6 runs (8 measurements of each build). Means (control → 274):
  60 44.8 → 43.2, 100 43.1 → 43.1, 150 60.0 → 58.8, 180 46.1 → 47.8 ms; all spots −0.6 %. At spot 180, one measurement of
  56 ms; the medians are the same (47 → 47).
- The Treasure Cove (the map moved), 2 runs (5 measurements each): 20 39.2 → 36.4, 30 36.2 → 35.8, 130 34.6 → 34.6,
  235 34.4 → 34.4 ms; all spots −2.2 %.
- The Art Plaza (the new easel, 6 shared-material blocks), 2 runs: 813 65.0 → 64.0, 845 65.0 → 65.0, 860 65.0 → 62.0,
  880 64.5 → 62.0 ms; all spots −2.5 %.
- **The new phone check** (`tools/phone-check.cjs`, Playwright's iPhone 11 and iPhone 12 profiles; desktop software
  rendering imitating a phone, NOT iPhone numbers), a walk over Earth, the Moon, Saturn and the jungle with the processor
  slowed 4×. 273 → 274: iPhone 11 profile median 78 → 63 ms, 95th percentile 157 → 140, longest single task 724 → 652 ms;
  iPhone 12 profile median 59 → 61, 95th percentile 167 → 140, longest 723 → 528 ms. Memory the same: JS heap about
  170–182 MB, 164 textures, about 1330 geometries, 134 shader programs. All buttons on screen, none covered, JUMP works,
  portrait shows the turn-sideways tip. To improve: the longest single task (0.5–0.7 s with the slow processor) comes
  when a planet is built on arrival.
- Verdict: the same speed. The moves change no drawing work; the easel adds a few small blocks of materials already in
  use (no new shaders).

## Build 273, Uranus's Ice Palace waits for her (desktop, software rendering; `tests/perf/compare.cjs uranus`; not iPhone numbers)
- Measured against a CONTROL: build 272's code with only the build number changed, so the only difference is the palace
  change. Six runs, three in each order (6 measurements of each build). Means (control → 273): 60 42.3 → 43.3,
  80 42.0 → 42.3, 95 40.2 → 40.8, 185 56.5 → 57.0, 270 43.2 → 43.3, 320 38.8 → 38.8 ms; all spots +1.0 %, every spot
  within 1 ms (the comparison reports whole milliseconds). Draw calls the same (56–67).
- This cloud machine is much faster than the one before (about 40 ms a frame here against about 130 ms), so these numbers
  are not comparable with earlier rows.
- Verdict: the same speed. The new code runs only while she sits on the throne or when a crystal is tapped, and neither
  happens in the measured spots.

## Build 272, Saturn's race: the paw stops it (desktop, software rendering; `tests/perf/compare.cjs saturn`; not iPhone numbers)
- Against build 271, eight runs, four in each order (11 measurements of each build). Means (271 → 272): 32 132.1 → 133.1,
  62 133.8 → 141.5, 95 128.0 → 128.5, 150 135.0 → 134.0, 240 130.8 → 128.0, 320 124.8 → 126.2 ms; all spots +0.9 %.
  Spot 62 stayed higher (medians 135 → 141), although the change is a few lines that run only during a race.
- So it was checked with a CONTROL: build 271's code with only the build number changed. Control against 271, four runs:
  all spots +0.7 %, single spots −2.8 to +4.0 % (spot 62 −0.9 %): the same run-to-run spread with no game change at all.
  Then build 272 directly against the control (the only difference is the race change), four runs: all spots −2.6 %,
  every spot faster (32 −3.7, 62 −2.2, 95 −1.7, 150 −3.3, 240 −2.6, 320 −2.1 %). Draw calls the same throughout (52–66).
  Verdict: the same speed; the change itself costs nothing.

## Build 271, the Sun's Light Lab waits for her (desktop, software rendering; `tests/perf/compare.cjs sun`, against build 270; not iPhone numbers)
- Four runs, two in each order (10 measurements of each build, with the comparison's own extra rounds). Means (270 → 271):
  20 143.2 → 139.8, 44 138.6 → 140.6, 60 143.4 → 139.4, 100 145.1 → 144.2, 140 148.7 → 151.4, 165 152.4 → 156.7,
  230 151.6 → 149.4, 270 143.7 → 141.0, 300 143.7 → 135.8, 320 144.5 → 143.9 ms; all spots −0.9 %, every spot within
  +2.8 % (300 is 5.5 % faster); draw calls the same (52–69 in both builds). Verdict: the same speed.

## Build 270, Uranus's diamonds wait and the bowling waits (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 269; not iPhone numbers)
- Four runs, two in each order (7 measurements of each build, with the comparison's own extra rounds). Means (269 → 270):
  60 149.7 → 147.3, 80 146.1 → 146.9, 95 140.1 → 142.4, 185 178.9 → 173.7, 270 157.6 → 155.4, 320 128.4 → 130.6 ms;
  all spots −0.5 %, every spot within ±2.9 %; draw calls the same (61–72 in both builds). Verdict: the same speed.

## Build 269, Neptune's swings wait for her (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 268; not iPhone numbers)
- Four runs, two in each order (10 measurements of each build, with the comparison's own extra rounds). Means (268 → 269):
  64 194.0 → 188.7, 95 196.1 → 193.0, 150 191.5 → 192.4, 186 175.5 → 178.9, 320 152.4 → 152.1 ms; all spots −0.5 %,
  every spot within ±2.7 %; draw calls the same (43–52 in both builds). Verdict: the same speed.

## Build 268, Mars's bounce race, forgiving (desktop, software rendering; `tests/perf/compare.cjs mars`, against build 267; not iPhone numbers)
- Four runs, two in each order (6 measurements of each build). Means (267 → 268): 46 201.7 → 196.3, 64 193.3 → 196.7,
  78 187.2 → 184.3, 90 183.2 → 181.0, 125 205.7 → 198.7, 140 201.0 → 206.7, 221 207.3 → 200.5, 276 194.3 → 190.2 ms;
  all spots −1.2 %, every spot within ±3.4 %; draw calls the same (46–65 in both builds). Verdict: the same speed.

## Build 267, Mars's climbing walls wait for her (desktop, software rendering; `tests/perf/compare.cjs mars`, against build 266; not iPhone numbers)
- Four runs, two in each order (extra rounds where they differed; 12 measurements of each build). Means (266 → 267):
  46 176.4 → 185.8 (+5.3 %), 64 177.7 → 167.7, 78 174.2 → 160.4, 90 169.5 → 165.7, 125 183.8 → 182.0, 140 187.0 → 198.4
  (+6.1 %), 221 188.7 → 189.1, 276 167.9 → 169.8 ms; all spots −0.4 %; draw calls the same (46–65 in both builds).
- Spots 140 and 46 measured again alone ([140, 46], three runs in each order, 14 measurements each): 140 252.1 → 213.5 ms
  (medians 222 → 202; the first spot after loading this time), 46 182.3 → 182.5 ms (medians 183 → 184). Build 267 adds
  only one comparison per frame when she is not on the walls. Verdict: the same speed.

## Build 266, more dress-up choices (desktop, software rendering; `tests/perf/compare.cjs toytown`, against build 265; not iPhone numbers)
- Four runs, two in each order (one round each, extra rounds where they differed). Means of every measurement (265 → 266):
  560 347.2 → 374.6 (+7.9 %), 585 356.2 → 358.0, 610 331.0 → 329.8, 635 365.2 → 352.6, 656 297.2 → 282.8 ms; all spots
  +0.1 %; draw calls the same (66–77 in both builds).
- Spot 560, the first spot after loading (the tool notes it is the most variable), then measured again: first with spots
  [560, 585], four runs in each order (21 measurements of each build): 560 trimmed means 376.9 → 402.0, but each build
  read slower whenever it was the second file; then with the order swapped, [585, 560], three runs in each order (15
  each): 560 339.8 → 341.5 ms (+0.5 %, medians 331 → 342, each build faster in about half the pairs), 585 429.4 → 421.1 ms.
  Build 266 adds nothing that runs at toytown unless a new thing is worn (the items are built only when worn; the menu only
  when open). Verdict: the same speed.

## Build 265, fixes from the family's screen recordings (desktop, software rendering; `tests/perf/compare.cjs underground` and `jelly`, against build 264; not iPhone numbers)
- Four runs of each place, two in each order. Means (264 → 265): jelly 22 132.0 → 130.0, 50 126.0 → 120.8, 70 114.3 →
  111.3, 140 117.5 → 113.8, 230 109.0 → 105.5, 320 107.5 → 102.8 ms (all spots −3.1 %); underground 5 383.8 → 390.3
  (+1.7 %), 9.4 399.8 → 381.5, 20 391.0 → 376.5, 40 353.5 → 357.0, 52 313.5 → 324.3 (+3.4 %) ms (all spots −0.7 %);
  draw calls the same (38–48 in the jelly world, 143–188 underground, in both builds).
- Underground spots 5 and 52 measured again alone (a container restart cut the run short; thirteen runs of each build
  were complete): 5 393.5 → 375.2 ms (medians 367 → 367), 52 383.8 → 366.5 ms (medians 376 → 371). The star bits now
  draw only those near her (fewer than before); the hills' 109 thin steps are platforms only (nothing drawn). Verdict:
  the same speed or faster.

## Build 264, Neptune's Big Sky Dive waits for her (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 263; not iPhone numbers)
- Four runs, two in each order. Means (263 → 264): 64 159.3 → 151.0, 95 166.0 → 156.8, 150 153.8 → 157.8 (+2.6 %),
  186 138.0 → 138.0, 320 119.0 → 119.5 ms (all spots −1.8 %); draw calls the same (43–52 in both builds).
- Spot 150 measured again alone, eight runs, four in each order (a few runs were disturbed, so medians): 148 → 148 ms
  (the undisturbed pairs: 138.8 → 140.6). The change is one waiting step in the balloon ride. Verdict: the same speed.

## Build 263, Neptune's bungee waits for her (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 262; not iPhone numbers)
- Four runs, two in each order. Means (262 → 263): 64 158.0 → 162.5 (+2.8 %), 95 156.8 → 154.8, 150 154.8 → 151.8,
  186 141.3 → 139.3, 320 117.3 → 115.0 ms (all spots −0.7 %); draw calls the same (43–52 in both builds).
- Spot 64 measured again alone, eight runs, four in each order (with 186 as a check): 64 164.9 → 166.1 ms (+0.8 %),
  186 145.8 → 143.9 ms (−1.3 %). The change is one condition in the bungee board's waiting step. Verdict: the same speed.

## Build 262, ice crystals over Uranus's winding ice trail (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 261; not iPhone numbers)
- Four runs, two in each order (on the final file, after the JUMP-window fix). Means (261 → 262): 60 146.3 → 148.5
  (+1.5 %, within the noise), 80 148.0 → 143.8, 95 136.5 → 135.8, 185 175.0 → 173.3, 270 151.5 → 146.8, 320 134.3 →
  131.5 ms (all spots −1.3 %); draw calls the same (61–72 in both builds). The crystals are made on the first skate and
  shown only while skating. (A first run of the version before the fix was −1.2 %.) Verdict: the same speed.

## Build 261, catch the snowflakes in Uranus's Ice Palace (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 260; not iPhone numbers)
- Four runs, two in each order. Means (260 → 261): 60 155.0 → 149.0, 80 145.5 → 139.5, 95 138.8 → 138.5, 185 178.5 →
  174.5, 270 150.8 → 147.5, 320 133.5 → 123.8 ms (all spots −3.2 %); draw calls the same (61–72 in both builds). The
  snowflakes are made the first time the machine is used. Verdict: the same speed or faster.

## Build 260, the paint arches on Saturn's Ring Raceway (desktop, software rendering; `tests/perf/compare.cjs saturn`, against build 259; not iPhone numbers)
- Four runs, two in each order. Means (259 → 260): 32 138.3 → 136.5, 62 145.0 → 138.8, 95 134.0 → 133.5, 150 140.5 →
  142.0 (+1.1 %, within the noise), 240 129.8 → 127.5, 320 130.0 → 129.3 ms (all spots −1.2 %); draw calls the same
  (52–66 in both builds). The arches are part of the track's glow batch (no new mesh); the kart's paint rewrites its own
  colours. Verdict: the same speed.

## Build 259, the fork in Volcano Island's rock slide (desktop, software rendering; `tests/perf/compare.cjs volcano`, against build 258; not iPhone numbers)
- Four runs, two in each order. Means (258 → 259): 20 112.3 → 112.0, 32 115.0 → 111.3, 135 122.3 → 120.5, 184 110.3 →
  108.8, 248 118.3 → 116.5, 285 117.8 → 123.5 ms (all spots −0.5 %); draw calls the same (42–46 in both builds).
- Spots 248 and 285 measured again alone, eight runs, four in each order: 248 116.4 → 118.9 ms (+2.1 %; −1.5 % in the
  first four), 285 121.2 → 120.2 ms (−0.8 %). The ramp is part of the area's batch and the star is made on the first
  slide. Verdict: the same speed.

## Build 258, the Sun stars on the flare coaster (desktop, software rendering; `tests/perf/compare.cjs sun`, against build 257; not iPhone numbers)
- First version (the three stars made with the area, hidden until a ride): four runs, two in each order: spot 165 (at
  the coaster station) 134 → 149 ms, slower in all four runs, with the same draw calls; the others +1 to +4 %. Not
  shipped. The cause was not found (the stars were hidden and their per-frame work tiny).
- This version makes the stars (and where they hang) on the first ride only. Four runs, two in each order. Means (257 →
  258): 20 122 → 130, 44 125 → 128, 60 129 → 127, 100 129 → 128, 140 136 → 135, 165 135 → 137, 230 129 → 129, 270 121 →
  124, 300 119 → 124, 320 127 → 127 ms (all spots +1.3 %); draw calls the same (52–69 in both builds).
- Spots 20 and 300 measured again alone, eight runs, four in each order: 20 128.1 → 126.4 ms (−1.4 %), 300 128.4 → 124.8
  ms (−2.8 %). Verdict: the same speed.

## Build 257, the hoop trail flown in order, and open space's materials prepared on arrival (desktop, software rendering; `tests/perf/deep.cjs`, against build 256; not iPhone numbers)
- `deep.cjs` has a new spot, 'hoops': 40 m behind the first hoop, looking along the trail (the same place in the old build).
  Eight rounds, four with each build first. Means (256 → 257): start 25 → 24.5, Jupiter 17 → 17, Saturn 18 → 18, Moon
  40.5 → 39.5, fixit 33.3 → 33, comet 30 → 30.3, hoops 34.8 → 32.3 ms; draw calls the same (5–27 in both builds).
  Single rounds swung up to ±22 % (a noisy machine); the means are the same.
- Turning the rocket for the first time used to compile 2–3 new shaders mid-flight (the Sun, the planets' rings; build 256
  too). Open space now compiles its whole scene as she arrives (`compileGroup`): no new shader on turning or on a whole
  hoop lap (`space-hoops` checks it). Verdict: the same speed, one first-turn freeze fewer.

## Build 256, the stomp pumps beside the Venus volcanoes (desktop, software rendering; `tests/perf/compare.cjs venus`, against build 255; not iPhone numbers)
- Eight runs, four in each order. Means (255 → 256): 40 173 → 172, 60 173 → 178, 100 161 → 165, 160 196 → 194,
  270 158 → 158 ms; draw calls the same (46–63 in both builds).
- Spots 60 and 100 (+2.7 %, +2.3 %) were measured again alone, eight more runs, four in each order: the per-run change
  for the new build at spot 60 ranged from −53 % to +25 % (median about −3 %) and at spot 100 from −13 % to +7 % (median
  about +0.5 %). The machine was very noisy; nothing points to a real slowdown.
- An earlier version (the pedal as its own moving mesh) added 2 draw calls and measured 3 % slower at spot 60; it was
  replaced by this one, where the pedal, base and pipe are part of the landing area's one props mesh (no new draw call,
  no new shader). Verdict: the same speed.

## Build 255, the glide and landing rings on Neptune's wind swings (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 254; not iPhone numbers)
- Four runs, two in each order (with the automatic extra rounds). Means (254 → 255): 64 159 → 158, 95 163 → 161,
  150 156 → 153, 186 146 → 146, 320 124 → 121 ms; draw calls the same (43–52 in both builds).
- The three rings are one small mesh with the shared glow material (no new shader; `neptune-swing-rings` checks it), and
  the glide is a short ride that only runs after she lets go. Verdict: the same speed.

## Build 254, rocket boosters on the giant Moon coaster (desktop, software rendering; `tests/perf/compare.cjs moon`, against build 253; not iPhone numbers)
- Four runs, two in each order (with the automatic extra rounds). Means (253 → 254): 20 165 → 162, 30 135 → 132,
  50 132 → 137, 66 135 → 134, 79 133 → 133 ms; draw calls the same (48–56 in both builds). Spot 50's +4 % is inside the
  run-to-run spread (its rounds went 131 → 139, 130 → 143, 132 → 129 and 133 → 137 ms).
- The boost rings are part of the coaster's one skeleton mesh (added in the same slices as the rest), with the same
  unlit material: no new draw call or shader. The boost itself is one multiplication in the ride's step. Verdict: the same
  speed.

## Build 253, the brink on Venus's log flume (desktop, software rendering; `tests/perf/compare.cjs venus`, against build 252; not iPhone numbers)
- Four runs, two in each order (with the automatic extra rounds). Means (252 → 253): 40 172 → 169, 60 165 → 164,
  100 155 → 168, 160 191 → 192, 270 159 → 150 ms; draw calls the same (46–63 in both builds).
- Spot 100 (by the road, away from the flume) alone, re-measured three times; this machine was very uneven during them (it
  restarted twice; single runs swung between about 140 and 730 ms in BOTH builds). First pass (eight rounds, 26 runs each):
  352 → 377 ms on average, medians 314 → 319. Second pass (partly lost to a restart; 11 + 14 runs): 171 → 164 and
  438 → 476 ms. Last pass on the freshly restarted machine (six rounds, 19 runs each): 240 → 242 ms, medians 201 → 164.
  No direction holds from pass to pass, and the draw calls are the same.
- Why it cannot cost frame time when not riding: the change is only inside the log ride's own step (which runs only while
  she rides) and its JUMP handler; the brink's place is worked out once when Venus is built (a few hundred points on the
  curve). No new mesh, material or shader. Verdict: the same speed.

## Build 252, hide and seek on Pluto (desktop, software rendering; `tests/perf/compare.cjs pluto`, against build 251; not iPhone numbers)
- Four runs, two in each order (with the automatic extra rounds). Means (251 → 252): 30 164 → 162, 44 167 → 155,
  60 162 → 154, 95 156 → 156, 199 180 → 174, 320 169 → 177 ms; draw calls the same (spot 320: 48–50 in both builds; the
  two pets moved away from there).
- Spot 320 (the surprise room, where the three new mounds are) alone, eight more runs (four in each order): 217 → 216 ms
  on average (medians 195 → 209; several rounds disturbed by something outside the game in both builds, 229–333 ms).
  Over all twelve runs at that spot: about 201 → 203 ms (+1 %). The mounds are part of the park's one mesh (six small
  spheres) and the hide-and-seek code runs only during the game: verdict, the same speed, within the desktop noise. No
  new shader (`tests/pluto-hideseek.cjs` checks it, drawn).

## Build 251, trampoline tricks on Mars (desktop, software rendering; `tests/perf/compare.cjs mars`, against build 250; not iPhone numbers)
- Four runs, two in each order (with the automatic extra rounds). Means (250 → 251): 46 167 → 167, 64 160 → 155,
  78 154 → 154, 90 160 → 150, 125 172 → 169, 140 176 → 176, 221 166 → 172, 276 153 → 160 ms; draw calls the same.
- Spots 221 and 276 alone, eight runs (four in each order): 221 176 → 188 (medians 176 → 183), 276 153 → 157 (medians
  151 → 154) ms. Spot 221 alone again, eight runs: 254 → 230 (medians 224 → 220) ms; several rounds were disturbed by
  something outside the game in both builds (300–455 ms), the steady last rounds were 154–176 vs 171–179 ms.
- Spot 221 is beside the big trampoline with her standing on the ground, where none of the trick code runs (it acts only
  while she is in the air above the trampoline); the per-frame cost elsewhere is one number comparison and the 🐾 spot's
  check. The 6 ms gap of the first two measurements turned the other way in the third: verdict, the same speed, within
  the desktop noise. No new mesh or shader (`tests/mars-tramp-tricks.cjs` checks it, drawn).

## Build 250, the quick crack on Mars's climbing wall (desktop, software rendering; `tests/perf/compare.cjs mars`, against build 249; not iPhone numbers)
- Four runs, two in each order (with the automatic extra rounds). Means (249 → 250): 46 180 → 176, 64 180 → 178,
  78 170 → 167, 90 172 → 163, 125 186 → 184, 140 189 → 190, 221 193 → 195, 276 173 → 174 ms; draw calls the same (a
  spot or two varied by one or two calls in both builds). The crack is part of the wall's own mesh, and its code only runs
  while she climbs: verdict, the same speed. No new mesh or shader (`tests/mars-climb-crack.cjs` checks it, drawn).

## Build 249, the parachute flare on Neptune's Big Sky Dive (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 248; not iPhone numbers)
- Four runs, two in each order (with the automatic extra rounds). Means (248 → 249): 64 176 → 174, 95 192 → 191,
  150 171 → 170, 186 167 → 173, 320 134 → 143 ms; draw calls the same (spot 150 showed 50 and 51 in both builds). Spots
  186 and 320 alone, eight more runs (four in each order): 186 161 → 153, 320 130 → 130 ms (single rounds 117–203 ms in
  both builds). The new code only runs under the parachute: verdict, the same speed, within the desktop noise. No new
  mesh or shader (`tests/neptune-skydive-flare.cjs` checks it, drawn).

## Build 248, dive for the moon pearls on Neptune's bungee (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 247; not iPhone numbers)
- Four runs, two in each order (with the automatic extra rounds). Means (247 → 248): 64 187 → 193, 95 185 → 190,
  150 190 → 188, 186 183 → 188, 320 155 → 152 ms; single rounds swung both ways (−12% to +9%); draw calls the same (spot
  150 showed 50 and 51 in both builds). The new code only runs during a bungee jump, and the pearl is hidden otherwise:
  verdict, the same speed, within the desktop noise. No new shader (`tests/neptune-bungee-pearls.cjs` checks it, drawn).

## Build 247, spin on the ice on Uranus's skating rink (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 246; not iPhone numbers)
- Four runs, two in each order. Means (246 → 247): 60 144 → 151, 80 148 → 146, 95 135 → 138, 185 173 → 170,
  270 150 → 157, 320 126 → 133 ms; draw calls the same. Spots 60, 270 and 320 alone, eight more runs (four in each order):
  60 200 → 202 (one 309 ms round in build 247; without it build 247 was faster), 270 162 → 163, 320 143 → 146 ms (single
  rounds swung both ways, 129–163 ms). The new code is one number check per frame and the 🐾 target's test (microseconds,
  not milliseconds); draw calls the same: verdict, the same speed, within the desktop noise. No new mesh or shader
  (`tests/uranus-rinkspin.cjs` checks it, drawn).

## Build 246, echo the ice bells in Uranus's Ice Palace (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 245; not iPhone numbers)
- Eight runs, four in each order. Means (245 → 246): 60 154 → 153, 80 157 → 155, 95 143 → 148, 185 184 → 184,
  270 165 → 164, 320 129 → 137 ms; draw calls the same. Spot 320 alone, four more runs (two in each order): 137 → 134
  ms on average (single rounds swung −12% to +11% both ways), so the earlier gap was noise. The new code (bell glow and
  the song player) only runs while the palace upstairs is loaded: verdict, the same speed. No new mesh or shader
  (`tests/uranus-bells.cjs` checks it, drawn).

## Build 245, pass the racers on Saturn's Ring Raceway (desktop, software rendering; `tests/perf/compare.cjs saturn`, against build 244; not iPhone numbers)
- Eight runs, four in each order. Means (244 → 245): 32 147 → 148, 62 153 → 151, 95 140 → 147, 150 147 → 143,
  240 136 → 140, 320 132 → 133 ms; draw calls the same. Spot 95 alone, eight more runs (four in each order): 229 → 219
  ms on average (−4%); several of those rounds were disturbed by something outside the game (300–420 ms in both builds),
  the steady last rounds were 136 → 134 ms. The new code (overtaking checks) only runs while a race is on, and none of
  these spots has one: verdict, the same speed. No new mesh or shader (`tests/saturn-pass.cjs` checks it, drawn).

## Build 244, slide the magnifying glass in the Sun's Light Lab (desktop, software rendering; `tests/perf/compare.cjs sun`, against build 243; not iPhone numbers)
- Four runs, two in each order. Means (243 → 244): 20 140 → 142, 44 144 → 148, 60 146 → 145, 100 143 → 149,
  140 150 → 149, 165 153 → 152, 230 149 → 150, 270 140 → 134, 300 146 → 141, 320 144 → 145 ms: the same (only the
  Light Lab at 320 has new code; the other spots move within this machine's run-to-run noise). Draw calls the same,
  except two more at the Light Lab (320: 67 → 69: the glass is its own small batch now, so it can slide, and its bright
  spot). No new shader (`tests/sun-ice.cjs` checks it, drawn).

## Build 243, aim the rainbow in the Sun's Light Lab (desktop, software rendering; `tests/perf/compare.cjs sun`, against build 242; not iPhone numbers)
- Four runs, two in each order. Means (242 → 243): 20 135 → 132, 44 133 → 131, 60 134 → 132, 100 138 → 133,
  140 143 → 138, 165 150 → 144, 230 134 → 138, 270 130 → 130, 300 131 → 132, 320 134 → 134 ms: the same. Draw calls
  the same, except one more at the Light Lab (320: 66 → 67, the little rain cloud). No new shader (`tests/sun-prism.cjs`
  checks it, drawn).

## Build 242, wave at the sea animals from the volcano coaster (desktop, software rendering; `tests/perf/compare.cjs volcano`, against build 241; not iPhone numbers)
- Eight runs, four in each order. Means (241 → 242): 20 117 → 118, 32 115 → 115, 135 124 → 123, 184 115 → 114,
  248 119 → 121, 285 120 → 125 ms; draw calls the same. Because 248 and 285 came out higher, those two spots were run
  alone eight more times (four in each order): 248 124 → 128 (+2.6%), 285 128 → 130 (+1.7%), draw calls the same. Both
  spots are about 150 m from the lagoon, where the sea group is hidden and the sea animals' frame update returns at its
  first line (the visibility check that was already there), so build 242 runs no new code there: this is run-to-run
  noise (5–15% on this machine). Verdict: the same speed.
- No new shader: `tests/volcano-wave.cjs` (drawn) lists the shader programs as the waving starts and again after the
  ride. (Found while testing: from boarding, the game's own freeze prevention may prepare the next piece of the island,
  which is why the list is taken under the water, where the waving is.)

## Build 241, turn the solar panel in the Sun's Light Lab (desktop, software rendering; `tests/perf/compare.cjs sun`, against build 240; not iPhone numbers)
- Four runs, two in each order (2–3 rounds each). Mean of all four (240 → 241): 20 140 → 132, 44 139 → 138, 60 143 → 138,
  100 140 → 137, 140 137 → 140, 165 146 → 145, 230 138 → 134, 270 129 → 130, 300 132 → 128, 320 133 → 129 ms; draw
  calls the same: the same or faster (the Light Lab is at 320). The panel is its own small mesh now and the bulb a
  small ball (no new shader: `tests/sun-panel.cjs` checks it).

## Build 240, catch the comet's ice in open space (desktop, software rendering; `tests/perf/deep.cjs`, against build 239; not iPhone numbers)
- `deep.cjs` has a new spot, 'comet': inside the comet's tail, 20 m behind its head (found the same way in older builds).
  Eight rounds, four with each build first (the script always measures its second file first in a round, so it was run
  both ways round). Mean of all eight (239 → 240): start 23.3 → 23.8, Jupiter 17.0 → 17.5, Saturn 17.3 → 17.5, Moon
  37.3 → 37.3, fixit 32.3 → 32.5, comet 28.3 → 27.8 ms; draw calls the same except comet 22.5 → 24.5 (the sparkles in
  view): the same (within ±2%). No new shader (`tests/space-comet-ice.cjs` checks it).

## Build 239, aim the roll at Uranus's bowling (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 238; not iPhone numbers)
- Eight runs, four in each order (1–2 rounds each). The first four showed +2 to +3.5% at four spots (spot 270 the most,
  far from the bowling lane), so four more were run. Mean of all eight (238 → 239): 60 132 → 131, 80 129 → 132,
  95 122 → 124, 185 162 → 161, 270 136 → 137, 320 114 → 116 ms; draw calls the same: the same (within ±2.5%, ups and
  downs mixed; single runs went from −11% to +10%). The new code does nothing until she starts bowling (the arrow is
  hidden, no new shader: `tests/uranus-bowl-aim.cjs` checks it).

## Build 238, lean to pump and the wind stars on Neptune's swings (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 237; not iPhone numbers)
- Four runs, two in each order (1–2 rounds each). Mean of all four (237 → 238): 64 160 → 153, 95 158 → 155, 150 154 → 152,
  186 139 → 139, 320 120 → 119 ms; draw calls the same: the same or faster. The stars are hidden until she swings; no new
  shader (`tests/neptune-swing-stars.cjs` checks it).

## Build 237, duck the branches on Venus's log flume (desktop, software rendering; `tests/perf/compare.cjs venus`, against build 236; not iPhone numbers)
- Four runs, two in each order (2–4 rounds each). Mean of all four (236 → 237): 40 178 → 178, 60 186 → 179, 100 175 → 162,
  160 202 → 203, 270 168 → 162 ms; draw calls the same: the same or faster (one run showed 100 and 270 faster by
  15–16%; the others were within ±5%). The branches are one mesh in the shared material; no new shader
  (`tests/venus-duck.cjs` checks it).

## Build 236, bounce a song at Pluto's inflatable park (desktop, software rendering; `tests/perf/compare.cjs pluto`, against build 235; not iPhone numbers)
- Four runs, two in each order (1–4 rounds each). Mean of all four (235 → 236): 30 176 → 167, 44 168 → 173, 60 168 → 172,
  95 167 → 166, 199 192 → 192, 320 201 → 199 ms; draw calls the same: the same (within ±5%, ups and downs mixed). The ring
  is hidden until the song starts; no new shader (`tests/pluto-song.cjs` checks it).

## Build 235, the bounce meter at Mars's trampoline park (desktop, software rendering; `tests/perf/compare.cjs mars`, against build 234; not iPhone numbers)
- Eight runs, four in each order (1–3 rounds each; the first four showed spot 276 +7%, from two runs at +8 and +13%, so
  four more were run, where 276 was −1, −10, −4 and +8%). Mean of all eight (234 → 235): 46 171 → 165, 64 161 → 162,
  78 155 → 152, 90 149 → 154, 125 170 → 176, 140 173 → 173, 221 174 → 172, 276 155 → 156 ms; draw calls the same: the
  same (within ±4%, ups and downs mixed). Spots 46 and 64, watched after build 234, measured −4% and +1% here.

## Build 234, Mars's climbing walls: ▲ climbs, raise the flag (desktop, software rendering; `tests/perf/compare.cjs mars`, against build 233; not iPhone numbers)
- Eight runs, four in each order (2–4 rounds each; the first four showed about +5% at five spots, so four more were run).
  Mean of all eight (233 → 234): 46 176 → 183, 64 164 → 172, 78 163 → 165, 90 163 → 165, 125 181 → 186, 140 185 → 188,
  221 191 → 185, 276 169 → 163 ms; draw calls the same: the same. Spots 46 and 64 (+4%) are the farthest from the wall
  (about 150 m, the flag off screen) and were up in both sets of four, but single runs there went from −12% to +12%; the
  spots nearest the wall and flag (221, 276) were 3% faster. The flag's per-frame code does nothing until it is hoisted.
  Worth watching at 46/64 in the next Mars measurement. The whole machine measured slower this hour for both builds.

## Build 233, the Big Sky Dive: ▲ steers, the star shape (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 232; not iPhone numbers)
- Eight runs, four in each order (1–4 rounds each). The first four were unclear (spot 64 +8% from one run at 213 ms;
  186 and 320 +4%), so four more were run. Mean of all eight (232 → 233): 64 171 → 175, 95 178 → 177, 150 171 → 169,
  186 157 → 161, 320 136 → 140 ms; draw calls the same: the same (within ±3.2%; in the second four, spot 64 was
  faster: 172 → 165). The new code only runs during a sky dive (the speed test does not dive). The whole machine
  measured 10–20 ms slower this hour than in the build 232 runs, for both builds.

## Build 232, the Neptune bungee: ▲ climbs, ride back down, somersaults (desktop, software rendering; `tests/perf/compare.cjs neptune`, against build 231; not iPhone numbers)
- Four runs, two in each order (1–3 rounds each). Mean of all four (231 → 232): 64 155 → 154, 95 154 → 159, 150 160 → 151,
  186 145 → 147, 320 120 → 121 ms; draw calls the same: the same (mixed ups and downs within ±3%; the runs of spot 95 went
  −11, +2, +11 and −9%). No new mesh or shader (`tests/neptune-bungee-flips.cjs` checks the shaders).

## Build 231, skate a circle on Uranus's rink (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 230; not iPhone numbers)
- Four runs, two in each order (1–4 rounds each). Mean of all four (230 → 231): 60 143 → 134, 80 141 → 133, 95 132 → 133,
  185 166 → 166, 270 145 → 146, 320 119 → 120 ms; draw calls +1 everywhere (the trail, one mesh): the same. No new shader
  (`tests/uranus-rinkcircle.cjs` checks it).

## Build 230, the snow dance in Uranus's Ice Palace (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 229; not iPhone numbers)
- Four runs, two in each order (1–2 rounds each). Mean of all four (229 → 230): 60 138 → 140, 80 137 → 135, 95 126 → 128,
  185 164 → 169, 270 143 → 142, 320 122 → 121 ms; draw calls the same everywhere: the same. Spot 185 is inside the palace;
  its four runs went +4, +16, +6 and −4%, so the +3% mean is noise. The arrow is hidden until the dance starts and the new
  per-frame code returns at once when nobody is dancing; no new shader (`tests/uranus-snowdance.cjs` checks it).

## Build 229, the Star Blaster: you choose the drop (desktop, software rendering; `tests/perf/compare.cjs saturn`, against build 228; not iPhone numbers)
- Four runs, two in each order (1–3 rounds each; a second pair because the first showed spot 32 6.6% higher). Mean of all
  four (228 → 229): 32 132 → 137, 62 140 → 139, 95 130 → 132, 150 136 → 133, 240 130 → 125, 320 123 → 124 ms; draw calls
  the same everywhere: the same (the new code only runs during a Star Blaster ride; mixed ups and downs within ±3.5%).

## Build 228, ring ice on Saturn's Ring Raceway (desktop, software rendering; `tests/perf/compare.cjs saturn`, against build 227; not iPhone numbers)
- Four runs, two in each order (1–3 rounds each; a second pair because the first showed small rises at several spots).
  Mean of all four (227 → 228): 32 130 → 134, 62 137 → 134, 95 125 → 125, 150 128 → 132, 240 127 → 125, 320 122 → 125 ms;
  draw calls the same everywhere: the same (mixed ups and downs within ±3.5%; the spots that rose most are far from the
  raceway). Six ice chunks share one shape and the paint the raceway already uses; no new shader (`tests/saturn-ice.cjs`).

## Build 227, the Pluto and Charon dance (desktop, software rendering; `tests/perf/compare.cjs pluto`, against build 226; not iPhone numbers)
- Two runs, one in each order (2 rounds each); mean (226 → 227): 30 142 → 146, 44 145 → 143, 60 152 → 153,
  95 148 → 145, 199 170 → 165, 320 170 → 166 ms; draw calls the same: the same. The little Charon and the star are hidden
  until the dance starts; no new shader when they come (`tests/pluto-charon.cjs` checks it).

## Build 226, the room inside the Moon station (desktop, software rendering; `tests/perf/compare.cjs moon`, against build 225; not iPhone numbers)
- Four runs, two in each order (2–3 rounds each). A first pair showed spot 20 (the landing, far from the station) 6% slower
  with one noisy 172 ms reading, so a second pair was run. Mean of all four (225 → 226): 20 142 → 142, 30 126 → 125,
  50 129 → 129, 66 127 → 125, 79 126 → 129 ms; draw calls the same: the same. The room is a few small meshes inside
  the dome, drawn in the paint the planets already use; no new shader on going in (`tests/moon-home.cjs` checks it).

## Build 225, call Earth with the Moon's radio dish (desktop, software rendering; `tests/perf/compare.cjs moon`, against build 224; not iPhone numbers)
- Two runs, one in each order (2–3 rounds each); mean (224 → 225): 20 156 → 150, 30 132 → 127, 50 131 → 128,
  66 132 → 127, 79 133 → 128 ms; draw calls the same: the same. The dish only does work while she aims it; no new shader
  (`tests/moon-dish.cjs` checks it).

## Build 224, the smoke ring jump at the little crater (desktop, software rendering; `tests/perf/compare.cjs volcano`, against build 223; not iPhone numbers)
- Two runs, one in each order (1–2 rounds each); mean (223 → 224): 20 125 → 124, 32 131 → 126, 135 134 → 130,
  184 121 → 119, 248 122 → 125, 285 131 → 127 ms; draw calls the same: the same. The ring is hidden until 💨 starts the game;
  no new shader when it comes (`tests/volcano-smokering.cjs` checks it).

## Build 223, the parrot's treasure hunt in Treasure Cove (desktop, software rendering; `tests/perf/compare.cjs cove`, against build 222; not iPhone numbers)
- Two runs, one in each order, on the final code; mean (222 → 223): 20 110 → 106, 30 108 → 103, 130 104 → 103,
  235 98 → 100 ms: the same. Draw calls the same (at 130 they were 34 or 38 in both builds: creatures walking past). A
  first pair before the ▼ fix also measured the same. The parrot is hidden until the map is read; no new shader when it
  comes (`tests/cove-parrot.cjs` checks it).

## Build 222, carry the sand to the sandcastle (desktop, software rendering; `tests/perf/compare.cjs turtle`, against build 221; not iPhone numbers)
- Two runs, one in each order (1–2 rounds each); mean (221 → 222): 20 112 → 116, 44 117 → 115, 130 117 → 114,
  225 102 → 103 ms: the same. Draw calls the same except 37 → 38 at 225, by the sandcastle (the bucket; the old sand pile is
  now the wet-sand patch). No new shader while building it (`tests/turtle-sandcastle.cjs` checks it).

## Build 221, shoo the seagull on Turtle Beach (desktop, software rendering; `tests/perf/compare.cjs turtle`, against build 220; not iPhone numbers)
- Four runs, two in each order (2–4 rounds each); the mean over the four (220 → 221): 20 130 → 126, 44 131 → 130,
  130 125 → 130, 225 113 → 112 ms; draw calls the same everywhere (44 / 43 / 45 / 37): the same. Single runs swung either
  way by up to 14% (one run had build 220 "slower" at 44), the usual noise of this machine. While no nest is hatching the
  gull is hidden and costs two checks a frame; no new shader when it appears (`tests/turtle-seagull.cjs` checks it).

## Build 220, the telescope on Volcano Island (desktop, software rendering; `tests/perf/compare.cjs volcano`, against build 219; not iPhone numbers)
- With the three hidden things in the lookout's batch (always drawn): over 4 alternating runs 220 leaned 3–7% slower at
  20, 32, 248 and 285 (the lookout itself, 135, the same: 128 both). Within the noise, but steady, so they became their own
  mesh, drawn only while she looks through the telescope.
- After that, 3 rounds each in both orders (mean, 219 → 220): 20 138 → 135, 32 130 → 130, 135 138 → 134, 184 125 → 123,
  248 129 → 130, 285 141 → 130 ms; draw calls the same: the same everywhere. Through the telescope the view is 16° wide,
  so it draws less than the normal view.

## Build 219, the crater rim walk on Volcano Island (desktop, software rendering; `tests/perf/compare.cjs volcano`, against build 218; not iPhone numbers)
- 20 135 → 139 (calls 43 → 44), 32 137 → 139, 135 138 → 144, 184 131 → 131, 248 153 → 149, 285 148 → 149 ms (2 rounds):
  the same everywhere (+1 draw call: the cable car). The new view on the rim: 76 / 105 / 104 ms (median of 12 frames;
  43 / 46 / 44 draw calls). No new shader on the way up or round the rim (`tests/volcano-rim.cjs` checks it).

## Build 218, shaders prepared for every planet and for coming home (desktop, software rendering; not iPhone numbers)
- `tests/perf/planet-shaders.cjs`: before (build 217) Mars, Jupiter, Saturn, Uranus, Neptune and Pluto each made a new shader
  while being built (Mars: a 1218 ms wait), and coming home waited five times (30–200 ms each). Now: no new shader on any of
  the nine places, no wait coming home: the test passes in full.
- `tests/perf/compare.cjs labgarden` (beside the rocket pad, where the resident copies matter), against build 217, 4 rounds:
  700 534 → 558, 724 521 → 573, 745 518 → 416, 765 490 → 486 ms (calls the same; this spot measures ±20% between rounds):
  the same. `compare.cjs saturn`, 3 rounds: 32 163 → 156, 62 161 → 162, 95 151 → 148, 150 152 → 164, 240 139 → 151,
  320 141 → 146 ms (calls the same): the same.
- Loading (6 loads each, alternating, to the end of the loading screen): build 217 40.0 30.3 28.0 32.6 29.6 31.1 s
  (median 30.7), build 218 32.7 33.2 30.5 31.6 31.2 29.9 s (median 31.4): within the noise (one extra shadow pass).

## Build 217, the Ring Run on Uranus (desktop, software rendering; `tests/perf/compare.cjs uranus`, against build 216; not iPhone numbers)
- 60 153 → 156 (calls 63 → 64), 80 150 → 155 (62 → 63), 95 156 → 138 (59 → 60), 185 186 → 187, 270 171 → 170,
  320 138 → 130 ms (2 rounds): the same everywhere.

## Build 216, Catch the sunbeams on Mercury (desktop, software rendering; `tests/perf/compare.cjs mercury`, against build 215; not iPhone numbers)
- 60 166 → 158 (calls 48 → 50), 100 156 → 145, 150 199 → 189, 180 168 → 172 ms (2 rounds): the same everywhere.

## Build 215, What melts on Venus? (desktop, software rendering; `tests/perf/compare.cjs venus`, against build 214; not iPhone numbers)
- First run (4 rounds): 40 193 → 189, 60 189 → 191, 100 180 → 183, 160 207 → 219, 270 173 → 198 (+15%, "SLOWER", calls 46 → 46:
  the new table is hidden there).
- Measured again (3 rounds): 40 177 → 190 (calls 55 → 62), 60 180 → 186 (57 → 61), 100 172 → 168, 160 206 → 198,
  270 166 → 154 ms: the same everywhere (the old build alone gave 146–193 at 270 across rounds: noise).

## Build 214, Mercury funhouse bumper cars (desktop, software rendering; not iPhone numbers)
- `tests/perf/compare.cjs mercury3` (new place: the funhouse's floor 3, y 13), 213 → 214: 242 152 → 150 (calls 56 → 61),
  248 160 → 146 (53 → 58), 254 155 → 158 (48 → 53), 270 157 → 169 (54 → 54) ms: the same everywhere.
- Is the funhouse slow? 6 alternating rounds each (median ms, shown | the whole funhouse area hidden): 240 125 127 122 124
  120 127 | 155 157 156 155 163 161; 270 119 122 149 138 157 132 | 170 162 154 174 190 179; 300 129 126 128 130 124 131 |
  164 160 197 173 166 173. Slower without it: it costs nothing in its own views.

## Build 213, Mercury mirror sparkles (desktop, software rendering; `tests/perf/compare.cjs mercury`, 4 rounds; not iPhone numbers)
- 212 → 213: 60 214 → 188, 100 160 → 163, 150 212 → 229 (+8%), 180 192 → 208 (+8%) ms: the same (within ±12%).
- Against build 66 (backup 3D_build67, before the maze, ATTRACTIONS row 3's baseline): 60 144 → 167 (+16%), 100 130 → 154
  (+19%), 150 171 → 205 (+20%), 180 155 → 183 (+18%) ms, SLOWER, with fewer draw calls (66 → 48, 62 → 47, 114 → 58, 73 → 54).
  Spots 60 and 100 have no maze in view and are slower by the same amount.
- Is it the maze? 6 alternating rounds each (median ms per frame, shown | hidden): the WHOLE maze area hidden: 150 175 184
  177 177 178 188 | 217 198 200 210 229 212; 180 128 137 133 132 133 131 | 145 147 143 154 146 145: SLOWER without it (its
  walls cover the planet's ground and sky). Its big hall alone: 100 142 137 158 141 138 167 | 146 137 157 149 158 156 (the
  same), 150 210 198 236 220 243 233 | 215 208 199 210 216 215 (~10 ms). An earlier single hide of the hall at 100 (104 ms)
  was noise. So the maze costs nothing in its own views; the +16–20% against build 66 is elsewhere on the planet.

## Build 212 vs build 211, one smooth underground (desktop, software rendering; `tests/perf/compare.cjs underground` and the new `caves` place; not iPhone numbers)
- First try (the caves moved under the real world, the old floor sheet back over the left end): underground 5 342 → 395
  (+16%), 9.4 333 → 412 (+24%); caves (4 rounds) 6 171 → 212, 21 177 → 200, 42 161 → 200, 63 170 → 243, 81 173 → 274,
  95 223 → 325 ms, draw calls 41–48 → 94–124: SLOWER. Under the park, the camera drew the park above (its hills, carousel,
  ground tiles and details) behind the cave rock, and the underground floor was a shiny sheet on a painted block.
- Fixes: in the caves the camera draws only what is underground (layer 7; every light is on it too, so no shader is rebuilt),
  sees no further than 34 m, and the sun's shadows are not redrawn; the underground floor is one block in a plain (not
  clear-coated) paint; the caves are shown only from x 54.
- Final: underground (1 round, all within ±12%) 5 318 → 354, 9.4 351 → 350, 20 414 → 397, 40 353 → 393, 52 306 → 326 ms;
  caves (3 rounds) 6 180 → 186, 21 178 → 171, 42 170 → 163, 63 173 → 171, 81 173 → 189, 95 213 → 222 ms, draw calls the same
  (41–48; 62 at 6, by the stairs, where the underground shows). Verdict: the same everywhere.

## Build 211, Jupiter's soft clouds unlit (desktop, software rendering; `tests/perf/compare.cjs jupiter`; not iPhone numbers)
- 210 → 211: 30 159 → 137, 52 165 → 148, 60 168 → 148, 90 160 → 141, 150 164 → 141, 205 167 → 148, 320 136 → 127 ms (faster).
- 69 → 211 (the row's baseline, 4 rounds): 30 156 → 136, 52 168 → 149, 60 175 → 155, 90 159 → 132, 150 156 → 139,
  205 138 → 149 (+8%, same), 320 141 → 131 ms. No spot slower than build 69: ATTRACTIONS row 2 DONE.

## Build 210 vs build 209, the Sun with the Corona Path (desktop, software rendering; `tests/perf/compare.cjs sun`; not iPhone numbers)
- New spots 270 and 300 (under the path). Order 1 (209 then 210): 20 138 → 146, 44 124 → 124, 60 132 → 143, 100 139 → 128,
  140 139 → 129, 165 132 → 129, 230 129 → 125, 270 131 → 122, 300 126 → 121, 320 118 → 124 ms. Order 2 (210 then 209): 20 127 vs
  128, 44 130 vs 132, 60 134 vs 124, 100 133 vs 129, 140 135 vs 134, 165 141 vs 133, 230 132 vs 127, 270 119 vs 122, 300 122 vs 114,
  320 127 vs 125 (210 vs 209).
- Averaged (209 → 210): 20 133 → 136.5, 44 127 → 128, 60 128 → 138.5, 100 134 → 130.5, 140 137 → 134.5, 165 136.5 → 137,
  230 128 → 128.5, 270 126.5 → 120.5, 300 120 → 121.5, 320 121.5 → 125.5 ms; draw calls ±2 near the path. Spot 60 is on the
  landing area (nothing changed there; area 3 is not built): the run order. Verdict: the same.

## Build 209 vs build 208, the Sun with the solar sail (desktop, software rendering; `tests/perf/compare.cjs sun`; not iPhone numbers)
- Order 1 (208 then 209): 20 137 → 132, 44 128 → 138, 60 130 → 135, 100 135 → 136, 140 131 → 140, 165 143 → 139, 230 136 → 129,
  320 133 → 118 ms. Order 2 (209 then 208): 20 134 vs 123, 44 131 vs 138, 60 130 vs 133, 100 137 vs 128, 140 138 vs 142,
  165 143 vs 134, 230 132 vs 135, 320 125 vs 133 (209 vs 208).
- Averaged: 20 130 → 133, 44 133 → 134.5, 60 131.5 → 132.5, 100 131.5 → 136.5 (+4%), 140 136.5 → 139, 165 138.5 → 141,
  230 135.5 → 130.5, 320 133 → 121.5 ms; draw calls the same everywhere (the sparkles are shown only while sailing; the dock
  is above the camera's view from the ground). Verdict: the same.

## Build 208 vs build 207, the Sun with the Planet Hop (desktop, software rendering; `tests/perf/compare.cjs sun`; not iPhone numbers)
- A new spot, 100, by the climb. Order 1 (208 measured first, 2 rounds): 20 135 → 136, 44 133 → 140, 60 138 → 141, 100 133 → 142,
  140 136 → 144, 165 140 → 149, 230 137 → 139, 320 131 → 132 ms (207 → 208). Order 2 (207 measured second, 1 round): 20 144 vs 134,
  44 152 vs 139, 60 145 vs 141, 100 138 vs 142, 140 152 vs 142, 165 148 vs 151, 230 135 vs 131, 320 139 vs 141 (207 vs 208).
- Averaged over both orders: spot 100 135.5 → 142 ms (+5%, calls 58 → 60: the planets and the shelves), 20 139.5 → 135,
  140 144 → 143, the rest within ±4%. Verdict: the same (the run order moves single spots by up to 9%).

## Build 207 vs build 206, open space with Fix-It Station (desktop, software rendering; `tests/perf/deep.cjs`; not iPhone numbers)
- A new spot, 'fixit', 35 m from the station (empty space in older builds). First version (lit shiny material): fixit 33 → 40 ms
  (+21%), and 34 vs 50 the other way round: SLOWER.
- Unlit with painted shading, 2 rounds each, both orders: start 27 → 26 / 26 vs 27; Jupiter 17 → 17 / 17 vs 17; Saturn 20 → 18 /
  18 vs 20; Moon 44 → 43 / 40 vs 44; fixit 33 → 36 / 35 vs 35 ms (averaged 34 → 35.5, +4%), calls 25 → 27. Verdict: the same.
- The same lesson as build 206: big new things near the camera are cheaper unlit with painted shading on this renderer.

## Build 206 vs build 205, Volcano Island with the little crater (desktop, software rendering; `tests/perf/compare.cjs volcano`; not iPhone numbers)
- A new spot at 184 m, by the crater. First version (crater in the lit shiny material): 184 was SLOWER, +16% and +12% (two orders),
  +14% and +11% again after moving it to its own mesh. The lava was already in the area mesh and its constant bubbles removed.
- Drawn in the shared unlit glow material with the shading painted in: order 1: 20: 164 → 166, 32: 161 → 170, 135: 169 → 155,
  184: 142 → 146, 248: 160 → 157, 285: 162 → 157 ms; order 2 (new first): 184: 144 (new) vs 150 (old); the others within ±3%.
  Averaged at 184: 143 → 148 ms (+3%), draw calls 40 → 41 (the crater's mesh). Verdict: the same.
- Lesson: on the software renderer, a large new lit surface costs per pixel; big new scenery near the path is cheaper unlit
  with painted shading.

## Build 205 vs build 204, the Sun with the Earths-in-the-Sun bowl (desktop, software rendering; `tests/perf/compare.cjs sun`; not iPhone numbers)
- A new spot at 44 m, by the Sun bowl. 2 rounds each: 20: 183 → 184 ms; 44: 189 → 178, calls 61 → 63; 60: 185 → 177; 140: 196 → 181;
  165: 191 → 189; 230: 182 → 197; 320: 194 → 185. Verdict: the same.

- Art Plaza (the friends' hello fix), 2 rounds in each order (whichever build ran second measured slower, both ways): averaged,
  813: 316 → 320 ms; 845: 326 → 328; 860: 308 → 321; 880: 307 → 291; draw calls equal. Verdict: the same.

## Build 204 vs build 203, Mars with the Olympus Mons stacking game (desktop, software rendering; `tests/perf/compare.cjs mars`; not iPhone numbers)
- A new spot at 78 m. 2 rounds each: 46: 213 → 217 ms; 64: 208 → 212; 78: 199 → 207, calls 47 → 49; 90: 215 → 201; 125: 223 → 212;
  140: 241 → 219; 221: 228 → 222; 276: 215 → 211. Verdict: the same.

## Build 203 vs build 202, Saturn with the ring builder (desktop, software rendering; `tests/perf/compare.cjs saturn`; not iPhone numbers)
- A new spot at 32 m, by the little Saturn. 3 rounds each: 32: 233 → 218 ms, calls 59 → 62; 62: 253 → 225, 60 → 60; 95: 217 → 203;
  150: 208 → 204; 240: 204 → 200; 320: 195 → 204. Verdict: the same.
- Her character, measured (norender, mesh listing): the 12 playable characters are 14–22 meshes each (bibble 17, bloop 17, cosmo 18,
  glimmer 22, jelly 14, luna 18, pip 18, pompom 17, puffle 17, sprout 19, zip 17, zuzu 17).

## Build 202 vs build 201, Volcano Island with the lava raft (desktop, software rendering; `tests/perf/compare.cjs volcano`; not iPhone numbers)
- Run 1 (2 rounds): 20: 161 → 157 ms, calls 43 → 43; 32: 174 → 153, 42 → 42; 135: 163 → 161, 44 → 44; 248 (the dock): 163 → 165, 43 → 45.
- Run 2 (1 round, with a new spot at 285 m, the middle of the lava channel): 20: 171 → 163; 32: 167 → 160; 135: 170 → 164;
  248: 148 → 157; 285: 152 → 159, calls 42 → 43. Verdict: the same.

## Build 201 vs build 200, Volcano Island with the bubble spring (desktop, software rendering; `tests/perf/compare.cjs volcano`; not iPhone numbers)
- This machine measured slower overall during these runs (about 150 ms per frame at every spot, for both builds).
- Run 1 (4 rounds): 20: 157 → 155 ms, calls 40 → 43; 32: 155 → 165, 39 → 42; 135: 159 → 166, 44 → 44; 248: 147 → 165, 43 → 43 (marked
  slower; nothing changed there).
- Run 2 (4 rounds): 20: 156 → 238 (one 496 ms reading, the first spot measured; the other rounds 162, 144, 149 against old 146–171);
  32: 159 → 161; 135: 163 → 163; 248: 154 → 154.
- Run 3 (1 round): 20: 168 → 159; 32: 166 → 166; 135: 181 → 163; 248: 157 → 148.
- Verdict: the same (+3 draw calls near the spring: the bubbles; they are hidden and not moved when she is more than 14 m away).

## Build 200 vs build 199, Volcano Island with the coaster's fire route (desktop, software rendering; `tests/perf/compare.cjs volcano`; not iPhone numbers)
- Run 1 (3 rounds each): 20: 118 → 130 ms, calls 40 → 40; 32: 113 → 118, 39 → 39; 135: 125 → 129, 43 → 44; 248: 116 → 115, 42 → 43.
- Run 2 (2 rounds each, to check spot 20, where nothing new is drawn): 20: 119 → 119; 32: 126 → 112; 135: 128 → 120; 248: 116 → 119.
  Verdict: the same (+1 draw call where the fire track is in view).

## Build 199 vs build 198, open space with Star Station's kitchen and pod (desktop, software rendering; `tests/perf/deep.cjs`; not iPhone numbers)
- The start: 23 → 25 ms, calls 15 → 15; Jupiter: 17 → 17, 5 → 5; Saturn: 17 → 17, 8 → 8; the Moon: 41 → 38, 21 → 21. Verdict: the same.

## Build 198 vs build 197, the Sun with the sunbeam mirrors (desktop, software rendering; `tests/perf/compare.cjs sun`; not iPhone numbers)
- 1 round each (no spot differed by more than 12%): 20: 181 → 183 ms, calls 55 → 57; 60: 180 → 183, 56 → 64 (the mirrors, crystals and
  beams); 140: 206 → 193; 165: 198 → 199; 230: 188 → 180; 320: 183 → 183. Verdict: the same.

## Build 196 vs build 195, open space with Star Station's rooms (desktop, software rendering; `tests/perf/deep.cjs`; not iPhone numbers)
- 2 rounds each: the start: 31 → 29 ms, calls 15 → 15; Jupiter: 19 → 18, 5 → 5; Saturn: 21 → 21, 8 → 8; the Moon: 56 → 54, 22 → 21.
  Verdict: the same (the station's rooms are built only when she goes inside).

## Build 195 vs build 194, her character in fewer pieces; the cave stairs (desktop, software rendering; not iPhone numbers)
- Draw calls 7–12 fewer at every measured spot (Pip: 27 meshes -> 18, shadow casters 7 -> 2).
- Mercury (1 round): 60: 487 → 331 ms (−32%, faster); 100: 204 → 214; 150: 253 → 230; 180: 311 → 314.
- Jupiter (1 round): 30: 265 → 252; 52: 270 → 268; 60: 289 → 278; 90: 303 → 273; 150: 259 → 243; 205: 260 → 259; 320: 222 → 234.
- Toy Town (1 round): 560: 361 → 342; 585: 371 → 350; 610: 359 → 355; 635: 357 → 384 (+7%); 656: 277 → 296 (+7%).
- The underground (new `underground` place, 2 rounds where needed): 5 (on the stairs): 621 → 617, calls 198 → 179; 9.4: 628 → 448
  (faster), 192 → 182; 20: 594 → 603, 158 → 151; 40: 561 → 559, 177 → 168. Verdict: the same or faster everywhere.

## Build 194 vs build 193, Balloon Hills with the goat climb (desktop, software rendering; `tests/perf/compare.cjs hills`; not iPhone numbers)
- 1 round each: −720: 354 → 200 ms, calls 80 → 81 (noise: 16 m from the rocks); −740: 361 → 353, 75 → 75; −756: 338 → 317, 87 → 87.
  Verdict: the same.

## Build 193 vs build 192, Ocean Pier with the copycat dolphin (desktop, software rendering; `tests/perf/compare.cjs pier`, new spot −606; not iPhone numbers)
- 1 round each (no spot differed by more than 12%): −552: 350 → 328 ms, calls 89 → 89; −584: 367 → 344, 92 → 95; −606: 313 → 311,
  84 → 87; −620: 306 → 289, 75 → 77. Verdict: the same (a little faster).

## Build 192 vs build 191, the Happy Farm with the lost ducklings (desktop, software rendering; `tests/perf/compare.cjs farm`, new spot −500; not iPhone numbers)
- 4 rounds each: −420: 567 → 534 ms, calls 102 → 102; −440: 543 → 544, 136 → 137; −466: 582 → 569, 103 → 103; −500: 555 → 567,
  112 → 114; −520: 565 → 613 (+9%), 121 → 119. Verdict: the same.

## Build 191 vs build 190, Frosty Peaks with the northern lights ice drums (desktop, software rendering; `tests/perf/compare.cjs frosty`; not iPhone numbers)
- 3 rounds each: −326: 290 → 322 ms (+11%), calls 98 → 97; −336: 298 → 296, 100 → 103; −346: 298 → 306, 93 → 99 (the drums and their
  shadows). Verdict: the same.

## Build 190 vs build 189, the Whispering Woods with the berry catch (desktop, software rendering; `tests/perf/compare.cjs woods`; not iPhone numbers)
- 4 rounds each: −160: 733 → 729 ms, calls 100 → 102; −185: 687 → 623, 94 → 93; −211: 715 → 636, 90 → 89; −240: 818 → 905 (+11%,
  45 m from the bush, calls 89 → 87); −255: 816 → 812, 108 → 108. Verdict: the same (this machine ran slowly after a restart:
  ~600–900 ms frames here).

## Build 189 vs build 188, Sunny Seaside with the ice cream orders (desktop, software rendering; `tests/perf/compare.cjs seaside`, new spot −34 at the stand; not iPhone numbers)
- 1 round each (no spot differed by more than 12%): −34: 256 → 262 ms, calls 100 → 103; −50: 256 → 257, 104 → 99; −70: 257 → 258,
  134 → 135; −88: 256 → 251, 103 → 98. Verdict: the same.

## Build 188 vs build 187, Art Plaza with the colour game (desktop, software rendering; `tests/perf/compare.cjs artplaza`; not iPhone numbers)
- 1 round each (no spot differed by more than 12%): 813: 287 → 271 ms, calls 79 → 78; 845: 292 → 276, 93 → 96; 860: 279 → 271,
  90 → 91; 880: 276 → 258, 83 → 83. Verdict: the same (a little faster).

## Build 187 vs build 186, Lab Gardens with the hands-on magnet crane (desktop, software rendering; `tests/perf/compare.cjs labgarden`, new spot 765 at the crane; not iPhone numbers)
- First version (4 rounds): 700: 527 → 695 ms (+32%, draw calls identical: noise); 724: 660 → 645; 745: 557 → 624 (+12%, calls 91 → 95);
  765: 603 → 595 (calls 84 → 91).
- The crane's five small things and the bucket now cast no shadow. Final version (1 round, all within 12%): 700: 536 → 578 ms;
  724: 537 → 543; 745: 531 → 492 (calls 90 → 95); 765: 602 → 597 (calls 85 → 88). Verdict: the same.

## Build 186 vs build 185, Toy Town with the swinging block tower (desktop, software rendering; `tests/perf/compare.cjs toytown`; not iPhone numbers)
- 1 round each (no spot differed by more than 12%): 560: 291 → 309 ms, calls 81 → 82; 585: 307 → 301, 78 → 78; 610: 299 → 284,
  83 → 83; 635: 304 → 318, 84 → 86; 656: 241 → 230, 86 → 85. Verdict: the same.

## Build 185 vs build 184, the Adventure Trail with the golden keys (desktop, software rendering; `tests/perf/compare.cjs trail`; not iPhone numbers)
- Run 1 (4 rounds): 436: 651 → 707 ms; 452: 508 → 597 (+17%); 470: 629 → 646; 489: 635 → 701; 505: 524 → 706 (+35%, draw calls
  identical); 520: 655 → 698; 538: 661 → 682.
- Run 2 (4 rounds): 436: 546 → 572; 452: 517 → 553 (+7%); 470: 646 → 574; 489: 616 → 584; 505: 679 → 640; 520: 630 → 633;
  538: 658 → 581. The run-1 jumps vanished with the same draw calls: noise. Verdict: the same; +2 draw calls only where a key is in view.

## Build 184 vs build 183, Lab Gardens with the bubble game (desktop, software rendering; `tests/perf/compare.cjs labgarden`; not iPhone numbers)
- Run 1 (4 rounds): 700: 521 → 582 ms (+12%, at the edge); 724: 588 → 624; 745: 516 → 576 (+12%).
- Run 2 (4 rounds): 700: 577 → 579; 724: 625 → 668 (+7%); 745: 659 → 563 (−15%, faster).
- The edge readings moved between runs (this machine was slow and noisy that afternoon: ~500–700 ms frames here) with the same
  draw calls (±2): noise. Verdict: the same. The bubbles exist only after a tap on the fountain.

## Build 183 vs build 182, Art Plaza with the song game (desktop, software rendering; `tests/perf/compare.cjs artplaza`; not iPhone numbers)
- 3 rounds each: 813: 279 → 275 ms; 845: 310 → 279; 860: 294 → 278; 880: 296 → 274: all the same (a little faster). Draw calls
  identical (the star is hidden until a song starts).

## Build 182 vs build 181, open space with the asteroid cave (desktop, software rendering; `tests/perf/deep.cjs`; not iPhone numbers)
- 2 rounds each: the start: 30 → 33 ms (+10%); Jupiter: 18 → 19; Saturn: 22 → 23; the Moon: 50 → 49: all the same (within the 12%
  this machine varies by); draw calls identical at all four (the cave is far from them, by the belt).

## Build 181 vs build 180, open space with the lost baby stars (desktop, software rendering; `tests/perf/deep.cjs`, new; not iPhone numbers)
- 2 rounds each: the start: 31 → 32 ms, calls 15 → 15; beside Jupiter: 19 → 19, calls 5 → 5; Saturn: 24 → 23, calls 8 → 8; the Moon:
  49 → 49, calls 20 → 22 (two baby stars in view there): all the same.

## Build 180 vs build 179, the Sun with the secret sparkles (desktop, software rendering; `tests/perf/compare.cjs sun`; not iPhone numbers)
- 1 round each: 20: 178 → 172 ms; 60: 168 → 172; 140: 190 → 195; 165: 193 → 208 (+8%); 230: 186 → 189; 320: 173 → 179: all the same.
  Draw calls the same, or +1 where a sparkle is in view (165, 320).

## Build 179 vs build 178, Volcano Island (desktop, software rendering; `tests/perf/compare.cjs volcano`; not iPhone numbers)
- 2 rounds each: 20: 149 → 149 ms, calls 52 → 51; 32: 142 → 140, calls 51 → 50; 135: 155 → 150, calls 57 → 54; 248: 139 → 140,
  calls 57 → 53. The same frame times, fewer draw calls everywhere (the coaster's stars are drawn only during a ride).

## Build 178 vs build 177, the Sun with the giant coaster (desktop, software rendering; `tests/perf/compare.cjs sun`; not iPhone numbers)
- First version (its six stars always shown): every spot the same in time, but +3 to +6 draw calls on the whole Sun. The stars
  are now drawn only during a ride.
- Final version (2 rounds each): 20: 150 → 161 ms (+7%); 60: 148 → 155; 140: 165 → 163; 165: 163 → 177 (+8%); 230: 156 → 157;
  320: 163 → 146: all the same (within the 12% this machine varies by). Draw calls +1 to +3 (the train's three cars and the
  coaster's one skeleton mesh, where they are in view).

## Build 177 vs build 176, Volcano Island with the splash (desktop, software rendering; `tests/perf/compare.cjs volcano`; not iPhone numbers)
- 3 rounds each: 20: 156 → 140 ms; 32: 141 → 142; 135: 144 → 137; 248: 136 → 137: all the same. Draw calls identical (the splash
  is the game's shared spray particles, only at the moment the train crosses the water).

## Build 176 vs build 175, Volcano Island with the sea creatures (desktop, software rendering; `tests/perf/compare.cjs volcano`; not iPhone numbers)
- 1 round each: 20: 136 → 140 ms; 32: 137 → 131; 135: 141 → 139; 248: 126 → 130: all the same. Draw calls identical (the creatures
  are in the underwater group, drawn only when the camera is near the lagoon).

## Build 175 vs build 174, the Moon with the explorer flags (desktop, software rendering; `tests/perf/compare.cjs moon`; not iPhone numbers)
- 1 round each: 20: 209 → 198 ms; 30: 162 → 153; 50: 151 → 143; 66: 153 → 148; 79: 148 → 148: all the same (slightly faster).
  Draw calls −2 to +2 (the ring mesh, +1, near the rings; the rest are friends walking about). (`compare.cjs`: the Moon now also
  measures 66, between two rings.)

## Build 174 vs build 173, Pluto with the heart sled (desktop, software rendering; `tests/perf/compare.cjs pluto`; not iPhone numbers)
- 1 round each: 30: 179 → 168 ms; 44: 183 → 176; 60: 178 → 172; 95: 170 → 165; 199: 201 → 213; 320: 206 → 227 (+10%): all the same.
  Draw calls identical at every spot (the sled and the hearts are hidden until she sleds). (`compare.cjs`: Pluto now also
  measures 44, at the ice plain.)

## Build 173 vs build 172, Uranus with the diamond rain to catch (desktop, software rendering; `tests/perf/compare.cjs uranus`; not iPhone numbers)
- 1 round each: 60: 146 → 153 ms; 80: 147 → 148; 95: 143 → 138; 185: 185 → 185; 270: 162 → 152; 320: 131 → 142: all the same.
  Draw calls the same (no new meshes: the same ten diamonds).

## Build 172 vs build 171, Saturn with the hexagon climb (desktop, software rendering; `tests/perf/compare.cjs saturn`; not iPhone numbers)
- 1 round each: 62: 178 → 164 ms; 95: 152 → 149; 150: 156 → 155; 240: 153 → 156; 320: 151 → 150: all the same. Draw calls identical
  at every spot (the stars are hidden until she climbs). (`compare.cjs`: Saturn's first spot is now 62, at the storm.)

## Build 171 vs build 170, Jupiter with the storm surfing (desktop, software rendering; `tests/perf/compare.cjs jupiter`; not iPhone numbers)
- 1 round each (no spot differed by more than 12%): 30: 187 → 190 ms; 52: 209 → 194; 60: 195 → 201; 90: 183 → 204 (+11%); 150: 195 → 185;
  205: 187 → 188; 320: 155 → 161: all the same. Draw calls identical at every spot (the stars and the cloud board are hidden until
  she rides). (`compare.cjs`: Jupiter now also measures 52, at the Great Red Spot.)

## Build 170 vs build 169, Uranus with the bowling lane (desktop, software rendering; `tests/perf/compare.cjs uranus`; not iPhone numbers)
- Run 1 (1 round each): 60: 151 → 162 ms; 80: 146 → 150; 95: 138 → 140; 185: 187 → 186; 270: 158 → 165; 320: 128 → 143 (+12%, at the edge).
- Run 2 (1 round each): 60: 152 → 153; 80: 151 → 150; 95: 135 → 148; 185: 192 → 190; 270: 156 → 174 (+12%); 320: 140 → 131.
- The spot at the edge moved between runs (320 in run 1, 270 in run 2, both far from the lane) with identical draw calls: noise.
  Verdict: the same. Draw calls +1 at 60 and 80 (the five pins, one instanced mesh); the same everywhere else.
  (`compare.cjs`: Uranus now also measures 80, at the pins.)

## Build 169 vs build 168, Neptune with the geyser ride (desktop, software rendering; `tests/perf/compare.cjs neptune`; not iPhone numbers)
- 1 round each (no spot differed by more than 12%): 64: 197 → 182 ms; 95: 178 → 190; 150: 173 → 181; 186: 165 → 167; 320: 148 → 137:
  all the same. Draw calls the same (+1 at 95, a creature walking by). The snowflake stars are hidden until she rides.
  (`compare.cjs`: Neptune's first spot is now 64, beside the geyser, instead of 60.)

## Build 168 vs build 167, Mars with the dust devil ride (desktop, software rendering; `tests/perf/compare.cjs mars`; not iPhone numbers)
- 2 rounds each: 46: 198 → 185 ms; 64: 193 → 176; 90: 185 → 176; 125: 194 → 190; 140: 200 → 198; 221: 201 → 193; 276: 187 → 186:
  all the same (slightly faster everywhere, within the noise). Draw calls identical at every spot (the four sparkles are
  hidden until she rides).

## Build 167 vs build 166, Venus with the volcano you pump (desktop, software rendering; `tests/perf/compare.cjs venus`; not iPhone numbers)
- 2 rounds each: 40: 189 → 200 ms (+6%); 60: 192 → 205 (+7%); 100: 188 → 182; 160: 227 → 216; 270: 179 → 182: all the same
  (within the 12% this machine varies by). Draw calls the same (66, 68, 69, 57), +1 at 100. The five lava stars are drawn only
  while they are out. (`compare.cjs`: Venus now also measures 40, beside the first volcano.) Measured before a one-line fix
  to the tap pause (the real clock instead of frames), which does not change what is drawn.

## Build 166 vs build 165, Mars with the rover you drive (desktop, software rendering; `tests/perf/compare.cjs mars`; not iPhone numbers)
- First version (shadow-casting rocks): every spot the same (+3 to +7%), but +1–2 draw calls even 230 m from the rover. A
  probe found the four rocks cost a shadow pass and stayed in the wide far view; they now cast no shadow and are hidden when
  she is more than 75 m from the rover's track.
- Final version (1 round each; no spot differed by more than 12%): 46: 186 → 182 ms; 64: 185 → 197; 90: 193 → 188; 125: 225 → 201;
  140: 196 → 207; 221: 200 → 215; 276: 175 → 183: all the same. Draw calls the same, or +1 near the rocks (90, 125).
- `compare.cjs`: Mars now also measures 46, 64 and 90 (the rover, the dust devil and the rocks).

## Builds 162–165 vs build 161 (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- **Volcano Island, with the roller coaster** (4 rounds): 20: 287 → 143 ms (faster); 32: 144 → 145; 135: 154 → 149; 248: 145 → 138
  (the same). Draw calls 47–49 → 51–57 (the coaster's skeleton, volcano, station, train and the rail pieces near her).
- **Turtle Beach, with the sea and the turtles** (2 rounds): 20: 135 → 149 (+10%); 44: 136 → 151 (+11%); 130: 141 → 149; 225: 136 → 130:
  the same (within the 12% this machine varies by). Draw calls +3 to +7 (the sea, the foam and wave lines, the turtle's flippers).
- **The Moon** (2 rounds): 20: 256 → 226; 30: 165 → 171; 50: 160 → 158; 79: 177 → 160: the same.
- Nothing slower. The volcano's inside and the underwater world are drawn only when the camera is near them.

## Build 161 vs build 160, Toy Town (desktop, software rendering; `tests/perf/compare.cjs toytown`; not iPhone numbers)
- Run 1 (4 rounds): 560: 328 → 443 ms (+35%, flagged SLOWER); 585, 610, 635, 656 the same.
- Run 2 (every round shown): 560 measured 324, 393 (old) and 327, 446 (new): 359 → 387 ms, the same; 585: 325 → 305; 610: 287 → 287;
  635: 319 → 285; 656: 249 → 250. Nothing slower (the cannon at 616 does nothing until she is next to it).
- Note: lately the flagged spot is almost always the FIRST spot of a place (Frosty -326, Sunny Beach -50, Toy Town 560), and
  it varies by ±60 ms between rounds on this machine. NEXT_TASKS: let `compare.cjs` settle longer before its first spot.

## Build 160 vs build 159, Frosty Peaks (desktop, software rendering; `tests/perf/compare.cjs frosty`; not iPhone numbers)
- Run 1 (4 rounds): -326: 255 → 292 ms (+15%, flagged SLOWER), -336: 285 → 270, -346: 272 → 279.
- Run 2 (3 rounds, every round shown): -326 measured 198, 252, 331 ms (old) and 310, 201, 213 ms (new): 260 → 241 ms, the same;
  -336: 277 → 280; -346: 272 → 276. The spot 25 m from the snowman varies by ±60 ms from round to round on this machine; the
  first run's +15% was that noise. Nothing slower (the rolling snowball does nothing until she picks it up).

## Build 159 vs build 158, the woods (desktop, software rendering; `tests/perf/compare.cjs woods`, 4 rounds; not iPhone numbers)
- -160: 634 → 414 ms (faster); -185: 683 → 626; -211: 690 → 747 (+8%); -240 (the firefly jar): 737 → 762 (+3%); -255: 816 → 787:
  the same. Nothing slower.

## Builds 153–158 vs build 152 (desktop, software rendering; `tests/perf/compare.cjs`; not iPhone numbers)
- Sunny Beach (the kite, the lighthouse door): -50: 241 → 224 ms, -70: 253 → 257, -88: 255 → 251: the same. (A first run
  showed -50 at 227 → 397 ms; the rerun showed the same: this spot varies a lot between runs: 536, 330, 227, 241 ms.)
- Ocean Pier (with its new lighthouse): -552: 276 → 284, -584: 291 → 304, -620: 259 → 252 ms: the same.
- Lab Gardens (the pond moved, the greenhouse doors): 700: 335 → 254 (faster), 724: 548 → 578 (same), 745: 517 → 508 (same).
- The inside rooms (greenhouse, deep caves) and the islands are built only when she goes there.

## Build 152 vs build 151, the farm (desktop, software rendering; `tests/perf/compare.cjs farm`; not iPhone numbers)
- Run 1 (4 rounds): -420: 410 → 262 ms (faster); -440: 489 → 480 (same); -466: 519 → 510 (same).
- Run 2, with the tractor's own spot added (3 rounds): -420: 327 → 325; -440: 484 → 525 (+9%, same); -466: 545 → 559 (same);
  **-520 (the tractor): 522 → 505 ms (same)**, draw calls 115 → 121 (the trailer and the four pumpkins). Nothing slower.

## Builds 149–151 vs build 146 (desktop, software rendering; `tests/perf/compare.cjs`, 4 rounds each; not iPhone numbers)
- Sunny Beach: -50: 536 → 330 ms (faster); -70: 279 → 276 (same); -88: 277 → 272 (same). Draw calls the same or 1 fewer.
- Frosty Peaks: -326: 411 → 353 ms (faster); -336: 283 → 294 (same, +4%); -346: 299 → 286 (same).
- Nothing slower. The inside rooms are built only the first time she goes in (no new shaders), and the old in-place insides
  are gone from the districts.

## Builds 144–146 (hands-on activities, the ocean and Jungle Island, going inside)
Desktop, software rendering; against build 143 (median frame ms, the mean of the rounds).
- Woods (four rounds each): overall 724 → 715 ms; per spot -160 878 → 743, -185 697 → 722, -211 601 → 657, -240 774 → 725,
  -255 671 → 728 (inside the noise: the rounds of one build vary by 200–400 ms here).
- Pier (four rounds each): -552 764 → 705, -584 572 → 617 (one round of each build read ~320 ms), -620 244 → 241.
- Farm (two rounds each): -420 513 → 480, -440 492 → 499, -466 557 → 551. Beach (two rounds each): -50 806 → 708,
  -70 631 → 547, -88 278 → 270. Frosty (one round): -326 298 → 277, -336 289 → 273, -346 275 → 266.
- Jungle Island (new, two rounds): 148–171 ms per frame on its spots (273 at the landing once), 49–59 draw calls: among the
  lightest places. The ocean is drawn only while she sails. Not measured on the iPhone.

## Build 143 (every friend on the start screen; the rainbow kite)
Desktop, software rendering; the Sky Kingdom (x 30, 41, 55), build 142 vs 143, two rounds each (median ms): +30 593–650 →
630–668, +41 371–373 → 337–340, +55 380–405 → 385–386. The same. On the very first start the eight newer friends'
pictures are drawn one per frame (about 30 s here); later starts read them from the saved copy. Not measured on the iPhone.

## Build 142 (ride Lab Gardens' rocket)
Desktop, software rendering; `pearth.cjs labgarden`. The normal run (two rounds each) read build 142 slower at +724 and +745
(141: 367–514 ms, 142: 547–621 ms), with ~100k more triangles at +724. A mesh listing at +724 showed the same scene in both
builds (389k against 397k triangles: the same ground and plant pieces, streamed in at slightly different places), so the
run was measured again: four rounds each, 141 mean 612 ms, 142 mean 632 ms (+3%, ranges 406–906 against 463–804). Then +724
and +745 alone with 8 s to settle, four rounds each: **+724: 141 mean 633 ms, 142 mean 582 ms; +745: 517 against 531 ms;
draw calls the same (84–92).** Not slower. Not measured on the iPhone.

## Build 141 (the Paint-Pot Balloon in Art Plaza)
Desktop, software rendering; `pearth.cjs artplaza` (with the balloon's spot, 813), build 140 vs 141, two rounds each (median
frame ms / draw calls): 813: 304/304 → 279/295 ms (78 → 77–78 calls); 845: 278/300 → 274/317 (93 → 93–94); 860: 282/303 →
306–307 (89 → 90); 869.6: 258–305 → 263–309 (93–94 → 95); 880: 252/270 → 258/288 (81–82 → 82–83). Mean of all spots 284 →
289 ms (+2%, inside this machine's run-to-run noise of 5–15%); 0–2 more draw calls where the paint drops are in view
(the rainbow is hidden until painted). Not measured on the iPhone.

## Build 140 (character parts baked together)
Desktop, software rendering. Earth start (draw calls, one round each): build 139 → 140: 218 → 213, 206 → 195, 101 → 92 at
x 40 / 120 / 300; character meshes in the scene 39 → 32. Jupiter, `pplanet.cjs`, two rounds each (median ms / draw calls):
+60 220–226 → 215–223 ms (79 → 70 calls), +90 215–222 → 200–205 ms (64 → 55–56), +150 211–216 → 200–203 ms (74 → 65),
+205 208–213 → 198–220 ms (77 → 68), +320 192–195 → 179–185 ms (69 → 60); the arrival spot (+30) is noisy in both builds
(139: 190–432, 140: 363–583 ms). Triangles the same. Not measured on the iPhone.

## Build 139 (the toy balls hop her on; the brick house moved)
Desktop, software rendering; `pplanet.cjs toy`, build 138 vs 139, two rounds: the same on every spot (+40 152–162 → 162–163 ms,
+60 152–157 → 148–153 ms, +140 151–153 → 149–151 ms, +230 140–142 → 142–144 ms, +320 132–134 → 131 ms); +60 draws 6 fewer
calls (68 → 62: the house is no longer in that view). Not measured on the iPhone.

## Build 138 (the rocky planets' craters and rocks batched; the funhouse lamp cords)
Desktop, software rendering; build 137 vs 138, `pplanet.cjs`, two rounds each (median frame ms / draw calls / k triangles).
- **Mercury:** +100 161–167 → 159–163 ms; +150 216–224 → 203–227 ms; +180 178–211 → 199–212 ms (the same within the noise);
  draw calls 82 → 76 at +150 and 78 → 72 at +180; triangles the same (98–107k).
- **Mars:** +140 199 → 191–197 ms, +221 199–200 → 188–189 ms, +276 173–186 → 164–173 ms; draw calls 85 → 80, 80 → 77, 74 → 68.
  Its first spot (+125, just after arriving) read higher in 138 in the normal run (351–443 against 265–277 ms), so it was
  measured again with 8 s to settle, four rounds each: **137: 195–205 ms, 87 draw calls; 138: 189–205 ms, 83 draw calls.**
- The first version (the 720-triangle sphere, batched) added 8–20k triangles in view and was mixed (Mercury +150 +5%,
  +180 −10%); replaced with a 252-triangle sphere before shipping.
- Where the draw calls go (a mesh listing in view): Jupiter's Sky Playground adds 9–14 of 72–78; her own character is about
  33 in every view. Not measured on the iPhone.

## Build 137 (the Wacky Gravity World; the world is built under the warp swirl)
Desktop, software rendering. Open space, build 136 vs 137, four rounds each (mean of the median frame ms): flying 97 → 93 ms,
spacewalk 226 → 228 ms, 78–79 draw calls (no change). Squishy Jelly World, two rounds each, build 136 vs 137: the same on
every spot (128–153 ms); the first spot (she lands on a bouncy jelly hill) is noisy in both builds (136: 145–532 ms, 137:
275–606 ms). **Wacky Gravity World** (`pplanet.cjs wacky`, two rounds): 120–159 ms per frame, 57–66 draw calls, 64–72k
triangles (the lightest dimension); first spot 302–659 ms (arrival, as in the other dimensions).
Arrival through a wormhole (`parrive.cjs jelly`: the longest frame under the swirl, and the longest one seen after it):
build 136 hidden 209–247 / seen 458–462 ms; build 137 hidden 165–280 / seen 344–601 ms. Building the world under the swirl
works (the frames under it stay light), but it did not make the seen moment smoother: the biggest seen frame comes about 5 s
after the swirl, when she steps out of the rocket (next task in NEXT_TASKS). Not measured on the iPhone.

## Build 136 (the Squishy Jelly World)
Desktop, software rendering. First version: 157–200 ms per frame but ~190k triangles (24 jelly-bean trees and 30 gummy rocks
made of 560-triangle spheres) — made lighter before shipping (96-triangle decorations). After: `pplanet.cjs jelly`, two rounds:
**135–165 ms per frame, 58–70 draw calls, 86–96k triangles** (the lightest of the four dimensions). Open space, build 135 vs
136, two rounds: spacewalk 251 → 226 ms, flying 128 → 80 ms, 78–79 draw calls. **The arrival spot is the heaviest yet: 646–833
ms** (the jelly pieces and their highlight dots are built and compiled on arrival): it joins the arrival-smoothing task in
NEXT_TASKS (prepare a dimension's materials and first area during the warp swirl). Not measured on the iPhone.

## Build 135 (her brick house, the castle inside, the bubble house, fly up and down, toy fixes)
Desktop, software rendering; build 134 vs 135, two rounds, mean of the spots' median frame ms.
- Open space (spacewalk): 247 → 242 ms. Toy Universe: 170 → 174 ms (+2%; +6 draw calls where her brick house stands).
  Upside-Down World: 188 → 196 ms (+4%, inside the run-to-run noise; the castle is batched).
- **Bubble Universe: the first version measured +9% (168 → 184 ms) and was fixed before shipping.** Causes: the shine spots
  used the 560-triangle bubble sphere (26 of them: +19k triangles everywhere), the far drifting bubbles each got a second draw
  for their shine, and the house's huge see-through bubble was drawn from everywhere. Now: 48-triangle shine spots, no extra
  shine draws on far bubbles, the house bubble drawn only near it. After: 163 → 168 ms (round 1 166 → 175, round 2 161 → 161);
  triangles back to build 134's (±1–6k). Right at the Big Bubble House (new content, +6 draw calls) the spot is about 8% heavier.
- Not measured on the iPhone.

## Build 133 (the Bubble Universe)
Desktop, software rendering. `pdeep.cjs`, build 132 vs 133, two rounds: flying 105 → 105 ms, spacewalk 225 → 214 ms, draw calls
79 → 78. `pplanet.cjs bubble`, four rounds, six spots: 149–170 ms per frame, 56–70 draw calls, 105–126k triangles. **The
arrival spot is heavier than in the other dimensions: 336–612 ms** (the Toy Universe 178–306): most likely the first use of the
see-through bubble material (a new shader variant) while the areas build. Next: prepare that material during the warp swirl
(NEXT_TASKS). Not measured on the iPhone.

## Build 132 (the Giant Toy Universe)
Desktop, software rendering. `pdeep.cjs`, build 131 vs 132, two rounds: flying 422 → 119 ms (build 131's flying samples were
unusually slow this run: noise), spacewalk 209 → 222 ms (+6%, inside the ±15 ms this spot moved between runs of the same build),
78–79 draw calls both. `pplanet.cjs toy`, four rounds, six spots: 129–178 ms per frame (arrival spot 178–306 while the areas
build in slices), 58–66 draw calls, 86–100k triangles: lighter than the Upside-Down World. Not measured on the iPhone.

## Build 131 (wormholes and the Upside-Down World)
Desktop, software rendering. `pdeep.cjs` (open space, flying near Mars and on a spacewalk), build 130 vs 131, two rounds:
flying 220 → 193 ms, spacewalk 234 → 220 ms, 79 → 78 draw calls (the wormholes are beyond the far plane there; each is one
disc with a small shader, a ring and a few hundred sparks). `pplanet.cjs`, build 131, two rounds, six spots each:
- **The Upside-Down World:** 165–205 ms per frame, 55–63 draw calls, 156–171k triangles (the sky land's hanging underside, the
  hanging trees and houses are batched). The first spot, on arrival while the areas are built in slices, measured 598 then 290 ms.
- **The Sun** (same spots, for reference): 132–181 ms (first spot 181 / 238), 72–83 draw calls, 83–101k triangles.
- Existing places are unchanged: nothing of the dimension is built until she arrives, and it is freed when she leaves. The
  gravity rules are one branch per physics step. Not measured on the iPhone.

## Build 130 (Dawson and her family on the Adventure Trail)
Desktop, software rendering; `pearth.cjs trail`, build 129 vs build 130, two rounds each, mean of the 7 spots' median frame ms:
592 → 548 ms (not slower; within the run-to-run spread). Draw calls +4 to +8 where the family is in view (one per character). Not measured on the iPhone.

## Build 129 (thirty more story friends)
Desktop, software rendering; `pearth.cjs`, build 128 vs build 129, two rounds each, mean of the spots' median frame ms.
- **Toy Town** (the four monsters and the toy clinic): 276 → 281 ms (+2%, within the ±5% noise); draw calls +4 to +6 where the clinic is in view.
- **Happy Farm** (the spots at -420…-466; the rescue pups and the pig family stand just past them): 535 → 532 ms.
- Not measured (to save time, the family's request): Sunny Seaside and Balloon Hills, where the lightest new friends stand
  (1,000–2,400 triangles each). Each friend is one mesh with the shared creature material (no new shader). Not measured on the iPhone.

## Build 128 (eighteen story friends; build 127's open space together included)
Desktop, software rendering; `pearth.cjs` (iPhone-sized touch viewport, adaptive quality frozen), build 126 vs build 128,
two rounds each, mean of the spots' median frame ms. Noise between runs of the same file is about ±5%.
- **Happy Farm** (Skipper, Ginger, Dotty, Noodle, Patch): 503 → 479 ms. **Frosty Peaks** (the snow family, Blizzard): 269 → 269 ms.
- **Art Plaza** (the singing trio): 243 → 248 ms (+2%); draw calls +1 to +4 where the trio is in view (one per friend), triangles +12k at 845.
- **Toy Town** (Grinny, Fluffy, Waffles): 259 → 269 ms (+4%: round 1 275, round 2 263 vs 259); draw calls +1 to +2. Within noise; watch it on the iPhone.
- **Open space** (`pdeep.cjs`, build 126 vs 127, two rounds): flying 265 vs 266 ms, spacewalk 229 vs 225 ms, 78–79 draw calls both.
- **Woods** (no change there; build 126 vs 127, two rounds): 707 vs 749 ms, inside the ±50 ms spread this spot shows between runs; the only new per-frame work on Earth is one layer comparison.
- Each story friend: 2,300–3,500 triangles, one mesh, the shared creature material (no new shader). Not measured on the iPhone.

## Builds 125 + 126 (the family's picture fixes; open space and the Sun)
Desktop, software rendering; `pearth.cjs` / `pplanet.cjs` (iPhone-sized touch viewport, adaptive quality frozen), build 124 vs build 126 (which contains 125). Median frame ms per spot; noise between runs of the SAME file is about ±5% per run and 2% on a 10-sample mean (an A/A test in the woods).
- **Faster or the same:** Lab Gardens 650 → 573 ms (mean of 3 spots × 2 runs; fewer trees, none inside the greenhouses); Moon 294 → 265; Mars 297 → 276; Pluto 351 → 348; Uranus 271 → 268 (5 spots each).
- **Balloon Hills and Frosty Peaks:** the first version of the slide chutes (a glossy material, casting shadows) measured up to 2× slower where the chute filled the view (-720: 342–510 → 621–753 ms). Rebuilt as one painted mesh (the shared material) with no shadow: Hills 310 → 314 ms (8 samples each), Frosty 292 → 299 (6 each): within noise.
- **Farm:** the barn's new hayloft door was 3 separate meshes; merged into 1. Pooled (8 samples each, one cold-start outlier excluded): -420 552 → 616 ms (median), -440 519 → 550, -466 523 → 553. **The woods** (nothing changed there) 716 → 775 ms (10 each). Draw calls and triangles are the same or lower at both, **Settled after the full smoke test:** a three-way run in the woods, builds 124, 125 and 126 in turn, 4 rounds × 5 spots = 20 samples each: mean 761 / 749 / 723 ms, median 747 / 753 / 744 ms. No slowdown: the earlier 6–8% was run-to-run noise (an A/A run of the same file differed by 2%). The farm's draw calls and triangles are back to build 124's.
- Open space and the Sun cost nothing while she is on Earth (built only when she goes there, freed when she leaves). Not measured on the iPhone.

## Build 124 (drawing friends as round 3D toys, walk-in Ferris wheel, steps out of her path)
Desktop, software rendering; `pearth.cjs` (iPhone-sized touch viewport, adaptive quality frozen), builds 123 and 124, old/new/old/new. Median frame ms per spot / draw calls / k triangles.
- **Bridge trail** (four drawing twins together at 432–471; 436, 452, 470, 489, 505, 520, 538): mean of the seven spots 651 and 644 ms (build 123) vs 628 and 621 ms (build 124); draw calls identical (90–112); triangles within run-to-run noise.
- **Art Plaza** (orange scribble friend and the chalk person; 845–880): 295 vs 295.6 ms mean; draw calls identical.
- Creature shapes (one cached mesh each, same shared material, no new shader): the twenty rebuilt friends went from 1,170–2,520 to 1,430–3,800 triangles (doodle friends 2,600–3,350). The first version measured up to 5,240 and was trimmed (fewer rings and sides) with no visible change.
- Ferris wheel cars, the learning-toy stands and the moved steps change no draw-call count per area (each car is still one mesh). Not measured on the iPhone.

## Build 123 (fixes from the family's pictures)
Desktop, software rendering; `ba.cjs`, builds 122 and 123, six rounds in both orders (script ms per frame, median / mean): park 17.7 / 18.2 → 16.0 / 15.8, creatures 13.35 / 13.0 → 12.95 / 13.2, castle 14.5 / 15.4 → 17.05 / 16.9. The castle view lands in one of two states on any build (about 200–230 or 330–360 draw calls, script 11.7–19.6 ms): build 122 itself measured 344 and 353 in two single runs, and copies of build 123 with each changed file put back measured 191–227 — that is the measurement, not this change. Shader programs 127 in both.

## Build 120 (seven family-drawn residents)

Desktop Chromium 156, SwiftShader, 844×390 touch viewport, `?hq`. `tests/perf/chalk-friends.cjs` compares the preserved
build-119 HTML (`../backups/3D_build120_index.html`, copied before editing) with build 120, in old/new/new/old order.
Each spot has eight arrival frames and twelve steady frames per run, two runs per build. Times below average the two
run medians; brackets show their range. Absolute times depend on this browser/settings/scenery and are not comparable
with earlier log entries. Raw observations: `tests/PERFORMANCE_BUILD120.json`.

| Place / x | Build 119 ms [range] | Build 120 ms [range] | Draw-call change | Triangle change |
|---|---|---|---|---|
| Toy Town / 587 | 675.0 [674.9–675.0] | 679.2 [666.6–691.7] | +3 | +2,888 |
| Art Plaza / 827 | 570.8 [566.6–575.0] | 583.4 [583.3–583.4] | +1 | +1,832 |
| Seaside / −123 | 595.8 [591.6–599.9] | 591.7 [583.3–600.0] | +1 | +1,168 |
| Farm / −486 | 1045.8 [1041.6–1049.9] | 1166.6 [1149.9–1183.3] | +2 | +19,166 |
| Balloon Hills / −789 | 583.4 [566.7–600.0] | 583.4 [583.3–583.4] | +1 | +1,184 |
| Frosty Peaks / −288 | 529.2 [500.0–558.3] | 537.5 [533.3–541.6] | +0.25 | +2,496 |
| Lab Gardens / 754 | 1345.8 [1325.0–1366.6] | 1183.4 [1183.3–1183.4] | +1 | −48,454.5 |
| Unchanged park / 190 | 2108.3 [2099.9–2116.6] | 2091.6 [2058.3–2124.9] | 0 | 0 |

**The farm difference was investigated rather than attributed to the new friend.** Seeding global `Math.random()` does
not keep the scenery identical: Three.js constructors consume random values for UUIDs, so the new model primitives
shift subsequent scenery randomness. The farm has 19,166 extra visible triangles although its new friend has only
2,352; the gardens have 48,454 fewer. These comparisons therefore cannot isolate the character's cost.

`tests/perf/drawing-cost.cjs` repeats the farm measurement in one unchanged build-120 scene, switching only the new
friend's `body.visible` in shown/hidden/hidden/shown order (two warm frames, twelve samples per round). NPC logic,
scenery, player, camera, materials and cached resources stay intact. Shown: **1124.9 and 1091.6 ms**; hidden:
**1299.9 and 1108.4 ms**. The visible friend costs exactly **one draw call and 2,352 triangles**. The earlier 11.6%
farm slowdown was not reproduced in this controlled comparison; the frame readings overlap and vary between rounds.
Raw matched results and shader audit: `tests/DRAWING_COST_BUILD120.json`.

**Shader preparation:** a separate `createProgram` hook and linked-source hashes record all shader creation, including
fast links. Build 119 has 113 programs at boot and at the end of its audit; build 120 has 115 at boot and after entering
all seven new residents' areas. **Every creation happened in the pre-entry boot phase; none happened after that snapshot
or on area entry.** The probe's `loading` phase includes startup and two frames after pressing Play, before teleporting.
The matrix also found zero new-build shader-query waits over 30 ms (old build: one at park entry). The second old matrix
run already had 115 programs, so its initial raw count difference was not evidence of a new NPC shader variant.

For completeness, the unmatched matrix observed seven new-build versus one old-build steady long task (maximum 73
versus 54 ms), and fourteen versus eighteen entry long tasks (maximum 248 versus 1422 ms). With different procedural
scenery these are not causal evidence about the new creatures, and this report does not claim zero long tasks or
physical-device speed. Each creature reuses the existing paint, one merged mesh, shared geometry, no textures and no
shadow pass; models contain 1,168–2,524 triangles. A real iPhone check remains for the family.




## Build 119 (Toy Town's paper-plane glider)
Desktop, software rendering; `pearth.cjs toytown` (spots 560, 585, 610, 635, 656), builds 118 and 119, 12 samples per spot (median / mean): 560 269 / 272 → 265 / 266 ms, 585 271.5 / 266 → 262 / 265, 610 254.5 / 257 → 258.5 / 259, 635 260.5 / 263 → 267 / 269, 656 (the toy-block stairs and the plane) 265 / 266 → 273.5 / 272 (+2 draw calls there). Toy Town frames spread about ±10 ms between runs. Shader programs after walking Toy Town: 147 in both.

## Build 118 (the Adventure Trail zip line)
Desktop, software rendering; `pearth.cjs trail` (spots 470, 489, 505, 520, 538), builds 117 and 118, two runs pooled, 24 samples per spot (median / mean): 470 539.5 / 529 → 531 / 526 ms, 489 537 / 529 → 533 / 525, 505 516.5 / 522 → 526.5 / 516, 520 525.5 / 522 → 541.5 / 527, 538 (the crystal cave, with the landing mat in view) 533.5 / 544 → 553.5 / 560 (+5 in one run, +37 in the other: each spot spreads ±50 ms between runs); +1 to +4 draw calls where the tower or the stars are in view. Shader programs after walking the trail: 147 in both (a first version with the stars as one instanced mesh made one new shader).

## Build 117 (Earth creatures; lighter creature shapes; shared paint kept)
Desktop, software rendering; new `pearth.cjs`-style run (teleport into the Whispering Woods / Balloon Hills, then the same spot measurement as `pplanet.cjs`). Earth frames are much heavier than the planets here (550–700 ms) and each spot spreads ±50 ms between runs, so many rounds were pooled. Builds 116 and 117, 22 samples per spot (medians): woods −160 668.5 → 669.5 ms, −185 615 → 588, −211 573.5 → 581.5, −240 621 → 627, −255 634 → 649 (+1 to +2.5 draw calls); hills (6 samples) −740 234.5 → 236, −748 237 → 237.5, −756 239.5 → 236.5. The first placement (creatures 12 m apart, three in view at −185) measured 594 → 713 in one run, so they were spread to 15 m and the shapes made lighter (40–70 % fewer triangles a creature). A copy without the woods creatures and a copy without the shared-paint fix moved as much as build 117 (−185: 544.5 and 553.5 vs 634.5 for build 116 in one run, the opposite direction in another): the measurement's spread.

## Build 116 (Pluto creatures)
Desktop, software rendering; `pplanet.cjs pluto` (spots +30, +60, +95, +199, +320), builds 115 and 116, eight rounds (medians): +60 163.5 → 166.5 ms (+2 draw calls), +95 155.5 → 158.5 (+4 draw calls), +199 181 → 183 (no creature there: the measurement's drift), +320 183 → 189.5 (+2 draw calls); +30 is the landing spot (185–590 ms on both), not compared. Memory the same (shapes 1,323–1,334, textures 148).

## Build 115 (Neptune creatures)
Desktop, software rendering; `pplanet.cjs neptune` (spots +60, +95, +150, +186, +320), builds 114 and 115, eight rounds (medians): +95 177 → 182 ms (three creatures in view: +4 draw calls, +6 k triangles), +150 174.5 → 173.5, +186 165.5 → 165, +320 130 → 133.5 (+2 draw calls); +60 is the landing spot (160–560 ms on both), not compared. Memory the same (shapes 1,320–1,338, textures 139–148). The creatures' own cost is about 1–2 ms each where they are in view, as on the other planets.

## Build 114 (Uranus creatures)
Desktop, software rendering; `pplanet.cjs uranus` (spots +60, +95, +185, +270, +320), builds 113 and 114, four rounds (medians): +95 144 → 149 ms, +185 190 → 189.5, +270 156.5 → 156.75, +320 123 → 129; two to four more draw calls where creatures are in view, +4 k triangles; +60 is the landing spot (210–560 ms on both), not compared. Memory the same (shapes 1,330–1,338, textures 148).

## Build 113 (Saturn creatures)
Desktop, software rendering; `pplanet.cjs saturn` (spots +60, +95, +320 added), builds 112 and 113, four rounds: +95 169 → 171 ms, +150 163 → 162, +240 143 → 139, +320 131 → 135; two to four more draw calls where creatures are in view.

## Build 112 (Jupiter creatures)
Desktop, software rendering; `pplanet.cjs jupiter` (spots +30, +60, +90, +150, +205, +320), four rounds each of build 111 / build 112 without the creatures / build 112: +60 223 / 223 / 213 ms, +90 215 / 221 / 226 (three creatures in view: +4 draw calls), +150 206 / 211 / 218, +205 194 / 201 / 203, +320 149 / 167 / 173 (+30 is the landing spot, 200–670 ms, not compared). The copy without creatures drifts as much at places with no creature, so the creatures' own cost is about 5 ms where three are in view.

## Build 111 (buttons moved; friendship panel)
Desktop, software rendering; `ba.cjs`, builds 110 and 111, both orders: script ms per frame park 12.2 → 11.8, creatures 10.1 → 9.3, castle 12.2 → 14.1 (each spreads several ms between runs; the change is buttons and styles only); 115 shader programs in both. In a Play Together room the page answered as fast as build 110 (1,455–1,480 vs 1,180–1,360 round trips a second).

## Build 110 (Venus creatures)
Desktop, software rendering; `pplanet.cjs venus` (spots +60, +100, +270 added), builds 109 and 110, both orders: +60 142 → 148 ms, +100 123 → 117, +160 168 → 168, +270 116 → 114; each spot spreads about 30 ms between runs; two to four more draw calls where creatures are in view.

## Build 109 (Mercury creatures)
Desktop, software rendering; `pplanet.cjs mercury` (spots +60 and +100 added for the landing), builds 108 and 109, both orders, after spreading the creatures out: +60 137 → 129 ms, +100 114 → 118 (two creatures in view: +3–4 draw calls), +150 167 → 172 (nothing changed there: this is the spread of the measurement), +180 136 → 136. The first placement (creatures 12 m apart) measured +100 118 → 132 with +5 draw calls, so they were spread to about 15 m and two moved to the open ground before the funhouse.

## Build 108 (Mars creatures)
Desktop, software rendering; `pplanet.cjs mars`, builds 107 and 108, both orders: +125 144 → 133 ms (one 211 ms outlier on build 107 left out), +140 138 → 136, +221 132 → 131, +276 119 → 119; one more draw call where a creature is in view, +2 k triangles. A first version with creature shadows measured +125 138 → 143 and +140 135 → 137, so the creatures no longer cast shadows.

## Build 107 (the memory leak fixed; Moon creatures)
Desktop, software rendering. **Memory while switching friends** (`renderer.info.memory`, shapes/textures): build 106 1,334/113 at the start → 1,385/157 after opening 👗 and three rounds through all the friends (it kept growing); build 107 1,324/109 → 1,332/114 and then flat. Planet trips (Moon, Mars, Venus and home, twice): shapes back to 1,334 at home each time. Speed (builds 106 and 107, both orders, run alone): Moon +30 130 → 127 ms, +50 126 → 121, +79 126 → 122 (one or two more draw calls where creatures are in view; triangles +3–5 k); Earth (`ba.cjs`) park 11.0 → 11.6 ms of script, creatures 10.6 → 9.3, castle 14.9 → 13.0, 115 shader programs in both, and less memory at the end of the run (shapes 1,378 → 1,365, textures 168 → 164).

## Build 106 (magic bubbles)
Desktop, software rendering; `ba.cjs`, builds 105 and 106, four rounds each in both orders. Script ms per frame (average and range): park 11.1 (10.4–12.1) → 11.4 (10.4–12.9); creatures 9.4 (8.3–10.7) → 8.5 (7.5–9.5); castle 10.5 (9.1–11.7) → 12.1 (10.7–12.9); shader programs 115 → 115; the same draw calls. Outside a room the new per-frame code was timed directly (200,000 calls): bubbles 0.016 µs a frame, the room update 0.010 µs, so the castle reading is noise, not the new code. In a room: one bubble is one mesh with the shared see-through material (no new shader); at most 8, reused.

## Build 105 (the dress-up menu; the coaster tunnel camera)
Desktop, software rendering. Earth (`ba.cjs`, builds 104 and 105, both orders): script ms per frame park 13.8 → 12.8, creatures 11.0 → 11.5, castle 13.4 → 13.6; 115 shader programs in both. Moon (`pplanet.cjs`, two rounds): +30 274 and 174 → 183 and 163 ms (the 274 is noise), +50 180 and 160 → 159 and 162, +79 178 and 161 → 160 and 161; draw calls the same (67/73/69). The accessory pictures are built into the game (84 KB), so opening 👗 draws nothing new. A first version that drew the coaster's mouth darkness as its own mesh cost one draw call on the Moon; it was put back into the coaster's single mesh.

## Build 104 (the Venus log ride together)
Desktop, software rendering; `pplanet.cjs venus`, builds 103 and 104, four rounds each in both orders. ms per frame (average) / draw calls: +160 216 → 218 / 76; +190 221 → 226 / 93–94 (each build ranges about 15 ms at these spots: 218–227 and 221–233). +131 is the first spot after landing (291–625) and is not compared. The new code runs only inside a Play Together room.

## Build 103 (riding the Earth train together)
Desktop, software rendering; `tests/perf/ba.cjs`, builds 102 and 103, four rounds each in both orders. Script ms per frame (average): park 14.4 → 15.6 (each build ranges 12.8–17.4), creatures 10.3 → 10.3, castle 14.2 → 14.6; shader programs 115 → 115; draw calls and triangles the same; no new long tasks. The new code runs only inside a Play Together room.

## Build 102 (four more friends)
Desktop, software rendering; builds 101 and 102 alternately, twice each: Moon +30 204 → 207 ms, +50 176 → 176, +79 170 → 168; draw calls the same. New friends' pictures (first time only): the first about 11 s on this software renderer (preparing the friends' materials), then about 1 s each, one per frame. Background sculpting was measured at 5–11 s per picture and dropped.

## Build 101 (dress-up and four new friends)
Desktop, software rendering; `pplanet.cjs`, builds 100 and 101 alternately, four times each on a quiet machine. Moon +30 199 → 197 ms, +50 175 → 174, +79 173 → 177; draw calls and triangles the same. Worn things: one draw call each, only while worn. Opening 👗: 6 ms; the first time only, each new friend's picture costs one pause of about 0.6–0.85 s while it is sculpted (one per frame; then kept).

## Build 100 (Moon coaster fixes and the station near the rocket; shared rides)
Desktop, software rendering; `pplanet.cjs`, builds 99 and 100 alternately, twice each. ms per frame / draw calls: Moon +30 249 / 67–83 → 210 / 67; +50 179 / 74 → 182 / 73; +79 (the new station) 176 / 64 → 186 / 69 (runs 168 → 174 and 183 → 198: noise); +150 193 / 86 → 200 / 86. (+20 is the first spot after landing and varies too much: 655 → 606.) Shared rides cost nothing when not in a room; in a room, a few small records per ride.

## Build 99 (rotating mirror walls in the Mercury maze)
Desktop, software rendering; `pplanet.cjs`, builds 98 and 99 alternately, four times each. Mercury +180 (maze): 245, 243, 270, 296 → 231, 318, 235, 215 ms (average 264 → 250); draw calls 77–78 → 78–79. (+150 is the first spot after arriving and varies too much to compare.)

## Build 98 (the loop-the-loop on Saturn's outer ring)
Desktop, software rendering; `pplanet.cjs`, builds 97 and 98 alternately, twice each. ms per frame / draw calls: Saturn +240 168 / 78 → 158 / 78; +280 140 / 73 → 148 / 73 (the two runs: 141 → 143 and 139 → 153; same draw calls, +1k triangles, counted as noise).

## Build 97 (the ice tunnel doors on Uranus)
Desktop, software rendering; `pplanet.cjs`, builds 96 and 97 alternately, twice each (this machine measured slower overall today, so compare within the row). ms per frame / draw calls: Uranus +196 (palace) 219 / 73 → 216 / 74; +270 184 / 64 → 182 / 64; +306 156 / 64 → 159 / 64.

## Build 96 (the 📷 camera button on the sky dive)
Desktop, software rendering; `pplanet.cjs`, builds 95 and 96 alternately, twice each. ms per frame / draw calls: Neptune +150 193 / 71 → 192 / 70; +158 194 / 67 → 186 / 67; +186 187 / 64 → 176 / 64. (The button is part of the page, not the 3D scene.)

## Build 95 (the giant bungee tower)
Desktop, software rendering; `pplanet.cjs`, builds 94 and 95 alternately, twice each. ms per frame / draw calls: Neptune +150 187 / 69 → 188 / 70; +158 186 / 67 → 187 / 67; +186 (bungee) 177 / 64 → 176 / 64.

## Build 94 (the winding ice trail on Uranus)
Desktop, software rendering, 844 × 390; `pplanet.cjs`, builds 93 and 94 alternately, twice each. ms per frame / draw calls (averages):

| Spot | Build 93 | Build 94, first try (ribbon, many banks) | Build 94, shipped |
|---|---|---|---|
| Uranus +196 (palace) | 199 / 73 | 191 / 73 | 194 / 73 |
| Uranus +270 (rink) | 163 / 63 | 167 / 66 | 167 / 64 |
| Uranus +306 (trail start) | 135 / 61 | 145 / 66 | 139 / 64 |

## Build 93 (sky dive wind gusts, the flume's crystal-cave fork)
Desktop, software rendering, 844 × 390; `pplanet.cjs`, builds 92 and 93 alternately, twice each. ms per frame / draw calls (averages):

| Spot | Build 92 | Build 93 |
|---|---|---|
| Neptune +150 | 186 / 69 | 186 / 69 |
| Neptune +158 | 190 / 67 | 186 / 67 |
| Neptune +186 | 176 / 65 | 175 / 65 |
| Venus +160 | 202 / 74 | 198 / 76 |
| Venus +190 | 219 / 91 | 215 / 94 |

## Build 92 (bungee balloons, double swing, trampoline switch, splash game, rainbow wall)
Desktop, software rendering, 844 × 390; `pplanet.cjs`, builds 91 and 92 run alternately (2 runs each for Neptune and Venus). Each cell: ms per frame / draw calls; the first spot after arriving varies a lot, so it is left out.

| Spot | Build 91 | Build 92 |
|---|---|---|
| Neptune +150 (wind swings) | 181 / 65 | 186 / 69 |
| Neptune +158 (double swing) | 176 / 63 | 181 / 67 |
| Neptune +186 (bungee) | 172 / 65 | 175 / 65 (balloons are hidden until the ride) |
| Mars +221 (trampoline switch) | 169 / 74 | 176 / 76 |
| Mars +276 (rainbow wall) | 152 / 69 | 157 / 70 (low-detail handholds, no stars, no shadow; first try was 163 / 72) |
| Venus +160 (rapids) | 199 / 69 | 204 / 75 |
| Venus +190 | 219 / 86 | 216 / 91 |
| Pluto +199 / +211 (rainbow tower) | 189 / 178 | 203 / 204 → tower **switched off** in build 92 |

## Build 69 (the giant Moon coaster)
Desktop, software rendering (SwiftShader), iPhone-sized 844 × 390 view. `cperf4.cjs` (Moon station view 12 s, boarding, 20 s of riding), build 68 and build 69 run alternately, twice each:

| Measure | Build 68 | Build 69 |
|---|---|---|
| Station: median frame | 144.5 / 145.7 ms | 144.5 / 127.8 ms |
| Station: draw calls | 75 | 68 |
| Station: triangles | 94k | 80k |
| Boarding (tap until 2 frames) | 343 / 204 ms | 210 / 195 ms |
| Ride: median frame | 140.5 / 143.3 ms | 150.4 / 139.1 ms |
| Ride: long tasks | 0 | 0 |

- **The ride view is not the same view:** build 69 looks across the whole Moon from up to 227 m; build 68 rode 32 m high. Its average (145 against 142 ms) is within the run-to-run noise.
- **Before the speed work,** the first build 69 was 194 against 138 ms at the station. The coaster's own cost was found by hiding its parts in one page; the fixes are in `DEVELOPMENT_LOG.md`.
- **`tests/perf/planet-shaders.cjs`:**

  | Measure | Build 68 | Build 69 |
  |---|---|---|
  | Shader waits | 3 (1678, 80 and 249 ms) | **0** |
  | New Moon shaders | 0 | 0 |

  - Before the material fix, build 69 had a 2.2 s wait on landing on the Moon.
  - The gate still reports one clearcoat shader variant at Jupiter, Saturn and Neptune, as in build 68 (from the build 66–68 rides). It is drawn outside the main scene and caused no measured wait (see `NEXT_TASKS.md`).

## Build 63 (zoomed-out camera)
- **Draw calls (`calls.cjs`), build 62b → 63:**

  | Spot | Build 62b | Build 63 |
  |---|---|---|
  | Park | 181 | 183 |
  | Studio | 131 | 149 |
  | Lab | 127 | 121 |
  | Castle | 188 | 195 |
  | Toy Town | 65 | 69 |
  | Frosty Peaks | 71 | 79 |

  Before the merging, the same zoom cost: park 221, Studio 168, castle 231.
- **`ba.cjs`, build 62b → 63:**

  | Measure | Build 62b | Build 63 |
  |---|---|---|
  | Load | 31.0 s | 28.3 s |
  | Park, script ms/frame | 14.1 | 17.2 |
  | Creatures, script ms/frame | 12.8 | 9.2 |
  | Castle, script ms/frame | 17.8 | 15.4 |
  | Heap | 137 MB | 152 MB |

  No long tasks; the shader programs are the same.
- **Watch on the iPhone:** the Studio (+14% draws) and Frosty Peaks (+11%).

## Build 62 (Talk Together: live voice)
- **Solo play (talking off), build 61 vs 62, `tests/perf/ba.cjs`,** run twice with the order swapped (desktop, software rendering):

  | View | Run 1 (61 → 62) | Run 2 (62 first; 61 → 62) |
  |---|---|---|
  | Park, draw calls | 197 → 261 | 277 → 271 |
  | Park, script ms/frame | 12.1 → 13.5 | 13.3 → 13.2 |
  | Creatures, script ms/frame | 10.1 → 10.2 | 9.2 → 8.5 |
  | Castle, script ms/frame | 9.2 → 11.5 | 11.4 → 12.4 |

  - The same build 61 park view measured 197 and 277 calls in the two runs, so this view's numbers depend on what had streamed in at that moment, not on the build. Within each run, build 62 is equal or a little better.
  - No long tasks in any view. Memory is 142–145 MB on both builds, with the same shader programs (114).
  - In solo play the voice code adds nothing: no meshes, no timer, and the Firebase code is still only loaded on Create/Join.
- **With talking on** (`tests/voicechat.cjs`, desktop):
  - the voice timer (speaking lights and repairs, about 7 times a second, never in the frame loop) costs **0.16 ms per check** on average;
  - the audio is Opus at about 32 kbit/s per friend (≈4 KB/s), much less in silence (DTX);
  - the per-frame work is only placing a 🗣️ sprite over a friend who talks.

## Build 61 (overlap fixes)
- Adds 2 low-detail spheres (the pier headlands, Ocean Pier district only, built and freed with it) and no new materials or shaders. Everything else only moves existing things, or hides the extra hint ring at learning spots (one fewer ring drawn there). Not measured separately: the change is too small to show.

## Build 60 — lighter carousel and critters (desktop, software rendering; `ba.cjs 3D_build59 index.html`, plus `calls.cjs` and a per-object count)
| View | Draw calls 59 → 60 | Triangles 59 → 60 | Script ms/frame 59 → 60 | Long tasks |
|---|---|---|---|---|
| Park | 300 → 197 | 791k → 549k | 11.5 → 15.9 | 0 → 0 |
| Creature area | 290 → 232 | 960k → 863k | 12.1 → 13.9 | 0 → 0 |
| Castle | 181 → 206 | 312k → 324k | 9.0 → 10.9 | 0 → 0 |

- **Deterministic counts** (the view counts above move as animals wander):
  - the carousel draws 126 → 78 parts;
  - each critter with light eyes: 8 fewer (e.g. bear 26 → 18, unicorn 35 → 27);
  - `calls.cjs` park, averaged over 6 frames: 230 → 198.
- **No change in shader programs:** 114 → 114.
- Script ms/frame differences are within this machine's known ±4 ms noise. No claim of faster frames is made from them; the drawing work (draw calls, triangles) is what went down.
- One 69 ms long task on the walk into the trail (the known x ≈ 455 spot, not in the game's code).
- **Not measured on the real iPhone.**

## Build 56 — Play Together: a shared world (NOT MEASURED)

**No numbers for this build.** It was written where there is no browser and no Node, so nothing could be run. These are
the expectations to measure with `tests/perf/*.cjs` (old `index.html` vs. the rebuilt one) before it is called verified:

- **Playing alone (no room):** no change is expected. The shared-world hooks are empty functions until a room starts, and
  the one extra call per painted line returns at once. Measure the park, the studio wall and the Meadow anyway.
- **In a room, standing still:** the only new work per frame is one string compare of the player's own state (already
  there in build 55) and, per other player, one pet-list compare (`syncPeerPets`) that returns immediately when their
  pets have not changed. A friend's pets (at most 2) add their usual draw calls/triangles and are only drawn when their
  owner is on screen.
- **In a room, building together:** a friend's arriving blocks are noted and the wall is rebuilt **once per frame**, not
  once per block. A rebuild recreates only the meshes whose cell changed (plus the stand-on platforms); the block
  materials are the ones created at startup, so no new shader programs.
- **In a room, painting together:** one write per 24 lines or per third of a second, whichever comes first; the drawing
  itself is the same 2D canvas work as before (once per received batch).
- **Waves:** one small write, removed again after 30 s; nothing per frame.

**To do:** run `tests/perf/calls.cjs`, `tests/perf/ba.cjs` and a two-client `tests/multiplayer.cjs` on a machine with Node
and Playwright, record the numbers here, then confirm on two real devices. Until then this build has no performance
clearance.

- **Android portrait readback and frame-safe resizing (PR #56, build 57), reported by the contributor
  (desktop, software rendering):** mixed timings, including slower samples and long tasks; warm-cache creature/castle
  draw calls and triangles match exactly; no new shader programs and no in-view resizes. The Pixel check was visual
  only. **Not re-measured for this merge** — re-run `tests/perf/calls.cjs` and `tests/perf/ba.cjs` before calling it
  verified.

## Build 54 — crates, hay bales, boulders, stream (desktop, software rendering; one frame at each stop, `?test`)
| Stop | Draw calls before → 54 | Triangles before → 54 | Shader programs |
|---|---|---|---|
| Pier crates (x −600) | 60 (build 53) → 58 | 49k → 49k | 149 → 149 |
| Farm hay (x −470) | 122 (build 51) → 106 | 88k → 80k | 148 → 149 |
| Balloon Hills rocks (x −740) | 61 (build 51) → 58 | 58k → 57k | 148 → 149 |
| Trail stream (x 441) | 117 (build 51) → 134 | 78k → 87k | 148 → 148 |

- Each stack went from 3–4 meshes to one, and the stream is one mesh as before.
- **The trail stream stop reads higher (117 → 134 draw calls) and I have not explained it.** The change there replaces meshes one for one or fewer, so I expect the difference is creatures walking into view in that single frame, but that is not confirmed. Re-measure with `tests/perf/calls.cjs` (averaged frames) before relying on it.
- No new shader programs on walking in. Frame time and long tasks were not measured for this build.

## Build 53 — Toy Town houses and moving sea (desktop, software rendering; one frame at each stop, `?test`)
| Stop | Draw calls 51 → 53 | Triangles 51 → 53 | Shader programs |
|---|---|---|---|
| Toy Town (x 561) | 80 → 76 | 59k → 75k | 148 → 149 |
| Toy Town (x 620) | 70 → 65 | 53k → 83k (measured before the houses were lightened; not re-measured) | 148 → 149 |
| Beach (x −40) | 89 → 88 | 60k → 57k | 148 → 149 |
| Pier (x −600) | 60 → 60 | 48k → 49k | 148 → 149 |
| Pier (x −656) | 72 → 72 | 59k → 60k | 148 → 149 |

- Draw calls go down or stay level. Toy Town draws about 16k more triangles (the houses have real windows and doors now); for scale, the park view draws about 870k on the iPhone report.
- The one extra shader program is compiled while the loading screen shows, not on walking anywhere.
- **Not measured for this build:** script time per frame and long tasks (`tests/perf/ba.cjs`). Characters walking in and out of view change single-frame counts by a few draw calls.

## Build 51 — planet preparation fixes (desktop, software rendering; 2026-11-15)

Initial diagnostic compared the saved pre-fix merged PR (`5c2dd42`) with an intermediate build 51 candidate using identical `tests/perf/space.cjs` scenarios (844×390 touch viewport, Chromium/SwiftShader). No physical iPhone speed is claimed.

| Place | Script ms/frame before → after | Arrival longest task before → after | Walking longest task before → after |
|---|---:|---:|---:|
| Moon | 18.6 → 13.6 | 0 → 85 ms | 52 → 0 ms |
| Mercury | 16.7 → 9.9 | 1506 → 0 ms | 0 → 0 ms |
| Venus | 83.0 → 10.7 | 0 → 0 ms | 657 → 0 ms |
| Mars | 10.1 → 11.8 | 611 → 0 ms | 0 → 0 ms |
| Jupiter | 9.6 → 7.7 | 1195 → 0 ms | 0 → 0 ms |
| Saturn | 6.6 → 15.7 | 1234 → 0 ms | 0 → 0 ms |
| Uranus | 9.8 → 12.5 | 1110 → 65 ms | 0 → 0 ms |
| Neptune | 8.2 → 14.9 | 663 → 0 ms | 0 → 67 ms |
| Pluto | 11.8 → 7.5 | 2078 → 0 ms | 0 → 0 ms |

- Mean script time: **19.4 → 11.6 ms/frame**. The per-place samples contain only 8–10 frames; individual increases need repeat comparison rather than being called improvements.
- Final memory: geometries **1382 → 1379**, textures **163 → 164** (one 1-pixel warmup texture), heap **145 → 132 MB**, programs **108 → 113** (resident representatives prevent repeated program disposal/creation). No page errors in either build.
- `tests/perf/planet-shaders.cjs`: the original merged build introduced eight distinct shader variants (20 per-visit additions) and 13 shader readiness waits, up to 4241 ms. The fixed build traversed all nine planets and expanded activities with **zero added variants, zero readiness waits, zero page errors**.
- A separate CPU-profiled fixed-build pass over all nine planets recorded one 52 ms Moon frame, dominated by Three.js rendering/material setup, and no other long tasks. It did not reproduce the multi-second shader waits. This does not claim a browser-wide zero-long-task guarantee.
- Node construction checks preserve exact terrain geometry, painted pixels and transform isolation. Warm terrain chunks measured at most 2.04 ms; 512-pixel Earth painting chunks at most 3.69 ms; cold normal calculation around 12 ms. The scheduler yields between chunks at a nominal 3.5 ms budget.
- The six-second moving diagnostic reaches different positions at low frame rates (physics advances at most 0.25 simulated seconds per rendered frame). Its per-view numbers are not the steady-view regression gate.
- Final fixed-view comparison (`space-steady.cjs`, final build first, original merged PR second; 32 measured rendered frames after 8 warm frames, fixed player/camera, matching draw-call/triangle/shadow signatures):

| Place | Mean complete-frame script time before → final | Median before → final | Matched work coverage |
|---|---:|---:|---:|
| Saturn | 12.71 → 8.77 ms | 9.60 → 7.40 ms | 96.9–100% |
| Uranus | 11.47 → 10.16 ms | 8.05 → 6.95 ms | 100% |
| Neptune | 11.26 → 11.06 ms | 8.05 → 7.15 ms | 100% |

These include actual shadow and plain frames. Browser timing has outliers: p95 before/final was 35.8/13.6 ms (Saturn), 37.9/33.7 ms (Uranus), 33.1/40.1 ms (Neptune). No claim of an absolute zero-long-frame guarantee is made.
- The final shader gate also returns to Earth and revisits Saturn/Uranus twice: **zero shader waits**, **zero page errors**, and GPU texture count **165 → 165**. It caught a delayed compile pass that created foliage programs after startup; every compile pass now completes first-use metadata and startup waits for pending compilation. Private ring textures are disposed while shared sky textures remain cached.
- Final `tests/perf/planets.cjs index.html` completed all nine planets, end-to-end Moon/Mars exploration, and Earth return: **zero slow shader waits**; two long tasks, 58 ms at Uranus x7506 and 82 ms at the Earth pad x689. Final memory: 1399 geometries, 170 textures, 111 programs, 133 MB heap. The 2117 ms maximum frame gap reflects this slow software-rendered run and is not an iPhone result.

## PR #55 conflict-resolution merge — work in progress (desktop, software rendering)

Compared PR head `537497d` with its integration of main `02de466` using `tests/perf/space.cjs` on identical 844×390 touch viewports, Chromium/SwiftShader. This is a conflict-resolution checkpoint, not a performance-approved release or an iPhone result.

| Measure | Original PR | Combined branch |
|---|---:|---:|
| Mean script ms/frame | 13.3 | 23.1 |
| Largest arrival long task | 1126 ms | 2319 ms |
| Largest walking long task | 53 ms | 654 ms |
| Final geometries | 1451 | 1379 |
| Final textures | 160 | 163 |
| Final shader programs | 111 | 108 |
| JavaScript page errors | 0 | 0 |

The combined branch loads expanded Moon/Mars areas and frees other planets, which the original PR did not. Its first-use shader pauses remain unresolved and these measurements do not pass the performance gate. Keep the graphics overhaul work in progress; investigate and warm the new shader variants before publishing it. The merge preserves the existing task notes rather than claiming the graphics work is complete.

## Build 49 — Balloon Hills (desktop, software rendering; `ba.cjs 3D_build48_index.html index.html`, run twice)
| View | Script ms/frame 48 → 49, run 1 | run 2 | Long tasks |
|---|---|---|---|
| Park | 14.3 → 14.3 | 13.0 → 15.6 | 0 |
| Creature area | 9.7 → 14.7 | 13.0 → 10.6 | 0 |
| Castle | 12.5 → 13.3 | 10.5 → 13.5 | 0 |
| Map jump to Art Plaza | 0 → one 70 ms task | 0 → 0 | |
| Walk into new areas | 0 → 0 | 0 → one 54 ms task (x ≈ 462, the known spot) | |

- Differences flip direction between the two identical runs (e.g. the creature area was slower in run 1 and faster in run 2), so they are this machine's noise. Build 49 changes nothing in these views; Balloon Hills is 1 km away and only built when you get near.
- Memory: geometries 1499 → 1460, textures 162 → 164, **shader programs 103 → 103**, heap 134 → 138 MB.
- Balloon Hills: no page errors, no slow shader waits, no new shader programs when walking in (browser check).
- Screens: the 16th map picture and 21st station did not fit on 320 px tall phones (iPhone SE, Galaxy S9+, Pixel 5). Fixed with a short-screen layout (6 map columns, 44 px station buttons). Devices test 11/11.

## Build 48 — rocket ride (desktop, software rendering; `ba.cjs 3D_build47_index.html index.html`, then `calls.cjs`)
| View | Script ms/frame 47 → 48 | Long tasks | Notes |
|---|---|---|---|
| Park | 13.5 → 13.7 | 0 → 0 | |
| Creature area | 12.4 → 13.1 | 0 → 0 | |
| Castle | 17.9 → 12.1 | 0 → 0 | |
| Walk into new areas | – | 1 → 1 (55 → 79 ms) | the known x ≈ 462 task (on the task list since build 33) |

- **Other measurements:**
  - house in and out: 0 long tasks; map jump: 0;
  - memory 132 → 133 MB; geometries 1498 → 1500; textures 162 → 161; **shader programs 103 → 103**;
  - loading 30.7 → 26.1 s (machine noise, not a real improvement).
- **Park draw calls:** `ba.cjs`'s one-frame count read 195 → 294, but the park did not change. `calls.cjs`, averaged over 6 real frames, gives **237 → 244** (creatures walking in and out of view). Lab Gardens: 73 → 74.
- **The rocket ride itself** (scripted PAW → in → red button → countdown → lift-off → landing → out, `getProgramParameter` timing):
  - no slow shader waits;
  - no new shader programs: the flame uses the shared toy shader, and the window face is a sprite, already warmed;
  - it adds two small hidden flame cones per rocket, plus the face sprite while you sit inside.

## Build 41 — native 3D pets, learning and world toys

Paired desktop Chromium / SwiftShader measurements use `tests/perf/nursery.cjs`, fixed seed123456, identical touch viewport844×390 and HQ settings, and16 complete rendered callbacks per view. Both shadow phases are included: an earlier single-frame snapshot can compare a plain frame with a shadow frame and give misleading draw-count differences. No other browser ran concurrently.

| View | Median callback work ms, previous →41 | Mean callback work ms, previous →41 |
|---|---|---|
| park | 13.75 → 12.45 | 17.36 → 12.17 |
| creatures | 7.30 → 10.40 | 7.92 → 12.71 |
| castle | 11.80 → 10.45 | 14.02 → 15.84 |
| home | 5.25 → 5.25 | 6.99 → 5.41 |
| woods | 5.45 → 5.25 | 5.67 → 7.89 |
| farm | 7.10 → 6.30 | 10.64 → 8.19 |
| pier | 7.95 → 5.35 | 7.92 → 5.38 |
| toyTown | 5.35 → 5.55 | 5.45 → 7.17 |

- Loading: **28.63 →28.35 seconds** on this software renderer. This small difference is within run-to-run variation.
- Results are mixed by view. Creature-area median rose3.10ms and mean rose4.79ms, including a42.1ms sample; castle and woods also had higher means despite lower medians. Park, home, farm and pier means fell. These short measurements do not establish a uniform speedup or real iPhone FPS. Median changes across the eight views range from−2.60 to+3.10ms, within the previously documented roughly±4ms software-rendering variation.
- Baseline shader count was101. The new shared vertex-color toy shader is warmed before play; the count stayed **102 across all eight views**, with no new programs appearing on travel between measured areas.
- The new measurement recorded **zero long tasks** in all sampled views; the baseline recorded one51ms castle task. This does not prove every possible transition is stall-free.
- Physical toys use one cached mesh batch each; native checks covered337 symbols and58 semantic/case distinctions. New 3D geometry adds detail compared with the previous picture sprites. Recorded call ranges and triangle counts are retained in `tests/PERFORMANCE_BUILD41.json`.
- Nursery rendering pauses exploration and reuses the existing WebGL renderer; the benchmark confirmed the world stays paused while its scene is open. There is no second WebGL context or screenshot facade.
- Appearance-preserving core work reductions: far-creature distance checks avoid square roots (1,000→0 calls in the native test), per-agent helper allocations are removed, and the post pipeline avoids duplicate scene clearing.15-species/300-frame behavior snapshots matched. Temporary world props release owned resources; shared toy resources are cached.

The randomized graphics diagnostic returned A=0/cap-locked, B=5, C=0 on this run. C has returned3 on other runs. Its random frame-time fixture needs a deterministic follow-up; automatic-quality decision code is byte-for-byte unchanged from published main. No claim is made that this release fixes every GPU/cap distinction. Actual iPhone performance remains to be checked.

## Build 40 — connected adventures (desktop software rendering only)

Final comparison used the previous published HTML retained at `../backups/3D_build40_before_connected_adventures.html` and the rebuilt release. No other browser tests ran during these measurements.

`tests/perf/adventures.cjs`, fixed views, identical random seed 123456:

| View | Script ms/frame, previous → build 40 | Draw calls, previous → build 40 |
|---|---|---|
| park | 10.96 → 12.42 | 221 → 217 |
| creatures | 11.18 → 11.97 | 168 → 168 |
| castle | 11.26 → 8.83 | 172 → 172 |
| home | 8.48 → 8.81 | 96 → 99 |

These small script-time differences are within the roughly ±4 ms run-to-run variation already documented for this software-rendering machine; they are not real iPhone FPS measurements. The castle sample improved; the other fixed samples differed by 0.33–1.46 ms/frame. No consistent slowdown beyond that measurement variation was observed.

- Shader programs stayed **101** in both builds, including after all eleven home rewards appeared and all three cushion colours were selected.
- Fully earned home: **131 calls, 125,662 triangles**, versus the new empty-home view's 99 calls / 106,846 triangles. Extra decorations therefore have a drawing cost in the house; the entire display detaches outside the house, including its tap target.
- `tests/perf/ba.cjs`: loading **31.7 → 27.4 s**; final heap **121 MB**. Walking samples advanced different distances on this slow renderer, so fixed-view samples above are the more comparable result.
- Active measured JS long tasks in the new walking pass: one **53 ms** at the castle and one **62 ms** on map travel. Other measured walking, house entry/exit and streaming scenarios had zero. Short 50–60 ms tasks were also observed in earlier baseline runs; this release does not claim to eliminate them. Startup shader rehearsal is measured separately.
- No browser page errors in either fixed-view run. Full raw measurements: `tests/PERFORMANCE_BUILD40.json`.
- Actual iPhone performance remains to be measured on the device.

## How to measure (from `discovery-world/3d`)
Prefix every command with `NODE_PATH=$(npm root -g)`, e.g. `NODE_PATH=$(npm root -g) node tests/perf/ba.cjs index.html`.

| Script | What it measures |
|---|---|
| `node tests/perf/ba.cjs OLD.html NEW.html` | Loading, script ms per frame, triangles, draw calls and long tasks (park, creatures, castle); house in and out; walk into new areas; map jump; per-district cost; memory |
| `node tests/perf/train.cjs FILE.html` | Train trips (top speed, seat jumps, long tasks, unbuilt-district frames) |
| `node tests/perf/walknew.cjs FILE.html` | Long tasks on a walk through the Dino Kingdom |
| `node tests/perf/soak.cjs FILE.html` | 60 map trips; geometry, program, texture, tap and heap counts must stay flat |
| `node tests/perf/sweep.cjs FILE.html` | Walks the whole world both ways (stuck spots, console errors) |
| `node tests/perf/house2.cjs FILE.html` | Entering and leaving the house |
| `node tests/perf/chunkchk.cjs FILE.html` | Nothing that moves sits inside a scenery chunk |

Keep the previous build's file (`../backups/3D_buildNN_index.html`) to compare against.

## Baseline: build 34 (desktop, software rendering, iPhone-sized screen, `tests/perf/ba.cjs`)
| View | Script ms/frame | Triangles | Draw calls | Long tasks |
|---|---|---|---|---|
| Park | 13.8 | 735k | 244 | 0 |
| Creature area | 11.3 | 713k | 165 | 0 |
| Castle | 15.3 | 289k | 351 | 0 |
| Trail district | – | 295k | 73 | – |
| Toy Town | – | 127k | 97 | – |
| Lab Garden | – | 290k | 94 | – |
| Art Plaza | – | 106k | 76 | – |

- **Other measurements:**
  - house in and out: 0 long tasks;
  - walking into new areas: 0;
  - map jump: 0.
- **Loading:** 27.0 s on this machine.
- **Memory:** heap 121 MB, 1518 geometries, 169 textures, 101 shader programs.
- **Train (build 34):** 0 long tasks on both full trips; 0 frames near an unbuilt district.

## Build 35 (Happy Farm) vs 34c (desktop, software rendering, `tests/perf/ba.cjs t34c.html t35.html`)
| View | Script ms/frame 34c → 35 | Long tasks | Notes |
|---|---|---|---|
| Park | 13.5 → 13.7 | 0 → 0 | |
| Creature area | 11.9 → 11.4 | 0 → 0 | |
| Castle | 13.2 → 14.0 | 0 → 0 | |
| Walk into the farm (new) | – | 0 | 90 calls, 270k triangles, shader programs 101 → 101 |

- **Other measurements:**
  - house in and out: 0 long tasks;
  - map jump: 0;
  - memory 121 → 122 MB; geometries 1514 → 1516; textures 170 → 172; programs 101 → 101.
- **Loading:** 31.4 s → 26.5 s. The machine is noisy; this is not a real improvement.
- **Measurement noise:** triangle and draw-call counts at a fixed spot vary a lot between runs, because creatures wander in and out of view. For example, the castle's calls were 543 in this 34c run but 351 in the build 34 baseline. Compare script ms and long tasks, and use `tests/perf/calls.cjs` for per-object breakdowns.
- **Train (whole line to 🚜):** 0 unbuilt-district frames. On the trip to 🌈, one 55 ms long task at x 462 (build 33 had a 50 ms one at x 458), so it is not new; it is on the task list.

## Build 36 (screen fitting) vs 35 (desktop, software rendering, `ba.cjs t35b.html t36b.html`, side by side)
| View | Script ms/frame 35 → 36 | Long tasks |
|---|---|---|
| Park | 14.3 → 10.0 | 0 → 0 |
| Creature area | 16.1 → 8.2 | 0 → 0 |
| Castle | 12.9 → 12.2 | 0 → 0 |

- House, walking into new areas, map jump: 0 long tasks. Memory 122 → 121 MB; programs 101 → 101.
- **Noise:** the same build 35 measured 11.4 ms (creatures) in one run and 16.1 ms in another, so only large, repeated differences mean anything. An earlier build 36 run measured creatures at 13.9 ms. Out of caution, the per-frame size check was replaced by a ResizeObserver, plus a check twice a second.
- **Pixel budget (new):** drawn pixels are capped at 1.0 M (phones), 1.6 M (tablets) and 3 M (desktop). In emulation an iPad 7 draws 864×648 in test mode. A real iPad Pro would otherwise draw at about 2.0 × 0.75 of 2388×1668 ≈ 2.2 M pixels per frame, with post-processing on top.

## Build 37 (castle merge) vs 36 (desktop, software rendering)
- **Castle view:** 221 → 163 draw calls per frame (`calls.cjs`, real frames averaged over 6), and 562 → 319 in `ba.cjs`'s count.
- **Script ms/frame:** park 13.2 → 11.2, creatures 10.6 → 8.9, castle 11.8 → 9.9.
- **Long tasks:** 0. Build 36 had one 50 ms task walking into the Adventure Trail (the known x ≈ 460 one).
- **Memory:** geometries 1514 → 1372; heap 122 MB; programs 101.

## Real iPhone reports
- **Build 26:**
  - no freezes over 250 ms; worst frame 128 ms;
  - house transitions about 134 ms; start-up 7 s;
  - a flat 30 fps (likely Low Power Mode), with graphics stuck at the lowest level (fixed in build 33);
  - voice: 0 sentences started (sound status unknown; now reported).
- **Build 36 (Home Screen app, 844×390 at 3×, two runs):**
  - start-up 3.8–4.8 s;
  - every scene a flat 30 fps (1% lows 20–27);
  - test worst frames 38–78 ms;
  - moving between areas 130–301 ms;
  - frame work 7.7–8.0 ms;
  - draw calls 83–364, triangles 61k–1014k;
  - voice works (sound was off).
  - Automatic graphics: 4→5 (30 fps) and 5→4 (room to spare): the bounce fixed in build 39.
  - The "10,412 ms freeze" was time in the background (fixed in build 39); real freezes in the session: 309 and 339 ms, place unknown.

## Real iPhone report: build 43 (Home Screen app, 844×390 at 3×)
- **Frame rates:**
  - Park 44 fps (1% low 32), creature area 40 (30), castle 56 (42), house 59–60, studio 59.
  - Graphics level 5; frame work 4.2 ms, so the GPU is the limit.
- **Start-up:** 4.5 s.
- **Moving between areas:** 59–108 ms.
- **Freezes:** one 274 ms freeze "(Art Plaza)", fixed in build 44.
- **Build 44 response:** less grass, earlier simple trees and no fur at levels 4–5 (park −22%, creatures −30% triangles on desktop at level 5).

## Known performance problems
- Loading is long because of the whole-world rehearsal (see NEXT_TASKS).
- The park and creature area are the heaviest views; the castle has the most draw calls.
