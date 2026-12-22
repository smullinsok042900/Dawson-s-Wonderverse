// (dress-up expansion, second slice) A little kit for checking and drawing the dress-up things WITHOUT a browser:
//  - loadDress(): the game's real character, sculpting, pattern, clothes and accessory code, bundled for node (only the
//    scene-side helpers that need a graphics chip or the whole game are replaced by small stand-ins);
//  - raster(): a tiny software renderer (triangles with painted colours, soft light from above, a depth buffer), enough to
//    make the shelf pictures  and to look at how clothes sit on a friend.
// Used by the dress-up tests (tests/dress-*.test.mjs). Never part of the game itself.
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// a stand-in for the page: canvases that accept any drawing call (the eye and wing textures are made but never shown)
export function fakePage() {
  if (globalThis.document) return;
  const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'createImageData' || k === 'getImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : () => new Proxy({}, { get: () => () => { } })), set: (t, k, v) => { t[k] = v; return true; } });
  globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: ctx, toDataURL: () => '' }), createElementNS: () => ({ style: {}, getContext: ctx }) };
}

export async function loadDress() {
  fakePage();
  const temp = await mkdtemp(join(tmpdir(), 'dress-kit-'));
  try {
    await build({ stdin: { contents: `export * as THREE from 'three'; export { buildCharacter, animateCharacter, pipSpec, zuzuSpec, jellySpec, sproutSpec, FRIENDS, spring } from './src/characters.js'; import './src/new-friends.js'; import './src/new-friends-2.js';
export { CREATURES } from './src/creatures.js'; export { sculptCore, makeSkeleton, attach } from './src/sculpt.js'; export * from './src/dress-patterns.js'; export * as ACC from './src/accessories.js'; export * as CL from './src/dress-clothes.js';`, resolveDir: ROOT, loader: 'js' },
      bundle: true, platform: 'node', format: 'esm', outfile: join(temp, 'b.mjs'), logLevel: 'silent',
      plugins: [{ name: 'stub', setup(b) {
        b.onResolve({ filter: /(^|\/)(nature|fur|creatures|jupiter-world)\.js$/ }, a => ({ path: a.path.replace(/^.*\//, ''), namespace: 'stub' }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, a => ({ resolveDir: ROOT, loader: 'js', contents: a.path.includes('nature') ? 'export const plushNormal=()=>null, microNormal=()=>null;' : a.path.includes('fur') ? 'export const addFur=()=>[];'
          : a.path.includes('creatures') ? `export const CREATURES={ pip: { body: '#f2c2ff' }, zuzu: { body: '#ffd84a' }, jelly: { body: '#7ef0c8' }, sprout: { body: '#a3e88f' } };`
            : `import * as THREE from 'three'; let m; export const glass = () => m || (m = new THREE.MeshBasicMaterial({ transparent: true, opacity: .2 }));` }));
      } }] });
    return await import(pathToFileURL(join(temp, 'b.mjs')));
  } finally { await rm(temp, { recursive: true, force: true }); }
}

// ---------- the software renderer ----------
// meshes: [{ position, normal, color (linear rgb), index, matrix (optional, 16 numbers column-major) }]
// view: [x, y, z] the side it is seen from; size: pixels; box (optional): [minX, minY, minZ, maxX, maxY, maxZ] to frame
// returns { data: RGBA bytes (sRGB, straight alpha), size }
export function raster(meshes, { view = [.4, .4, 1], size = 128, ss = 3, box = null, pad = 1.08 } = {}) {
  const S = size * ss, col = new Float32Array(S * S * 4), depth = new Float32Array(S * S).fill(-1e9);
  const vl = Math.hypot(...view), f = view.map(v => v / vl); // (toward the viewer)
  let rx = [f[2], 0, -f[0]]; const rl = Math.hypot(...rx) || 1; rx = rx.map(v => v / rl);
  const up = [f[1] * rx[2] - f[2] * rx[1], f[2] * rx[0] - f[0] * rx[2], f[0] * rx[1] - f[1] * rx[0]];
  const tf = (m, x, y, z) => m ? [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]] : [x, y, z];
  const tn = (m, x, y, z) => { if (!m) return [x, y, z]; const v = [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z], l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  // project every vertex
  const P = meshes.map(me => { const n = me.position.length / 3, out = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const [x, y, z] = tf(me.matrix, me.position[i * 3], me.position[i * 3 + 1], me.position[i * 3 + 2]);
      out[i * 3] = x * rx[0] + y * rx[1] + z * rx[2]; out[i * 3 + 1] = x * up[0] + y * up[1] + z * up[2]; out[i * 3 + 2] = x * f[0] + y * f[1] + z * f[2];
      const [a, b, c] = tn(me.matrix, me.normal[i * 3], me.normal[i * 3 + 1], me.normal[i * 3 + 2]); nor[i * 3] = a; nor[i * 3 + 1] = b; nor[i * 3 + 2] = c; }
    return { out, nor }; });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  if (box) { for (let q = 0; q < 8; q++) { const x = box[q & 1 ? 3 : 0], y = box[q & 2 ? 4 : 1], z = box[q & 4 ? 5 : 2], u = x * rx[0] + y * rx[1] + z * rx[2], v = x * up[0] + y * up[1] + z * up[2]; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } }
  else for (const { out } of P) for (let i = 0; i < out.length; i += 3) { x0 = Math.min(x0, out[i]); x1 = Math.max(x1, out[i]); y0 = Math.min(y0, out[i + 1]); y1 = Math.max(y1, out[i + 1]); }
  const span = Math.max(x1 - x0, y1 - y0) * pad || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, k = S / span;
  const L = (() => { const v = [.35, .75, .6], l = Math.hypot(...v); return v.map(q => q / l); })();
  const shade = (nx, ny, nz) => .5 + .22 * ny + .62 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) + .12 * Math.max(0, -nx * L[0] + ny * .3 - nz * L[2]);
  const order = meshes.map((me, mi) => mi).sort((a, b) => ((meshes[a].alpha ?? 1) < 1) - ((meshes[b].alpha ?? 1) < 1)); // (solid things first; see-through things over them)
  order.forEach(mi => { const me = meshes[mi], { out, nor } = P[mi], ix = me.index, nt = (ix ? ix.length : out.length / 3) / 3;
    for (let t = 0; t < nt; t++) { const a = ix ? ix[t * 3] : t * 3, b = ix ? ix[t * 3 + 1] : t * 3 + 1, c = ix ? ix[t * 3 + 2] : t * 3 + 2;
      const ax = (out[a * 3] - mx) * k + S / 2, ay = S / 2 - (out[a * 3 + 1] - my) * k, bx = (out[b * 3] - mx) * k + S / 2, by = S / 2 - (out[b * 3 + 1] - my) * k, cx = (out[c * 3] - mx) * k + S / 2, cy = S / 2 - (out[c * 3 + 1] - my) * k;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(area) < 1e-9) continue;
      const u0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), u1 = Math.min(S - 1, Math.ceil(Math.max(ax, bx, cx))), v0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), v1 = Math.min(S - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let py = v0; py <= v1; py++) for (let px = u0; px <= u1; px++) { const qx = px + .5, qy = py + .5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area, w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * out[a * 3 + 2] + w1 * out[b * 3 + 2] + w2 * out[c * 3 + 2], o = py * S + px; if (z <= depth[o]) continue; if ((me.alpha ?? 1) >= 1) depth[o] = z;
        let nx = w0 * nor[a * 3] + w1 * nor[b * 3] + w2 * nor[c * 3], ny = w0 * nor[a * 3 + 1] + w1 * nor[b * 3 + 1] + w2 * nor[c * 3 + 1], nz = w0 * nor[a * 3 + 2] + w1 * nor[b * 3 + 2] + w2 * nor[c * 3 + 2]; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        if (nx * f[0] + ny * f[1] + nz * f[2] < 0) { nx = -nx; ny = -ny; nz = -nz; } // (seen from behind: lit as the side that shows)
        const sh = shade(nx, ny, nz), C = me.color, al = me.alpha ?? 1;
        const r = (w0 * C[a * 3] + w1 * C[b * 3] + w2 * C[c * 3]) * sh, g = (w0 * C[a * 3 + 1] + w1 * C[b * 3 + 1] + w2 * C[c * 3 + 1]) * sh, bl = (w0 * C[a * 3 + 2] + w1 * C[b * 3 + 2] + w2 * C[c * 3 + 2]) * sh;
        col[o * 4] = r * al + col[o * 4] * (1 - al) * (col[o * 4 + 3] > 0 ? 1 : 0); col[o * 4 + 1] = g * al + col[o * 4 + 1] * (1 - al) * (col[o * 4 + 3] > 0 ? 1 : 0); col[o * 4 + 2] = bl * al + col[o * 4 + 2] * (1 - al) * (col[o * 4 + 3] > 0 ? 1 : 0); col[o * 4 + 3] = Math.max(col[o * 4 + 3], al); } } });
  // down to size (a box filter), linear -> sRGB
  const data = Buffer.alloc(size * size * 4), enc = v => { v = Math.min(1, Math.max(0, v)); return Math.round((v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055) * 255); };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let r = 0, g = 0, b = 0, a = 0;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const o = ((y * ss + j) * S + x * ss + i) * 4, al = col[o + 3]; r += col[o] * al; g += col[o + 1] * al; b += col[o + 2] * al; a += al; }
    const o = (y * size + x) * 4; if (a > 0) { data[o] = enc(r / a); data[o + 1] = enc(g / a); data[o + 2] = enc(b / a); } data[o + 3] = Math.round(a / (ss * ss) * 255); }
  return { data, size };
}

