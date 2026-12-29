// ===================================================================
// dress-patterns.js (dress-up expansion): PATTERNS on her own character's colour, and a SECOND COLOUR.
//
// A pattern is painted straight into the vertex colours of her sculpted body (the colours the body already has: belly,
// cheeks, paw pads...). So it costs NOTHING to draw: the same mesh, the same material, the same shader, no textures, no
// extra draw call. Only the parts that are her chosen body colour are patterned (her belly, cheeks and nose stay as they
// are). Patterns: spots, stripes, stars, hearts, sparkles, rainbow, a fade into the second colour, and the second colour on
// her ears / antennae / tail (tips) or on her hands and feet (paws).
// Pure code on plain arrays (no scene, no canvas), so it is checked without a browser (tests/dress-patterns.test.mjs).
// ===================================================================
import * as THREE from 'three';
import { ON_SIMPLIFIED } from './sculpt.js';
import { paintClothes } from './dress-clothes.js'; // (second slice: her clothes are painted over the pattern, into the same colours)

// [id, needs the second colour]
export const PATTERNS = [['spots', true], ['stripes', true], ['stars', true], ['hearts', true], ['sparkles', true], ['rainbow', false], ['fade', true], ['tips', true], ['paws', true], ['zigzag', true], ['checks', true], ['flowers', true], ['moons', true]]; // (fourth slice: four more)
export const PATTERN_IDS = PATTERNS.map(p => p[0]);
export const isPattern = id => PATTERN_IDS.includes(id);
const HEX = /^#[0-9a-f]{6}$/i;
// a saved pattern choice ({ p, c }) checked and cleaned: anything unknown is dropped (old saves have none: plain colour)
export function cleanPattern(o) { if (!o || typeof o !== 'object' || !isPattern(o.p)) return null; return { p: o.p, c: typeof o.c === 'string' && HEX.test(o.c) ? o.c.toLowerCase() : '#ffffff' }; }

const TIP_BONE = /^(ear|ant|tail|tuft|crest|curl|sprout|drop|top)/i, PAW_BONE = /^(foot|leg|hand|arm)/i;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fract = x => x - Math.floor(x);
const hash3 = (x, y, z) => fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
// a five-pointed star (signed distance, 2D; negative inside), r = point radius, rf = how deep the notches are
export function sdStar5(px, py, r, rf) {
  const k1x = .809016994375, k1y = -.587785252292, k2x = -k1x, k2y = k1y;
  px = Math.abs(px); let d = 2 * Math.max(k1x * px + k1y * py, 0); px -= d * k1x; py -= d * k1y;
  d = 2 * Math.max(k2x * px + k2y * py, 0); px -= d * k2x; py -= d * k2y; px = Math.abs(px); py -= r;
  const bax = rf * -k1y, bay = rf * k1x - 1, h = clamp((px * bax + py * bay) / (bax * bax + bay * bay), 0, r);
  return Math.hypot(px - bax * h, py - bay * h) * Math.sign(py * bax - px * bay);
}
// a heart (signed distance, 2D; about 1 wide and 1 tall around its middle)
export function sdHeart(px, py) {
  px = Math.abs(px); py += .5;
  if (py + px > 1) return Math.hypot(px - .25, py - .75) - Math.SQRT2 / 4;
  const m = .5 * Math.max(px + py, 0);
  return Math.sqrt(Math.min(px * px + (py - 1) ** 2, (px - m) ** 2 + (py - m) ** 2)) * Math.sign(px - py);
}
// a little picture on the surface, repeated: the side the surface faces chooses the flat view (front, side or top)
function motif(x, y, z, nx, ny, nz, cell, inside) {
  const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
  let u, v, w; if (az >= ax && az >= ay) { u = x; v = y; w = nz > 0 ? 1 : 2; } else if (ax >= ay) { u = z; v = y; w = nx > 0 ? 3 : 4; } else { u = x; v = z; w = ny > 0 ? 5 : 6; }
  const row = Math.floor(v / cell), shift = (row & 1) * .5, col = Math.floor(u / cell + shift);
  const cu = (col + .5 - shift) * cell + (hash3(col, row, w) - .5) * cell * .25, cv = (row + .5) * cell + (hash3(row, col, w + 9) - .5) * cell * .25;
  return inside((u - cu) / cell, (v - cv) / cell);
}

