// (animation pass 5) A TOY ANIMAL THAT WALKS TO AND FRO. The district animals (piglets, beach crabs, penguins, the friends
//  waiting at home) used to slide along a line; some flipped to face the other way in one frame, and their tap hops began
//  and ended at any height. palWalk puts the animal at x and, from the ground it really covered since the last frame,
//  gives it little steps (a bob and a waddle per stride, none when it stands), turns it round through the side facing
//  her over a few frames (o.face), and plays a tap reaction of o.react seconds left as bounces that start from the
//  ground, squash on each landing and fade out (a tap in the middle of one keeps it going; it never restarts in the air).
//  o.turn (0 or pi): face that way for now, whatever way it walks (two pals playing face each other).
//  o.own: the animal moves its own body (the planet pets), so only the place and the turn are set here.
//  Returns how strongly the reaction is on (0..1) for flippers and claws. No objects are made per frame.
export function palWalk(m, x, dt, o) {
  const U = m.userData, body = U.body, d = Math.min(Math.max(dt, 0), .1), dx = x - (U.wx ?? x); U.wx = x; m.position.x = x;
  const mv = U.wmv = (U.wmv ?? 0) + ((d > 0 ? Math.min(1, Math.abs(dx) / d / .25) : 0) - (U.wmv ?? 0)) * (1 - Math.exp(-d * 8));
  const ph = U.wph = ((U.wph ?? 0) + Math.min(Math.min(.6, Math.abs(dx)) / (o.stride || .35) * Math.PI, d * 15) /* (never more than about five steps a second: beside her at a run the steps get longer, not a blur) */) % (Math.PI * 2);
  let y = Math.abs(Math.sin(ph)) * (o.stepH ?? .05) * mv, sy = 1; const r = o.react || 0;
  if (r > 0 || U.wrF > .02) { U.wrk = (U.wrk || 0) + d; const F = U.wrF = (U.wrF || 0) + (Math.max(0, Math.min(1, r / .25)) - (U.wrF || 0)) * (1 - Math.exp(-d * 14)), u = (U.wrk / .34) % 1, edge = Math.max(0, 1 - Math.min(u, 1 - u) / .2);
    y += Math.sin(Math.PI * u) * (o.hopH ?? .22) * F; sy = 1 + F * (.07 * Math.sin(Math.PI * u) - .13 * Math.min(1, U.wrk / .08) * edge * edge); } else { U.wrk = 0; U.wrF = 0; }
  if (body && !o.own) { body.position.y = y; const w = 1 / Math.sqrt(sy); body.scale.set(w, sy, w); body.rotation.z = Math.sin(ph) * (o.roll ?? .07) * mv; }
  if (o.face) { if (o.turn != null) U.wdir = o.turn ? -1 : 1; else if (Math.abs(dx) > .12 * d) /* (not for a last little nudge into its place) */ U.wdir = dx > 0 ? 1 : -1; const to = (U.wdir ?? 1) > 0 ? 0 : -Math.PI; U.wyaw = (U.wyaw ?? to) + (to - (U.wyaw ?? to)) * (1 - Math.exp(-d * 7)); m.rotation.y = U.wyaw; }
  return U.wrF || 0;
}
