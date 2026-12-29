// WHAT TO TOUCH NOW, for a five-year-old who cannot read. On a ride the one button that matters glows and a pointing hand
// taps it, and the voice says that one thing (it used to say three or four instructions in one breath). It goes away as
// soon as she uses it, and comes back if she has done nothing for a while. main.js draws it (syncCue); the rules are here,
// without any game state, so tests/ridecue.test.mjs can check them.
// A cue is [button, what the voice says]. Buttons: jump, paw, up, down, left, right.
const UP = ['up', 'Hold the up arrow to go up!'], GO = ['right', 'Hold the arrow to go!'], JUMP = ['jump', 'Press the jump button!'], TURN = ['right', 'Push the arrows to turn it!'];
export const CUES = {
  whale: GO, kart: GO, train: GO, toytrain: GO, tractor: GO, bumper: GO, rover: GO, ringrace: GO, heartsled: GO, zipline: GO, craterrim: GO,
  hotair: ['up', 'Hold the up arrow to fly up!'], glider: ['up', 'Hold the up arrow to fly up!'], kite: ['up', 'Hold the up arrow to fly higher!'], paintballoon: ['up', 'Hold the up arrow to fly higher!'], sunsail: ['up', 'Hold the up arrow to fly higher!'], sunsurf: ['up', 'Push the up arrow for the pink wind!'],
  dustdevil: UP, geyser: UP, climb: ['up', 'Hold the up arrow to climb!'], rockclimb: ['up', 'Hold the up arrow to climb!'], rockclimb2: ['up', 'Hold the up arrow to climb!'], plutoclimb: ['up', 'Hold the up arrow to climb!'],
  stormsurf: ['up', 'Push the up arrow to go into the storm!'], charondance: ['left', 'Hold the arrow to dance!'],
  telescope: ['right', 'Push the arrows to look around!'], moondish: TURN, sunprism: TURN, sunpanel: TURN, sunglass: ['left', 'Push the arrows to slide the glass!'],
  moonhome: ['down', 'Press the down arrow to help!'], rocketride: ['jump', 'Press the jump button to pump!'], bowlaim: ['jump', 'Press the jump button to roll!'],
  wswing: ['jump', 'Press the jump button to swing higher!'], wswing2: ['jump', 'Press the jump button to swing higher!'], hexclimb: ['jump', 'Press the jump button to hop up!'], logride: ['jump', 'Press the jump button to splash!'],
  icetrail: null, lavaraft: null, vine: null, bungee: null, skydrop: null, blaster: null, coaster: null, // (these say the moment themselves: R.cue)
};
export const SAY = { jump: JUMP[1], up: UP[1], right: GO[1], paw: 'Press the paw button!', left: 'Hold the arrow!', down: 'Press the down arrow!' };
/** the cue for this ride now: { btn, say, now } or null. `now` = this very moment matters (glow at once, whatever she did before) */
export function cueOf(R) {
  if (!R) return null;
  if (R.cue) { const b = R.cue(); return b ? { btn: b, say: SAY[b], now: true } : null; }
  if (R.type === 'rocketride' && R.phase !== 'pump') return R.phase === 'chute' ? { btn: 'right', say: 'Push the arrows to steer!', now: false } : null;
  const c = CUES[R.type]; return c ? { btn: c[0], say: c[1], now: false } : null;
}
export const FIRST = 2.5, AGAIN = 7, SPEAK = 2;   // seconds until the first cue, until it comes back, how often it is spoken in one ride
/** when to show it. S = { idle, used } (seconds since she touched a control; has she used the cued button on this ride) */
export const cueShows = (cue, S) => !!cue && (cue.now || S.idle > (S.used ? AGAIN : FIRST));
// ONE SPOKEN THING AT A TIME: a line that names two or more controls keeps only its sentences without any (what this ride
// IS); the cue then says the one that matters. A line about a single control is left alone.
const CONTROLS = [/\bJUMP\b/, /[◀▶►◄]/, /[▲▼]/, /🐾|\bpaw\b/i, /joystick/i, /\bflag\b/i];
const named = s => CONTROLS.filter(r => r.test(s)).length;
export function firstThing(text) {
  if (named(text) < 2) return text;
  const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text], keep = parts.filter(s => !named(s) && /\p{L}/u.test(s)).join('').trim();
  return keep;
}
