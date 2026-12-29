# Touch controls for small hands — helper notes (branch `helper/touch`, based on `24de5d0`)

The work makes the controls easier for a five-year-old's fingers on iPhone 11 / iPhone 12, held sideways as a Home
Screen app. Ids, classes, keyboard controls and the test hooks (`window.__DDW3`) are unchanged. `GAME_BUILD`,
`index.html` and `version.json` are not committed here. The next build commits them.

**Browser-verified (2026-12-23, desktop software rendering, rebased on build 290 `66bd44bf`).** The first real run of
`tests/touch-controls.cjs` found three test mistakes and two game faults, fixed in commits 12-15 below; the results are
in "Verification" at the end. Nothing here is an iPhone result: see the list for the real iPhone at the end.

## What each commit changes

| Commit | What changes for Dawson |
|---|---|
| `00c60a4` 1 | **The whole arrow pad is one button.** The direction comes from where the thumb is relative to the pad's centre. Before, only the four arrows answered, and the gaps between them and the hub did nothing. Now a thumb between two arrows, on the rim, or on an invisible ring around the pad walks. The hub is a small dead zone (22% of the radius). A thumb that slides off the pad keeps its last direction until it lifts. The pad is drawn full size on a phone (it used to be drawn at 92%). JUMP, 🐾 and the top buttons get invisible padding. |
| `d9bf80e` 2 | **Several fingers at once.** The pad, JUMP and 🐾 each follow their own pointer id, so lifting one finger never lets go of another. A second thumb on the pad takes over. `blur`, `pagehide`, `visibilitychange` (hidden), `touchcancel` and `pointercancel` let go of everything, as does the last finger leaving the screen while the pad still looks held. She never keeps running on her own. |
| `a83e123` 3 | **No accidents.** No long-press menu, text selection or picture dragging (text boxes are exempt). A finger sliding on the game, the controls or the top bar never scrolls, pulls to refresh or pinches the page; two fingers never do anywhere. One finger inside a panel still scrolls the panel (`overscroll-behavior:contain`). A top button, ✖, pet tile or style button cannot be set off twice by one wobbly touch (0.35 s, touch only). "Start over" in the grown-ups' panel needs a second tap at least 0.9 s after the first. |
| `f9690a7` 4 | **Forgiving world taps.** A near miss is searched in rings of 14, 28 and 44 px, and within a ring the closest thing wins. Before, the rings were 22 and 44 px and the first thing found won. Empty ground walks her there only after a real tap: the finger lifts within 1 s and slides less than 18 px. A resting hand, a slide or a cancelled touch never sends her walking. A tap that reaches a thing never also walks her. `G.tapStats` counts direct, near and walk taps for the tests. |
| `b1bafb7` 5 | **Instant feedback.** A touched control glows and shrinks at once, with no transition. The pad ticks. Phones that support it give an 8–10 ms buzz; the iPhone has no web vibration, so this is skipped there. HUD buttons flash for 170 ms. |
| `ff537bb` 6 | **Safe areas.** The notch and Home-bar distances are read into `--sat --sar --sab --sal`, which a test can fake. The top bar and the bottom controls stay clear of them on both sideways orientations. The paint colours used to run under the arrow pad on an 844 px screen, so the first colour could not be picked. They now wrap onto two rows between the pad and 🐾. |
| `a947ad3` 7 | (this session) **A double touch can't reach a panel button that appears under the finger.** Touching 🗺️ twice no longer also picks the map picture that opened under the finger: any button within 40 px and 0.35 s of a guarded button is ignored. iPhone `gesturestart`/`gesturechange`/`gestureend` (pinch) and `dblclick` are refused outside text boxes. With a notch or Home bar, the pad's row gets 4 px more, because the pad hangs 4 px past it (unchanged without them). |
| `230706f` 8 | (this session, bug fix) **The invisible padding now reaches as far as intended.** A pseudo-element's `inset` is measured inside the border, so commit 1's padding reached 3–7 px less than its comment said. The borders are now added back. Nothing visible changes. |
| `d1bc9df` 9 | (this session) **`tools/phone-check.cjs` also runs the touch checks** in `tools/touch-checks.cjs` (new) at 844×390 and 896×414. `--no-touch` skips them. |
| `de282c4` 10 | (this session) **`tests/touch-controls.cjs`**, the Playwright `hasTouch` test (details below). |
| 12 | (verification) **The touch checks run for real.** CDP cannot lift SOME fingers (a touchMove that leaves points out keeps them pressed), so JUMP and 🐾 stayed held in the browser and every later touch went astray (13 false failures). Those two fingers now get their own pointerup. A double touch is sent with real finger timestamps (the test browser draws 1-2 frames a second). The jump watcher no longer throws after its check. |
| 13 | (verification, game) **The double-touch guard times the fingers** (`event.timeStamp`), not the moment the code runs: a busy frame between two quick touches made them look slower than 0.35 s, so 🔊 could still change twice. |
| 14, 15 | (verification, game) **The top bar's two halves never overlap.** On an iPhone 11 with its notch, 🥚 sat about 40 px under ⭐ (also in builds 280-290): the right half wrapped against a fixed 280 px guess of the left half's width (about 347 px with six buttons) and ignored `--ui`. The left half is now measured (ResizeObserver, nothing per frame; commit 15 starts it where `#upperLeft` is made). The four creature pictures are 44 px (were 40 px, the smallest buttons on screen). The touch check now also looks for two top buttons overlapping. |

