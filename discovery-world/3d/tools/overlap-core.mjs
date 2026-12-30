// OVERLAP DETECTOR, the part that does the geometry (no browser, no WebGL, no Three.js import: it reads plain arrays).
//
// Why it exists: the older checks (src/scene-audit.js, tools/audit-world.cjs) compare whole meshes by their boxes and skip
// anything wider than 5 m, moving, skinned or instanced. Almost all scenery is MERGED into big meshes (makeBatch, slices,
// mergeGeometries), so a tree standing inside a wall was never seen: both were "one mesh, wider than 5 m".
//
// What this does instead:
//   1. PIECES: every drawn mesh is split back into the separate shapes it was merged from (triangles that share
//      corners belong together), each with its real triangles in world space.
//   2. ASSEMBLIES: shapes that were added one after the other and touch are one built thing (a trunk and its leaves,
//      a table and the cup on it). Contact inside one assembly is intended and is not reported.
//   3. TRUE SHAPE: two pieces of different assemblies are compared by their real volumes (a grid of sample points that
//      are inside BOTH closed shapes), not by their boxes. A post standing in the ground, a hat on a head or a cup on a
//      table share almost no volume and are not reported.
//   4. REPEATS: the same two shapes meeting in the same way three times or more is a design (a row of towers with roofs),
//      and is listed once as a "pattern" at the bottom.
// Everything it reports is a candidate to look at in a picture (tools/overlap-audit.mjs draws one for each).
//
// Used by tools/overlap-audit.mjs (planets, islands and dimensions, in node) and tools/overlap-tour.cjs (Earth, in the page).

const Q = 2e3; // corners closer than half a millimetre are the same corner

/** Split a geometry into its separate shapes. Cached on the geometry object. */
export function shapesOf(geo) {
  if (geo.__ovShapes) return geo.__ovShapes;
  const P = geo.attributes && geo.attributes.position; if (!P || P.count < 3 || P.count > 600000) return (geo.__ovShapes = []);
  const n = P.count, weld = new Int32Array(n), seen = new Map(), xyz = [];
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.round(x * Q) + ',' + Math.round(y * Q) + ',' + Math.round(z * Q);
    let id = seen.get(k); if (id === undefined) { id = xyz.length / 3; seen.set(k, id); xyz.push(x, y, z); } weld[i] = id;
  }
  const nv = xyz.length / 3, par = new Int32Array(nv); for (let i = 0; i < nv; i++) par[i] = i;
  const find = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const idx = geo.index ? geo.index.array : null, nt = Math.floor((idx ? idx.length : n) / 3), tri = new Int32Array(nt * 3); let m = 0;
  for (let t = 0; t < nt; t++) {
    const a = weld[idx ? idx[t * 3] : t * 3], b = weld[idx ? idx[t * 3 + 1] : t * 3 + 1], c = weld[idx ? idx[t * 3 + 2] : t * 3 + 2];
    if (a === b || b === c || a === c) continue;
    tri[m++] = a; tri[m++] = b; tri[m++] = c; const ra = find(a), rb = find(b), rc = find(c); par[rb] = ra; par[find(rc)] = ra;
  }
  const groups = new Map();
  for (let t = 0; t < m; t += 3) { const r = find(tri[t]); let g = groups.get(r); if (!g) groups.set(r, g = { tris: [], order: groups.size }); g.tris.push(tri[t], tri[t + 1], tri[t + 2]); }
  const col = geo.attributes.color || null, first = new Int32Array(nv).fill(-1); for (let i = n - 1; i >= 0; i--) first[weld[i]] = i;
  const out = [];
  for (const g of groups.values()) {
    const map = new Map(), V = [], T = new Uint32Array(g.tris.length), edges = new Map(); let cr = 0, cg = 0, cb = 0;
    for (let i = 0; i < g.tris.length; i++) { const v = g.tris[i]; let id = map.get(v); if (id === undefined) { id = V.length / 3; map.set(v, id); V.push(xyz[v * 3], xyz[v * 3 + 1], xyz[v * 3 + 2]); if (col) { const s = first[v]; cr += col.getX(s); cg += col.getY(s); cb += col.getZ(s); } } T[i] = id; }
    for (let i = 0; i < T.length; i += 3) for (let e = 0; e < 3; e++) { const a = T[i + e], b = T[i + (e + 1) % 3], k = a < b ? a * 1e6 + b : b * 1e6 + a; edges.set(k, (edges.get(k) || 0) + 1); }
    let open = 0; for (const c of edges.values()) if (c !== 2) open++;
    const nV = V.length / 3;
    out.push({ V: new Float32Array(V), T, closed: open === 0, openEdges: open, order: g.order, vcol: col ? [cr / nV, cg / nV, cb / nV] : null });
  }
  return (geo.__ovShapes = out);
}

