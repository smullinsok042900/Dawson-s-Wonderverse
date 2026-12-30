// ===================================================================
// dress-clothes.js (dress-up expansion, second slice): CLOTHES that fit every friend's body shape.
//
// Tops, suits, trousers and shoes are PAINTED into the vertex colours of her sculpted body, like the patterns
// (dress-patterns.js): the same mesh, the same material, the same shader, no texture and no extra draw call. Where the
// paint goes is worked out from the body itself: which bone each bit of the body follows (arms, hands, legs, feet), how
// tall her middle is, and where her face is (so nothing is ever painted over her face). So one "T-shirt" fits a bunny, a
// moon and a jelly alike. Skirts and tutus are real shapes: a ring measured round her own middle (accessories.js merges
// that shape with anything else worn on the same bone, so it adds at most one draw call, none when joined).
// Pure code on plain arrays (no scene, no canvas), so it is checked without a browser (tests/dress-clothes.test.mjs).
// ===================================================================
import * as THREE from 'three';
import { sdStar5, sdHeart } from './dress-patterns.js';

const ARM = /^(arm|hand)/i, HAND = /^hand/i, LEG = /^(leg|foot)/i, FOOT = /^foot/i, TIP = /^(ear|ant|tail|tuft|crest|curl|sprout|drop)/i;
const T_BODY = 0, T_ARM = 1, T_LEG = 2, T_FOOT = 3, T_HAND = 4, T_TIP = 5, T_HEAD = 6;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fract = x => x - Math.floor(x);
const hash3 = (x, y, z) => fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
const boneTypes = (boneNames, headBone) => boneNames.map(nm => nm === headBone ? T_HEAD : HAND.test(nm) ? T_HAND : ARM.test(nm) ? T_ARM : FOOT.test(nm) ? T_FOOT : LEG.test(nm) ? T_LEG : TIP.test(nm) ? T_TIP : T_BODY);

// which kinds of clothes a friend can wear at all (from the names of its bones): everything has a middle; shoes need feet or legs
export function bodyHas(boneNames) { return { feet: boneNames.some(n => FOOT.test(n)), legs: boneNames.some(n => LEG.test(n) && !FOOT.test(n)), arms: boneNames.some(n => ARM.test(n)), hands: boneNames.some(n => HAND.test(n)) }; }

// measure her body at rest. geo: { position, skinIndex, skinWeight } flat arrays; lim: { faceY, faceS, neckY, headBone }
// (faceY/faceS: where glasses sit and how big; neckY + headBone only for friends whose head is its own bone)
export function measureBody(geo, boneNames, lim = {}) {
  const P = geo.position, SI = geo.skinIndex, SW = geo.skinWeight, n = P.length / 3, types = boneTypes(boneNames, lim.headBone || null);
  const w = new Float32Array(7), wOf = i => { w.fill(0); for (let k = 0; k < 4; k++) w[types[SI[i * 4 + k]] ?? 0] += SW[i * 4 + k]; return w; };
  let minY = 1e9, maxY = -1e9, yB = 1e9, footTop = -1e9, footFront = -1e9, legLow = 1e9;
  for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y < minY) minY = y; if (y > maxY) maxY = y; wOf(i);
    if (w[T_BODY] > .5 && y < yB) yB = y; if (w[T_FOOT] > .5) { if (y > footTop) footTop = y; if (P[i * 3 + 2] > footFront) footFront = P[i * 3 + 2]; } if (w[T_LEG] > .5 && y < legLow) legLow = y; }
  if (yB > 1e8) yB = minY;
  const has = bodyHas(boneNames);
  let yTop = lim.headBone && lim.neckY != null ? lim.neckY + .03 : (lim.faceY ?? (minY + (maxY - minY) * .6)) - .27 * (lim.faceS || 1);
  yTop = clamp(yTop, yB + .12, maxY); const Ht = yTop - yB, yW = yB + Ht * .45, yH = yB + Ht * .06;
  // the ring round her middle (between the hem and the waist): the widest the body gets there, and its centre
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const votes = new Float32Array(boneNames.length);
  for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y < yH || y > yW + .02) continue; wOf(i); if (w[T_BODY] + w[T_HEAD] < .6) continue; const x = P[i * 3], z = P[i * 3 + 2]; for (let k = 0; k < 4; k++) votes[SI[i * 4 + k]] += SW[i * 4 + k]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  if (x0 > x1) { x0 = z0 = -.3; x1 = z1 = .3; }
  // the front of her chest (for a badge) and how far forward it is
  const yE = yB + Ht * .66; let zE = -1e9;
  for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (Math.abs(y - yE) > .05 || Math.abs(P[i * 3] - (x0 + x1) / 2) > .08) continue; if (P[i * 3 + 2] > zE) zE = P[i * 3 + 2]; }
  let ringBone = 0; for (let q = 1; q < votes.length; q++) if (votes[q] > votes[ringBone]) ringBone = q; // (the bone her middle follows: a skirt hangs from it)
  return { ringBone, minY, maxY, yB, yTop, Ht, yW, yH, yE, zE, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, rx: (x1 - x0) / 2, rz: (z1 - z0) / 2, footTop: has.feet ? footTop : minY + .13, footFront, legLow, has, types };
}

