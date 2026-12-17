# Helper notes: dress-up expansion, first slice (branch helper/dressup)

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
