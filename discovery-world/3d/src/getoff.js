// GETTING OFF A RIDE (touch help for a five-year-old who cannot read). One rule for every ride in the game:
//   - the big 🏁 button beside 🐾 (always the same place) gets her off, from any ride that can be left;
//   - JUMP never ends a ride: it hops, boosts or catches where the ride has such a move, else it is a happy little cheer;
//   - the picture on 🐾 is what 🐾 really does on this ride.
// A ride says how to leave it with `R.getOff = () => …`. The shared ride helpers use `quitter(R)`: the ride then ends the
// way it always ends (its own tidy-up runs), only sooner. `R.pawIcon` (a picture, or a function giving one) is the picture
// for a ride's own 🐾. No game state in here, so tests/getoff.test.mjs can check it without a browser.
export const quitter = R => { R.getOff = () => { R.quit = true; }; R.getOff.late = !!R.noExit; /* (she could not leave this ride before, and its 🐾 did nothing: only 🏁 leaves it) */ return R; };
// short trips that end by themselves after a few seconds and have nowhere to get off (lifts, stairs, tunnels, a pole ...)
export const AUTO = new Set(['lift', 'pole', 'jlift', 'mlift', 'jstairs', 'mstairs', 'mstairs2', 'icestairs', 'icetunnel', 'cavetunnel', 'jwind', 'jballoon', 'wfly']);
export function canGetOff(R) {
  if (!R || AUTO.has(R.type)) return false;
  if (R.type === 'coaster') return !R.skip;
  if (R.type === 'kart' || R.type === 'train' || R.type === 'climb') return true;
  if (R.type === 'rocket') return R.phase === 'in';
  if (R.type === 'wheel') return R.phase === 'wait' || (R.phase === 'ride' && !R.hurry);
  if (R.type === 'slide') return R.len > 60;   // (a long slide or the Sun's coaster; a short one is over before she could press)
  if (R.getOff) return !R.quit;
  return !R.noExit;
}
// what 🐾 does on a ride: 'off' gets off, 'own' the ride's own 🐾, 'jump' the same as JUMP, 'cheer' a giggle
export function pawDoes(R) {
  if (R.type === 'coaster') return R.C && R.C.onPaw ? 'own' : 'cheer';
  if (R.type === 'kart' || R.type === 'train') return 'off';
  if (R.type === 'rocket') return R.phase === 'in' ? 'own' : 'cheer';
  if (R.onPaw) return R.onPaw === R.getOff ? 'off' : 'own';
  if (R.type === 'climb' || R.onJump) return 'jump';
  return canGetOff(R) && R.type !== 'slide' && !(R.getOff && R.getOff.late) ? 'off' : 'cheer';
}
const LABEL = { off: 'Get off', own: 'Do it', jump: 'Jump', cheer: 'Cheer' };
export function pawPicture(R) {
  const does = pawDoes(R);
  const icon = does === 'off' ? '🏁' : does === 'jump' ? '⬆️' : does === 'cheer' ? '🎉'
    : R.type === 'coaster' ? '⭐' : R.type === 'rocket' ? (R.dest ? '🚀' : '🪐') : (typeof R.pawIcon === 'function' ? R.pawIcon() : R.pawIcon) || '🐾';
  return { does, icon, label: LABEL[does] };
}