// the paint steps of the clothes: [where, colour, how, second colour]
//  where: top (her middle, down to a hem) · body (all of her middle) · low (the seat of trousers) · arms · hands · legs ·
//         feet · boots (feet and a little way up) · sole · toe · belt · collar · badge · buttons
//  how:   stripes · dots · star · heart · round (for badge)
function maskOf(where, M, w, x, y, z, nx, ny, nz) {
  const e = .025, body = smooth(.3, .6, w[T_BODY]); // (firmly her middle: the underside of a big head, which follows the head, stays as it is)
  switch (where) {
    case 'top': return body * smooth(M.yB + M.Ht * .3 - e, M.yB + M.Ht * .3 + e, y) * (1 - smooth(M.yTop - e, M.yTop + e, y));
    case 'coat': return body * smooth(M.yB + M.Ht * .12 - e, M.yB + M.Ht * .12 + e, y) * (1 - smooth(M.yTop - e, M.yTop + e, y));
    case 'body': return body * (1 - smooth(M.yTop - e, M.yTop + e, y));
    case 'low': return body * (1 - smooth(M.yB + M.Ht * .42 - e, M.yB + M.Ht * .42 + e, y));
    case 'arms': return smooth(.3, .6, w[T_ARM]) * (1 - smooth(M.yTop - e, M.yTop + e, y)); // (sleeves: never above her neckline)
    case 'hands': return w[T_HAND];
    case 'legs': return w[T_LEG];
    case 'feet': return M.has.feet ? w[T_FOOT] : w[T_LEG] * (1 - smooth(M.footTop - e, M.footTop + e, y));
    case 'boots': return M.has.feet ? Math.max(w[T_FOOT], w[T_LEG] * (1 - smooth(M.footTop + .07, M.footTop + .11, y))) : w[T_LEG] * (1 - smooth(M.footTop + .09, M.footTop + .13, y));
    case 'sole': return (M.has.feet ? w[T_FOOT] : w[T_LEG] * (1 - smooth(M.footTop - e, M.footTop + e, y))) * smooth(.35, .7, -ny);
    case 'toe': return M.has.feet ? w[T_FOOT] * smooth(M.footFront - .1, M.footFront - .06, z) : 0;
    case 'belt': return body * smooth(M.yW - .05, M.yW - .03, y) * (1 - smooth(M.yW + .02, M.yW + .04, y));
    case 'collar': return body * smooth(M.yTop - .08, M.yTop - .055, y) * (1 - smooth(M.yTop - e, M.yTop + e, y));
    case 'badge': case 'buttons': return body * smooth(.15, .45, nz);
  }
  return 0;
}
export function paintClothes(out, geo, boneNames, lim, programs) {
  if (!programs || !programs.length) return out;
  const M = measureBody(geo, boneNames, lim), P = geo.position, N = geo.normal, SI = geo.skinIndex, SW = geo.skinWeight, n = P.length / 3, types = M.types, w = new Float32Array(7);
  const steps = []; for (const prog of programs) for (const [where, c, how, c2] of prog) steps.push([where, new THREE.Color(c), how || '', c2 ? new THREE.Color(c2) : null]);
  const R = Math.min(.1, Math.max(.055, M.Ht * .2)); // (the badge: about a fifth of her middle)
  for (let i = 0; i < n; i++) {
    w.fill(0); for (let k = 0; k < 4; k++) w[types[SI[i * 4 + k]] ?? 0] += SW[i * 4 + k];
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    let r = out[i * 3], g = out[i * 3 + 1], b = out[i * 3 + 2];
    for (const [where, c, how, c2] of steps) {
      let f = maskOf(where, M, w, x, y, z, nx, ny, nz); if (f <= 0) continue; let col = c;
      if (where === 'badge') { const u = (x - M.cx) / R, v = (y - M.yE) / R;
        f *= how === 'star' ? 1 - smooth(-.06, .06, sdStar5(u, v, 1, .5)) : how === 'heart' ? 1 - smooth(-.06, .06, sdHeart(u / 1.7, v / 1.7 + .05) * 1.7) : 1 - smooth(.85, 1, Math.hypot(u, v)); }
      else if (where === 'buttons') { let d = 9; for (let q = 0; q < 3; q++) d = Math.min(d, Math.hypot(x - M.cx, y - (M.yB + M.Ht * (.3 + q * .22)))); f *= 1 - smooth(.022, .036, d); }
      else if (how === 'stripes') { if (smooth(-.2, .2, Math.sin((y - M.minY) / .15 * Math.PI * 2)) > .5) col = c2; }
      else if (how === 'dots') { const s = .15, gx = Math.floor(x / s), gy = Math.floor(y / s), gz = Math.floor(z / s); let dm = 9;
        for (let a = -1; a <= 1; a++) for (let e2 = -1; e2 <= 1; e2++) for (let k = -1; k <= 1; k++) { const cx = gx + a, cy = gy + e2, cz = gz + k;
          const dd = Math.hypot(x - (cx + .3 + hash3(cx, cy, cz) * .4) * s, y - (cy + .3 + hash3(cy, cz, cx) * .4) * s, z - (cz + .3 + hash3(cz, cx, cy) * .4) * s); if (dd < dm) dm = dd; }
        if (dm < .046) col = c2; }
      else if (how === 'sparkle') { if (hash3(Math.round(x * 90), Math.round(y * 90), Math.round(z * 90)) > .8) col = c2; }
      if (f <= 0) continue; if (f > 1) f = 1;
      r += (col.r - r) * f; g += (col.g - g) * f; b += (col.b - b) * f;
    }
    out[i * 3] = r; out[i * 3 + 1] = g; out[i * 3 + 2] = b;
  }
  return out;
}