const hex = c => '#' + [c[0], c[1], c[2]].map(v => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, v)) * 255))).toString(16).padStart(2, '0')).join(''); // (roughly: linear -> what you see)

function mul(a, b) { // column-major 4x4: a * b
  const o = new Float64Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}

function makePiece(sh, e, info) {
  const n = sh.V.length / 3, V = new Float32Array(sh.V.length); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
  for (let i = 0; i < n; i++) { const x = sh.V[i * 3], y = sh.V[i * 3 + 1], z = sh.V[i * 3 + 2], X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
    V[i * 3] = X; V[i * 3 + 1] = Y; V[i * 3 + 2] = Z; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z; }
  if (!(x1 >= x0) || !Number.isFinite(x0 + x1 + y0 + y1 + z0 + z1)) return null;
  let vol = 0; const T = sh.T;
  for (let i = 0; i < T.length; i += 3) { const a = T[i] * 3, b = T[i + 1] * 3, c = T[i + 2] * 3; vol += V[a] * (V[b + 1] * V[c + 2] - V[b + 2] * V[c + 1]) - V[a + 1] * (V[b] * V[c + 2] - V[b + 2] * V[c]) + V[a + 2] * (V[b] * V[c + 1] - V[b + 1] * V[c]); }
  return { V, T, box: [x0, y0, z0, x1, y1, z1], vol: Math.abs(vol) / 6, closed: sh.closed, order: sh.order, ...info };
}

/**
 * Collect the pieces of everything drawn under `root`.
 * opts.minSize: ignore shapes smaller than this in every direction (grass, petals, eyes); default .22 m
 * opts.skip(o): return true to leave an object and its children out
 */
/** Remember where everything is, to find out later what moved (userData.dynamic cannot tell: whole planets carry it). */
export function snapshot(root, into = new Map()) {
  root.updateMatrixWorld(true);
  root.traverse(o => { const e = o.matrixWorld.elements; let k = o.visible ? 1 : 0; for (let i = 0; i < 16; i++) k = (k * 31 + Math.round(e[i] * 1e3)) % 2147483647;
    const g = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (g) k = (k * 31 + (g.version || 0)) % 2147483647;
    const was = into.get(o); if (was === undefined) into.set(o, { k, moved: false }); else if (was.k !== k) { was.moved = true; was.k = k; } });
  return into;
}

export function collect(root, opts = {}) {
  const minSize = opts.minSize ?? .22, pieces = [], stats = { meshes: 0, shapes: 0, open: 0, small: 0, seeThrough: 0, moving: 0, skinned: 0, crowds: 0 };
  let meshNo = 0;
  const walk = (o, vis, dyn, path) => {
    if (!o || (opts.skip && opts.skip(o))) return;
    vis = vis && o.visible !== false; if (!vis) return;
    const U = o.userData || {}; dyn = dyn || (opts.moving ? opts.moving(o) : !!U.dynamic) || !!U.creature || !!U.pet || !!U.friend;
    const name = o.name || '';
    const here = name ? path + '/' + name : path;
    if (o.isMesh && o.geometry && (!o.layers || (o.layers.mask & 1))) {
      const mat = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!mat || mat.visible === false) { /* not drawn */ }
      else if (o.isSkinnedMesh) stats.skinned++;
      else if (mat.transparent || mat.depthWrite === false || (mat.opacity ?? 1) < .99) stats.seeThrough++;
      else if (dyn) stats.moving++;
      else if (o.isInstancedMesh && o.count > (opts.maxCrowd ?? 1500)) stats.crowds++;
      else {
        stats.meshes++; const shapes = shapesOf(o.geometry), mesh = meshNo++, W = o.matrixWorld.elements;
        const base = mat.color ? [mat.color.r, mat.color.g, mat.color.b] : [1, 1, 1];
        const emit = (e, inst) => {
          for (let s = 0; s < shapes.length; s++) { const sh = shapes[s]; stats.shapes++;
            const c = sh.vcol && mat.vertexColors ? sh.vcol : base; // (its painted colour; a place's light tints the shared material, which must not rename a piece)
            const p = makePiece(sh, e, { mesh, inst, shape: s, shapesInMesh: shapes.length, col: hex(c), path: here, obj: o });
            if (!p) continue; const b = p.box;
            if (Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) < minSize) { stats.small++; continue; }
            if (!p.closed) stats.open++;
            pieces.push(p); }
        };
        if (o.isInstancedMesh) { const im = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) emit(mul(W, im.subarray(i * 16, i * 16 + 16)), i); }
        else emit(W, -1);
      }
    }
    const ch = o.children; if (ch) for (let i = 0; i < ch.length; i++) walk(ch[i], vis, dyn, here);
  };
  if (root.updateMatrixWorld) root.updateMatrixWorld(true);
  walk(root, true, false, '');
  pieces.forEach((p, i) => { p.id = i; });
  return { pieces, stats };
}

