# Helper notes: dress-up expansion (branch helper/dressup)

# Sixth slice: dress-up surprises on the planets (gift boxes), first four places
- **One big gift box per place**, in src/dress-gifts.js (GIFTS: the item, metres from the place's start, z -1.9 just
  behind the path, the box and ribbon colours, where the voice says it is, and a sign for the dimensions). The first four:

  | Place | Box at | New thing |
  |---|---|---|
  | Saturn | 220 m | 🪐 ring hat |
  | Squishy Jelly World | 92 m | 🍮 jelly backpack |
  | Bubble Universe | 250 m | 🫧 bubble necklace |
  | Volcano Island | 104 m | 🌋 lava boots (shoes, painted like the others) |

- **Where:** each box stands in the widest quiet stretch between the place's busy spots (no 🐾 spot, ride or toy for
  several metres either side; measured from G.interact and the meshes near the path). The overlap detector
  (tools/overlap-audit.mjs from helper/overlap) reports no new overlap. A gift-only audit, which holds the box still
  so that it is not skipped as "moving", finds no shared volume with anything; moving a box onto a known toy does make
  the detector report it.
- **The box:** one merged mesh in the shared shiny material (box, lid, ribbons, bow, polka dots; 1.7 m wide and 2 m
  high, about 60 px wide at 844×390). It is built with its place (space.js build calls placeGift once) and freed with it.
  - It wobbles, hops and sparkles (a 3-spark burst every 1.4 s) only while she is within 30 m. Its per-frame
    function is in the place's own list, so it runs only while she is on that place; with `calm`, the wobble is smaller
    and there is one spark.
  - Tapping it, the 🐾 at it, or walking up to it (within 1.2 m on the path) opens it. It spins and swells, then a
    confetti burst comes and the box is gone.
  - main.js G.dressGift: a little party (bursts, chime, giggle, her friend cheers, a 🎁 + picture bubble, the voice:
    "A present! Look, you are wearing it!"). The thing goes on her friend at once if it fits this friend; otherwise it
    goes onto the shelf and the voice says so. It is found for good (world.wearFound) and never built again.
