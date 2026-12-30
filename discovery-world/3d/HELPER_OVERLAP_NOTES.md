# Overlap helper: notes

The family's request: "try to fix all the item overlapping that happens all the time." They had asked twice before
(build 61, build 62b). This file says why the old checks did not see what the family sees, what the new detector does,
what it found (worst and most often seen first), what is fixed, and what is still to do.

Everything here was measured on a desktop (software rendering, or node without a browser). Nothing was tried on an iPhone.

## Why the old checks missed it

| Old check | What it did | Why it missed what the family sees |
|---|---|---|
| `tools/audit-world.cjs` lane check | boxes of whole meshes standing in her walking lane | skips every mesh wider than 5 m, moving, skinned or instanced. Almost all scenery is MERGED into big meshes (`makeBatch`, scenery slices, `mergeGeometries`), so a tree in a wall is "one mesh wider than 5 m" and was never compared with anything |
| `src/scene-audit.js` | exact duplicates, coplanar floors, props cut by the floor | deliberately only exact coincidence; two different things sharing space are not looked at |
| Builds 61, 62b, 124 | a person looking at a picture every 16-20 m | finds what is in those pictures; nothing checks the next build |
| nothing | | **things that move**: three separate systems each lined friends up behind her without knowing about the others |
| nothing | | planets: ground rocks are scattered when she lands, the parks are built later as she walks, and nothing compared the two |

## The detector (repeatable tools)

- `tools/overlap-core.mjs`: the geometry, no browser. Every drawn mesh is split back into the separate shapes it was
  merged from (triangles sharing corners). Shapes built one after the other that touch, and everything in one small
  group, are one built thing; contact inside one built thing is not reported (a hat on a head, a cup on a table, a trunk
  and its leaves). Two pieces of different things are compared by TRUE SHAPE: a 7x7x7 grid of sample points inside
  both closed shapes gives the shared volume and depth. A post in the ground or a thing standing on a floor shares almost
  nothing and is not reported. The same joint three times is a "pattern"; centres in line on two axes is "fitted".
  What moves is found by WATCHING (two snapshots), because whole planets carry `userData.dynamic`.
  It also draws a small software picture of each candidate (no WebGL), so a person can look without the browser queue.
- `tools/overlap-audit.mjs`: every planet, the Sun, the islands and the dimensions, built for real in node (5 s for all
  19). `--out=DIR` writes a list and a picture sheet per place; `--check` compares with `tools/overlap-baseline.json`;
  `--rock-moves` moves scattered rocks out of things built later (rewrites `src/rock-moves.js`).
- `tools/overlap-tour.cjs` (needs the page): `earth` walks Earth with the same detector; `crowd` gives her every kind
  of follower and measures on every frame how much they stand inside each other or her; `shots`/`spots` take pictures.
- Checks so it cannot quietly return: `tests/overlap-planets.test.mjs` (every place, no overlap the baseline does not
  know; runs with `node --test tests/*.test.mjs`), `tests/overlap-core.test.mjs` (the detector itself),
  `tests/follow-line.test.mjs` (the followers' line-up, with the real steering).

Known blind spots of the detector (say so rather than trust it blindly):
- two things built ONE STRAIGHT AFTER THE OTHER that share space count as one built thing (that is how a trunk and its
  leaves are told from a tree in a wall);
- open shapes (domes without a floor, flat panels, flags: 3-150 per place) are not compared;
- see-through things (glass, water films, glows) and things that move are left out of the scenery check;
- skinned characters are not compared with scenery; pieces smaller than 22 cm are ignored;
- it measures shared VOLUME, not what covers what on the screen. Screen-only overlaps (bubbles, signs, buttons) are a
  later slice.

## What it found, ranked (most often seen first)

1. **FIXED. The friends who follow her stand inside each other and inside her** (everywhere, all the time). Three
   separate pieces of code lined them up (`friends.js` + `life.js`, `expansion.js`, `main.js`) and none knew about the
   others; at every turn every line ran through her; while she ran each kind fell behind by a different amount.
   Now one line-up (`src/follow-line.js`): each friend gets the room of its real length; the nearest stands a clear
   step from her; behind her they fill only the piece of path that shows beside the arrow pad (two lanes, three when
   there are more), the rest go ahead of her; "behind" changes sides only after she has walked 2.2 m the other way and
   then only the friends who must change sides do; everybody is carried along at her real speed. Speech bubbles: a
   friend's own remark waits while a neighbour within 2 m is talking.
   In the page (desktop, 16 bodies): frames with friends inside each other 99.3% -> 8.1%, somebody inside her
   21.7% -> 0%, a friend covering her on the screen 67% -> 1.6%, looks with two bubbles on each other 37% -> 0%.
   Slice 2: after a real turn the friends who must change sides come round one at a time (one more for every 0.45 m
   she walks on), and going left the room behind her is the 4.6 m that shows to her right, so fewer go ahead of her
   towards the arrow pad.
2. **FIXED. Upside-down land: hanging trees grew through the hanging houses and through the castle's rooms** (18
   overlaps: canopies in walls, roofs, the long table). 46 trees were scattered along the sky land, then two houses and
   the walk-in castle were put in the same strip. Trees now hang beside a house or behind the castle (`upside.js`).