// ---- is a point inside a closed shape? (count the triangles straight above it) ----
function prep(p) {
  if (p.tb) return; const T = p.T, V = p.V, n = T.length / 3, tb = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const a = T[i * 3] * 3, b = T[i * 3 + 1] * 3, c = T[i * 3 + 2] * 3;
    tb[i * 4] = Math.min(V[a], V[b], V[c]); tb[i * 4 + 1] = Math.max(V[a], V[b], V[c]); tb[i * 4 + 2] = Math.min(V[a + 2], V[b + 2], V[c + 2]); tb[i * 4 + 3] = Math.max(V[a + 2], V[b + 2], V[c + 2]); }
  p.tb = tb;
}
export function inside(p, x, y, z) {
  prep(p); const T = p.T, V = p.V, tb = p.tb, n = T.length / 3; let hits = 0;
  for (let i = 0; i < n; i++) {
    if (x < tb[i * 4] || x > tb[i * 4 + 1] || z < tb[i * 4 + 2] || z > tb[i * 4 + 3]) continue;
    const a = T[i * 3] * 3, b = T[i * 3 + 1] * 3, c = T[i * 3 + 2] * 3, ax = V[a], az = V[a + 2], bx = V[b], bz = V[b + 2], cx = V[c], cz = V[c + 2];
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-12) continue;
    const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v;
    if (u < 0 || v < 0 || w < 0) continue;
    if (u * V[a + 1] + v * V[b + 1] + w * V[c + 1] > y) hits++;
  }
  return (hits & 1) === 1;
}

const boxesMeet = (a, b, e = 0) => a[0] < b[3] + e && b[0] < a[3] + e && a[1] < b[4] + e && b[1] < a[4] + e && a[2] < b[5] + e && b[2] < a[5] + e;
const dims = b => [b[3] - b[0], b[4] - b[1], b[5] - b[2]];
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;

/**
 * Things that were built one after the other and touch are one built thing (a trunk and its leaves, a table and the cup
 * on it), and so is everything inside one small group (a creature, a bench). Sets piece.asm.
 * Pieces come in the order they were built: the scene's own order, and inside a merged mesh the order of merging.
 * Very wide shapes (floors, long walls) are their own thing: standing on the same floor does not join two objects.
 */
export function assemble(pieces, opts = {}) {
  const span = opts.unit ?? 9, wide = opts.big ?? 14; let next = 0;
  const gbox = new Map();
  for (const p of pieces) { let q = p.obj; while (q) { let b = gbox.get(q); if (!b) gbox.set(q, b = p.box.slice()); else { for (let i = 0; i < 3; i++) { if (p.box[i] < b[i]) b[i] = p.box[i]; if (p.box[i + 3] > b[i + 3]) b[i + 3] = p.box[i + 3]; } } q = q.parent; } }
  const isSmall = q => { const b = gbox.get(q); return !!b && Math.max(b[3] - b[0], b[5] - b[2]) <= span; };
  const unitOf = new Map(), groupAsm = new Map();
  const unit = o => { // the largest small GROUP around a mesh (never the mesh itself, never a scenery slice or a whole area)
    let v = unitOf.get(o); if (v !== undefined) return v; v = null;
    for (let q = o.parent; q && q.parent; q = q.parent) { const U = q.userData || {}; if (U.slice || q.isScene) break; if (isSmall(q)) v = q; else break; }
    unitOf.set(o, v); return v; };
  let cur = null, run = [];
  for (const p of pieces) {
    const u = unit(p.obj), d = dims(p.box);
    if (u && groupAsm.has(u)) { p.asm = groupAsm.get(u); if (p.asm === cur) run.push(p); continue; }
    if (Math.max(d[0], d[2]) > wide) p.asm = next++;
    else if (cur !== null && run.some(q => boxesMeet(q.box, p.box, .03))) { p.asm = cur; run.push(p); }
    else { cur = next++; p.asm = cur; run = [p]; }
    if (u) groupAsm.set(u, p.asm);
  }
  return next;
}

