// (build 203) Saturn: BUILD SATURN'S RINGS: hop on the five ice lumps (or tap them); each sends its ice to the little Saturn and its
// ring grows a band; five: the whole ring. usage: NODE_PATH=$(npm root -g) node tests/saturn-rings.cjs [index.html] (DDW_FLAGS=\&norender; SHOT=file.jpg)
const { chromium } = require('playwright'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'saturn'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'saturn' && !__DDW3.player.ride, null, 240000);
  check('Saturn: the little Saturn with no rings stands by the ice lumps', await until(() => __DDW3.G.saturnRing && __DDW3.G.saturnRing.bands === 0, null, 60000));
  const S = await ev(() => ({ x: __DDW3.G.saturnRing.ICEX, t: __DDW3.G.saturnRing.ICET }));
  const ringDrawn = () => ev(() => { const r = __DDW3.G.saturnRing.mini.children[0]; return r.visible ? r.geometry.drawRange.count : 0; });
  check('...its ring is not drawn yet', (await ringDrawn()) === 0);
  for (let k = 0; k < 4; k++) { await ev(a => { const P = __DDW3.player; P.x = a[0]; P.y = a[1]; P.vy = 0; P.vx = 0; P.grounded = true; }, [S.x[k], S.t[k]]);
    await until(k => __DDW3.G.saturnRing.bands === k + 1, k, 10000); }
  check('hopping onto four ice lumps: four bands of ice', (await ev(() => __DDW3.G.saturnRing.bands)) === 4);
  check('...and the ring is drawn band by band (more of it each time)', await until(() => { const r = __DDW3.G.saturnRing.mini.children[0], g = r.geometry, full = g.index ? g.index.count : g.attributes.position.count; return r.visible && Math.abs(g.drawRange.count - full * .8) < 2; }, null, 10000));
  await ev(() => { const P = __DDW3.player; P.x -= 6; P.y = 0; P.grounded = true; });
  const tapped = await ev(x => { let hit = null; for (const q of __DDW3.G.taps) { if (q.isMesh && Math.abs(q.position.x - x) < .01 && Math.abs(q.position.z + 1.2) < .01) hit = q; } if (!hit) return false; hit.userData.tap(); return true; }, S.x[4]);
  check('tapping the fifth ice lump sends its ice too: ALL FIVE bands, the whole ring', tapped && await until(() => __DDW3.G.saturnRing.done, null, 10000));
  check('...the fact plays and it is counted', await until(() => __DDW3.world.disc.has('saturnrings5'), null, 10000));
  if (process.env.SHOT) { await ev(a => { const P = __DDW3.player; P.x = a - 3; P.y = 0; P.grounded = true; }, S.x[0]); await sleep(4000); await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 80 }); }
  check('the same lump again does not count twice', await ev(k => !__DDW3.G.saturnRing.add(k), 0));
  await ev(() => __DDW3.G.saturnRing.mini.userData.tap());
  check('a tap on the little Saturn clears its rings to build them again', await until(() => __DDW3.G.saturnRing.bands === 0, null, 5000) && (await ringDrawn()) === 0);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