// paint the pattern: out = the new colours (Float32Array, linear RGB like the body's), from the body's own colours.
// geo: { position, normal, color, skinIndex, skinWeight } as flat arrays; boneNames: in skeleton order; body, col2: '#hex'
export function paintPattern(out, geo, boneNames, body, pat, col2) {
  const { position: P, normal: N, color: C } = geo, n = C.length / 3; out.set(C);
  if (!isPattern(pat)) return out;
  const b = new THREE.Color(body), c2 = new THREE.Color(HEX.test(col2 || '') ? col2 : '#ffffff'), tmp = new THREE.Color();
  // how much each vertex is "her body colour" (compared in a gamma-like space, so dark and light colours are judged alike)
  const bs = [Math.sqrt(b.r), Math.sqrt(b.g), Math.sqrt(b.b)];
  let minY = 1e9, maxY = -1e9; for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  const H = Math.max(.01, maxY - minY);
  const boneW = re => { if (!geo.skinIndex) return null; const ok = boneNames.map(nm => re.test(nm || '')); return i => { let w = 0; for (let k = 0; k < 4; k++) if (ok[geo.skinIndex[i * 4 + k]]) w += geo.skinWeight[i * 4 + k]; return w; }; };
  const tipW = pat === 'tips' ? boneW(TIP_BONE) : null, pawW = pat === 'paws' ? boneW(PAW_BONE) : null;
  for (let i = 0; i < n; i++) {
    const r = C[i * 3], g = C[i * 3 + 1], bl = C[i * 3 + 2];
    const d = Math.hypot(Math.sqrt(r) - bs[0], Math.sqrt(g) - bs[1], Math.sqrt(bl) - bs[2]), m = 1 - smooth(.07, .2, d);
    if (m <= 0) continue;
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    let f = 0, col = c2;
    switch (pat) {
      case 'spots': { // round spots in a jittered 3D grid
        const s = .17, gx = Math.floor(x / s), gy = Math.floor(y / s), gz = Math.floor(z / s); let dm = 9;
        for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) for (let k = -1; k <= 1; k++) { const cx = gx + a, cy = gy + e, cz = gz + k;
          const px = (cx + .25 + hash3(cx, cy, cz) * .5) * s, py = (cy + .25 + hash3(cy, cz, cx) * .5) * s, pz = (cz + .25 + hash3(cz, cx, cy) * .5) * s;
          const dd = Math.hypot(x - px, y - py, z - pz); if (dd < dm) dm = dd; }
        f = 1 - smooth(.045, .062, dm); break; }
      case 'stripes': f = smooth(.15, .45, Math.sin((y - minY) / .16 * Math.PI * 2)); break; // round-the-body bands
      case 'stars': f = motif(x, y, z, nx, ny, nz, .3, (u, v) => 1 - smooth(-.015, .02, sdStar5(u, v + .03, .4, .45))); break;
      case 'hearts': f = motif(x, y, z, nx, ny, nz, .3, (u, v) => 1 - smooth(-.015, .02, sdHeart(u / .66, v / .66 + .05) * .66)); break;
      case 'sparkles': { const h = hash3(Math.round(x * 90), Math.round(y * 90), Math.round(z * 90)); f = h > .9 ? 1 : h > .84 ? .55 : 0; break; } // bright little speckles
      case 'rainbow': tmp.setHSL(fract((y - minY) / H * .85 + .95), .85, .62); col = tmp; f = .85; break;
      case 'fade': f = smooth(.15, .85, 1 - (y - minY) / H) * .95; break; // her colour at the top, the second colour lower down
      case 'tips': f = smooth(.35, .7, tipW ? tipW(i) : 0); break;
      case 'paws': f = smooth(.35, .7, pawW ? pawW(i) : 0); break;
      // (fourth slice) zigzag bands round the body; a checkerboard; little five-petal flowers; little crescent moons
      case 'zigzag': { const a = Math.atan2(x, z) / (Math.PI * 2) * 10, zz = Math.abs(fract(a) - .5) * .12; f = smooth(.15, .45, Math.sin((y - minY + zz) / .17 * Math.PI * 2)); break; }
      case 'checks': { const s = .2, ax = Math.abs(nx), az = Math.abs(nz), u = az >= ax ? x : z; f = (Math.floor(u / s) + Math.floor((y - minY) / s)) & 1 ? .9 : 0; break; } // (squares seen from the front and the sides)
      case 'flowers': f = motif(x, y, z, nx, ny, nz, .3, (u, v) => { const r = Math.hypot(u, v), t = Math.atan2(v, u); return 1 - smooth(-.02, .02, r - (.22 + .17 * Math.abs(Math.cos(t * 2.5)))); }); break;
      case 'moons': f = motif(x, y, z, nx, ny, nz, .3, (u, v) => (1 - smooth(-.02, .02, Math.hypot(u, v) - .4)) * smooth(-.02, .02, Math.hypot(u - .2, v - .12) - .3)); break;
    }
    f *= m; if (f <= 0) continue;
    out[i * 3] = r + (col.r - r) * f; out[i * 3 + 1] = g + (col.g - g) * f; out[i * 3 + 2] = bl + (col.b - bl) * f;
  }
  return out;
}