## Sizes before and after (CSS px, 844×390, `--ui` = 1; at 896×414 `--ui` = 1.06, so everything is 6% larger)

"Hit" is the area where a finger reaches the control: its visible part plus the invisible padding.

| Control | Before: seen / hit | After: seen / hit |
|---|---|---|
| Arrow pad | 162 px disc (176 × 0.92); only the 4 arrows answered, each about 52×57 px; the gaps and the hub did nothing | 176 px disc; the whole disc plus a 24 px ring answers, about **224 px across** (hub dead zone about 39 px) |
| Each arrow | about 52×57 px | 56×62 px (it lands on that arrow at once; the rest of the pad steers by position) |
| JUMP | 84×72 / 84×72 | 84×72 / about **107×102** (14 px up, 16 right, 16 down, 7 towards 🐾) |
| 🐾 | 70×70 circle / 70×70 circle | 70×70 / about **83×100** (14 up, 7 right, 16 down, 6 left) |
| Top buttons | 44–46 / 44–46 | 44–46 / about **48×60** (6 up, 2 sideways because the gap is only 5 px, 10 down) |
| Near-miss search | rings of 22 and 44 px; first found wins | rings of 14, 28 and 44 px; closest wins |

## How to verify (run from `discovery-world/3d`)

(The NOT RUN notes below are from the first session; see "Verification" at the end for what has been run since.)

```sh
# syntax only (run in this session: all OK)
node --check tools/touch-checks.cjs && node --check tools/phone-check.cjs && node --check tests/touch-controls.cjs
cp src/main.js /tmp/m.mjs && node --check /tmp/m.mjs

# build (run in this session: "index.html written: 10524 KB"; index.html was then restored, not committed)
node build.mjs

# unit tests (run in this session: 142 tests, 136 pass, 6 known failures in space-lifecycle / story-friends)
node --test tests/*.test.mjs

# NOT RUN: the new touch test, each screen size alone. Expected: "ALL n PASSED" and exit code 0
NODE_PATH=$(npm root -g) ONLY=844 node tests/touch-controls.cjs index.html
NODE_PATH=$(npm root -g) ONLY=896 node tests/touch-controls.cjs index.html

# NOT RUN: the phone check, now with the touch checks at 844x390 and 896x414.
# Expected: every line PASS (NOTE lines are fine), then "ALL PASSED"
NODE_PATH=$(npm root -g) node tools/phone-check.cjs index.html

# NOT RUN: the existing tests that press the arrows with real touches, to show nothing regressed
NODE_PATH=$(npm root -g) node tests/devices.cjs index.html
NODE_PATH=$(npm root -g) node tests/smoke3d.cjs        # the full smoke test, alone (about 35 min)
```

What the checks cover (`tools/touch-checks.cjs`, used by both scripts; every touch is a real CDP touch):