/**
 * Compare pieces of different assemblies by their true shapes.
 * Returns candidates sorted worst first: { kind: 'partial' | 'inside' | 'pattern', a, b, shared, depth, at, score, ... }
 */
/** a soft round lump: a ball or a squashed/bumpy ball fills about half of its box (a box fills all of it, a ring or a cone much less) */
const lump = p => { const b = p.box, v = p.vol / ((b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]) || 1); return v > .36 && v < .6 && Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) < 6; };

export function compare(pieces, opts = {}) {
  const grid = opts.grid ?? 7, big = opts.big ?? 14, out = [], counts = { pairs: 0, tested: 0, open: 0, ground: 0 };
  const P = pieces.filter(p => p.closed && p.vol > 1e-5).sort((a, b) => a.box[0] - b.box[0]);
  counts.open = pieces.length - P.length;
  const isGround = p => { const d = dims(p.box); return Math.max(d[0], d[2]) > big; };
  for (let i = 0; i < P.length; i++) { const A = P[i];
    for (let j = i + 1; j < P.length && P[j].box[0] < A.box[3]; j++) { const B = P[j];
      if (A.asm === B.asm || !boxesMeet(A.box, B.box)) continue; counts.pairs++;
      if (Math.max(A.box[3] - A.box[0], B.box[3] - B.box[0], A.box[4] - A.box[1], B.box[4] - B.box[1]) > 200) continue; // (the sky)
      if (opts.same && opts.same(A, B)) continue;
      const I = [Math.max(A.box[0], B.box[0]), Math.max(A.box[1], B.box[1]), Math.max(A.box[2], B.box[2]), Math.min(A.box[3], B.box[3]), Math.min(A.box[4], B.box[4]), Math.min(A.box[5], B.box[5])], d = dims(I);
      if (Math.min(d[0], d[1], d[2]) < .03) continue;
      const gA = isGround(A), gB = isGround(B); if (gA && gB) { counts.ground++; continue; }
      counts.tested++;
      let both = 0, x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, sx = 0, sy = 0, sz = 0;
      const [s, l] = A.T.length <= B.T.length ? [A, B] : [B, A]; // (test the cheaper shape first)
      for (let a = 0; a < grid; a++) for (let b = 0; b < grid; b++) for (let c = 0; c < grid; c++) {
        const x = I[0] + d[0] * (a + .5 + .23 * Math.sin(a * 7 + b * 3 + c)) / grid, y = I[1] + d[1] * (b + .5) / grid, z = I[2] + d[2] * (c + .5 + .23 * Math.cos(a + b * 5 + c * 11)) / grid;
        if (!inside(s, x, y, z) || !inside(l, x, y, z)) continue; both++; sx += x; sy += y; sz += z;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
      }
      if (both < 2) continue;
      const cell = [d[0] / grid, d[1] / grid, d[2] / grid], shared = both * cell[0] * cell[1] * cell[2];
      const depth = Math.min(x1 - x0 + cell[0], y1 - y0 + cell[1], z1 - z0 + cell[2]);
      const [sm, lg] = A.vol <= B.vol ? [A, B] : [B, A], frac = Math.min(1, shared / sm.vol), fracBig = Math.min(1, shared / lg.vol);
      if (depth < .06 || (frac < .04 && depth < .12)) continue; // touching, standing on, resting against
      const ground = gA || gB;
      const kind = frac > .82 ? 'inside' : ground ? 'sunk' : 'partial';
      const dc = [(sm.box[0] + sm.box[3]) / 2 - (lg.box[0] + lg.box[3]) / 2, (sm.box[1] + sm.box[4]) / 2 - (lg.box[1] + lg.box[4]) / 2, (sm.box[2] + sm.box[5]) / 2 - (lg.box[2] + lg.box[5]) / 2];
      const sig = [sm.col, dims(sm.box).map(r1).join('x'), lg.col, ground ? 'ground' : dims(lg.box).map(r1).join('x'), ground ? r1(frac) : dc.map(r1).join(',')].join('|');
      const sig2 = [sm.col, lg.col, ground ? 'ground' : dims(lg.box).map(r1).join('x'), r1(frac), r1(depth)].join('|'); // (the same kind of thing set into the same big thing equally deep)
      // FITTED: a built joint (a cap on a block, a block set flush into a block), not an accident: the two centres are in line
      // on two axes, or on one axis with side faces flush. Standing on the same ground (bottoms level) or in the same row
      // (one centre in line) is NOT a joint: that is exactly how two props end up inside each other.
      let fit = 0, flush = 0; const ds = dims(sm.box);
      for (let k = 0; k < 3; k++) { const tol = Math.max(.025, ds[k] * .02); if (Math.abs(dc[k]) < tol) fit++; else if (k !== 1 && (Math.abs(sm.box[k] - lg.box[k]) < tol || Math.abs(sm.box[k + 3] - lg.box[k + 3]) < tol)) flush = 1; }
      fit += flush;
      out.push({ kind, sm, lg, shared: +shared.toFixed(4), frac: r2(frac), fracBig: r2(fracBig), depth: r2(depth), at: [r2(sx / both), r2(sy / both), r2(sz / both)], sig, sig2, fit, sameColour: sm.col === lg.col, sameMesh: sm.mesh === lg.mesh, samePath: sm.path === lg.path });
    } }
  // the same meeting three times or more is a design
  const seen = new Map(), seen2 = new Map(); for (const c of out) { seen.set(c.sig, (seen.get(c.sig) || 0) + 1); seen2.set(c.sig2, (seen2.get(c.sig2) || 0) + 1); }
  const res = [], pat = new Map(), need = opts.repeat ?? 3;
  for (const c of out) { c.repeats = Math.max(seen.get(c.sig), seen2.get(c.sig2));
    const k = seen.get(c.sig) >= need ? c.sig : seen2.get(c.sig2) >= need ? c.sig2 : c.fit >= 2 ? 'fit' + res.length : null;
    if (k) { if (!pat.has(k)) { pat.set(k, c); c.kind = (c.fit >= 2 && c.repeats < need ? 'fitted:' : 'pattern:') + c.kind; res.push(c); } continue; }
    // a CLUMP: two soft round lumps of about the same size pushed into each other is how every bush, tree top, cloud and rock
    // pile here is made (often in different meshes, so they are not one built thing). Kept in the list, but as a design.
    if (c.kind !== 'sunk' && lump(c.sm) && lump(c.lg) && Math.cbrt(c.lg.vol / c.sm.vol) <= 2.4) c.kind = 'clump:' + c.kind;
    res.push(c); }
  const rank = { partial: 3, sunk: 1, inside: 1 };
  for (const c of res) c.score = +((rank[c.kind] || .1) * Math.cbrt(c.shared) * (c.sameColour ? .5 : 1) * (c.sameMesh ? .6 : c.samePath ? 1 : 1.5) * (c.kind === 'partial' ? .5 + Math.min(c.frac, 1 - c.frac) : 1)).toFixed(3);
  res.sort((a, b) => b.score - a.score);
  return { candidates: res, counts };
}

