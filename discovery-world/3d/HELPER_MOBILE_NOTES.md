# Mobile review notes (helper branch `helper/mobile`, iPhone 11 / iPhone 12)

Code review of the frame loop, saving, memory, iOS behaviour and the adaptive graphics, with small separate fixes.
Nothing here was measured on an iPhone, and nothing was run in a browser on this machine. The only checks run were
`node build.mjs` (builds, 10.5 MB) and `node --test tests/*.test.mjs`: 136 pass and 6 fail, the same 6 as on the base
commit 24de5d0. They are in `space-lifecycle.test.mjs`, where `document.getElementById is not a function` comes from
`planet-life.js` `populate`, which existed before this branch. `index.html`, `version.json` and `GAME_BUILD` are not
changed.

## Commits (each one can be accepted or dropped on its own)

| # | Commit | Severity | What it fixes |
|---|---|---|---|
| 1 | `3e973cb` never show the Oops screen when Safari refuses to resume sound | **High** (reliability) | `src/audio.js:16` called `this.ac.resume()` without `.catch`. WebKit rejects that promise (`NotAllowedError`) when it is not called from a tap. That happens when the game plays a sound itself (a landing, a chime, a fluffkin) after the app comes back from the background or a phone call, when the context is `interrupted`/`suspended`. The page's `unhandledrejection` handler (`index.template.html:26`) turns any rejection into the **Oops screen over the game**. Now `Sound.wake()` (`audio.js:28`) always catches, and every tap (capture phase, passive) wakes the context, which is the moment iOS allows it. |
| 2 | `cbb5114` encode the paint wall picture only when it changed | **High** (hitches) | `save()` (`main.js:1313`) ran `toDataURL('image/jpeg')` on the 1400×560 paint wall at **every** save once she had painted. It ran even after a reload, because the restore sets `world.painted`. `save()` runs at every discovery, fluffkin, colour change and sound toggle, so each one meant a synchronous JPEG encode plus a canvas read-back on the main thread (likely tens of ms on an A13). The encoded picture is now reused until `G.paint.tex.version` changes. Every writer (paintAt, paintRemote, stamp, clear, restore) sets `tex.needsUpdate`, which increments the version. The saved bytes are identical. |
| 3 | `8c1df35` make room for the save when Safari's storage is full | **High** (saves) | `localStorage.setItem` throws when the origin is full. Safari allows about 5 MB for the whole `github.io` site, shared with the Wonderverse pages, and this game also stores every friend's start-screen PNG under `ddw3-portraits-readback-v1` and the paint JPEG. The error was swallowed, so **the save was silently lost**. Now (`main.js:1319`) the portrait cache, which is redrawn at the next start, is removed and the save is tried once more. `G.saveRoomMade` counts how often that happens. |
| 4 | `6c239e3` free the Mercury mirrors and Venus water when leaving a planet | Medium (memory grows with every trip) | `unbuild()` (`space.js:1260`) disposed only the planet group's own `userData.ownedTextures`. Venus's log-ride water texture (`planets.js:728`) is registered on the area's own sub-group, because its parent is still null when the area is built, so it was never freed. The two mirror render targets (`planets.js:491` mirror maze and `mercury-funhouse.js:75` hall of mirrors, 176×208 colour + depth each) were never registered at all. `unbuild` now collects `ownedTextures` from the whole tree, and both render targets are registered (`RenderTarget.dispose()` frees the framebuffer, its texture and the depth buffer). The forbidden planets.js functions are not touched (the edits are in `mercuryMirrorMaze` and `venusLogRide`). |
| 5 | `bc57c2c` save at once when the 3D graphics are lost | Medium (saves) | iOS fires `webglcontextlost` mostly under memory pressure, often just before it kills the tab. `main.js:77` showed Oops but did not save. It now saves immediately and counts the loss in `G.glLost`. |
| 6 | `3daf6ce` reuse the tunnel-end pictures instead of leaking two per trip | Medium (memory grows) | `enterTunnel()` (`expansion.js:804`) painted two new 256 px `CanvasTexture`s on **every** trip through the woods/toytown tunnel and never disposed the old ones: about 0.5 MB of GPU memory and two canvas paints per trip. There are only two possible pictures, so they are now painted once (`endArt`, `expansion.js:802`). The tunnel discs in the districts (`expansion.js:811`) are unchanged, because they are freed with their district. |
| 7 | `bb00c33` step the graphics down twice as fast when the game is very slow | Medium (adaptive quality) | `adapt()` (`main.js:1509`) needed 2.5 s of slowness and at least 4 s on each level, so going from the phone default (level 1) to level 5 took about 16 s of bad frames. When the smoothed frame is over 1/22 s (worse than 22 fps, well below any 30 fps cap, so the Low Power Mode probe is untouched), it now needs 1.2 s and 2 s, which is about 8 s. Mild slowness and 30 fps caps behave as before. |
| 8 | `365db22` refuse Safari's pinch zoom | Medium (usability) | iOS ignores `user-scalable=no`. Buttons and panels use `touch-action: manipulation` / `pan-y`, which still allow pinch. Two fingers on a panel (or a palm while holding the D-pad and JUMP) zoomed the whole page, which a child cannot undo. WebKit's `gesturestart`/`gesturechange` are now prevented (`main.js:168`, non-passive). Nothing in the game uses those events, and pointer events (D-pad, JUMP, painting) are unaffected. |
| 9 | `5f117bd` phone check: memory over repeated planet trips, background, sound, pinch, context loss | Tool | See below. Not run here. |

## How the main session can verify each on desktop (one browser job at a time)
- **Speed (none of the fixes adds per-frame work):** run `tests/perf/compare.cjs` with old and new html on `mercury` and
  `venus` (the places touched by commit 4) and on one Earth district, for example `park` or the studio near x 61 (commits
  2 and 8). The expected verdict is the same speed. Commit 7 changes only when the level steps, not the frame cost; with
  `?hq`, `compare.cjs` is unaffected.
