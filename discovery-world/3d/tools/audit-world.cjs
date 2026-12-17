// WHOLE-GAME AUDIT (on demand; not part of the smoke test). Visits Earth and every place in space, walks along each one,
// takes a picture every STEP metres, and runs automatic checks at each stop:
//  - the built-in scene audit (__DDW3.audit: double placement, z-fighting floors, props cut into the floor, bad solids)
//  - 🐾 targets she can never reach (another target always wins wherever she stands)
//  - solid props that stand in her walking lane at body height (they would overlap her)
//  - page errors and console warnings
// PAWONLY=1: only the 🐾 check (no pictures, no drawing), much faster
// usage: NODE_PATH=$(npm root -g) node tools/audit-world.cjs index.html OUTDIR [place,place,...|earth]
const { chromium } = require('playwright'); const path = require('node:path'); const fs = require('node:fs'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const file = path.resolve(process.argv[2] || 'index.html'), out = path.resolve(process.argv[3] || 'audit'), only = process.argv[4] ? process.argv[4].split(',') : null, STEP = +(process.env.STEP || 20);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = [];
  page.on('pageerror', e => errs.push({ where: cur, msg: 'PE ' + e.message })); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push({ where: cur, msg: m.type() + ' ' + m.text().slice(0, 200) }); });
  let cur = 'start';
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.PAWONLY ? '&norender' : ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  const report = {};
  // checks run in the page at one stop
  const stopChecks = () => ev(() => {
    const D = __DDW3, P = D.player, THREE = D.THREE, box = new THREE.Box3(), res = { blockers: [] };
    const a = D.audit(); res.audit = { dup: a.duplicates.samples, zfight: a.zfight.samples, buried: a.buried.samples, solids: a.solids, plat: a.platforms.malformed };
    D.scene.updateMatrixWorld(true);
    D.scene.traverse(o => { if (!o.isMesh || !o.visible || o.userData.dynamic || o.isSkinnedMesh || o.isInstancedMesh) return; let p = o, vis = true, own = false, top = o; while (p) { if (!p.visible) { vis = false; break; } if (p.userData.creature || p.userData.pet || p.userData.friend) own = true; if (p.parent && p.parent !== D.scene) top = p.parent; p = p.parent; } if (!vis || own) return; if (Math.abs(top.position.x - P.x) < .01 && Math.abs(top.position.y - P.y) < .01) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.transparent || m.visible === false || m.depthWrite === false) return;
      box.setFromObject(o); if (box.isEmpty()) return; const sx = box.max.x - box.min.x;
      if (sx > 5 || sx < .05) return; // ground strips, merged scenery
      if (Math.abs(box.min.x - P.x) > 30 && Math.abs(box.max.x - P.x) > 30) return;
      if (box.min.z < .35 && box.max.z > -.35 && box.min.y < P.y + 1.5 && box.max.y > P.y + .3) res.blockers.push({ x: +((box.min.x + box.max.x) / 2).toFixed(1), y0: +box.min.y.toFixed(2), y1: +box.max.y.toFixed(2), z0: +box.min.z.toFixed(2), z1: +box.max.z.toFixed(2), geo: o.geometry && o.geometry.type, name: o.name, col: m.color ? '#' + m.color.getHexString() : '' }); });
    return res; });
  const pawCheck = () => ev(() => { const D = __DDW3, P = D.player, G = D.G, L = P.layer, items = G.interact.filter(it => it.layer === L && typeof it.x === 'number' && !(Object.getOwnPropertyDescriptor(it, 'x') || {}).get), lost = []; // (targets that follow her are skipped)
    for (const it of items) { const y = it.y || 0; let won = false;
      for (let px = it.x - 3; px <= it.x + 3 && !won; px += .1) { let best = null, d = 3.2; for (const o of items) { const dd = Math.abs(o.x - px); if (dd < d && Math.abs((o.y || 0) - y) < 3) { d = dd; best = o; } } if (best === it) won = true; }
      if (!won) { const by = items.filter(o => o !== it && Math.abs(o.x - it.x) < .6 && Math.abs((o.y || 0) - y) < 3).map(o => o.disc || o.icon || o.action || '?'); lost.push({ disc: it.disc || it.icon || it.action || '?', x: +it.x.toFixed(1), y, by }); } }
    return { items: items.length, unreachable: lost }; });
  const visit = async (name, xs, put) => { cur = name; const R = report[name] = { stops: [] };
    for (const x of xs) { await put(x); await sleep(1800); await until(() => !__DDW3.player.ride, null, 5000);
      if (process.env.PAWONLY) continue;
      const shot = path.join(out, `${name}_${String(Math.round(x)).padStart(5, '0')}.jpg`); await page.screenshot({ path: shot, type: 'jpeg', quality: 70 });
      const c = await stopChecks(); R.stops.push({ x: Math.round(x), ...c }); }
    R.paw = await pawCheck(); fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ report, errs }, null, 1)); console.log(name, 'done', R.paw.unreachable.length, 'unreachable 🐾;', errs.length, 'errors so far'); };
  if (!only || only.includes('earth')) {
    const xs = []; for (let x = -380; x <= 890; x += STEP) xs.push(x);
    await visit('earth', xs, x => ev(x => { __DDW3.teleport(x); }, x));
  }
  const places = await ev(() => __DDW3.G.space.places.map(p => p[0]));
  for (let i = 0; i < places.length; i++) { const id = places[i]; if (only && !only.includes(id)) continue; cur = id;
    await ev(i => __DDW3.G.space.goTo(i), i); const ok = await until(id => __DDW3.player.layer === 'space' && !__DDW3.player.ride && __DDW3.G.space.here && true, id, 240000); await sleep(2000);
    if (!ok) { errs.push({ where: id, msg: 'did not arrive' }); continue; }
    const [x0, x1] = await ev(() => __DDW3.G.spaceBounds), xs = []; for (let x = x0 + 4; x <= x1 - 2; x += STEP) xs.push(x);
    await visit(id, xs, x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, x));
    await ev(() => __DDW3.G.space.goHome && __DDW3.G.space.goHome()); await sleep(1500); }
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ report, errs }, null, 1)); console.log('ALL DONE', errs.length, 'errors'); await b.close();
})();