export const describe = c => ({ kind: c.kind, score: c.score, fit: c.fit, at: c.at, shared: c.shared, frac: c.frac, depth: c.depth, repeats: c.repeats,
  small: { col: c.sm.col, size: dims(c.sm.box).map(r2), box: Array.from(c.sm.box, r2), path: c.sm.path, shape: c.sm.shape + '/' + c.sm.shapesInMesh },
  large: { col: c.lg.col, size: dims(c.lg.box).map(r2), box: Array.from(c.lg.box, r2), path: c.lg.path, shape: c.lg.shape + '/' + c.lg.shapesInMesh } });

// ---- a small software picture of a candidate (no WebGL): the two pieces in colour, their neighbours pale ----
export function picture(pieces, cand, opts = {}) {
  const W = opts.w ?? 320, H = opts.h ?? 240, pad = opts.pad ?? 1.6, A = cand.sm, B = cand.lg;
  const f = [Math.min(A.box[0], Math.max(B.box[0], A.box[0] - 3)), Math.min(A.box[1], Math.max(B.box[1], A.box[1] - 3)), 0, Math.max(A.box[3], Math.min(B.box[3], A.box[3] + 3)), Math.max(A.box[4], Math.min(B.box[4], A.box[4] + 3)), 0];
  const cx = (f[0] + f[3]) / 2, cy = (f[1] + f[4]) / 2, half = Math.max((f[3] - f[0]) / 2 * H / W, (f[4] - f[1]) / 2, .6) * pad, sc = H / 2 / half;
  // the game looks from the front and a little from above: tilt the same way
  const tilt = opts.tilt ?? .28, ct = Math.cos(tilt), st = Math.sin(tilt), yaw = opts.yaw ?? 0, cyw = Math.cos(yaw), syw = Math.sin(yaw);
  const zc = (Math.max(A.box[2], B.box[2]) + Math.min(A.box[5], B.box[5])) / 2;
  const px = new Uint8Array(W * H * 3).fill(238), zb = new Float32Array(W * H).fill(-1e9);
  const L = [.35, .8, .5], shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const view = [cx - half * W / H - 2, cy - half - 2, cx + half * W / H + 2, cy + half + 2];
  const draw = (p, mode) => { const V = p.V, T = p.T, base = rgb(p.col);
    const col = mode === 0 ? base.map(v => v * .35 + 255 * .65 * .8) : base;
    for (let i = 0; i < T.length; i += 3) {
      const q = []; for (let k = 0; k < 3; k++) { const a = T[i + k] * 3; let x = V[a] - cx, y = V[a + 1] - cy, z = V[a + 2] - zc; const x2 = x * cyw + z * syw, z2 = -x * syw + z * cyw; x = x2; z = z2; q.push(x, y * ct - z * st, z * ct + y * st); }
      const ux = q[3] - q[0], uy = q[4] - q[1], uz = q[5] - q[2], vx = q[6] - q[0], vy = q[7] - q[1], vz = q[8] - q[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const k = .45 + .55 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), c = shade(col, k);
      const X = [W / 2 + q[0] * sc, W / 2 + q[3] * sc, W / 2 + q[6] * sc], Y = [H / 2 - q[1] * sc, H / 2 - q[4] * sc, H / 2 - q[7] * sc], Z = [q[2], q[5], q[8]];
      const xa = Math.max(0, Math.floor(Math.min(...X))), xb = Math.min(W - 1, Math.ceil(Math.max(...X))), ya = Math.max(0, Math.floor(Math.min(...Y))), yb = Math.min(H - 1, Math.ceil(Math.max(...Y)));
      const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-9) continue;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const u = ((Y[1] - Y[2]) * (x - X[2]) + (X[2] - X[1]) * (y - Y[2])) / den, v = ((Y[2] - Y[0]) * (x - X[2]) + (X[0] - X[2]) * (y - Y[2])) / den, w = 1 - u - v; if (u < -.01 || v < -.01 || w < -.01) continue;
        const z = u * Z[0] + v * Z[1] + w * Z[2], o = y * W + x; if (z <= zb[o]) continue; zb[o] = z; px[o * 3] = c[0]; px[o * 3 + 1] = c[1]; px[o * 3 + 2] = c[2]; }
    } };
  for (const p of pieces) { if (p === A || p === B) continue; const b = p.box; if (b[3] < view[0] || b[0] > view[2] || b[4] < view[1] || b[1] > view[3]) continue; if (Math.max(b[3] - b[0], b[5] - b[2]) > 40) continue; draw(p, 0); }
  draw(B, 1); draw(A, 1);
  // a ring around where they share space
  const mx = W / 2 + ((cand.at[0] - cx) * cyw + (cand.at[2] - zc) * syw) * sc, my = H / 2 - ((cand.at[1] - cy) * ct - (cand.at[2] - zc) * st) * sc;
  for (let a = 0; a < 720; a++) { const x = Math.round(mx + Math.cos(a / 114.6) * 14), y = Math.round(my + Math.sin(a / 114.6) * 14); if (x >= 0 && x < W && y >= 0 && y < H) { const o = (y * W + x) * 3; px[o] = 255; px[o + 1] = 0; px[o + 2] = 200; } }
  return { w: W, h: H, rgb: px };
}

// ---- pictures to a file: a plain PNG writer (node only: zlib is passed in) and a contact sheet of many pictures ----
export function sheet(pics, cols = 4) {
  if (!pics.length) return null; const w = pics[0].w, h = pics[0].h, rows = Math.ceil(pics.length / cols), W = cols * (w + 4), H = rows * (h + 4), rgb = new Uint8Array(W * H * 3).fill(40);
  pics.forEach((p, i) => { const ox = (i % cols) * (w + 4) + 2, oy = Math.floor(i / cols) * (h + 4) + 2; for (let y = 0; y < h; y++) rgb.set(p.rgb.subarray(y * w * 3, (y + 1) * w * 3), ((oy + y) * W + ox) * 3); });
  return { w: W, h: H, rgb };
}
export function png(pic, zlib) {
  const { w, h, rgb } = pic, raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); }
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = b => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'ascii'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
