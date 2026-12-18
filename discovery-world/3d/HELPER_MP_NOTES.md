# Play Together / Talk Together: review after builds 273–280 (branch `helper/mp`)

Base: `24de5d0` (Build 279). Code only: **no browser, Playwright or relay-for-browser was run** by this helper.
`index.html`, `version.json` and `GAME_BUILD` were not touched; the main session must rebuild (`node build.mjs`) before
running the browser checks below.

## What was reviewed (end to end, by reading)
`src/multiplayer.js`, `src/shared.js`, `src/voicechat.js`, `src/mp-config.js`, `mp-firebase.js` (+ `src/mp-firebase-entry.js`),
`firebase-rules.json` / `firebase-rules-simple.json`, `tests/mp-relay.cjs`, `tests/multiplayer.cjs`, `tests/voicechat.cjs`,
and every hook the room uses in the game: `main.js` (api object, `SHARE`, `paintRemote`, `clearPaintRemote`, `travel`,
`launchTo`, tap handling `tapAt`, ⚙️ talking switch), `meadow.js` (`setBuildCell`, `BLOCKS` = 11 = `LIMITS.blockTypes`),
`friends.js` (`buildPet`, `world.pets`), `space.js` (`SPACE`, `PLACES`, `goTo`, `here`), `planets.js` (`placeWidth`),
`ocean.js`, `deepspace.js`, `rooms.js`, `train.js` (`seatX`, `seatWorld`, `followFriend`, `boardPassenger`),
moon/volcano/sun coasters (`G.coasters`, `placeTrain`, `CAR_GAP`…), `G.venusLog` (planets.js), `accessories.js`
(`outfitCode`/`outfitFrom`), `dispose.js`.

Flows: create/join (picture code), full room, presence and the 20 s stale drop, position/creature/outfit/pet sync,
interpolation, shared blocks/paint (validation, trimming, clear), wave/bubble events, leave/rejoin/↩️, reload rejoin
(sessionStorage), room persistence, shared rides (`live`), train/coaster/log-ride together, open space, relay forwarding
of `voice`/`sig`, ⚙️ voice allow-gate, mute, block, leave stops the microphone, listeners, offline errors, iOS audio.

All `G` fields and player fields the room uses still exist after builds 273–280 (`G.activityOpen`, `headTop`,
`playerHidden`, `deepRocket`, `bubbles`, `train`, `venusLog`, `coasters`, `moonCoaster`, `startCoaster`, `space`, `paint`,
`P.ride`, `P.layer`, `P.creature`, `world.build`, `world.pets`, `world.wear`). The new planet activities only set
`P.ride` / move `P`: a friend on them is drawn seated where they are (`r` flag), hidden in other places.

## Node tests run (verified by running)
| Command (in `discovery-world/3d`) | Before (HEAD 24de5d0) | After (helper/mp) |
|---|---|---|
| `node --test tests/shared.test.mjs` | 7/7 pass | 10/10 pass |
| `node --test tests/mp-relay.test.mjs` (new, no browser: a relay on a random port) | — | 2/2 pass |
| `node --test tests/*.test.mjs` | 136/142 pass, 6 fail | 141/147 pass, the same 6 fail |
| `node tests/unit/learning-contract.cjs` | pass ("41 activities … passed") | pass |
| `node tests/world-regressions.cjs` | exit 0 | exit 0 |

