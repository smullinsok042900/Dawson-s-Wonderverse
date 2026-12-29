// ===================================================================
// shared.js (build 56): the small rules of PLAY TOGETHER's shared world.
//
// Plain functions only: no page, no network, no Three.js. The Firebase transport, the test relay and the game side all
// follow the same limits from here, and tests/shared.test.mjs can check them without a browser.
//
// A room holds what the devices in it put into the WORLD (not just where the players are):
//   objects: something someone made (a Block Builder block, a batch of paint lines on the big wall, a cleared wall),
//   events:  a short moment (a wave), shown to the others for a couple of seconds,
//   players: where everyone is (see multiplayer.js).
// Everything is small and validated, so a room can never become a place for text or chat.
// ===================================================================
export const LIMITS = {
  blockCells: 200,   // a 10 x 5 Block Builder wall, with room to spare
  blockTypes: 11,    // BLOCKS.length in meadow.js (0..10); -1 means "erased"
  strokes: 60,       // paint batches kept in one room at once (the oldest is dropped first)
  segments: 24,      // lines inside one paint batch
  events: 40,        // moments kept (a wave is removed again after half a minute)
  pets: 5,           // the Pet Workshop's own limit
  remotePets: 2,     // a friend's pets drawn on your device (keeps phones smooth)
};

export const LETTERS = 'ABCDEFGHJKMN'; // (one letter per animal: the room code and the database key)
export const MAX_PLAYERS = 4;

export const isCode = code => typeof code === 'string' && /^[ABCDEFGHJKMN]{4}$/.test(code);
export const codeFromPics = idx => idx.map(i => LETTERS[i] || LETTERS[0]).join('');
export const picsFromCode = code => [...String(code)].map(ch => LETTERS.indexOf(ch));

const int = (v, lo, hi, dflt = lo) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dflt; };
const num = (v, lo, hi, dflt = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dflt; };

// A pet's recipe: the four pictures the Pet Workshop uses (colour, ears, tail, pattern).
export const petRecipe = rec => ({
  col: int(rec && rec.col, 0, 6),
  ears: int(rec && rec.ears, 0, 3),
  tail: int(rec && rec.tail, 0, 2),
  pat: int(rec && rec.pat, 0, 2),
});
export const petKey = rec => { const r = petRecipe(rec); return `${r.col}${r.ears}${r.tail}${r.pat}`; };
export const recipeFromKey = key => /^[0-6][0-3][0-2][0-2]$/.test(String(key)) ? petRecipe({ col: +key[0], ears: +key[1], tail: +key[2], pat: +key[3] }) : null;

