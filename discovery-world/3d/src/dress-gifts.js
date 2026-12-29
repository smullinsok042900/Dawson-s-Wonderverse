// (dress-up surprises on the planets) ONE BIG FRIENDLY GIFT BOX on a planet or in a dimension, in a quiet stretch beside
// the path. It wobbles and sparkles now and then while she is near (nothing at all when she is far away or elsewhere).
// Tapping it, 🐾 at it, or simply walking up to it opens it: a little party, and the new thing goes on her friend at once
// and stays on her dress-up shelf for good (main.js G.dressGift). A box she has opened is never built again.
// Each box is ONE merged mesh in the shared shiny material, built with its place (space.js build), and freed with it.
// Things not found yet show on the dress-up shelf as a gift box with the place's picture; a tap says where to find it.
// [place]: { item, dx (metres from the place's start), z (just behind the path), box and ribbon colours, where (spoken), icon }
export const GIFTS = {
  saturn: { item: 'ringhat', dx: 220, z: -1.9, box: '#b58cff', rib: '#ffd23f', where: 'on Saturn' },
  jelly: { item: 'jellypack', dx: 92, z: -1.9, box: '#5aa8ff', rib: '#ffffff', where: 'in the Squishy Jelly World', icon: '🍮' },
  bubble: { item: 'bubbles', dx: 250, z: -1.9, box: '#ff6fae', rib: '#ffffff', where: 'in the Bubble Universe', icon: '🫧' },
  volcano: { item: 'lavaboots', dx: 104, z: -1.9, box: '#3fcf9e', rib: '#ffd23f', where: 'on Volcano Island', icon: '🌋' },
};
/** item id -> its place (for the shelf's gift-box cards) */
export const GIFT_ON = Object.fromEntries(Object.entries(GIFTS).map(([pl, g]) => [g.item, pl]));

/** the box as one batch: body, lid, two ribbons each way, a big bow and polka dots (about 1.7 m wide and 2 m high) */
export function giftModel(K, box, rib, k = 1.35) {
  const b0 = K.makeBatch(), B = K.geo.box(), T = K.geo.torus(.32, 16), S = K.geo.sph(1), mul = s => typeof s === 'number' ? s * k : s.map(v => v * k);
  const b = { put: (g, x, y, z, c, s = 1, r) => b0.put(g, x * k, y * k, z * k, c, mul(s), r) }; // (all of it k times bigger: about 60 px wide at 844×390)
  b.put(B, 0, .5, 0, box, [1.1, 1, 1.1]);                                  // the box
  b.put(B, 0, 1.06, 0, box, [1.24, .26, 1.24]);                             // its lid
  b.put(B, 0, .55, 0, rib, [.24, 1.04, 1.14]); b.put(B, 0, .55, 0, rib, [1.14, 1.04, .24]); // ribbons round the box
  b.put(B, 0, 1.08, 0, rib, [.26, .3, 1.28]); b.put(B, 0, 1.08, 0, rib, [1.28, .3, .26]);   // and over the lid
  for (const s of [-1, 1]) b.put(T, s * .26, 1.42, 0, rib, [.26, .2, .2], [0, 0, s * .5]);    // the bow's two loops
  b.put(S, 0, 1.3, 0, rib, .14);                                             // its knot
  for (const [x, y, z] of [[-.3, .3, .56], [.3, .78, .56], [-.3, .78, .56], [.3, .3, .56], [.56, .3, -.3], [.56, .78, .3], [-.56, .3, .3], [-.56, .78, -.3]])
    b.put(S, x, y, z, '#ffffff', [.07, .07, .03]);                          // polka dots, front and sides
  return b0;
}

/** build the gift box of place `id` (space.js build calls this with its kit). Nothing if this place has none, or it is opened. */
export function placeGift(id, k) {
  const gi = GIFTS[id]; if (!gi) return null;
  const { X, G, P, add, tapIt, U, K, ground, api } = k;
  if (G.dressHas && G.dressHas(gi.item)) return null;
  const x = X + gi.dx, z = gi.z, y = ground(x, z), m = giftModel(K, gi.box, gi.rib).mesh(K.shinyMat());
  m.name = 'gift:' + gi.item; m.castShadow = true; m.userData.dynamic = true; m.position.set(x, y, z); add(m);
  let open = 0, spark = 0;
  const go = () => { if (open || !G.dressGift) return; open = .001; G.dressGift && G.dressGift(gi.item, x, y + 1, z); };
  tapIt(m, go); G.interact.push({ x, y: 0, layer: 'space', run: go, hintY: 2.4, icon: '🎁', need: () => !open });
  U.push((dt, t) => {
    if (open) { if (!m.visible) return; open += dt; const s = 1 + Math.sin(Math.min(1, open * 4) * Math.PI) * .35; m.scale.set(s, s * (1 - open * .6), s); m.rotation.y += dt * 9;
      if (open > .45) { m.visible = false; api.burst && api.burst(x, y + 1.1, z, ['#ffd23f', '#ff6fae', '#5aa8ff', '#7be08a', '#ffffff'], 30, 3.4); } return; }
    const d = Math.abs(P.x - x); if (d > 30) return;
    const calm = k.calm && k.calm(), w = calm ? .3 : 1, ph = t % 2.6;              // a wobble every few seconds, a little hop
    m.rotation.z = ph < .7 ? Math.sin(ph * 27) * .12 * (1 - ph / .7) * w : 0; m.position.y = y + (ph < .7 ? Math.abs(Math.sin(ph * 4.5)) * .12 * w : 0);
    if ((spark -= dt) < 0) { spark = 1.4; if (d < 22) api.burst && api.burst(x + (Math.random() - .5) * 1.1, y + 2, z, ['#ffffff', '#fff6b8', gi.rib], calm ? 1 : 3, 1.1); }
    if (d < 1.2 && Math.abs(P.y - y) < 2.2 && !P.ride) go();                    // walking up to it opens it
  });
  return m;
}
