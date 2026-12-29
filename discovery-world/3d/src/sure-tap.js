// "ARE YOU SURE?" ON THE SAME BUTTON, SAFE FROM SMALL FAST FINGERS. The first tap asks; only a tap that comes after the
// question has been on the screen, untouched, for a second does it. What it protects against (Start over erases her game):
//   - a double tap, or a whole row of quick taps: every hasty tap starts the quiet second again, so tapping away at the
//     button never does it;
//   - a busy phone: two quick taps can be HANDLED more than a second apart when a frame is slow. So the quiet second is
//     only counted from a drawn frame, by a timer, and the times the finger came down must be a second apart as well.
// tests/sure-tap.test.mjs checks it without a browser (env gives it a pretend clock).
export const QUIET = 1000, FORGET = 5000;
export function makeSure(env = { frame: f => requestAnimationFrame(f), later: (f, ms) => setTimeout(f, ms), cancel: id => clearTimeout(id) }) {
  let state = 0, last = -1e9, readyT = 0, endT = 0, turn = 0, off = null; // state 0: not asked, 1: asked, too soon, 2: asked, ready
  const calm = () => { env.cancel(readyT); const t = ++turn; if (state) state = 1; env.frame(() => { if (t === turn) readyT = env.later(() => { if (t === turn && state === 1) state = 2; }, QUIET); }); };
  const reset = () => { env.cancel(readyT); env.cancel(endT); turn++; state = 0; const f = off; off = null; f && f(); };
  /** one tap at finger time `ts` (the event's timeStamp); ask() shows the question and returns what puts the button back. true = do it */
  return function tap(ts, ask) {
    const gap = ts - last; last = ts;
    if (state === 2 && gap >= QUIET) { env.cancel(endT); turn++; state = 0; off = null; return true; }
    if (!state) off = ask() || null;
    state = 1; env.cancel(endT); endT = env.later(reset, FORGET); calm();
    return false;
  };
}