// A colour we accept back from another device: a plain hex colour, the rainbow brush's hue, or the eraser.
export const paintColour = c => typeof c === 'string' && (/^#[0-9a-f]{6}$/i.test(c) || /^hsl\(\d{1,3},90%,60%\)$/i.test(c) || c === 'erase') ? c.toLowerCase() : '#ff4f9a';

// One line drawn on the big paint wall: from a to b in wall coordinates (0..1, exactly as the painting code uses them).
export function paintSegment(a, b, c, w) {
  if (!a || !b) return null;
  return {
    a: [num(a[0] ?? a.x, 0, 1), num(a[1] ?? a.y, 0, 1)],
    b: [num(b[0] ?? b.x, 0, 1), num(b[1] ?? b.y, 0, 1)],
    c: paintColour(c),
    w: int(w, 4, 60, 26),
  };
}

// Painting sends a batch of lines every third of a second (or when 20 are waiting), not one network write per move.
export function makePaintBatch(send, opts = {}) {
  const every = opts.every ?? 320, max = opts.max ?? LIMITS.segments;
  let segs = [], last = -1;
  const batch = {
    add(seg, now = 0) {
      const s = paintSegment(seg && seg.a, seg && seg.b, seg && seg.c, seg && seg.w);
      if (!s) return null;
      if (last < 0) last = now;
      segs.push(s);
      if (segs.length >= max || now - last >= every) batch.flush(now);
      return s;
    },
    flush(now = 0) {
      if (!segs.length) return null;
      const out = segs; segs = []; last = now;
      send(out);
      return out;
    },
    pending: () => segs.length,
  };
  return batch;
}

// What arrives from the database is never trusted: only these three small shapes are shown in the world.
export function sanitizeObject(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw.t;
  if (t === 'b') {
    const i = Number(raw.i), v = Number(raw.v);
    if (!Number.isInteger(i) || i < 0 || i >= LIMITS.blockCells) return null;
    if (!Number.isInteger(v) || v < -1 || v >= LIMITS.blockTypes) return null;
    return { t: 'b', i, v };
  }
  if (t === 's') {
    const segs = Array.isArray(raw.segs) ? raw.segs.slice(-LIMITS.segments).map(s => paintSegment(s && s.a, s && s.b, s && s.c, s && s.w)).filter(Boolean) : [];
    return segs.length ? { t: 's', segs } : null;
  }
  if (t === 'x') return { t: 'x' };
  return null;
}

// A wave: the only moment a room shares. Nothing else (and never any text) can arrive through this door.
// (build 106) ...and a magic bubble blown at a friend: who blew it and at whom (a player id, or '' for nobody).
export function sanitizeEvent(raw) {
  if (!raw || typeof raw !== 'object' || (raw.t !== 'wave' && raw.t !== 'bubble')) return null;
  const e = { t: raw.t, by: typeof raw.by === 'string' ? raw.by.slice(0, 60) : '', at: Number(raw.at) || 0 };
  if (raw.t === 'bubble') e.to = typeof raw.to === 'string' ? raw.to.slice(0, 60) : '';
  // (helper/mp) a TICKLE: a wave aimed at one friend ('hi:<their id>'): the friend giggles and hearts pop over them. It
  //  rides in the wave the rules already accept (an older game just shows a wave); anything else in 'to' is dropped.
  if (raw.t === 'wave' && typeof raw.to === 'string' && /^hi:[\w-]{1,56}$/.test(raw.to)) e.to = raw.to;
  // (helper/mp) a HIGH FIVE: two friends standing close, one taps the other ('h5:<their id>'): both raise a paw, clap and
  //  sparkle on every phone. Same wave, same rules (an older game just shows a wave).
  if (raw.t === 'wave' && typeof raw.to === 'string' && /^h5:[\w-]{1,56}$/.test(raw.to)) { e.to = raw.to; e.h5 = true; }
  // (helper/mp) a SHARED MOMENT at an attraction ('fx:<id>:<x>'): one of the few known ids and a place along the path.
  if (raw.t === 'wave' && typeof raw.to === 'string') { const f = fxFrom(raw.to); if (f) { e.to = raw.to; e.fx = f.id; e.x = f.x; } }
  return e;
}

// (helper/mp) WHERE a player is, packed to fit the database rules the family already published (firebase-rules.json:
// x in (-2000, 9000), y in (-100, 300), z in (-100, 100), l shorter than 12 letters). The dimensions and islands lie past
// x = 9000 (space.js: 5000 + 400 per place, 19 places), and the database refused every position sent from there: the
// friend froze, was dropped as "left" after 20 s (their voice call too) and their outfit was never sent again. A place
// that far is sent 8000 m nearer with a '^' on its layer; unpackPos undoes it. (An older game simply does not show a
// friend whose layer it does not know, which is what it did anyway.) Heights and depths beyond the rules are clamped.
// (helper/mp) INSIDES: the rooms (rooms.js: the igloo -5400, lighthouse -5600, greenhouse -5800, space station -6900) and
// the secret tunnel (expansion.js, -5000) lie WEST of x = -2000: they were sent clamped to -2000, so two friends in the
// igloo never saw each other. Such a place is sent 5000 m nearer with a '<' on its layer (down to x = -7000).
export const POS = { xMin: -2000, xMax: 9000, yMin: -100, yMax: 300, zMin: -100, zMax: 100, far: 8000, west: 5000 };
// (helper/mp) SAILING: the open ocean lies at x = 60000 (ocean.js OCEAN.ox), up to 1100 m from Home Harbour in x AND z.
// A sailor is sent as their place on the sea: x = east-west from the harbour, y = north-south / 8 (0..275), layer
// 'ocean*'; the boat floats, so its height is not needed. (tests/shared.test.mjs checks OX against ocean.js.)
export const SEA = { ox: 60000, oz: 0, r: 1110, k: 8, seat: .66 };
const inside = (v, lo, hi) => Math.max(lo + .01, Math.min(hi - .01, v));
const r2 = v => Math.round(v * 100) / 100;
export function packPos(x, y, z, l = '') {
  x = Number(x) || 0; y = Number(y) || 0; z = Number(z) || 0; l = typeof l === 'string' ? l : '';
  if (l === 'ocean') { const dz = Math.max(-SEA.r, Math.min(SEA.r, z - SEA.oz)); x = x - SEA.ox; y = (dz + SEA.r) / SEA.k; z = 0; l = 'ocean*'; }
  if (x >= POS.xMax - .01 && l.length < 11) { x -= POS.far; l += '^'; }
  else if (x <= POS.xMin + .01 && l.length < 11) { x += POS.west; l += '<'; }
  return { x: r2(inside(x, POS.xMin, POS.xMax)), y: r2(inside(y, POS.yMin, POS.yMax)), z: r2(inside(z, POS.zMin, POS.zMax)), l };
}
export function unpackPos(s) {
  let x = Number(s && s.x) || 0, l = s && typeof s.l === 'string' ? s.l.slice(0, 12) : '';
  if (l.endsWith('^')) { l = l.slice(0, -1); x += POS.far; }
  else if (l.endsWith('<')) { l = l.slice(0, -1); x -= POS.west; }
  if (l === 'ocean*') return { x: x + SEA.ox, y: SEA.seat, z: (Number(s.y) || 0) * SEA.k - SEA.r + SEA.oz, l: 'ocean' };
  return { x, y: Number(s && s.y) || 0, z: Number(s && s.z) || 0, l };
}
// (helper/mp) the player record the rules accept, so a test (and the relay's strict mode) can check what is sent
export function playerOk(s) {
  if (!s || typeof s !== 'object') return false;
  const n = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v > lo && v < hi;
  if (!n(s.x, POS.xMin, POS.xMax) || !n(s.y, POS.yMin, POS.yMax) || !n(s.z, POS.zMin, POS.zMax)) return false;
  const str = (v, max) => v == null || (typeof v === 'string' && v.length < max);
  if (s.f != null && s.f !== 1 && s.f !== -1) return false;
  for (const k of ['g', 'r', 'h']) if (s[k] != null && typeof s[k] !== 'boolean') return false;
  if (!str(s.l, 12) || !str(s.c, 12) || !str(s.ps, 60) || !str(s.a, 60) || !str(s.dk, 60) || !str(s.d, 60)) return false;
  if (s.d != null && !/^[0-9a-z.]*$/.test(s.d)) return false; // (Play Together look: colours and ids only, accessories.js lookCode)
  if (s.k != null && !(typeof s.k === 'number' && s.k >= 0 && s.k < 4)) return false;
  if (s.b != null && s.b !== 1) return false;
  const known = ['x', 'y', 'z', 't', 'f', 'g', 'r', 'h', 'l', 'c', 'k', 'ps', 'a', 'dk', 'b', 'd'];
  return Object.keys(s).every(k => known.includes(k) || s[k] == null);
}

// (helper/mp) SHARED MOMENTS: something fun one player sets off at an attraction (a volcano erupting, the diamond rain, the
// hexagon storm, a moon's hello) is shown to friends in the same place, within about 40 m. It rides in a wave aimed at
// 'fx:<id>:<x>', a shape the published database rules already accept (no new rules); only these ids and an x inside the
// world are kept. (An older game would show a plain wave instead.)
export const FX_IDS = ['volcano', 'diamonds', 'hexstorm', 'moonhi', 'rain', 'conch', 'dominoes']; // (build 283's jungle rain stick, turtle conch wave, toy dominoes too)
export const fxText = (id, x) => FX_IDS.includes(id) && Number.isFinite(+x) && Math.abs(+x) < 1e5 ? `fx:${id}:${(Math.round(+x * 10) / 10)}` : null;
export function fxFrom(to) {
  const m = /^fx:([a-z]{2,16}):(-?\d{1,5}(?:\.\d)?)$/.exec(typeof to === 'string' ? to : '');
  return m && FX_IDS.includes(m[1]) ? { id: m[1], x: +m[2] } : null;
}
// (build 101) OLDER DATABASE RULES: rules older than build 101 refuse the outfit field `a` (and later the bubble flag `b`,
//  build 106, and the open-space rocket `dk`, build 127); then they are simply not sent. (Play Together look) rules older
//  than the look refuse `d`: then it is dropped FIRST, alone, so the outfit is still seen. Only rules that refuse a field
//  switch it off (flags.noD, flags.noA, kept for the rest of the visit); if the plain record is refused too, that field was
//  not the problem and it is sent again (helper/mp). write(state) returns a promise (Firebase set or update).
export function stripState(flags, st) {
  if (!st) return st; let o = st;
  if (flags.noD && o.d != null) { const { d, ...rest } = o; o = rest; }
  if (flags.noA && (o.a != null || o.b != null || o.dk != null || o.d != null)) { const { a, b, dk, d, ...rest } = o; o = rest; }
  return o;
}
export function writeState(flags, write, st) {
  return write(stripState(flags, st)).catch(e => {
    if (st && st.d != null && !flags.noD) { flags.noD = true; return writeState(flags, write, st).catch(e2 => { flags.noD = false; throw e2; }); }
    if (st && (st.a != null || st.b != null || st.dk != null) && !flags.noA) { flags.noA = true; return writeState(flags, write, st).catch(e2 => { flags.noA = false; throw e2; }); }
    throw e; });
}
