# Speed helper notes: start-up first, then the whole game

All numbers here are **desktop, software rendering, throttled** (`tests/perf/startup.cjs`: 9 Mbit/s and 85 ms per answer,
processor slowed 4x). They are not iPhone numbers. Nothing here was tried on an iPhone.

## 30 Dec, second part: what the long wait was, and the start that came out of it
**The 5 seconds between the first and the second picture** (repeat visit) are the rehearsal's own work, still queued at the
graphics process; the first real picture costs 0.23 s. Measured call by call (`diag.cjs` in the scratch folder: every graphics call followed by a
1x1 read-back): about 90 % of it is the driver finishing each KIND of shader at its first draw (77 kinds, about 0.12 to 0.16 s each);
sending shapes and pictures is about 1 s; triangles hardly matter (drawing one triangle of each thing saved only 0.5 to 1 s).
A kind is made at the first draw, not when the shader is compiled: `compileAsync` does not remove this wait.

What was built on that (all in `main.js` unless named):
- **`sparse()`**: rehearsals draw one triangle of each thing.
- **`warmTarget()`**: rehearsals use the kind of buffer the game draws into NOW (4x or lite); on lite graphics they used the wrong kind.
- **The friends' pictures come with the page** (`src/friend-pictures.json`, 31 KB, made by `tools/friend-pictures.cjs`). RUN THAT TOOL AGAIN
  when a friend's looks change or a friend is added; a friend without a picture there is drawn on the device, as before.
- **Sculpting in half the time** (`sculpt.js`), the same to the last bit (`tests/sculpt-same.test.mjs`).
- **The low-detail trees come with the page** (`src/assets/trees_low.bin`, `tools/tree-low.mjs`, `src/tree-shapes.js`), corner by corner what every start worked out.
- `build.mjs` makes both anew when what they show changed (the pictures need playwright; without it old ones are LEFT OUT and the device draws
  them, `DDW_NO_BROWSER=1` does that on purpose). `tests/friend-pictures.test.mjs` and `tests/tree-low.test.mjs` fail on old ones.

Tried and dropped (the code is on the branch `helper/fable-perf-306keep`):
- **The rehearsal in small pieces** after the start screen. Play works 4 to 5 s sooner on a repeat visit, but a tap the moment it works leads to
  walking hardly sooner (the waiting moves behind the tap), and the first minute was far less smooth (middle picture 183 to 333 ms against 83 to 133;
  one run each, with the lamps change below also in it: which of the two did it was not separated).
- **Asking for the first view's shaders while the world is built**: helps only together with the pieces; with the whole rehearsal before Play it
  was about 1.3 s slower, in both orders.
- **The lamps written once** (a loop in the lighting shader that skips a lamp that is off, instead of three's three written-out
copies). The picture was the same to the last value at ten places, but it was no help: finishing the first view's shaders took 4.8 s against 4.3 s
(three runs each, alternated, no overlap), frames were the same in the woods and on the volcano, and slower underground.
(Desktop, software rendering; a real graphics chip may differ, but nothing here speaks for it.)

Measuring switches: `?fullwarm` (the rehearsal draws whole shapes), `?drawfriends`, `?plainload`, `?netfirst`.
Checks: `tests/perf/startup.cjs` (its main number: WALKING AFTER OPENING), `tests/perf/after-play.cjs` (what is still made after Play),
`tests/sw-update.cjs`.

The older list below is from before this.

## What start-up is made of (repeat visit, build 304 with the start-up marks, about 19.7 s to a working Play)
The marks are in `window.__ddwBoot` and in the Performance Test report ("Start-up parts"), so the family's phone can send the real split.

| part | s | what it is |
|---|---|---|
| page from the saved copy | 0.4 | no download |
| script | 1.0 to 1.3 | the browser reading the 10 MB page (parse alone is about 0.1 s unthrottled: splitting the file is not worth it) |
| ground | 2.0 to 2.4 | `buildWorld`: lawn and floor pieces, rounded boxes, canvas pictures read back for bumps |
| kingdom, rides, friends, sky, expansion | about 1.5 | |
| dress (the player's friend and the dress-up models) | 1.1 to 1.5 | mostly sculpting the friend's body in the main thread |
| assets | 2.2 to 2.6 | tree models unpacked, low-detail copies made (0.3 to 0.5 s unthrottled), first compile pass |
| shaders | 0.3 to 0.6 | waiting for the compile |
| slices | 0.5 to 0.9 | cutting and merging the scenery |
| rehearsal (`warmAreas`) | 2.9 to 3.7 | 8 views and 7 wide stretches drawn once, with shadows |
| picture 1 to picture 2 | 5.0 to 6.2 | not script: the browser waits for its graphics process. Not yet understood; see below |
| to Play | 0.7 to 1.0 | |

A first visit adds the download (5.4 s for 5.7 MB) and the friends' portraits (6 to 7 s, then saved).

## Ranking of what is left, biggest first
1. **The 5 to 6 s between the first and second picture.** The CPU profile shows almost no script there (0.6 s of 12 s
   under the profiler): the main thread waits on the graphics process. `?nopost` does not remove it. In software
   rendering this may be the renderer itself and may not exist on a phone, or be much smaller there. Next step: a browser
   trace of a repeat start (`trace1.cjs` in the scratch folder is written, it has not run yet) and the phone's own
   "Start-up parts" line.
2. **The rehearsal (3 to 4 s).** Tried in pieces on branch `helper/fable-perf-slice2` (only what is around her before
   Play, the rest one piece per picture behind the start screen and spaced out in play). Measured once: rehearsal before
   Play 5.0 s to 2.4 s, but Play only about 1 s earlier, because the pieces then run during the first pictures. The
   later pieces took up to 0.3 s each (throttled), which she could see as stutter if she presses Play at once, and two
   shadow shaders were then made after Play. Not good enough as it stands: not in slice 1.
3. **Ground and scenery building (about 4 s with slices).** Idea: keep the computed arrays in IndexedDB between visits.
   The read is asynchronous, so the building must first be able to wait for it.
4. **The friend's body (about 1 s)** is sculpted on the main thread at every start. Same idea, same obstacle.
5. **Low-detail tree copies (0.3 to 0.5 s unthrottled).** Written on the slice-2 branch (kept in IndexedDB, checked
   against the tree before use). Not yet measured alone.
6. **First visit: the portraits (6 to 7 s)** block Play. They could be drawn one per picture behind the start screen.

## Headroom for other helpers
- Graphics: the every-other-frame shadow pass costs about 80 draw calls and 220,000 triangles at the Ferris wheel
  (196 / 697,000 without it, 275 / 919,000 with it in one picture).
- Touch / HUD: `#overlay.hidden` stays a full-screen layer at opacity 0 during play.

## Open, from before the start-up work
- The earlier helper's planet-parts commits are kept on `helper/fable-perf-planets` (node fingerprints of the planets
  identical; their feature tests have not been run in a browser).
- The game-wide profile (draw calls, overdraw, per-frame script, garbage) has not been started.
