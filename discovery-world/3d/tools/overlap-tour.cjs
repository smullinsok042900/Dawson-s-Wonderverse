// OVERLAP TOUR in the real game (the parts that need the page): Earth's scenery, and the crowd of friends that follows her.
// The geometry work is tools/overlap-core.mjs (the same detector tools/overlap-audit.mjs runs on the planets in node).
//
// usage: NODE_PATH=$(npm root -g) node tools/overlap-tour.cjs index.html OUTDIR [earth] [crowd] [shots]
//   earth  walks Earth in 50 m steps; at each stop it splits every merged mesh back into its shapes, leaves out what
//          moves by itself, and compares true shapes. Writes OUTDIR/earth.json and a sheet of small pictures per stop
//          (earth_<x>.png, worst first, four per row). No drawing needed: add DDW_FLAGS='&norender'.
//          FROM=-680 TO=910 STEP=50 limit the walk.
//   crowd  gives her every kind of friend that can follow (pets, buddies, 🐾 pals, baby Fluffkins), walks, stops, turns
//          and wiggles, and measures on EVERY frame how much the friends stand inside each other or inside her.
//          Writes OUTDIR/crowd.json. CROWD=small|big (default both).
//   shots  (drawn; not with norender) pictures of the crowd at the same moments: OUTDIR/crowd_<size>_<moment>.jpg
//   spots  (drawn) a picture at each of SPOTS="venus:191 mars:180 earth:215" (place:metres from its start), for before/after
// Earth's regression check: node tools/overlap-tour.cjs index.html OUT earth --check   (compares with tools/overlap-baseline.json)
const { chromium } = require('playwright'); const path = require('node:path'); const fs = require('node:fs'); const zlib = require('node:zlib');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const file = path.resolve(process.argv[2] || 'index.html'), out = path.resolve(process.argv[3] || 'overlap-out'), modes = process.argv.slice(4), has = m => modes.includes(m);
  fs.mkdirSync(out, { recursive: true });
  const core = fs.readFileSync(path.join(__dirname, 'overlap-core.mjs'), 'utf8');
  const { png, sheet } = await import(require('node:url').pathToFileURL(path.join(__dirname, 'overlap-core.mjs')).href);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  const open = async flags => { const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    page.on('pageerror', e => errs.push('PE ' + e.message));
    await page.goto('file://' + file + '?test' + flags, { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
    await page.addScriptTag({ type: 'module', content: core + '\nwindow.__OV = { collect, snapshot, assemble, compare, describe, picture };' }); await page.waitForFunction(() => !!window.__OV);
    return page; };
  const flags = process.env.DDW_FLAGS || '';

  // ------------------------------------------------ Earth's scenery ------------------------------------------------
  if (has('earth')) {
    const page = await open(flags + '&nomerge'); // (?nomerge keeps the order things were built in, which is how built things are told apart)
    const FROM = +(process.env.FROM || -680), TO = +(process.env.TO || 910), STEP = +(process.env.STEP || 50), all = [], stops = [], strips = [];
    for (let x = FROM; x <= TO; x += STEP) {
      await page.evaluate(x => { __DDW3.teleport(x); }, x);
      // wait until the neighbourhoods here are built (the number of meshes stops changing)
      let last = -1, same = 0; for (let k = 0; k < 40 && same < 3; k++) { await sleep(500); const n = await page.evaluate(() => { let n = 0; __DDW3.scene.traverse(o => { if (o.isMesh) n++; }); return n; }); same = n === last ? same + 1 : 0; last = n; }
      await page.evaluate(() => { window.__ovSnap = __OV.snapshot(__DDW3.scene); });
      for (let k = 0; k < 3; k++) { await sleep(450); await page.evaluate(() => { __OV.snapshot(__DDW3.scene, window.__ovSnap); }); }
      const r = await page.evaluate(({ x, half, top, band }) => {
        const D = __DDW3, snap = window.__ovSnap, body = D.G.playerBody;
        const t0 = performance.now();
        const { pieces, stats } = __OV.collect(D.scene, { moving: o => { const s = snap.get(o); return !!(s && s.moved) || !!o.userData.dynamic; },
          skip: o => o === body || o.isPoints || o.isLine || o.isSprite || o.isLight });
        const near = pieces.filter(p => p.box[3] > x - half - 14 && p.box[0] < x + half + 14); near.forEach((p, i) => { p.id = i; });
        __OV.assemble(near); const c = __OV.compare(near);
        const mine = c.candidates.filter(q => q.at[0] >= x - half && q.at[0] < x + half);
        // (BAND=z0,z1: also list every fixed thing that stands in that strip of ground, for placing scattered trees clear of them)
        const strip = band && near.filter(p => p.path !== '' && p.box[5] > band[0] && p.box[2] < band[1] && p.box[1] < 3.5 && p.box[4] > .25 && p.box[3] - p.box[0] < 14 && (p.box[0] + p.box[3]) / 2 >= x - half && (p.box[0] + p.box[3]) / 2 < x + half).map(p => [...Array.from(p.box, v => Math.round(v * 100) / 100), p.col, p.path]);
        const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
        return { stats, counts: c.counts, pieces: near.length, ms: Math.round(performance.now() - t0), candidates: mine.map(__OV.describe), pics: mine.slice(0, top).map(q => b64(__OV.picture(near, q).rgb)), strip };
      }, { x, half: STEP / 2, top: +(process.env.TOP || 16), band: process.env.BAND ? process.env.BAND.split(',').map(Number) : null });
      const real = r.candidates.filter(c => !c.kind.includes(':')), by = k => real.filter(c => c.kind === k).length;
      console.log(`earth ${String(x).padStart(5)}: ${r.pieces} pieces near (${r.stats.moving} moving, ${r.stats.seeThrough} see-through, ${r.stats.crowds} crowds left out), ${r.counts.tested} close pairs -> partial ${by('partial')}, inside ${by('inside')}, sunk ${by('sunk')}, designs ${r.candidates.length - real.length} (${r.ms} ms)`);
      const pics = r.pics.map(s => ({ w: 320, h: 240, rgb: new Uint8Array(Buffer.from(s, 'base64')) })); if (pics.length) fs.writeFileSync(path.join(out, `earth_${String(x + 1000).padStart(4, '0')}_x${x}.png`), png(sheet(pics), zlib));
      stops.push({ x, stats: r.stats, counts: r.counts, candidates: r.candidates }); if (r.strip) { strips.push(...r.strip); fs.writeFileSync(path.join(out, 'strip.json'), JSON.stringify(strips)); } for (const c of r.candidates) all.push(c);
      fs.writeFileSync(path.join(out, 'earth.json'), JSON.stringify({ stops, errs }, null, 1));
    }
    // (the same entries as tools/overlap-audit.mjs: [x, y, z, small piece's colour, large piece's colour]; known = same colours within .8 m)
    if (has('--check') || has('--write-baseline')) { const file = path.join(__dirname, 'overlap-baseline.json'), base = JSON.parse(fs.readFileSync(file, 'utf8'));
      const mine = all.filter(c => c.kind === 'partial' && c.score >= base.minScore).map(c => [+c.at[0].toFixed(1), c.at[1], c.at[2], c.small.col, c.large.col]);
      if (has('--write-baseline')) { if (FROM > -680 || TO < 910) throw new Error('write the baseline from a walk of the whole of Earth'); base.places.earth = mine; fs.writeFileSync(file, JSON.stringify(base, null, 0).replace(/("[a-z0-9]+":\[)/g, '\n  $1').replace(/\],\[/g, '],\n    [').replace(/\}\}$/, '\n}}\n')); console.log('Earth: baseline written (' + mine.length + ')'); }
      else { const known = base.places.earth; if (!known) { console.log('Earth: no baseline yet (walk all of it, look at the pictures, then --write-baseline)'); process.exitCode = 1; }
        else { const neu = mine.filter(e => !known.some(k => k[3] === e[3] && k[4] === e[4] && Math.abs(k[0] - e[0]) < .8 && Math.abs(k[1] - e[1]) < .8 && Math.abs(k[2] - e[2]) < .8));
          console.log(neu.length ? 'NEW overlaps on Earth:\n  ' + neu.map(e => JSON.stringify(e)).join('\n  ') : 'Earth: no new overlaps'); if (neu.length) process.exitCode = 1; } } }
    await page.close();
  }

  // ------------------------------------------- the friends who follow her -------------------------------------------
  const seed = (page, size) => page.evaluate(size => {
    const D = __DDW3, G = D.G, W = D.world, F = D.friends, big = size === 'big';
    D.teleport(215); // (the park: open ground)
    W.pets = (big ? [0, 1, 2, 3, 4] : [0, 1]).map(i => ({ col: i, ears: i % 3, tail: i % 3, pat: i % 3 })); F.restored();
    for (const id of big ? ['biscuit', 'pom', 'twinkle'] : ['biscuit']) { const bd = F.buddies[id]; if (bd && !bd.f) bd.root.userData.tap(); }
    for (const k of big ? ['crab', 'fox', 'penguin', 'goat'] : ['fox', 'penguin']) G.setPalFollow(k, true);
    D.fluffs.slice(0, big ? 3 : 1).forEach(f => { f.state = 'follow'; f.px = D.player.x - 1; f.py = 0; });
    return { agents: F.followers.length, pals: G.followerMeshes().length, fluffs: D.fluffs.filter(f => f.state === 'follow').length };
  }, size);
  // the in-page sampler: every frame, every pair of bodies. A body is a circle on the ground (its real footprint, measured).
  const startSampler = page => page.evaluate(() => {
    const D = __DDW3, G = D.G, THREE = D.THREE, box = new THREE.Box3(), rad = new Map();
    const R = o => { let r = rad.get(o); if (r === undefined) { box.setFromObject(o); r = box.isEmpty() ? .35 : Math.max(.22, Math.min(.75, (box.max.x - box.min.x + box.max.z - box.min.z) / 4 * .85)); rad.set(o, r); } return r; };
    const S = window.__crowd = { frames: 0, any: 0, withHer: 0, pairsSum: 0, worst: 0, worstPair: '', byKind: {}, marks: {}, on: true, mark: 'start', scrHer: 0, underPad: 0, offScreen: 0, bubbleMax: 0, bubbleStacked: 0, bubbleLooks: 0 };
    // AS THE CAMERA SEES IT: each body as a rectangle on the screen (its width and height, measured once), in CSS pixels
    const hgt = new Map(), v = new THREE.Vector3(), W = innerWidth, Hh = innerHeight, rects = [];
    const Hof = o => { let h = hgt.get(o); if (h === undefined) { box.setFromObject(o); h = box.isEmpty() ? 1 : Math.max(.4, Math.min(3, box.max.y - box.min.y)); hgt.set(o, h); } return h; };
    const px = (x, y, z, out) => { v.set(x, y, z).project(G.camera); out[0] = (v.x + 1) / 2 * W; out[1] = (1 - v.y) / 2 * Hh; }, q0 = [0, 0], q1 = [0, 0];
    const rect = (o, i) => { const r = rects[i] ||= [0, 0, 0, 0], p = o.position, w = R(o); px(p.x - w, p.y, p.z, q0); px(p.x + w, p.y + Hof(o), p.z, q1); r[0] = Math.min(q0[0], q1[0]); r[1] = Math.min(q0[1], q1[1]); r[2] = Math.max(q0[0], q1[0]); r[3] = Math.max(q0[1], q1[1]); return r; };
    const share = (a, b) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (w <= 0 || h <= 0) return 0; return w * h / Math.max(1, Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))); };
    const PAD = [0, Hh * .56, W * .215, Hh], spr = [];
    const tick = () => { if (!S.on) return; requestAnimationFrame(tick);
      const P = D.player; if (P.layer !== '' || P.ride) return;
      const A = [{ n: 'her', k: 'her', o: G.playerBody }];
      for (const f of D.friends.followers) A.push({ n: f.kind, k: 'agent', o: f.root });
      for (const m of G.followerMeshes()) A.push({ n: 'pal', k: 'pal', o: m });
      for (const f of D.fluffs) if (f.state === 'follow') A.push({ n: 'fluff' + f.i, k: 'fluff', o: f.m.root });
      let n = 0, her = 0; const M = S.marks[S.mark] ||= { frames: 0, any: 0, withHer: 0, pairs: 0 };
      for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i].o.position, c = A[j].o.position; if (A[i].o.visible === false || A[j].o.visible === false || Math.abs(a.y - c.y) > 1) continue;
        const need = R(A[i].o) + R(A[j].o), d = Math.hypot(a.x - c.x, a.z - c.z), pen = (need - d) / need; if (pen < .3) continue; // (bodies share more than 30% of their widths)
        n++; if (i === 0) her++; const key = A[i].k + '+' + A[j].k; S.byKind[key] = (S.byKind[key] || 0) + 1; if (pen > S.worst) { S.worst = pen; S.worstPair = A[i].n + '+' + A[j].n + ' @' + S.mark; } }
      // on the screen: a friend covering her (more than a quarter of her picture or of its own), friends under the arrow pad or off the picture
      { const hr = rect(A[0].o, 0); let cover = 0, pad = 0, offs = 0;
        for (let i = 1; i < A.length; i++) { if (A[i].o.visible === false) continue; const r = rect(A[i].o, i), cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
          if (share(hr, r) > .25) cover++; if (cx < 0 || cx > W) offs++; else if (cx < PAD[2] && cy > PAD[1]) pad++; }
        if (cover) { S.scrHer++; M.scrHer = (M.scrHer || 0) + 1; } S.underPad += pad; M.underPad = (M.underPad || 0) + pad; S.offScreen += offs; M.offScreen = (M.offScreen || 0) + offs; }
      // speech bubbles (every 5th frame): how many at once, and whether two lie on top of each other on the screen
      if (S.frames % 5 === 0) { spr.length = 0; for (const o of D.scene.children) if (o.isSprite && o.renderOrder === 11 && o.visible) spr.push(o);
        let stacked = 0; for (let i = 0; i < spr.length; i++) { const a = spr[i].position, sa = spr[i].scale, ra = rects[40 + i] ||= [0, 0, 0, 0]; px(a.x - sa.x / 2, a.y - sa.y / 2, a.z, q0); px(a.x + sa.x / 2, a.y + sa.y / 2, a.z, q1); ra[0] = q0[0]; ra[1] = q1[1]; ra[2] = q1[0]; ra[3] = q0[1];
          for (let j = 0; j < i; j++) if (share(ra, rects[40 + j]) > .15) stacked++; }
        S.bubbleLooks++; S.bubbleMax = Math.max(S.bubbleMax, spr.length); if (stacked) S.bubbleStacked++; }
      S.frames++; M.frames++; if (n) { S.any++; M.any++; } if (her) { S.withHer++; M.withHer++; } S.pairsSum += n; M.pairs += n; S.bodies = A.length; };
    requestAnimationFrame(tick);
  });
  const key = (page, k, v) => page.evaluate(([k, v]) => { __DDW3.keys[k] = v; }, [k, v]);
  const script = async (page, each) => { // the same little walk every time
    const steps = [['walk right', 'right', 5000], ['stand', null, 3500], ['walk left', 'left', 3500], ['stand again', null, 3000], ['to and fro', 'wiggle', 5000], ['after to and fro', null, 3000], ['wiggle', 'jiggle', 3000], ['after wiggle', null, 2500]];
    for (const [name, k, ms] of steps) { await page.evaluate(n => { if (window.__crowd) window.__crowd.mark = n; }, name);
      if (k === 'jiggle') { for (let i = 0; i < 24; i++) { await key(page, i % 2 ? 'left' : 'right', true); await sleep(ms / 24); await key(page, i % 2 ? 'left' : 'right', false); } }
      else if (k === 'wiggle') { for (let i = 0; i < 10; i++) { await key(page, i % 2 ? 'left' : 'right', true); await sleep(ms / 10); await key(page, i % 2 ? 'left' : 'right', false); } }
      else { if (k) await key(page, k, true); await sleep(ms); if (k) await key(page, k, false); }
      if (each) await each(name); } };
  const sizes = process.env.CROWD ? [process.env.CROWD] : ['small', 'big'];
  if (has('crowd')) { const res = {};
    for (const size of sizes) { const page = await open(flags); const who = await seed(page, size); await sleep(1500); await startSampler(page); await script(page);
      const S = await page.evaluate(() => { const S = window.__crowd; S.on = false; return S; });
      const pc = (a, n) => n ? Math.round(a / n * 1000) / 10 : 0;
      res[size] = { who, bodies: S.bodies, frames: S.frames, framesWithOverlap: pc(S.any, S.frames) + '%', framesInsideHer: pc(S.withHer, S.frames) + '%', overlappingPairsPerFrame: +(S.pairsSum / Math.max(1, S.frames)).toFixed(2), worst: +S.worst.toFixed(2), worstPair: S.worstPair, byKind: S.byKind,
        onScreen: { framesAFriendCoversHer: pc(S.scrHer, S.frames) + '%', friendsUnderThePad: +(S.underPad / Math.max(1, S.frames)).toFixed(2), friendsOffThePicture: +(S.offScreen / Math.max(1, S.frames)).toFixed(2), mostBubblesAtOnce: S.bubbleMax, looksWithBubblesOnEachOther: pc(S.bubbleStacked, S.bubbleLooks) + '%' },
        moments: Object.fromEntries(Object.entries(S.marks).map(([k, m]) => [k, { overlap: pc(m.any, m.frames) + '%', insideHer: pc(m.withHer, m.frames) + '%', pairs: +(m.pairs / Math.max(1, m.frames)).toFixed(2), coversHer: pc(m.scrHer || 0, m.frames) + '%', underPad: +((m.underPad || 0) / Math.max(1, m.frames)).toFixed(2) }])) };
      console.log('crowd', size, JSON.stringify(res[size])); await page.close(); }
    fs.writeFileSync(path.join(out, 'crowd.json'), JSON.stringify(res, null, 1)); }
  if (has('shots')) for (const size of sizes) { const page = await open(flags.replace('&norender', '')); await seed(page, size); await sleep(1500);
    await script(page, async name => { await sleep(600); await page.screenshot({ path: path.join(out, `crowd_${size}_${name.replace(/ /g, '-')}.jpg`), type: 'jpeg', quality: 80 }); }); await page.close(); }
  // ------------------------------- pictures of chosen spots (before and after a fix) -------------------------------
  // SPOTS="venus:191 mars:180:-4 earth:215": place, metres from the place's start (Earth: its x), optional height to stand at
  if (has('spots')) { const page = await open(flags.replace('&norender', '')); const places = await page.evaluate(() => __DDW3.G.space.places.map(p => p[0])); let at = null, x0 = 0;
    for (const sp of (process.env.SPOTS || '').split(/\s+/).filter(Boolean)) { const [place, xs, ys] = sp.split(':'), x = +xs, y = +(ys || 0);
      if (place === 'earth') { if (at) { await page.evaluate(() => __DDW3.G.space.goHome()); await sleep(2500); at = null; } await page.evaluate(([x, y]) => __DDW3.teleport(x, y), [x, y]); }
      else { if (at !== place) { if (at) { await page.evaluate(() => __DDW3.G.space.goHome()); await sleep(2500); }
          await page.evaluate(i => __DDW3.G.space.goTo(i), places.indexOf(place)); await page.waitForFunction(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride && __DDW3.G.space.here(), null, { timeout: 600000, polling: 200 }).catch(() => errs.push('did not arrive at ' + place)); await sleep(1500);
          x0 = await page.evaluate(() => __DDW3.player.x - 12); at = place; }
        await page.evaluate(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x0 + x, y]); }
      await sleep(6000); await page.screenshot({ path: path.join(out, `spot_${place}_${xs}.jpg`), type: 'jpeg', quality: 85 }); console.log('spot', sp); }
    await page.close(); }
  if (errs.length) console.log('page errors:', errs.slice(0, 5));
  await b.close();
})();