// ---------- the clothes she can choose (pictures only): [id, where it is worn, picture, paint steps or a shape] ----------
// top: tops and dresses (painted) · skirt: a real skirt or tutu shape round her middle · feet: shoes, boots and socks (painted)
export const CLOTHES = [
  ['tshirt', 'top', '👕', [['top', '#5aa8ff'], ['collar', '#ffffff'], ['badge', '#ffd23f', 'star']]],
  ['sailor', 'top', '🎽', [['top', '#ffffff', 'stripes', '#2f6fd0'], ['collar', '#2f6fd0']]],
  ['dress', 'top', '👗', [['coat', '#ff6fae', 'dots', '#ffffff'], ['belt', '#ffd23f']]],
  ['gown', 'top', '👸', [['coat', '#b58cff', 'sparkle', '#ffffff'], ['belt', '#ffd23f'], ['collar', '#ffffff']]],
  ['sweater', 'top', '🧶', [['top', '#ff6a3c'], ['arms', '#ff6a3c'], ['collar', '#ffd23f'], ['badge', '#ffffff', 'heart']]],
  ['raincoat', 'top', '🧥', [['coat', '#ffd23f'], ['arms', '#ffd23f'], ['buttons', '#2f6fd0']]],
  ['overalls', 'top', '👖', [['top', '#ffd23f'], ['low', '#3d7bd8'], ['legs', '#3d7bd8'], ['belt', '#3d7bd8'], ['buttons', '#ffffff']]],
  ['swimsuit', 'top', '🩱', [['top', '#3fcf9e', 'stripes', '#fff3a6'], ['low', '#3fcf9e']]],
  ['pajamas', 'top', '🌙', [['top', '#8fa8ff', 'dots', '#fff3a6'], ['arms', '#8fa8ff'], ['low', '#8fa8ff', 'dots', '#fff3a6'], ['legs', '#8fa8ff'], ['buttons', '#ffffff']]], // (Play Together slice: four more)
  ['hero', 'top', '🦸', [['top', '#e03a4f'], ['low', '#2f6fd0'], ['belt', '#ffd23f'], ['badge', '#ffd23f', 'star']]],
  ['jersey', 'top', '⚽', [['top', '#3fb84a', 'stripes', '#ffffff'], ['collar', '#ffffff'], ['badge', '#ffffff', 'heart']]],
  ['skirt', 'skirt', '🌷', 'skirt'],
  ['tutu', 'skirt', '🩰', 'tutu'],
  ['sneakers', 'feet', '👟', [['feet', '#ff4f6a'], ['sole', '#ffffff'], ['toe', '#ffffff']], 'feet'],
  ['boots', 'feet', '🥾', [['boots', '#a86a32'], ['sole', '#5a3420']], 'feet'],
  ['rainboots', 'feet', '☔', [['boots', '#ffd23f'], ['sole', '#2f6fd0']], 'feet'],
  ['slippers', 'feet', '🐾', [['feet', '#ff9fd2'], ['toe', '#ffffff']], 'feet'],
  ['socks', 'feet', '🧦', [['boots', '#ffffff', 'stripes', '#ff4f6a']], 'feet'],
  ['sandals', 'feet', '🩴', [['sole', '#a86a32'], ['toe', '#ffd23f']], 'feet'],
  ['glitter', 'feet', '🪩', [['feet', '#b58cff', 'sparkle', '#ffffff'], ['sole', '#ffd23f']], 'feet'], // (fourth slice: two more shoes)
  ['candy', 'feet', '🍭', [['boots', '#ff6fae', 'stripes', '#ffffff'], ['sole', '#ff4f6a']], 'feet'],
  ['lavaboots', 'feet', '🌋', [['boots', '#ff5a1f', 'dots', '#ffd23f'], ['sole', '#3a2a30']], 'feet'], // (dress-up surprises: found in Volcano Island's gift box)
];
export const CLOTHES_SLOTS = ['top', 'skirt', 'feet'];
export const clothesItem = id => CLOTHES.find(q => q[0] === id) || null;
// what a friend can wear: feet things need feet or legs (a jelly or a cloud has none); everything else fits everyone
export const clothesFit = (has, id) => { const it = clothesItem(id); return !!it && (it[4] !== 'feet' || !!(has && (has.feet || has.legs))); };
// a saved choice checked and cleaned (old saves have none: no clothes)
export function cleanClothes(o) { if (!o || typeof o !== 'object') return null; const c = {}; for (const s of CLOTHES_SLOTS) { const it = clothesItem(o[s]); if (it && it[1] === s) c[s] = it[0]; } return Object.keys(c).length ? c : null; }
// where her face and neck are, from the dress-up fitting table (accessories.js FIT): nothing is ever painted on her face.
// headBone only when the head is a bone of its own above a neck (a round moon or a jelly is "all head": no head bone then)
export const limOf = fit => ({ faceY: fit && fit.face ? fit.face.p[1] : undefined, faceS: fit && fit.face ? fit.face.s || 1 : 1, neckY: fit && fit.neck ? fit.neck.p[1] : null, headBone: fit && fit.neck && fit.face && fit.face.b !== fit.neck.b ? fit.face.b : null });
// her painted clothes, ready for the body (dress-patterns.js patternedGeometry): null when she wears none
export function clothesLook(fit, clothes) {
  const progs = []; let key = ''; for (const s of ['top', 'feet']) { const it = clothes && clothesItem(clothes[s]); if (it && it[1] === s && Array.isArray(it[3])) { progs.push(it[3]); key += it[0] + '.'; } }
  return progs.length ? { key, lim: limOf(fit), programs: progs } : null;
}