- **Sizes:** control sizes as seen, and hit sizes measured with `elementFromPoint`, so the padding counts.
- **Safe areas:** with a pretend notch (47 px on each side) and Home bar (21 px), every control is clear of them and none overlap. None of the paint colours is under the pad or 🐾.
- **The pad:** ◀ walks left. The middle stops her. Sliding onto ▶ without lifting walks right. Resting between ▶ and ▼ still walks right. Sliding off the pad keeps the direction. Lifting stops her and turns the lights off. A thumb between ◀ and ▲, 13 px outside the rim, or on the hub (then sliding out) does the right thing.
- **Many fingers:** walk + JUMP + 🐾 together. Lifting two fingers keeps ▶ held. A second thumb on the pad takes over.
- **Letting go:** `touchcancel`, `blur` and going to the background each release ▶. The keyboard arrows still work.
- **World taps:** a near miss reaches the nearest thing and does not walk her. A finger resting on the ground does nothing until it lifts. A slide is not a tap. A real tap walks her.
- **No accidents:** `touch-action:none`, `user-select:none`, no context menu or selection, the page is exactly one screen and can't be zoomed, a downward slide is refused as a scroll, and a double touch on 🔊 counts once.

`tests/touch-controls.cjs` adds:

- JUMP, 🐾, the pad and a top button light up the moment they are touched.
- JUMP, its padding and a top button never tap the world or walk her.
- A double touch on 🗺️ opens the map without travelling, and ✖ closes it.
- The → key and the space bar still work, and the test hooks are there.
- A quick tap on ⚙️ does not open the grown-ups' panel, but a hold does. No number of taps on "Start over" erases anything.

If a check fails, first find out whether the game or the check is wrong (the project's rule). The thresholds most likely
to need adjusting after a first real run are the hit sizes of the top buttons, which are limited by the 5 px gap between
them and by a second row of buttons.

## What the family should try on the real iPhone (Home Screen app, held sideways)

1. **Walking:** Put a thumb anywhere on the round pad, including between the arrows and just outside its edge. She walks the way the thumb is from the middle. Slide the thumb from ◀ to ▶ without lifting: she turns round. Slide the thumb right off the pad: she keeps walking until the thumb lifts.
2. **Thumb in the middle:** Rest the thumb in the middle of the pad: she stands still, and the pad stays lit.
3. **Two thumbs:** Hold ▶ with one thumb and press JUMP and 🐾 with the other hand. All three work together, and lifting the JUMP finger does not stop the walk.
4. **Letting go:** While walking, pull down Notification Centre, swipe up the Home bar, or take a call. When you come back she is standing still, not running.
5. **Accidents:** Long-press anywhere: no menu, and nothing gets selected. Pinch, double-tap, or drag down from the top of the game: nothing zooms, scrolls or reloads. Panels that scroll (Adventures, Nursery, the grown-ups' panel) still scroll with one finger.
6. **Wobbly taps:** Double-tap 🗺️ quickly: the map opens and stays open, without jumping to a place. Double-tap 🔊: it changes once.
7. **Taps in the world:** Tap just beside a toy or an animal: it answers. Tap empty ground: she walks there after the finger lifts. A slide across the picture does not move her.
8. **Feedback:** Every button lights up the instant it is touched, and the pad ticks. (The iPhone cannot buzz from a web page, so there is no vibration there.)
9. **Edges:** With the notch on the left and then on the right, the pad, JUMP and 🐾 are fully visible and easy to reach, and nothing sits under the Home bar. Try 🎨 at the paint wall: every colour can be picked.
10. **Grown-ups only:** ⚙️ opens only when held. "Start over" asks on the first tap; then it must be held for 3 seconds, until the bar is full, and let go on the button.

Tell us anything that feels too sensitive (for example, she starts walking when she meant to rest a thumb) or not
sensitive enough. The dead zone (`dead = padR * .22`), the off-pad radius (`padR * 1.3`), the tap slide limit (18 px),
the hold limit (1 s) and the double-touch window (0.35 s, 40 px) are each one number in `src/main.js`.

## Verification (2026-12-23, desktop software rendering; NOT iPhone results)

See `scratchpad/ready/touch.md` of the session for the exact counts per test. Screenshots at 844×390 and 896×414, with
and without a notch and Home bar (Chromium's safe-area override, so `env()` really changes), and with the map open:
nothing under the notch or Home bar, nothing overlapping, and the pad, JUMP, 🐾 and the top bar where build 280 had
them (the pad is drawn 14 px larger, growing up and to the right from its corner).

