# Graphics pass (branch `helper/fable`): survey, ranked plan and slices

Scope: all graphics (lighting, sky, atmosphere, colour and tone, shadows, water, materials, shaders, textures,
particles and effects, scenery, planets and buildings). Animation and camera feel belong to the animation helper, the
renderer, main loop and adaptive quality to the performance helper. Every number here is **desktop (software
rendering)**, never an iPhone result.

The test for every slice (the family's direction): would a five-year-old notice it and love it? Bright, warm, magical,
friendly, rich in colour, with details to discover; nothing grey, dark or scary; the things she touches or walks to
must stay easy to pick out. And the game must never get slower.

## Survey (build 299)

Looked at: the 299 audit pictures of every place (a picture every 25 m), the smoke-test pictures, and fresh pictures on
the phone path (`$S/h-fable/survey.cjs`: the iPhone user agent, 844x390, adaptive level 1, drawing on).

What the pictures show, most visible first:

1. **Earth's sky is a bare three-colour gradient, and outside the home park it is empty.** The 16 round 3D clouds stand
   only over x -20...220. In every streamed district (Seaside, Woods, Frosty, Farm, Pier, Hills, Trail, Toy Town, Art
   Plaza) the top third of the screen is flat violet and pink, and the lawn ends in a hard line against it. The planets
   already have rich skies (stars, a sun glow, haze bands), so Earth, where she spends most time, has the plainest sky.
2. **District backgrounds end at the lawn's back edge.** The home park has sculpted hills and a mountain range; the
   districts have nothing behind the play lane, so the horizon is a straight line.
3. **Water** (Seaside, Pier, the stream): good waves and glints, but a noisy sparkle far out and a hard horizon line;
   no foam movement at the shore, no sparkle she can see up close.
4. **Flat grass and sand** in the districts: one texture, few flowers outside the park (the park has wildflower drifts).
5. **The Moon's ground** fades to pale lavender in the distance against a black sky; reads dusty rather than magical.
6. **Effects**: one particle type (small squares in a point cloud). Sparkles, stars and hearts would read better to her
   as shapes.
7. Planet scenery: handled place by place by the former scenery helper (shaded blocks, matte rocks); the remaining
   plain places are listed in `NEXT_TASKS.md`.

## Ranked plan (gain for her against cost and risk)

| # | Slice | She sees | Cost per frame | Status |
|---|---|---|---|---|
| 1 | **Earth's sky: painted clouds, a warm horizon and a rainbow** | Fluffy white clouds with pink, peach and blue undersides drifting over every district, a glowing horizon, and now and then a rainbow | none expected: each sky pixel was a computed gradient and is now one picture lookup | slice 1 (below) |
| 2 | District horizons: soft rolling hills behind each district, in the district's own colours | No more straight edge where the world stops | one merged mesh per district in an existing material; must be measured (screen area costs here) | planned |
| 3 | Flowers, clover and toadstools along the lanes of the grass districts | Colour up close, things to discover | instanced in the grass's existing draw calls where possible | planned |
| 1b | Star-shaped, twinkling sparkles for every burst | Every tap, jump and discovery throws little stars | none: the same point cloud, another picture | slice 1 (below) |
| 1c | Something drifting in the air of each outdoor place: snowflakes over Frosty Peaks, petals in the park, golden glints in the woods | The world feels alive and magical everywhere she walks | one small point cloud (at most 56 dots) of the kind the planets already draw; must be measured | written (`earth-air.js`), next slice |
| 5 | Water: soft foam line that moves at the shore, calmer far water, sun sparkles near her | The sea looks alive up close | vertex colours and one texture offset; no new shader | planned |
| 6 | Colour and tone: a little more warmth and saturation in the final pass | Everything a touch warmer | a few operations in the final pass; measure | planned, after 1-5 |
| 7 | The Moon and the dark planets: warmer rim light, star twinkle | Less grey | none | planned |

## Slices

### Slice 1a: Earth's sky (four commits on build 303, 5b7ee948...d043a73e; `src/earth-sky.js`, 3 small hunks in `src/main.js`)

- **What:** the sky dome over Earth is one painted picture instead of a gradient worked out per pixel. `paintSky()`
  paints, once at loading, with plain arithmetic (no canvas, so every device gets the same picture): the old gradient
  (blue, lavender, pink, mixed in linear light exactly as the old shader did), a warm glow on the horizon, 16 small hazy
  clouds low down, 9 cumulus clouds with white tops and lavender, pink, peach or blue undersides, 6 thin high clouds
  and one soft rainbow. The picture is 1024 x 512 (2 MB on the graphics chip, no mipmaps), repeats twice round the dome
  and drifts about a fifth of a degree a second, so the rainbow comes into view from the left in the first minutes and
  returns about every quarter of an hour.
- **Why it is not slower:** each sky pixel was a branch, two smoothsteps and a mix; it is now one picture lookup. One
  draw call as before, one shader program as before (the old sky program is replaced, not added to), one more texture.
  The dome has 48 x 40 segments instead of 32 x 16 (about 3 300 more triangles, in the vertex stage only), so that the
  picture's rows can be packed toward the horizon per corner.
- **Where the clouds are:** she sees the sky from just below the horizon to about 8 degrees above it before the row of
  buttons starts, so the clouds live at 0.3 to 6 degrees. Rows are spread by `v = sqrt((elevation + 12) / 102)`.
- **Looking at it outside the game:** `paintSky()` has no three.js in it; `$S/h-fable/skyprev.mjs` paints it in node
  and renders three camera views (`$S/h-fable/shots/sky4_views.jpg`).
- **Test hook:** `__DDW3.G.earthSky.offset` (0...1) turns the sky; `.261` puts the rainbow in the middle of the view.
- **Not covered:** the planets, islands and dimensions have their own skies (`space.js`) and are unchanged. The east
  districts (Trail, Toy Town, Lab Gardens, Art Plaza) hide most of the sky behind their big round hills.
- Painting takes about 6 ms in node once warm and 45-100 ms on the very first, cold call on this loaded machine; it runs
  once, during the loading screen. Not measured on a phone.

### Slice 1b: star sparkles (commit 3652061a; one hunk in `src/main.js`)

- **What:** the picture on the game's one sparkle point cloud (`burst`, used in about 500 places: taps, jumps,
  discoveries, gems, rides) was a round blur. It is now a four-pointed star with a soft glow and four short diagonal
  rays, drawn bigger (.32 -> .58 m), and each sparkle twinkles as it fades (one `Math.sin` per live sparkle).