// every drawn mesh under an object (at rest), as plain arrays for raster(): painted colours, or the material's colour
export function meshesOf(root, THREE) {
  root.updateMatrixWorld(true); const out = [];
  root.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis) return;
    const g = o.geometry, n = g.attributes.position.count, mat = Array.isArray(o.material) ? o.material[0] : o.material; let color;
    if (g.attributes.color && mat && mat.vertexColors) color = g.attributes.color.array; else { const c = (mat && mat.color) || new THREE.Color('#ffffff'); color = new Float32Array(n * 3); for (let i = 0; i < n; i++) { color[i * 3] = c.r; color[i * 3 + 1] = c.g; color[i * 3 + 2] = c.b; } }
    let normal = g.attributes.normal && g.attributes.normal.array; if (!normal) { const c = g.clone(); c.computeVertexNormals(); normal = c.attributes.normal.array; }
    if (o.isInstancedMesh) { const m = new THREE.Matrix4(), ic = new THREE.Color(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); let col2 = color; if (o.instanceColor) { o.getColorAt(i, ic); col2 = new Float32Array(n * 3); for (let q = 0; q < n; q++) { col2[q * 3] = ic.r; col2[q * 3 + 1] = ic.g; col2[q * 3 + 2] = ic.b; } } out.push({ position: g.attributes.position.array, normal, color: col2, index: g.index && g.index.array, matrix: m.elements.slice() }); } return; }
    out.push({ position: g.attributes.position.array, normal, color, index: g.index && g.index.array, matrix: o.matrixWorld.elements.slice(), alpha: mat && mat.transparent ? Math.max(.25, mat.opacity ?? 1) : 1 }); });
  return out;
}
