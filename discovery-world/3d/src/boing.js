// (animation pass 4) THE TAP BOING: what she taps squashes down, springs up taller and wobbles to rest like jelly.
// boingY(t, a): the height scale t seconds after the tap for a wobble of size a (the width is 1 / sqrt(height), so the
// thing keeps its volume): down at 0.07 s, up at 0.22 s, down a little, up a little, and exactly 1 again at BOING_T.
export const BOING = .2, BOING_T = .6;
export const boingY = (t, a = BOING) => t >= BOING_T || t <= 0 ? 1 : 1 - a * Math.sin(t * (4 * Math.PI / BOING_T)) * Math.exp(-t * 4);
