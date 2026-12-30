// ===================================================================
// follow-line.js: ONE line-up for everyone who follows her.
//
// Three systems each had friends walking behind her, and none knew about the others: the pets, buddies and baby
// dinos (friends.js + life.js), the 🐾 pals (expansion.js) and the baby Fluffkins (main.js). Each put its first
// friend a step behind her and the rest close behind that, so with a few of each they stood inside one another.
//
// Now each system tells this file how much ROOM each of its friends needs along the path (its real length, measured
// once), and once a frame layout() gives everybody a place: a distance from her along the path and a lane in front
// of the path (towards the camera). The rules, in the order they matter on a phone screen (844x390, the arrow pad
// at the lower left, her a little left of the middle):
//   - nobody stands where her own body is on the screen: the nearest friend starts a clear step away from her edge,
//     and a big friend (a unicorn) keeps its whole length;
//   - the friends BEHIND her fill only the piece of path that shows between her and the arrow pad (BACK). A few
//     friends walk there in two lanes with their whole room; more close up into three lanes;
//   - whoever does not fit there goes AHEAD of her, where the picture is free, instead of under the pad;
//   - "behind" is the side she came from. It changes only after she has really walked the other way (TURN), not at
//     every little turn, and then only the friends who must change sides do: a friend who is already on the right side
//     stays where it is. Wiggling on the spot moves nobody.
//   - those who must change sides come round ONE AT A TIME, one more for every PEEL metres she walks on, not all at once
//     through each other; if she stops, the rest wait where they are;
// Everybody is carried along at her real speed (walk), so the line keeps its shape while she runs.
//
// No objects are made per frame: plain numbers in arrays made once.
// ===================================================================
export const LANES2 = [.7, 1.6];          // a few friends: two lanes in front of her path
export const LANES3 = [.66, 1.38, 2.1];   // more: three lanes, closer together along the path
export const HER = .42;             // half her own width along the path
export const GAP = .3;              // clear ground between her and the nearest friend behind her
export const GAP_AHEAD = .75;       // ...and ahead of her (a little more: that is where she is going)
export const BACK = 2.5;            // going right: the piece of path behind her that shows between her and the arrow pad
export const BACK_R = 4.6;          // going left she stands right of the middle: this much shows behind her (to her right)
export const PEEL = .45;            // after a real turn the friends come round one at a time: one more for every PEEL metres she walks on
export const TIGHT = .48;           // a crowd closes up to this share of each friend's room (three lanes keep them apart)
export const BIG = 1.3;             // a friend longer than this never gives up more than a fifth of its room
export const TURN = 2.2;            // she must walk this far the other way before "behind" changes sides
// (used until a friend has been measured, and by Play Together for a friend's pets)
export const ROOM = { pet: .82, dino: .9, biscuit: 1.25, pom: 1.15, twinkle: .85, pal: 1.05, fluff: .75 };
const MAX = 16;                     // friends per group (pets and buddies / paw pals / Fluffkins)

const room = new Float32Array(MAX * 3), off = new Float32Array(MAX * 3), lane = new Float32Array(MAX * 3), sgn = new Int8Array(MAX * 3), was = new Int8Array(MAX * 3), count = [0, 0, 0];