- **Commit 1:** `ROBUST=1 node tools/phone-check.cjs index.html`. The check "a sound while Safari refuses to resume it
  shows no Oops" fails on the old html and passes on the new one. Every run now also reports unhandled promise
  rejections.
- **Commit 2:** in a page, paint on the wall, then time `__DDW3.save()` twice:
  `performance.now()` around it. The second call should be much cheaper, and `localStorage` must still contain the same
  `paint` string. `tests/save-reopen.cjs` must still pass (the painting comes back after a reload).
- **Commit 3:** in a page, fill `localStorage` with a large dummy key until `setItem` throws, keep a portrait cache, then call
  `__DDW3.save()`. The save is written, `G.saveRoomMade === 1`, and the portraits are drawn again on the next start.
- **Commits 4 and 6:** `ROBUST=1 node tools/phone-check.cjs old.html new.html`, check "textures and shapes do not grow from
  planet round 2 to 3". For the tunnel, read `__DDW3.renderer.info.memory.textures` before and after walking through the
  woods tunnel a few times: it should stay flat. `tests/mercury-maze.cjs`, `tests/mercury-funhouse.cjs` and
  `tests/venus-flume.cjs` should still pass (the mirrors still work while she is on the planet).
- **Commit 5:** the robust phone check's last step: `WEBGL_lose_context.loseContext()` should save the current x at once and
  show the Try again screen.
- **Commit 7:** `node tests/perf/capcheck.cjs`. Case B (about 22 fps) should reach the lower levels sooner. Cases A (jumpy
  30 fps cap) and C (faster when lowered) should end as before.
- **Commit 8:** the robust phone check dispatches a cancelable `gesturestart` and expects `defaultPrevented`. Also run
  `tests/buttons-layout.cjs` and `tests/devices.cjs` as usual.
- **On the iPhone (the real test):** go to the home screen and back, make a phone call, and play again. No Oops screen should
  appear and the sound should come back at the first tap. Paint, then collect things: there should be no small hitch at
  each discovery. Pinch on a panel: nothing should zoom.

## The phone check additions (`tools/phone-check.cjs`, run with `ROBUST=1` or `--robust`)
These run on the iPhone 11 landscape profile only, after the existing 4× CPU walk:
- three rounds of Mercury, Venus and Saturn, walking to every area so each one is built, then home. Textures, shapes and shader
  programs must not grow from round 2 to round 3, and each round's numbers are printed;
- background and foreground: hidden + `visibilitychange` + `pagehide` must save, then frames keep coming with no Oops;
- a sound while the context is suspended and `resume()` rejects like Safari: no Oops, no unhandled rejection;
- the pinch check (`gesturestart` prevented);
- the WebGL context loss (last, because it ends the page's 3D).
- In every run: a list of unhandled promise rejections, which must be empty.

## Findings NOT fixed (with reasons)
- **The 0.5–0.7 s long task on arriving at a planet / walking into a new planet area** (`space.js:1248`: each
  `PLANET_EXTRA[id].sections[s - 1](k)` builds a whole area in one step). This is NEXT_TASKS' "next speed task" for the
  main session, and splitting it means changing many area builders, including the forbidden ones.
- **An area that is still being built when the planet is freed leaks** (`space.js:1261` `areaSteps.length = 0`). Its
  sub-group is added to the planet group only in the last step, so `unbuild` never sees it. This happens only if she flies
  away within a few frames of walking into a new area, so it is rare. Fixing it means tracking the pending sub-groups.
- **`discover()` saves synchronously** (`main.js:174`). With commit 2 the expensive part is gone. Debouncing it with
  `saveSoon()` would open a 1.2 s window in which a kill loses a discovery, and the rules put saves first.
- **A cleared paint wall comes back after a reload** (`main.js:1314`: when `world.painted` is false, the old saved `paint`
  is copied forward). This is a behaviour bug, not a speed problem, and it is left for the main session to decide.
- **Context restore** is still Oops + "Try again" (reload). Three.js re-uploads geometry, but the PMREM environment and
  the render-target pictures (portraits, mirrors) would come back black. A reload after an immediate save (commit 5) is the
  safe path.
- **Small allocations per frame:** `{ ...actionable }` in `updateHint` (`main.js:886`), the `label+icon` string in
  `updateActionPrompt` (`main.js:995`), and `getClearColor(new THREE.Color())` every third frame in both mirror rooms
  (`mercury-funhouse.js:84`, `planets.js:506`). Each is one small short-lived object; not worth the churn in shared code.
- **Planet per-frame callbacks run for the whole planet regardless of distance** (`space.js:1356`). Each is a few
  arithmetic lines, and distance gating would have to be done one feature at a time in code that other helpers are
  editing.
- **Already fine (checked):**
  - devicePixelRatio is capped (`min(dpr, 2) × 0.75` and a 1.0 M-pixel budget on phones, so about 1.5× on iPhone 11/12);
  - safe-area insets are used by every edge-anchored control;
  - `touch-action: none` on the canvas, body and D-pad, plus `overscroll-behavior: none`;
  - D-pad + JUMP multi-touch work through per-pointer capture (`main.js:944`), and a pointer is released on
    `pointercancel`/`lostpointercapture`;
  - the frame loop stops in the background (requestAnimationFrame) and the clock is clamped (0.25 s);
  - the save is written on `pagehide` and `visibilitychange`;
  - orientation changes and visualViewport resizes are handled;
  - the friends' speech-bubble textures are cached;
  - districts free their own maps (`expansion.js:153`);
  - sky-body textures are cached per kind (bounded).