- **Why it is not slower:** the same point cloud, material and blending; the picture is still 64 x 64. Each sparkle
  covers about 3x the pixels it did (at most 500 sparkles, usually under 30, a few hundred pixels each).
- **Seen:** in the before/after pictures (`$S/h-fable/shots/spark_ba.jpg`) the sparkles are small and faint in both
  builds, because at this machine's 1-5 frames a second most of a burst has faded between frames, and bright additive
  dots wash out on the pastel walls. The stars can be made out as small crosses. This part is not proven to be a clear
  improvement from pictures; it needs a look on a real phone. The two sparkle commits stand alone and can be left out.

### The Moon's "+2 draw calls" at local 262 in build 299 (asked by the main session)

Measured alone (`bx`), builds 298 and 299 in both orders (298, 299, 299, 298), 6 s per spot, with every draw of seven
frames listed (`$S/h-fable/moon262.cjs`, lists in `$S/h-fable/moon/`): desktop, software rendering.

| Moon local | 298 calls (min-max) | 299 calls (min-max) | 298 ms | 299 ms |
|---|---|---|---|---|
| 130 | 51, 51 (48-55) | 50.1, 50 (47-54) | 35, 32 | 35, 34 |
| 245 | 46, 46 (45-49) | 45, 45 (44-48) | 35, 35 | 37, 44 |
| 262 | 48.4, 48.6 (47-52) | 48, 48 (47-51) | 37, 33 | 36, 32 |

There is no +2. Build 299 draws about one call fewer at every spot. In the seven-frame lists at 262, the two glossy
balls of build 298 (`MeshPhysicalMaterial SphereGeometry v425` at world 5240 and 5264) are gone and one merged matte
mesh (`MeshStandardMaterial v1702`) is drawn instead: 351 -> 344 draws in seven frames. The count moves by 4 to 5 from
frame to frame in both builds (pets and bobbing things walk in and out of view), which is what the earlier single-frame
reading of "48 -> 50" caught. The one 44 ms reading at 245 did not repeat (37 in the other run).

### Slice 2: a flowery meadow (two commits after the notes commit; one hunk in `src/nature.js` `lawnTextures`)

- **Tried first and dropped: warmer light.** Four sets of Earth light colours and strengths (a peach bounce light, a
  warmer sun, a pink rim light, up to +15 % sun) were photographed side by side at six places in one run
  (`$S/h-fable/light.cjs`, pictures `$S/h-fable/shots/l1.jpg`, `l2.jpg`, `farm_AD.jpg`). The difference could hardly be
  seen even between the two extremes, so nothing was changed. Light colour is not where a visible gain is.
- **What:** 38 flowers are painted into the lawn's one 512 px, 4 x 4 m tile when it is made: daisies, buttercups, pink
  blossoms and little clusters of blue ones, 15-25 cm across, each with a soft shadow, wrapped across the tile edges.
  Every lawn in the game uses this tile (the park, the Woods, the Farm, Balloon Hills, the Trail, the Lab Gardens), so
  the ground in front of and behind her path is a meadow.
- **Why it is not slower:** the same picture size, the same material and shader, no new mesh or draw call. The bump
  picture is derived from the same tile as before, so the flowers get a little relief for free. The painting uses its
  own small random sequence, so nothing else that uses the shared `rnd()` (tree places and so on) moves.
- **Seen:** `$S/h-fable/shots/g2_ba.jpg` (Woods before; Woods and Farm after). Sand and snow are unchanged.
- **Limit:** the tile repeats every 4 m, so the flower pattern repeats; it does not read as a grid in the pictures.

### Written, not yet in a slice: `earth-air.js` (snowflakes, petals, glints in the air of each outdoor place)
Set aside in `$S/h-fable/earth-air.js` with `$S/h-fable/air.patch` (the three `main.js` hunks). It adds one small point
cloud on Earth, so it must be measured before it ships; it has not been looked at in the browser yet.