The 6 failures are **pre-existing and not multiplayer**: `tests/space-lifecycle.test.mjs` (5 ×
`document.getElementById is not a function`, the test's fake document lacks it since a recent build) and
`tests/family-friends.test.mjs` (`singerjuno is too close to craftorangescribble`). Left for their owners.
A full esbuild bundle of `src/main.js` (same loaders as `build.mjs`, not written to disk) succeeds with 0 warnings.

## Findings
| # | Where (base file:line) | Severity | Finding | Fixed in |
|---|---|---|---|---|
| 1 | `firebase-rules.json:13` vs `space.js:35` (`SPACE.ox 5000 + 400·i`, 19 places) | **High** (Firebase with the full rules, the recommended setup) | The 5 dimensions and 4 islands are at x ≥ 9000; the rules allow x < 9000, so every write from there was refused: the friend froze, was dropped as "left" after 20 s, and their voice call ended (removeOther → `vc.drop`). The relay used by the browser tests accepts anything, so no test saw it. | e487296 |
| 2 | `multiplayer.js:89,116` | **High** (same trigger) | The outfit fallback (`T.noA`) latched on ANY refused write, so after one visit to a far place the outfit (and bubble flag) were never sent again in that session. | e487296 |
| 3 | `ocean.js:13` (`OCEAN.ox 60000`, ±1100 m in x and z) | Medium | Sailing friends were refused by the rules too (frozen, then dropped). Now packed as their spot on the sea and drawn in a small boat. | 825f8ed |
| 4 | `multiplayer.js:543` | Low/Medium | All planets share layer `space`: a friend at the start of the next place (~70 m along) could appear floating at the end of yours. Now same-place only. | 825f8ed |
| 5 | `multiplayer.js:81` | Medium | After a failed anonymous sign-in, the next Create/Join threw Firebase `duplicate-app` until a reload. | 4d5284d |
| 6 | `multiplayer.js:96` | Low/Medium | A refused join left the transport "in" that room; the next reconnect (`.info/connected`) wrote a ghost player into it. Relay: a full room was re-joined on reconnect. | 4d5284d |
| 7 | `multiplayer.js:138` | Low | `offs.splice(1)` on leave also unsubscribed `.info/serverTimeOffset` (shared rides' clock) for the rest of the session. | 4d5284d |
| 8 | `multiplayer.js:393` | Low | Waves/bubbles aged with the phone's clock against server time: a phone with a wrong clock saw none. | 4d5284d |
| 9 | `multiplayer.js:325,337` | Low (memory over long sessions) | A friend's pets (and wave/talk sprite materials) were only removed from the scene, never freed. | 9c5eb07 |
| 10 | `multiplayer.js:246` (`data-p="${p.id}"`) | Low | Player ids go into panel HTML; with the *simple* rules any key could be written. Ids are now accepted only as `[\w-]{1,60}`. | e3bddb3 |
| 11 | `tests/mp-relay.cjs:13` | Test gap | The relay deleted a room when it emptied, so "a room keeps its world" could not be tested; it never applied the rules. | 7da3aa0 |
| 12 | `main.js` colours (`world.styles`, build 266) | Low, not fixed | Friends see a creature's default body colour, not the colour chosen on the colours shelf (no rules-accepted field has room; `a` is the outfit). | — |
| 13 | `accessories.js:126` | Watch | `outfitCode` is at most 43 letters today; the rules and `outfitFrom` cap it at 60. **Dress-up changes must keep it under 60** (or friends lose the outfit) and creature ids under 12 letters (`c`). | — |
| 14 | — | Not done | Shared attraction effects (an eruption, the diamond rain seen by friends nearby): each activity has its own state; no safe generic hook without browser testing. Suggested next: a `live` record `e_<place>` per activity (rules already accept `live` keys only as `f_`/`s_`, so it needs a rules change or riding in an `f_` record). | — |

Voice (reviewed only): `voicechat.js` is unchanged and consistent: the allow-gate (`ddw3-voice-allowed`, ⚙️) is checked
before `getUserMedia`; leave/⚙️ Off/🎤✖ stop every track; block sends `x` and refuses `o`/`h`; the relay forwards `sig`
only to a player of the same room and `voice` only to the room. Finding 1 was the one thing that broke calls (a friend
dropped after 20 s far away).

`firebase-rules.json` is **unchanged**: nothing needs pasting again. Every new thing rides in fields the published rules
already accept (the layer text `l`, and a wave's `to`).

## Commits (on `helper/mp`)
1. **e487296** Positions fit the rules everywhere: `shared.js` `packPos`/`unpackPos`/`playerOk` (x ≥ 9000 → x − 8000 and
   `l + '^'`; y and z clamped to the rules); `myState` packs, `onPlayer` unpacks; the outfit fallback stays on only when
   the plain record is accepted. Tests in `shared.test.mjs`.
2. **4d5284d** Connection fixes: reuse the Firebase app (`getApps`), a refused/full join leaves no room behind, the
   server clock listener survives leaving, events aged on the room's clock.
3. **9c5eb07** Free a friend's pets' own geometry (not the shared plush pictures) and their sprite materials.
4. **825f8ed** Same planet only (`placeOf` from `SPACE`), and SAILING: layer `ocean*` with x = east-west from the
   harbour, y = north-south / 8 (fits the rules); friends who both sail see each other in a small boat (3 shared shapes,
   2 materials made once) that turns the way they sail; pets stay ashore.
5. **e3bddb3** Interactive: **tickle** (tap a friend's creature → they wiggle and giggle with hearts on every screen; sent
   as `{t:'wave', to:'hi:<id>'}`, validated by `sanitizeEvent`, rate-limited both sides; an older game shows a wave) and
   **go to a friend** (room panel: one big picture per friend elsewhere, in their colour: 🚂 = the map's trip on Earth,
   🚀 = the rocket to their planet/island, or home to Earth; not offered while riding, sailing, in open space or a cave
   room; nothing new is sent). `main.js` gets three hooks in the `initMultiplayer` call: `travelTo`, `flyTo`, `tickleMe`.
   Friend models are no longer marked `userData.creature` (a tap on a friend used to be able to tickle YOUR creature
   once they were tappable). Player ids sanitised.
6. **7da3aa0** Relay: `start(port, { strict: true })` mirrors the published rules (`relay.rejected`, `relay.rejections`);
   rooms keep their objects when empty; `denied` join; `close()` ends clients. `tests/mp-relay.test.mjs`.
7. **a16d36d** `tests/multiplayer-extra.cjs` (new, **not run**).

## What each state looks like on a friend's screen now
| The friend is… | You are… | You see |
|---|---|---|
| walking on Earth, in the house (`in`), castle, tunnel, a room | same layer, within 80 m | their creature, ring, gem, pets, wave/talk signs |
| on the train | on Earth | their seat on the same train (train together, build 102) |
| in the rocket (`h`) | near the pad | their face in the rocket window (shared rides, build 100) |
| on a planet, dimension or island | on Earth / another place | nothing (and a 🚀 picture in the room panel to go there) |
| on a planet ride (bungee, swing, skydive, coaster…) | same place | them moving along it, seated; coasters/log ride shared |
| sailing | sailing | them sitting in a boat, turning as they sail |
| in open space | in open space | their rocket, or them on a spacewalk (build 127) |

## Commands for the main session (browser; run one at a time, after `node build.mjs`)
```
cd discovery-world/3d && node build.mjs
NODE_PATH=$(npm root -g) node tests/multiplayer.cjs        # expect: "20/20 multiplayer checks passed", exit 0
NODE_PATH=$(npm root -g) node tests/voicechat.cjs          # expect: "34/34 voice checks passed", exit 0
NODE_PATH=$(npm root -g) node tests/multiplayer-extra.cjs  # new: expect "18/18 multiplayer-extra checks passed", exit 0
NODE_PATH=$(npm root -g) node tests/space-together.cjs     # open space still works (myState packs positions now)
NODE_PATH=$(npm root -g) node tests/train-together.cjs     # train together unchanged
```
Non-browser, any time: `node --test tests/shared.test.mjs tests/mp-relay.test.mjs` (12/12 pass).

If `multiplayer-extra.cjs` fails on "the room refused nothing", the printed `relay.rejections` show the exact state the
real database would refuse (e.g. a new activity sending y ≥ 300 would be clamped, so look for a new field or a long `a`).
Possible test-only flakiness: the neighbouring-planet check depends on `G.spaceBounds`; the ocean checks wait up to 3 min
for the ocean to build at 1–2 fps.
