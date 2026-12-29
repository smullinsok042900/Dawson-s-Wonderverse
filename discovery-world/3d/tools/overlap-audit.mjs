// OVERLAP AUDIT of every place in space (planets, the Sun, islands and dimensions), without a browser.
// It builds each place for real (the same space.js, bundled the way tests/space-areas.test.mjs does), walks through it so
// every walked-into area is made, and runs the true-shape overlap detector (tools/overlap-core.mjs) on the finished scene.
// usage: node tools/overlap-audit.mjs [place ...] [--out=DIR] [--top=24] [--json] [--check]
//   --out=DIR   writes DIR/<place>.json (every candidate) and DIR/<place>.png (a sheet of small pictures, worst first,
//               four per row: the two pieces in their own colours, a pink ring where they share space, neighbours pale)
//   --check     compares with tools/overlap-baseline.json and exits 1 if a place has a NEW overlap (tests/overlap-planets.test.mjs
//               runs the same check with the unit tests)
//   --write-baseline   after LOOKING at what is new (pictures: --out), records today's list as the known one
//   --rock-moves       moves scattered ground rocks out of things built later (rewrites src/rock-moves.js)
// Earth (which needs the page) is audited by tools/overlap-tour.cjs with the same detector.
import { mkdtemp, rm, mkdir, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { build } from 'esbuild';
import * as THREE from 'three';
import { collect, snapshot, assemble, compare, describe, picture, sheet, png } from './overlap-core.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export async function loadSpace() {
  const temp = await mkdtemp(join(tmpdir(), 'discovery-overlap-'));
  let mod;
  try {
    await build({ entryPoints: [join(root, 'src/space.js')], bundle: true, platform: 'node', format: 'esm', outfile: join(temp, 'space.mjs'), logLevel: 'silent', plugins: [{ name: 'ov', setup(b) {
      b.onResolve({ filter: /^\//, namespace: 'ov' }, args => ({ path: args.path, namespace: 'file' }));
      b.onResolve({ filter: /^\.\/nature\.js$/ }, () => ({ path: 'normal-maps', namespace: 'ov' }));
      b.onLoad({ filter: /^normal-maps$/, namespace: 'ov' }, () => ({ contents: 'export const microNormal = () => null; export const plushNormal = () => null;' }));
      b.onResolve({ filter: /^\.\/stream-work\.js$/ }, () => ({ path: 'stream-work', namespace: 'ov' }));
      b.onLoad({ filter: /^stream-work$/, namespace: 'ov' }, () => ({ contents: `import { runInSlices as real } from ${JSON.stringify(join(root, 'src/stream-work.js'))}; export const runInSlices = (iterator, options) => real(iterator, { ...options, budget: 0, schedule: fn => setImmediate(fn) });` }));
    } }] });
    mod = await import(pathToFileURL(join(temp, 'space.mjs')));
  } finally { await rm(temp, { recursive: true, force: true }); }
  const noop = () => {};
  const ctx2d = new Proxy({}, { get: (t, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'measureText' ? () => ({ width: 10 }) : /Gradient|Pattern/.test(k) ? () => ({ addColorStop: noop }) : typeof k === 'string' && /^[a-z]/.test(k) && !/Style|font|line|global|text|shadow|image/.test(k) ? noop : undefined, set: () => true });
  globalThis.location ??= { search: '', protocol: 'file:', href: 'file:///index.html' };
  globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
  const player = { x: 0, y: 0, z: 0, vx: 0, vy: 0, layer: 'earth', grounded: true };
  const G = { taps: [], interact: [], platforms: [], solids: [], rockets: {}, W: {} };
  const scene = new THREE.Scene();
  const space = mod.initSpace(G, { scene, player, compile: async () => {}, Sound: new Proxy({}, { get: () => noop }), camX: () => player.x, camY: () => player.y,
    calm: () => false, toast: noop, discover: noop, burst: noop, flash: noop, snap: noop, light: noop, keysHeld: () => false, stick: () => ({ x: 0, y: 0, dx: 0, dy: 0 }),
    home: () => { player.layer = 'earth'; player.x = player.y = player.z = 0; }, registerRocket: (id, group, window, x, layer, y) => { G.rockets[id] = { group, window, x, layer, y }; } });
  G.space = space; G.scene = scene; G.camera = new THREE.PerspectiveCamera(); G.playerBody = new THREE.Group();
  return { space, scene, player, G, PLACES: mod.PLACES };
}

/** Build one place completely and return its overlap candidates (plain data) and the pieces (for pictures). */
export async function auditPlace(S, id, opts = {}) {
  const { space, scene, player, PLACES } = S, i = PLACES.findIndex(p => p[0] === id);
  await space.goTo(i);
  const X0 = player.x - 12, errors = [];
  for (let x = X0 + 12; x < X0 + 345; x += 2) { player.x = x; player.y = 0; player.layer = 'space'; player.ride = null; try { space.update(1 / 60, x / 60); } catch (e) { if (errors.length < 3) errors.push(e.message.slice(0, 120)); } }
  for (let k = 0; k < 40; k++) { try { space.update(1 / 60, 6 + k / 60); } catch (e) { } await new Promise(r => setImmediate(r)); }
  // what moves by itself (rides, creatures, spinning things): watch the place for a while from several spots
  const snap = snapshot(scene); let t = 10;
  for (let x = X0 + 12; x < X0 + 345; x += 9) { player.x = x; for (let k = 0; k < 3; k++) { t += .37; try { space.update(.05, t); } catch (e) { } snapshot(scene, snap); } }
  const moving = o => { const s = snap.get(o); return !!(s && s.moved); };
  const { pieces, stats } = collect(scene, { skip: o => o.isPoints || o.isLine || o.isSprite || (o.parent === scene && !o.isGroup), moving, ...opts });
  assemble(pieces); const r = compare(pieces, opts);
  return { id, x0: X0, pieces, stats, counts: r.counts, candidates: r.candidates, errors, leave: () => space.goHome() };
}
/** what identifies a candidate from build to build: where it is (from the place's start) and the two painted colours */
export const entryOf = (c, x0) => { const d = c.small ? c : describe(c); return [+(d.at[0] - x0).toFixed(1), d.at[1], d.at[2], d.small.col, d.large.col]; };
/** is this overlap one the baseline already lists? (the same colours within 0.8 m: a small tidy-up does not make it "new") */
export const isKnown = (e, list) => list.some(k => k[3] === e[3] && k[4] === e[4] && Math.abs(k[0] - e[0]) < .8 && Math.abs(k[1] - e[1]) < .8 && Math.abs(k[2] - e[2]) < .8);
export const BASELINE = join(root, 'tools/overlap-baseline.json');
/** the overlaps the check looks at: real shared volume between two different built things, big enough to see */
export const gated = (R, minScore) => R.candidates.filter(c => c.kind === 'partial' && c.score >= minScore);

// ---- scattered ground rocks that landed inside something built later: work out where each should stand instead ----
// (space.js logs where its scatter puts every rock when G.rockLog is set, so a piece can be matched to its rock exactly)
const MOVES_FILE = join(root, 'src/rock-moves.js');
async function rockMoves(ids) {
  const head = (await readFile(MOVES_FILE, 'utf8')).split('export const ROCK_MOVES')[0], all = {}, keyOfRock = (x, z) => Math.round(x * 100) + ',' + Math.round(z * 100), notMoved = [], lastStep = new Map();
  { const was = new Function('return ' + (await readFile(MOVES_FILE, 'utf8')).split('export const ROCK_MOVES =')[1].replace(/;\s*$/, ''))(); for (const [id, t] of Object.entries(was)) all[id] = { ...t }; }
  for (let round = 1; round <= 8; round++) {
    const S = await loadSpace(); let added = 0; S.G.rockLog = [];
    for (const id of ids.length ? ids : S.PLACES.map(p => p[0])) {
      S.G.rockLog.length = 0; let R; try { R = await auditPlace(S, id); } catch (e) { continue; }
      const log = S.G.rockLog, rocks = []; for (let i = 0; i < log.length; i += 3) if (log[i] === id) { const k = keyOfRock(log[i + 1], log[i + 2]), mv = (all[id] || {})[k] || [0, 0]; rocks.push({ k, x: log[i + 1] + mv[0], z: log[i + 2] + mv[1], mv }); }
      const rockOf = p => { const b = p.box; if (Math.max(b[3] - b[0], b[5] - b[2]) > 4.5) return null; const cx = (b[0] + b[3]) / 2 - R.x0, cz = (b[2] + b[5]) / 2; let best = null, d = .6; for (const r of rocks) { const q = Math.hypot(r.x - cx, r.z - cz); if (q < d) { d = q; best = r; } } return best; };
      const done = new Set();
      for (const c of R.candidates) { const a = rockOf(c.sm), b = rockOf(c.lg); if (!a === !b) continue; // (two rocks leaning on each other are a rock pile)
        const rock = a || b, rp = a ? c.sm : c.lg, th = a ? c.lg : c.sm; if (done.has(rock.k)) continue;
        if (th.obj.name === 'ground') continue;                     // the ground's own craters and stones
        if (c.kind.endsWith('inside') && c.frac >= .97 && rp === c.sm) continue; // completely hidden inside: nobody sees it, leave it
        const m = .14, r = rp.box, o = th.box, opts = [[0, o[5] + m - r[2]], [0, o[2] - m - r[5]], [o[3] + m - r[0], 0], [o[0] - m - r[3], 0]]
          .filter(([dx, dz]) => { const z0 = r[2] + dz, z1 = r[5] + dz, was = lastStep.get(id + rock.k); return z0 > -36 && z1 < 7.2 && !(z1 > -1.7 && z0 < 3.3) && !(was && was[0] * dx + was[1] * dz < 0); }) // (never back the way it came) // (never into her path or the lanes her friends walk in)
          .sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
        if (!opts.length || Math.hypot(...opts[0]) > 4) { if (round === 1) notMoved.push(`${id}: rock at x ${rock.x.toFixed(1)}, z ${rock.z.toFixed(1)} in a ${dimsOf(th.box)} m ${th.col} thing (${c.kind}): too far to move, left`); continue; }
        if (round > 3) console.log(`  ${id}: rock ${rock.k} now at x ${rock.x.toFixed(2)} z ${rock.z.toFixed(2)} still in a ${dimsOf(th.box)} m ${th.col} thing at z ${th.box[2].toFixed(2)}..${th.box[5].toFixed(2)} (${c.kind}), moving by ${opts[0]}`);
        lastStep.set(id + rock.k, opts[0]);
        done.add(rock.k); (all[id] ||= {})[rock.k] = [+(rock.mv[0] + opts[0][0]).toFixed(2), +(rock.mv[1] + opts[0][1]).toFixed(2)]; added++; }
      R.leave();
    }
    const body = 'export const ROCK_MOVES = {\n' + Object.entries(all).filter(([, t]) => Object.keys(t).length).map(([id, t]) => `  ${id}: { ${Object.entries(t).map(([k, v]) => `'${k}': [${v}]`).join(', ')} },`).join('\n') + '\n};\n';
    await writeFile(MOVES_FILE, head + body);
    console.log(`round ${round}: ${added} rock(s) moved or moved further`); if (!added) break;
  }
  for (const l of notMoved) console.log(l);
  console.log('rocks moved in all:', Object.fromEntries(Object.entries(all).map(([id, t]) => [id, Object.keys(t).length])));
}
const dimsOf = b => [b[3] - b[0], b[4] - b[1], b[5] - b[2]].map(v => +v.toFixed(1)).join('x');

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--rock-moves')) { await rockMoves(process.argv.slice(2).filter(a => !a.startsWith('--'))); process.exit(0); }
  const args = process.argv.slice(2), opt = n => (args.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1], out = opt('out'), top = +(opt('top') || 24), wanted = args.filter(a => !a.startsWith('--'));
  const S = await loadSpace(), ids = wanted.length ? wanted : S.PLACES.map(p => p[0]);
  if (out) await mkdir(out, { recursive: true });
  const base = args.includes('--check') || args.includes('--write-baseline') ? JSON.parse(await readFile(BASELINE, 'utf8')) : null; let fresh = 0; const write = args.includes('--write-baseline');
  for (const id of ids) {
    let R; const t = Date.now();
    try { R = await auditPlace(S, id); } catch (e) { console.log(`${id}: could not be built in node (${e.message.slice(0, 100)})`); continue; }
    const real = R.candidates.filter(c => !c.kind.includes(':')), by = k => real.filter(c => c.kind === k).length;
    console.log(`${id.padEnd(9)} ${String(R.pieces.length).padStart(5)} pieces (${R.stats.open} open, ${R.stats.small} tiny, ${R.stats.moving} moving and ${R.stats.seeThrough} see-through meshes left out), ${R.counts.tested} close pairs -> partial ${by('partial')}, inside ${by('inside')}, sunk ${by('sunk')}, patterns ${R.candidates.length - real.length}  (${Date.now() - t} ms)${R.errors.length ? '  update errors: ' + R.errors.join(' | ') : ''}`);
    if (write) base.places[id] = gated(R, base.minScore).map(c => entryOf(c, R.x0));
    else if (base) { const neu = gated(R, base.minScore).filter(c => !isKnown(entryOf(c, R.x0), base.places[id] || []));
      if (neu.length) { fresh += neu.length; console.log(`  NEW overlaps on ${id}:`); for (const c of neu) { const d = describe(c); console.log(`    ${JSON.stringify(entryOf(c, R.x0))}  a ${d.small.size.join('x')} m ${d.small.col} piece shares ${Math.round(d.frac * 100)}% of itself with a ${d.large.size.join('x')} m ${d.large.col} piece`); } } }
    if (out) {
      await writeFile(join(out, id + '.json'), JSON.stringify({ id, x0: R.x0, stats: R.stats, counts: R.counts, candidates: R.candidates.map(c => ({ entry: entryOf(c, R.x0), ...describe(c) })) }, null, 1));
      const pics = R.candidates.slice(0, top).map(c => picture(R.pieces, c)); const sh = sheet(pics); if (sh) await writeFile(join(out, id + '.png'), png(sh, zlib));
    }
    if (args.includes('--json')) console.log(JSON.stringify(R.candidates.slice(0, top).map(describe)));
    R.leave();
  }
  if (write) { await writeFile(BASELINE, JSON.stringify(base, null, 0).replace(/("[a-z0-9]+":\[)/g, '\n  $1').replace(/\],\[/g, '],\n    [').replace(/\}\}$/, '\n}}\n')); console.log('baseline written'); }
  else if (base) { console.log(fresh ? `${fresh} new overlap(s). Move the new thing so it stands clear. Only if it is MEANT to pass through the other thing, add its line to tools/overlap-baseline.json and say why in HELPER_OVERLAP_NOTES.md.` : 'no new overlaps'); process.exit(fresh ? 1 : 0); }
  process.exit(0);
}
