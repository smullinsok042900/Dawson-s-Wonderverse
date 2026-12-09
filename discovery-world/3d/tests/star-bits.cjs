// (build 265, the family's words: "the stars you collect disappear when you get close to them") THE STAR BITS (the ⭐
// counter): all of them were one instanced group, and the game put that group into the scenery slice of the start area
// (taken off the scene when that area is out of view) and three.js culled it by a sphere around the start area only, so
// anywhere else the star bits vanished as she walked up to them. Checked here all over the world (the park, far along,
// underground): as she walks up to a star bit with the real ▶, it is drawn on screen every moment until she touches it;
// touching it counts it, it pops up and away (drawn a moment more, bigger), then it is gone; the count is saved.
// usage: NODE_PATH=$(npm root -g) node tests/star-bits.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click();
  await until(() => window.__DDW3 && __DDW3.player, null, 60000); await sleep(1500);
  // is star bit i drawn right now? (its group on the scene and shown, not culled away as one, its own copy among those
  //  drawn, at its place, and inside the camera's view)
  await ev(() => { window.__bitDrawn = (i, up = .2) => { const D = __DDW3, T = D.THREE, m = D.G.bitMesh, cam = D.camera; if (!m) return 'no group';
    cam.updateMatrixWorld(); m.updateMatrixWorld(); const fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    { const [x0, y0] = D.G.bitSpots[i]; if (!fr.containsPoint(new T.Vector3(x0, y0, 0))) return 'out of view'; } // (only what the camera sees must be drawn)
    let q = m; while (q && q !== D.scene) { if (!q.visible) return 'hidden'; q = q.parent; } if (q !== D.scene) return 'taken off the scene';
    if (m.frustumCulled) { if (!m.boundingSphere) m.computeBoundingSphere(); if (!fr.intersectsSphere(m.boundingSphere.clone().applyMatrix4(m.matrixWorld))) return 'culled as a group'; }
    const [x, y] = D.G.bitSpots[i], M = new T.Matrix4(), p = new T.Vector3(), s = new T.Vector3(), qq = new T.Quaternion(); let mine = -1;
    for (let j = 0; j < m.count; j++) { m.getMatrixAt(j, M); M.decompose(p, qq, s); if (Math.abs(p.x - x) < .01 && p.y - y > -.2 && p.y - y < up && s.x > .05) { mine = j; break; } }
    if (mine < 0) return 'not among the drawn';
    return 'drawn'; }; });
  // star bits all over: pick some on the ground floor of the world, far apart, and some underground
  const pick = await ev(() => { const S = __DDW3.G.bitSpots, all = S.map(([x, y], i) => ({ i, x, y })); const ground = all.filter(q => q.y > 0 && q.y < 1.7), under = all.filter(q => q.y < -3 && q.y > -5.3);
    const far = ground.sort((a, b) => a.x - b.x); const pickN = (arr, n) => arr.length <= n ? arr : Array.from({ length: n }, (_, k) => arr[Math.floor(k * (arr.length - 1) / (n - 1))]);
    return [...pickN(far, 4), ...pickN(under, 2)]; });
  check('star bits to test, on the ground all along the world and underground', pick.length >= 5, JSON.stringify(pick.map(q => [q.i, +q.x.toFixed(1), +q.y.toFixed(1)])));
  const before = await ev(() => __DDW3.world.bits.size);
  for (const q of pick) {
    await ev(q => { const P = __DDW3.player; __DDW3.world.bits.delete(q.i); P.layer = ''; P.x = q.x - 7; P.y = q.y < -3 ? -6 : 0; P.vx = P.vy = 0; P.grounded = false; }, q); await sleep(1500);
    await ev(() => { window.__seen = []; });
    await page.keyboard.down('ArrowRight');
    const got = await until(i => { const st = __DDW3.world.bits.has(i) ? 'got' : window.__bitDrawn(i); window.__seen.push(st); return st === 'got'; }, q.i, 60000);
    // (if she walks under one that is high up, a hop reaches it)
    let hopped = false; if (!got) { await page.keyboard.up('ArrowRight'); hopped = true; }
    await page.keyboard.up('ArrowRight');
    const seen = await ev(() => window.__seen), bad = seen.filter(s => s !== 'drawn' && s !== 'got' && s !== 'out of view'), lastIn = seen.lastIndexOf('out of view');
    const near = seen.slice(Math.max(0, seen.length - 12), -1); // (the last moments before she touches it)
    const popSeen = got ? await until(i => window.__bitDrawn(i, 1.4) === 'drawn', q.i, 600).then(r => r) : false;
    await sleep(900); const gone = await ev(i => window.__bitDrawn(i), q.i);
    check(`star bit at x ${q.x.toFixed(1)}, y ${q.y.toFixed(1)}: walking up to it, it stays on screen every moment until she touches it`, got && !bad.length && near.length > 0 && near.every(s => s === 'drawn'), JSON.stringify({ got, hopped, n: seen.length, bad: [...new Set(bad)], tail: near.slice(-6) }));
    check(`...touching it counts it, it pops up and away, then it is gone`, got && popSeen && gone === 'not among the drawn', JSON.stringify({ popSeen, gone }));
  }
  // (the family's second recording: flying the sky whale over the park, not one star bit could be seen down below) from
  //  the whale, every star bit she has not collected yet that is in the camera's view is drawn
  for (const wx of [60, 120, 175]) {
    await ev(wx => { const D = __DDW3, P = D.player; if (P.ride) P.ride = null; P.layer = ''; P.x = wx; P.y = 9; P.vx = P.vy = 0; D.G.whale.g.position.set(wx, 8, -1.2); P.ride = { type: 'whale', u: 0, alt: 8 }; }, wx); await sleep(3500);
    const W = await ev(() => { const D = __DDW3, out = { drawn: 0, missing: [] }; D.G.bitSpots.forEach(([x, y], i) => { if (D.world.bits.has(i)) return; const st = window.__bitDrawn(i); if (st === 'drawn') out.drawn++; else if (st !== 'out of view') out.missing.push([i, st]); }); out.ride = D.player.ride && D.player.ride.type; return out; });
    check(`flying the sky whale over x ${wx}: every star bit below in view is drawn`, W.ride === 'whale' && W.drawn > 0 && !W.missing.length, JSON.stringify({ ...W, missing: W.missing.slice(0, 5) }));
  }
  await ev(() => { const P = __DDW3.player; P.ride = null; P.y = 0; });
  const after = await ev(() => ({ n: __DDW3.world.bits.size, label: document.getElementById('bitsCount').textContent }));
  check('the ⭐ counter shows every star bit she has', after.label === String(after.n), JSON.stringify(after));
  await ev(() => __DDW3.save()); await page.reload(); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  check('after a reload the star bits she collected are still counted', await ev(n => __DDW3.world.bits.size === n, after.n));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) { await page.locator('#playBtn').click(); await sleep(2000); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