3. **FIXED. Planets: 29 scattered ground rocks stood inside things built later** (Moon 3, Mercury 11, Venus 3, Mars 7,
   Pluto 4, Sun 1): in trampolines, in the log ride's splash channel (a dark rock sat in the water channel at the front),
   at the foot of Mercury's funhouse wall, in pads. Each stands 0.5-3 m aside now (`src/rock-moves.js`, made by
   `--rock-moves`). Rocks completely hidden inside a hill were left: nobody sees them.
4. **FIXED. Pluto: the puffy tunnel's hoops cut through the tops of the three hide-and-seek mounds** (8 overlaps). The
   mounds stand 0.6 m further back (`big-parks.js`); the friend still peeks out in front of them.
5. **FIXED (slice 2). Earth: the back-row trees were placed with a fresh random number on every load** (behind the
   Trail and the Lab Garden, in the woods, behind the farm; `expansion.js`). On some loads one grew out of the Trail's
   cliff (`h-overlap/e2/earth_1470_x470.png`), through one of the woods' own big trees, out of a haystack or a garden
   bed, and no review picture ever showed the same one twice. They come from a fixed seed now (the same 46 trees every
   time; 47 since the lab garden's three small plant beds joined the list) and a tree that would stand in one of 23
   listed things is planted beside it. Seen in the page: `h-overlap/pairs2/earth_458.jpg` (the tree is out of the cliff).
   Also on Earth: the tree at the kart garage grew through its side wall (moved 1.2 m, `world.js`); the art studio's
   workbench went through the purple paint jar she jumps on (bench moved 1.3 m left, `scenery-detail.js`; the jar and
   its platform are untouched).
   Earth after "clumps" are set aside: about 180-240 candidates per walk (it varied with the random trees). Looked at,
   biggest first among those near the path: the castle's base course and steps against its walls, the garage's wall
   corners, a paint tray on the art plaza table, a window pane on the playhouse floor: meant. Bushes growing against
   rocks (woods -230, toy town 611, the park): natural, left. A bush behind the bubble machine's back corner (x 97.8):
   hidden, left.
   **After a turn (slice 2).** Friends used to swap sides all at once and, when she faced left, those sent ahead of
   her stood under the arrow pad. Now they come round one at a time (a peel budget in `follow-line.js`) and the room
   behind her is longer when she faces left (`BACK_R`), so nobody has to stand under the pad. Measured in the page
   (desktop, software rendering, 844x390, 15 friends, build 305 against this branch): friends under the pad 1.56 -> 0
   on average (2.9 -> 0 while walking left), overlapping pairs per frame 0.27 -> 0.07, frames with any overlap
   8.6 % -> 4.2 %. Still there: while she walks left about one frame in five has one pair brushing as a friend
   passes; with a small crowd of 6 nothing changed (a friend crosses in front of her in about 4 % of frames).
6. NOT YET LOOKED AT WITH REAL PICTURES. The remaining planet
   candidates in `tools/overlap-baseline.json`. From the software pictures and the code:
   - meant, leave: Venus's flume goes THROUGH its mountain (build 71, "the mountain the flume tunnels through"); Mars's
     domes joined by a corridor, cave mouth with crates, cliff caps, climbing holds set into the wall; Pluto's bouncy
     castles (layers); posts through tables; rock piles; jungle ferns at the foot of the waterfall cliff; upside-down
     trees whose tops reach into the clouds behind them.
   - meant, leave (looked at): Pluto's last tunnel hoop goes into the surprise room's dome (the tunnel ends in it);
     Mercury's posts through tables and mirror frames.
   - to look at next: Pluto's red ring over the stepping pads; landing-ground decorations of Bubble,
     Jelly, Uranus and Volcano World that are not made by `rocks()` and stand in area pads (8 small ones).
7. NOT YET DONE. Things that overlap only on the screen: speech bubbles over 🐾 hints, floating signs, toasts and the
   top bar at 844x390, the big control pad over what stands at the left edge. Buttons belong to the touch helper.
8. NOT YET DONE. Friends and creatures walking through props; residents' homes added side by side by different builds;
   rides passing through scenery; underground, rooms, sky, sea.

For the Play Together helper (not changed here): a friend's pets are placed in `multiplayer.js` 1 m behind them and
0.6 m apart (`back = 1 + i * .6`); the pets are about 0.6 m wide, so two of a friend's pets overlap a little. 0.82 m
would match the room her own pets get.

## How to use it when adding something

- Planets: `node --test tests/overlap-planets.test.mjs`. If it fails it prints where. Look:
  `node tools/overlap-audit.mjs <place> --out=/tmp/ov` (picture sheet, worst first). Move the new thing; if only a
  scattered rock is in the way run `node tools/overlap-audit.mjs --rock-moves`. Only if the contact is meant, run
  `node tools/overlap-audit.mjs --write-baseline` and say why here.
- Earth: `NODE_PATH=$(npm root -g) DDW_FLAGS='&norender' node tools/overlap-tour.cjs index.html OUT earth`.
- Followers: `... node tools/overlap-tour.cjs index.html OUT crowd` prints the share of frames with friends inside
  each other or inside her.
