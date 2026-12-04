// (build 186) THE SWINGING BLOCK TOWER in Toy Town: a block swings on the crane hook; tapping the button when it is over the
// tower stacks it; a miss tumbles off (try again, no losing); seven blocks: a cheer and a crash, then it starts again.
// usage: NODE_PATH=$(npm root -g) node tests/toy-tower.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(580)); await until(() => !!__DDW3.G.toyTower, null, 120000);
  const T = () => ev(() => { const t = __DDW3.G.toyTower; return { n: t.n, m: t.misses, best: t.best, hx: t.hookX, top: t.topX, ready: t.ready }; });
  const x1 = await ev(() => __DDW3.G.toyTower.hookX); await until(x => Math.abs(__DDW3.G.toyTower.hookX - x) > .3, x1, 20000);
  check('the block swings on the crane hook', Math.abs((await T()).hx - x1) > .3);
  // tap the button (its real tap handler) when the block is over the tower (or anywhere for the first block)
  const btnTap = cond => until(cond => { const t = __DDW3.G.toyTower; if (!t.ready) return false; const off = Math.abs(t.hookX - t.topX); if (cond === 'over' ? (t.n && off > .5) : off < 1.3) return false;
    let hit = null; __DDW3.scene.traverse(o => { if (!hit && o.userData && o.userData.tap && Math.abs(o.position.x - 578.6) < .01 && Math.abs(o.position.z + 1.55) < .01) hit = o; }); if (!hit) return false; hit.userData.tap({}); return true; }, cond, 40000);
  await btnTap('over'); await until(() => __DDW3.G.toyTower.best >= 1, null, 20000);
  await btnTap('over'); await until(() => __DDW3.G.toyTower.best >= 2, null, 20000);
  let s = await T(); check('a block dropped over the tower stacks on it', s.n === 2 && s.best >= 2, JSON.stringify(s));
  await btnTap('miss'); await until(() => __DDW3.G.toyTower.misses >= 1, null, 20000); await sleep(500);
  s = await T(); check('a block dropped beside the tower tumbles off (the tower stays)', s.m === 1 && s.n === 2, JSON.stringify(s));
  for (let k = 3; k <= 7; k++) { await btnTap('over'); await until(k => __DDW3.G.toyTower.best >= k || __DDW3.G.toyTower.n === 0, k, 20000); }
  check('seven blocks: a cheer and a crash', (await T()).best >= 7, JSON.stringify(await T()));
  check('after the crash the tower starts again with a new block', await until(() => __DDW3.G.toyTower.n === 0 && __DDW3.G.toyTower.ready, null, 30000));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'toy-tower.jpg'), type: 'jpeg', quality: 85 });
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
