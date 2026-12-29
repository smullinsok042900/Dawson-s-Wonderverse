// A LITTLE HELP ON THE RIDES, for a five-year-old's hands. It never plays for her:
//   makePull    while she is steering, the ride leans gently towards the nearest star. It is always slower than her own
//               steering, stops the moment she steers the other way, picks only stars on the side she steers to, and does
//               nothing at all when her hands are off the arrows.
//   makeMemory  a button pressed a little too early is remembered, and used once when the right moment comes.
// No game state here: tests/ridehelp.test.mjs checks the rules.
const HOLD = .3, HANDS = 1.5;                    // a push this strong counts as steering; seconds her last push still counts
/** far: metres she is helped from, sideways and up/down; speed: the most it adds, in metres a second;
 *  dir: on a ride that moves forward by itself, which way (-1 or 1): only what is still ahead counts */
export function makePull({ farX = 6, farY = 4, speed = 1.2, dir = 0 } = {}) {
  const out = { x: 0, y: 0, to: null }; let hands = 9;
  const one = (d, steer) => Math.abs(steer) > HOLD && Math.sign(steer) !== Math.sign(d) ? 0 : Math.max(-speed, Math.min(speed, d * 2));
  /** each frame: the list, how to read one (q => writes its place into p.x, p.y; false = not there), where she is, her steering */
  return function pull(list, place, x, y, sx, sy, dt) {
    hands = Math.abs(sx) > HOLD || Math.abs(sy) > HOLD ? 0 : hands + dt; out.x = out.y = 0; out.to = null; if (hands > HANDS) return out;
    let best = 1e9, bx = 0, by = 0;
    for (const q of list) { if (place(q, P) === false) continue; const dx = P.x - x, dy = P.y - y; if (Math.abs(dx) > farX || Math.abs(dy) > farY) continue;
      if (dx * dir < 0 || (sx > HOLD && dx < -.2) || (sx < -HOLD && dx > .2) || (sy > HOLD && dy < -.2) || (sy < -HOLD && dy > .2)) continue; // (she is going away from this one)
      const d = Math.hypot(dx, dy); if (d < best) { best = d; bx = dx; by = dy; out.to = q; } }
    if (out.to) { out.x = one(bx, sx); out.y = one(by, sy); }
    return out;
  };
}
const P = { x: 0, y: 0 };
/** press(t) when the button goes down; use(t) asks "was it pressed in the last `keep` seconds?" and forgets it */
export function makeMemory(keep) { let at = -1e9; return { press(t) { at = t; }, has: t => t - at <= keep, use(t) { const y = t - at <= keep; if (y) at = -1e9; return y; }, forget() { at = -1e9; } }; }