- **On the shelf**, a thing not found yet is a big 🎁 card with a round picture of its place (the place's own two
  colours, as in the rocket menu, and the dimension's sign). A tap says "A surprise! Find it on Saturn!" or "...in the
  Bubble Universe!". The 8 older planet finds use the same card. Nothing she had becomes locked. The 🎲 surprise never
  picks a thing not found yet, clothes included.
- **Saves:** no new field. wearFound now also keeps shoes (the loader used to drop ids that were not accessories). Old
  saves load unchanged (dress-saves).
- **Codes:** the worn code (`a`) is at most 45 letters. lavaboots has 9 letters, the same as the longest shoes, so the
  look code (`d`) stays at most 54. tests/dress-gifts.test.mjs checks both against the rules.
- **Tests:**
  - tests/dress-gifts.cjs, the page, for each place: the shelf card before; the box built and still when far; ≥ 60 px
    and wobbling when near; open by tap (Saturn) or by walking (the others); found and worn; no box after flying back;
    the shelf shows its own picture; found after a reload.
  - tests/dress-gifts.test.mjs, node.
  - tests/dressup.cjs marks every surprise found before the shelf checks.
- **Still to do:** the other 15 places. The quiet stretches are already measured: Moon 90, Mercury 95, Venus 160,
  Mars 87, Jupiter 224, Uranus 130, Neptune 220, Pluto 143, Upside-Down 260, Toy 212, Wacky 92, Jungle 210,
  Turtle Beach 95, Treasure Cove 220. The Sun has no ground: its box needs a platform. The bubble necklace's shelf
  picture is pale; stronger colours next time the pictures are made.

# Fifth slice: an easier dress-up menu for a 5-year-old
- **Bigger picture buttons.** On an iPhone (844×390) the cards go from about 81 px to about 103 px (4 across instead
  of 5). The shelves and the red button grow from 55 to 62 px, and the friends from 51 to 58 px. The clothes pictures
  are bigger too.
- **The 🎲 surprise is easy to find.** It is a big round button (86 px on an iPhone) just outside the menu, beside her
  friend, always in the same place, and it wobbles every few seconds while the menu is open. The wobble is a CSS
  transform, and it does not run while the menu is closed.
- **The 🪞 mirror.** A second big round button, above the 🎲. On a tap, a golden mirror frame shows round her friend.
  Her friend turns slowly all the way round (4 s, eased) and ends facing her again, and the voice says "Turn around!".
  Dragging still turns her friend by hand, and it stops a mirror turn. The turn costs a few sums a frame while it lasts.
  There is no second camera and no new draw call.
- **While dressing, only the menu, the two round buttons and the ✔ show.** The top buttons (the friend strip, paint,
  sound, settings) and the word bubbles are hidden. They come back with the ✔. Nothing covers the mirror frame.
- Tests: tests/dressup.cjs has a mirror check (the frame shows, her friend turns, and ends where it began) and a
  layout check on three screens (cards ≥ 88 px; the 🎲 and 🪞 ≥ 70 px, on screen, clear of her friend and of the ✔).
  tests/dress-saves.cjs still taps `#dressPanel .dDice` (the 🎲 is still inside the menu, placed just outside its edge).

# Fourth slice: in-game pictures, more colours and patterns, hats and shoes, headphones that fit
- **In-game screenshots** (desktop, software rendering, HUD hidden, a helper script outside the repo) of the third-slice
  outfits and the new things, front, side, back and three-quarter views.
  - They showed one real fault: the headphones' cups were hidden inside Pip's head (Pip is the first friend).
  - The headphones (`hug` in their options) are now widened to each friend's head. The width is measured once per
    friend from her own body where the cups sit, and the widening is at most 1.9 times. The first time they are worn it
    takes about 1-12 ms; after that, nothing.
  - Correct refusals seen in the run: Zuzu (a star) gets no top; Bloop and Puffle get no shoes (no feet).
- **Six more paint pots**, 20 in all: red, peach, deep green, deep blue, brown and night.
- **Four more patterns**, each with its own round picture: zigzag, checks, flowers and moons.
  - Checks are squares seen from the front and sides; a 3D checker looked like blotches.
  - All are painted into the body's colours, so there is no new draw call or shader.
- **Three more hats:** strawberry 🍓, frog hat 🐸 (with a smile) and a pirate hat 🏴‍☠️ with a white star.
  Their real shelf pictures come from tools/make-accessory-pictures.cjs.
- **Two more pairs of shoes:** glitter 🪩 and candy boots 🍭.
- **Play Together:** the look code still fits (the longest is still 54 letters). An older game simply drops a pattern
  or shoes it does not know.
- **Tests:** tests/dress-more.test.mjs (3).
  - The new things are listed once and shelved, with one picture each.
  - Each new pattern differs from every other one.
  - The headphones' cups sit outside every friend's head, and other hats are not widened.

# Third slice: Play Together friends see her whole look (commit a47c197c), plus four outfits and two accessories
- **The field.** There is a new optional player field `d`: one text, `body.pattern.second.eyes.top.skirt.feet`. Colours
  are 6 hex digits; the other parts are known ids. Empty parts stay empty, and empty parts at the end are dropped.
  Example: `ff6f91.stars.ffffff.2f6fff.dress.tutu.sneakers`. The longest possible code is 54 letters (a test checks it).
  When nothing is chosen, the field is null. The code is in accessories.js: `lookCode`, `lookFrom`, `savedLook` and
  `lookStyle`.
- **Older games** never read `d`. The outfit field `a` is unchanged.
- **Checks.** `lookFrom` checks every piece against this game's lists, so a piece from a newer game is just left out.
  The field is also checked by firebase-rules.json (`d`: a text under 60 letters of `[0-9a-z.]`), shared.js
  `playerOk` and the strict test relay.
- **Rules not yet pasted.** shared.js `writeState` drops `d` first and alone, so the outfit, bubbles and the rest
  still go through. A refusal that is not about a field drops nothing. **The family must paste firebase-rules.json
  again** before friends see looks (MULTIPLAYER.md says so).
- **Friends are dressed by the same code as her own character.** Each friend has a painted body of their own
  (dress-patterns.js `owner`, one slot per friend in the room, reused). So a friend of the same shape and colour never
  repaints her.
- **Speed.**
  - A new look is applied once the friend stops tapping (0.6 s), not on every tap.
  - Her own code is worked out again only when it changes, so nothing is allocated per frame.
  - A friend in a new body colour costs one sculpt, the same as when a friend switches to another character.
  - A friend's look adds no draw calls: the pattern and clothes are paint, and the skirt is joined like hers.
- **New things to wear.**
  - Tops: pajamas 🌙, hero 🦸, jersey ⚽.
  - Shoes: sandals 🩴.
  - Accessories: headphones 🎧 (ears shelf) and ladybug 🐞 (a backpack, other shelf), with real pictures from
    tools/make-accessory-pictures.cjs.
  - All of them pass the per-friend fit tests (they show, and nothing is painted on a face).
- **Tests.**
  - tests/dress-look-code.test.mjs (6 tests).
  - tests/shared.test.mjs: one more test, for writeState with older rules.
  - tests/dress-look-together.cjs (browser): two new games and one older game in one room, with the relay in strict
    mode. Run it as `node tests/dress-look-together.cjs index.html <older>.html`.

# Browser verification (2026-12-18, desktop with software rendering, under the shared browser lock)
- `tests/dressup.cjs`: **22 passed, 0 failed**. All 12 friends, every shelf including patterns, clothes and eyes, three
  screen sizes, reload, no page errors.
  - The first run failed one check: the 10 new accessories had no real pictures.
  - Fixed in efed163: `tools/make-accessory-pictures.cjs` was run, giving 51 pictures, none missing or duplicated.
- `tests/dress-together.cjs`: **4 passed, 0 failed**.
- New `tests/dress-saves.cjs` (run as `node tests/dress-saves.cjs b280.html index.html`): **4 passed, 0 failed**.
  - A save made by build 280 (Sprout, painted pink, crown, scarf and cape) loads in the new build with the same friend,
    colour, things worn and the very same body vertex colours. It has no pattern, clothes or eyes fields.
  - 🎲 three times gives three different looks.
  - Clothes (overalls, tutu, rain boots), eye colour, colour and things worn survive a reload and look identical.
  - No page errors.
- Close-ups of Pip, Jelly, Sprout, Cosmo, Bloop and Glimmer were taken from the front, side and back, and while walking,
  then looked at by eye. What they show:
  - Pip's stars and Jelly's hearts read as stars and hearts, not blobs.
  - No face is painted.
  - The dress, overalls, sweater, gown and raincoat sit on the middle of each friend.
  - The tutu and skirts stay round the waist while walking.
  - Eye colours change.
  - Not judged: the jump view (the framing missed her) and the shoes (cut off by the bottom bar in the close-ups; they were
    checked earlier in node pictures).
- Draw calls (`__DDW3.info()` with `?test&hq`, the same place and fixed camera, Pip, fur off in test mode):

  | look | build 280: calls / progs / her meshes | this branch: calls / progs / her meshes |
  |---|---|---|
  | bare | 58 / 183 / 18 | 58 / 183 / 18 |
  | crown, sunglasses, scarf, cape | 62 / 183 / 22 | **60** / 183 / **20** |
  | + dress, tutu, sneakers, star pattern, pink eyes | — | 61 / 183 / 21 |

  The programs are unchanged (183): no new shader. The bare character is unchanged.

# Second slice: whole outfits, eye colours, fewer draw calls (commits e85c1b5, 4d7038d, ca5efb6)

Like the first slice, this was checked without a browser, and index.html and version.json are not committed.
- `nice -n 19 node build.mjs` succeeds.
- `node --test tests/*.test.mjs` gives 181 passes out of 187. The 6 failures are the same ones that already fail on
  24de5d0 (space-lifecycle and the friends' homes).
- New tests: `tests/dress-worn.test.mjs`, `tests/dress-clothes.test.mjs`. They build the real characters in node through
  `tools/node-dress-kit.mjs`.
- The kit also has `raster()`, a small software renderer. The clothes were looked at in pictures of all 12 friends
  drawn with it (front and back), but **not** in the game's own renderer.

## What was added
1. **Fewer draw calls (e85c1b5)**, in `accessories.js` (`regroup`, `joinedGeometry`).
   - Worn things that hang from the same bone are drawn as one joined mesh, with the same shared `shinyMat`, so no new
     shader. A hat and glasses on the head, or a necklace, cape and skirt on the spine, become one draw (and one shadow).
   - Things that move by themselves stay as they are: flapping wings, the balloon and umbrella that bob, and the helmet with
     its glass bubble.
   - `P.worn[slot]` is still the real thing, in place but hidden, so `cheer()`, the fit checks and Play Together work as
     before.
   - Counted in node (fur shells are not part of the node build):

     | friend | 4 things worn, before | now | with a tutu as well |
     |---|---|---|---|
     | Pip | 22 | 20 | 21 |
     | Jelly | 18 | 15 | 16 |
     | Glimmer | 26 | 24 | 24 |

     Every friend saves 1–3 draws when wearing several things. The bare character is unchanged (14–22 meshes); it was not
     reduced further, because the eyes and lids move and the rest uses different materials.
2. **Whole outfits (4d7038d)**: a new shelf, 👕.
   - Tops and dresses: T-shirt 👕, sailor top 🎽, spotty dress 👗, sparkly gown 👸, sweater 🧶, raincoat 🧥,
     overalls 👖, swimsuit 🩱.
   - Skirts: skirt 🌷, tutu 🩰.
   - Shoes: sneakers 👟, boots 🥾, rain boots ☔, slippers 🐾, striped socks 🧦.
   - The cards are emoji pictures. A rainbow divider separates tops, skirts and shoes. One tap wears a thing; a second tap
     takes it off.
   - **Tops and shoes are painted** into the colours of her sculpted body (`src/dress-clothes.js`: `paintClothes`,
     `measureBody`). Where the paint goes comes from her own body: the bone each part follows, the height of her middle,
     and where her face is (from `FIT`). Nothing is ever painted on her face. This costs **0 draw calls** and shares the
     patterned body from slice 1 (`patternedGeometry`), which is painted in this order: pattern, then clothes.
   - **Skirts and tutus are real shapes**: an elliptical ring measured round her own middle, hung from the bone her middle
     follows (`wearClothes`, `skirtMesh`, cached for each friend). They are joined with whatever else hangs from that bone:
     0 or 1 extra draw.
   - What fits whom:
     - Zuzu (the star is nearly all face) and Zip get no tops or skirts.
     - Puffle and Bloop have no feet or legs, so they get no shoes.
     - Jelly's drips and Zuzu's lower points do take shoes.
   - 🎲 also picks clothes, and the red button also takes clothes off. The pattern and colour stay.
3. **Eye colours (ca5efb6)**: a new shelf with an eye picture.
   - There are 12 iris colours; the first card shows her friend's own picture and gives back its own eyes.
   - These are the same eyes with another iris (`characters.js` `eyeMaker`), so no new mesh or shader. Each new colour makes
     one small iris texture, cached.
   - Ear and tail styles were not done: they are part of each friend's sculpt and cannot be swapped cleanly.

## Saves and Play Together
- New fields in localStorage `world`, each cleaned on load:
  - `clothes = { [kind]: { top, skirt, feet } }` (`cleanClothes`)
  - `eyes = { [kind]: '#hex' }` (only colours from `EYE_COLOURS`)
- Older saves have neither field, so she looks the same as before.
- Play Together is unchanged: the outfit code still holds only the four accessory places, so it stays under 60 letters.
  Friends see her accessories and colour, but not her clothes, pattern or eye colour. That would need new database fields
  and rules; it was left out on purpose so older versions are not broken.
- `tests/dressup.cjs` (the browser test, not run here) now:
  - knows the patterns, clothes and eyes shelves;
  - accepts the emoji pictures of the new accessories;
  - unlocks all 8 planet surprises and expects 8 found.

## Browser checks for the main session (second slice)
1. Open 👗 on **Pip** and tap the 👕 tab.
   - Tap 👗 (dress): a pink spotty dress is painted on her middle, and her face is untouched.
   - Tap 🩰 (tutu): a pink tutu appears round her waist and stays there while she walks and jumps. Check from the side and
     from behind (swipe to turn her).
   - Tap 👟: red shoes. Tap each one again: it comes off.
   - Look for legs poking through the skirt when she runs. This is expected a little; tell me if it is bad.
2. Do the same on **Jelly** (see-through: the tutu should look right through the jelly), **Sprout**, **Bloop**, **Cosmo**
   and **Glimmer**.
   - On **Zuzu**: no tops or skirts are offered, only shoes.
   - On **Puffle** and **Bloop**: no shoes are offered.
3. Combine a pattern (stripes) with a dress: the stripes show around the dress, and the dress covers them.
4. Eyes tab: tap a pink eye, and both of her eyes turn pink. Tap the first card (her own picture): her own eyes come back.
   Do this on two friends.
5. 🎲 several times: clothes come and go along with everything else. The red button takes the clothes and accessories off,
   and her colour, pattern and eyes stay.
6. Reload the game: clothes, eyes and pattern are kept for each friend. Load an old save: she looks exactly as before.
7. Draw calls: with Pip wearing crown, sunglasses, scarf and cape, `__DDW3.info().calls` should be about 2 lower than on
   24de5d0 (4 lower with shadows). Check the phone check and that `progs` does not go up.
8. Run `NODE_PATH=$(npm root -g) node tests/dressup.cjs` and `node tests/dress-together.cjs` (browser).

Test hooks:
- `__DDW3.world.clothes`, `.eyes`, `.patterns`
- `__DDW3.G.me().parts.worn.skirt`
- `__DDW3.G.me().parts.wornDraw` (the joined meshes, `userData.joined` = their ids)
- `__DDW3.G.me().parts.mesh.geometry.userData.patKey` (for example `"~dress.sneakers."`)
- Panel buttons: `.dTab[aria-label=clothes]`, `.dTab[aria-label=eyes]`, `.dItem[aria-label=tutu]`,
  `.dItem[aria-label="eyes #ff6fae"]`, `.dItem[aria-label="eyes own"]`

---

# First slice

This slice is the first part of NEXT_TASKS "NEXT EXPANSION: HER CHARACTER'S DRESS-UP". It is not built or shipped:
index.html and version.json were not committed. Everything was checked without a browser. `node build.mjs` succeeds.
`node --test tests/*.test.mjs` gives 151 passes out of 157. The 6 failures (space-lifecycle travel and rings, ice
crystals, "every friend has exactly one home") fail in the same way on an unchanged HEAD 24de5d0, so this slice did not
cause them.

## What was added
1. **Patterns on her colour (new 🎨 shelf).** There are 9 patterns: spots, stripes, stars, hearts, sparkles, rainbow, fade,
   tips (a second colour on her ears, antennae, tail or curl) and paws (a second colour on her hands, feet, arms or legs).
   - Below the pattern cards is a rainbow divider, then 14 paint pots for the second colour.
   - Tapping a pot while no pattern is on turns on spots in that colour.
   - Tapping the pattern she already wears, or the plain card, takes the pattern off.
   - Each card is a small round picture of the pattern in her current colours, drawn once on a 96 px canvas and cached.
2. **The pattern is painted into the vertex colours of her sculpted body.** She keeps the same SkinnedMesh, material and
   shader, with no texture and no extra draw call.
   - Only vertices close to her body colour change, so her belly, cheeks, nose and paw pads stay as they are.
   - The fur shells on Pip take on the pattern, because they share the geometry.
3. **🎲 "surprise me" button,** next to the red take-everything-off button. One tap gives her a new colour, a pattern about
   70% of the time, and a new item for each slot about 75% of the time.
   - It only picks items that fit this friend and that she has already found.
   - The voice says "Surprise!", and everything is saved straight away.
4. **10 new accessories** (shared shiny material, one merged mesh each, built like the old ones):
   - hats: sunhat 👒, mushroom 🍄, princesshat 👸
   - face: starcheeks ✨, blush 😊
   - neck: locket 💝, tie 👔
   - back: fairywings 🧚 (flap), teddy 🧸, umbrella ☂️ (bobs)
   - The total is now 51 (the code had 41 before, not the 49 that NEXT_TASKS says).
5. **Unlockables:** three new things to find, added to `FOUND`. These are fairywings on Jupiter, princesshat on Venus and
   starcheeks on Uranus. Until she lands on that planet, each one shows greyed out with 🎁.

## Files and functions
- `src/dress-patterns.js` (new):
  - `PATTERNS`/`PATTERN_IDS`
  - `cleanPattern` (checks a saved choice)
  - `paintPattern` (pure maths on plain arrays)
  - `patternedGeometry(base, boneNames, body, pat, col2)`: a geometry that shares every attribute of the cached body
    (position, normal, skin, furAmt, index) and has only its own `color`. There is one per body shape. It is marked
    `userData.shared`, so it is never freed with a creature. A new pattern or second colour is repainted in place.
- `src/sculpt.js`: adds `ON_SIMPLIFIED`, so that a patterned copy also gets the simplified triangles when the simplifier
  finishes loading after start-up.
- `src/characters.js`: `withPattern()` in `buildCharacter` and `buildFriend`. It only does something when
  `style.pattern` is set.
- `src/main.js`:
  - `lookOf(kind)`, used by `setCreature` and by the funhouse-mirror `makeCreature`
  - save: `d.patterns`
  - load: `d.patterns`, cleaned for each friend
  - dress api: `pattern()` and `setLook({ colour, pattern })`
- `src/accessories.js`:
  - the new items, `CATS`, `FOUND`, `patPic`, `defaultSecond`
  - in the dress-up panel: the patterns shelf, the 🎲 button and `surprise()` (also returned as `G.dress.surprise`)
  - an emoji fallback for items that have no picture yet
- `tests/dress-patterns.test.mjs` (new): sculpts all 12 real friends in node and checks:
  - every pattern shows on every friend, and only on body-coloured parts;
  - every friend shows tips or paws (or both);
  - choices are cleaned;
  - "no pattern" changes nothing;
  - the patterned geometry shares the body's attributes.

## Saves
- New field `world.patterns = { [kind]: { p, c } }`, saved as `patterns` in localStorage `world`.
  - If the field is missing (old saves), she has no pattern and looks exactly as before: the plain cached geometry is used
    unchanged.
  - Unknown patterns or bad colours are dropped when the game loads.
- `wear` and `wearFound` work as before. The new item ids use the existing slots, so the existing load check accepts them.
- Play Together: the outfit code takes the new ids (it stays under 60 characters). Older clients ignore ids they do not
  know. Friends do **not** see her pattern, only her colour as before: the protocol and database rules are unchanged.

## What the main session must check in the browser
1. Open 👗. The last tab, a round spotted picture, opens the patterns shelf.
   - Tap each pattern card: her friend repaints at once, beside the panel.
   - Tap a pot below the divider: the second colour changes.
   - Tap the plain card: back to plain.
   - Look closely at **stars** and **hearts**: on her body they are shapes about 5–7 vertices wide. If they read as blobs,
     make them larger by raising the cell (`.3`) in `paintPattern`.
2. Do steps 1 on Pip (fur), Jelly (see-through), Zuzu (shiny) and one new friend (for example Cosmo, whose colour is dark).
3. Close and reopen the game: the pattern is still there. Switch friends: each friend keeps its own pattern.
4. Tap 🎲 several times: colour, pattern and items change, and the voice says "Surprise!". Locked items never appear.
5. The new items show their **emoji** picture. Regenerate the real pictures with
   `node build.mjs && NODE_PATH=$(npm root -g) node tools/make-accessory-pictures.cjs && node build.mjs`.
   Then check the fit of each new item on a few friends, especially the umbrella, princesshat and mushroom.
6. Land on Jupiter, Venus and Uranus: each gives the toast "🎁 A surprise to wear" and unlocks its item.
7. Old save: load a `world` save from before this build that has no `patterns`. She looks the same as before.

Test hooks:
- `__DDW3.world.patterns`
- `__DDW3.G.dress.open()`, `.surprise()`, `.shelf`
- `__DDW3.G.me().parts.mesh.geometry.userData.patKey` (for example `"spots|#ffffff|#f2c2ff"`; empty or undefined when
  plain)
- `__DDW3.info()` for `calls` and `progs`
- `__DDW3.G.wearItems` (now 51 items)
- Panel DOM: `#dressPanel .dTab[aria-label=patterns]`, `.dItem[aria-label="pattern spots"]`,
  `.dItem[aria-label^="second colour"]`, `.dDice`

## Draw calls and performance
- **Patterns:** zero extra draw calls and no new shader programs. Each body shape gets one extra colour buffer, about
  12 bytes per vertex (about 170 KB for Pip).
  - Changing the pattern rebuilds her friend, like a colour tap already does. It reuses the cached body (no new sculpt) and
    repaints about 14,000 vertices in a few milliseconds.
- **🎲:** it usually picks a new colour, which means a new body sculpt on the main thread, exactly like tapping a new
  paint pot. That pause (not measured here) is the main cost. If it shows on the iPhone, keep the current colour more
  often.
- **New accessories:** the same 1 draw call per worn slot as before, at most 4 slots.
- **Not done yet** (later slices): whole outfits (tops, skirts, shoes), choosing the body shape, eyes or tail, a bigger
  mirror view, smoother remakes of the old accessories, and reducing the ~33 draw calls.