export const followLine = {
  side: 1,        // +1: "behind" is to her left (she is going right); -1: to her right
  anchor: 0,      // where she last faced the way the line trails
  lastX: 0,
  walk: 0,        // how fast she is really moving along the path (m/s): everybody is carried along at it
  turnX: -99, crossed: 0, mayCross: 99,   // (where she last really turned, how many friends have come round since, how many may by now)
  pack: 1, lanes: LANES2, ahead: 0,   // (this frame: closeness, the lanes in use, how many friends are ahead of her)
  /** once per frame, before layout() */
  update(x, facing) {
    const L = followLine, f = facing < 0 ? -1 : 1;
    if (Math.abs(x - L.lastX) > 8) { L.side = f; L.anchor = x; sgn.fill(0); L.turnX = x - 99; L.crossed = 0; }   // she arrived somewhere else: start fresh
    else if (f === L.side) L.anchor = x;
    else if ((x - L.anchor) * f > TURN) { L.side = f; L.anchor = x; L.turnX = x; L.crossed = 0; }
    L.lastX = x; L.mayCross = 1 + Math.floor(Math.abs(x - L.turnX) / PEEL);
  },
  /** group 0 = pets and buddies, 1 = paw pals, 2 = Fluffkins; each says every frame how many it has and how long each is */
  setCount(g, n) { count[g] = Math.min(MAX, n); },
  setRoom(g, i, r) { if (i < MAX) room[g * MAX + i] = r; },
  /** gives everybody a place, from what the three groups said last */
  layout() {
    const L = followLine; let total = 0, n = 0;
    for (let g = 0; g < 3; g++) for (let i = 0; i < count[g]; i++) { total += room[g * MAX + i] || ROOM.pet; n++; }
    // as close together as needed for everybody to fit behind her, but never closer than TIGHT: then the rest go ahead
    const back = L.side > 0 ? BACK : BACK_R; let p = total > back ? Math.max(TIGHT, back / total) : 1;
    while (p > TIGHT && place(p, n, false) > 0) p = Math.max(TIGHT, p * .93);
    L.pack = p; L.ahead = place(p, n, true);
  },
  /** where friend i of group g stands: metres along the path from her (minus = to her left), and its lane (metres in front of her path) */
  off(g, i) { return off[g * MAX + Math.min(i, MAX - 1)]; },
  lane(g, i) { return lane[g * MAX + Math.min(i, MAX - 1)]; },
};

// (two passes, so that a friend already standing behind her keeps its place there, and one already ahead only comes back
//  when there is room: after a real turn only those who must change sides do. Returns how many stand ahead of her.)
function place(p, n, commit) {
  const L = followLine, lanes = n > 3 && p < .9 ? LANES3 : LANES2, nl = lanes.length, backSign = -L.side, limit = HER + GAP + (L.side > 0 ? BACK : BACK_R) + .01;
  let bc = HER + GAP, fc = HER + GAP_AHEAD, kb = 0, kf = 0, round = commit ? L.mayCross - L.crossed : 99; if (commit) L.lanes = lanes; was.set(sgn);
  for (let pass = 0; pass < 2; pass++) for (let g = 0; g < 3; g++) for (let i = 0; i < count[g]; i++) {
    const k = g * MAX + i, isAhead = was[k] === -backSign; if ((pass === 1) !== isAhead) continue;
    const r = room[k] || ROOM.pet, adv = r * (r > BIG ? Math.max(p, .8) : p), cb = kb ? bc + adv / 2 : bc + r / 2;
    if ((!kb || cb + adv / 2 <= limit) && (!isAhead || round-- > 0)) { if (commit) { if (isAhead) L.crossed++; off[k] = backSign * cb; lane[k] = lanes[kb % nl]; sgn[k] = backSign; } bc = cb + adv / 2; kb++; }
    else { const cf = kf ? fc + adv / 2 : fc + r / 2; if (commit) { off[k] = -backSign * cf; lane[k] = lanes[kf % nl]; sgn[k] = -backSign; } fc = cf + adv / 2; kf++; }
  }
  return kf;
}

/** how much of the path a friend needs: its real length (box = a THREE.Box3 of the caller's to measure with). Measured on the
 *  1st, 40th and 160th frame it follows and the longest kept: a friend that has just joined is still popping in, small. */
export function roomOf(o, box, fallback = ROOM.pet) {
  const u = o.userData, n = u.lineSeen = (u.lineSeen || 0) + 1; if (n !== 1 && n !== 40 && n !== 160) return u.lineRoom || fallback;
  box.setFromObject(o); if (box.isEmpty()) return u.lineRoom || fallback;
  const len = Math.max(box.max.x - box.min.x, box.max.z - box.min.z); if (!(len > .3)) return u.lineRoom || fallback;   // (not loaded yet)
  return (u.lineRoom = Math.max(u.lineRoom || 0, fallback * .8, Math.min(2.2, len * .85 + .15)));
}