// the patterned body for a sculpted geometry: a geometry that SHARES every attribute of the body (shape, skin, fur, index)
// and only has its own colours. One per body shape (kept, like the bodies themselves: never freed with one creature, so
// nothing shared is ever thrown away from under another model). Changing the pattern rewrites the colours in place.
// (Play Together) `owner`: whose look it is. Hers is '' (the default); a friend in the room has one of their own ('f0',
//  'f1'...: a few at most, reused as friends come and go), so a friend of the same shape and colour in another look never
//  repaints hers.
const patCache = new Map(), paintMore = paintClothes;
ON_SIMPLIFIED.push(base => { const m = patCache.get(base); if (m) for (const g of m.values()) if (g.index !== base.index) g.setIndex(base.index); });
// clothes (optional): { key, lim, programs } from accessories.js clothesLook(): painted over the pattern, into the same colours
export function patternedGeometry(base, boneNames, body, pat, col2, clothes, owner = '') {
  const cl = clothes && clothes.programs && clothes.programs.length ? clothes : null;
  if (!base || (!isPattern(pat) && !cl)) return base;
  let m = patCache.get(base); if (!m) patCache.set(base, m = new Map());
  let g = m.get(owner);
  if (!g) { g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(base.attributes)) if (k !== 'color') g.setAttribute(k, a);
    const ca = base.attributes.color; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ca.array.length), 3)); g.userData.shared = true; g.userData.patKey = ''; m.set(owner, g); }
  if (g.index !== base.index) g.setIndex(base.index); // (the body's triangles are simplified a moment after start: follow them)
  if (base.boundingSphere) g.boundingSphere = base.boundingSphere; else g.computeBoundingSphere();
  const key = (isPattern(pat) ? pat + '|' + col2 + '|' + body : '') + (cl ? '~' + cl.key : '');
  if (g.userData.patKey !== key) { const a = base.attributes, arrays = { position: a.position.array, normal: a.normal.array, color: a.color.array, skinIndex: a.skinIndex && a.skinIndex.array, skinWeight: a.skinWeight && a.skinWeight.array };
    paintPattern(g.attributes.color.array, arrays, boneNames, body, pat, col2);
    if (cl) paintMore(g.attributes.color.array, arrays, boneNames, cl.lim, cl.programs);
    g.attributes.color.needsUpdate = true; g.userData.patKey = key; }
  return g;
}
