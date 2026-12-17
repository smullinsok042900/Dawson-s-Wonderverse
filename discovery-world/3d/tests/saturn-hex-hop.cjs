// (build 278, the whole-game review) SATURN'S HEXAGON HOP, after the Ring Raceway pad. With the real ▶: walking over the six
// hexagon tiles lights each one in its own colour, all six is a discovery (the hexagon storm), the tiles go dim again for
// another go, nothing blocks her lane, and no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/saturn-hex-hop.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'saturn'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  await put(X + 250); check('the Hexagon Hop is built when she walks near', await until(() => !!__DDW3.G.hexHop, null, 60000));
  const xs = await ev(() => __DDW3.G.hexHop.xs); check('six hexagon tiles', xs.length === 6, xs.map(x => (x - X).toFixed(1)).join(' '));
  const dim = await ev(() => __DDW3.G.hexHop.color(0));
  await put(xs[0] - 4); await sleep(800); await page.keyboard.down('ArrowRight');
  const lit = await until(() => __DDW3.world.disc.has('saturnhexagon'), null, 90000); await page.keyboard.up('ArrowRight');
  check('walking over all six with the real ▶ lights them and gives the hexagon-storm discovery', lit, 'lit ' + await ev(() => __DDW3.G.hexHop.n));
  const cols = await ev(() => __DDW3.G.hexHop.xs.map((_, t) => __DDW3.G.hexHop.color(t)));
  check('each lit tile has its own bright colour (not the dim sand colour)', cols.every(c => Math.abs(c[0] - dim[0]) + Math.abs(c[1] - dim[1]) + Math.abs(c[2] - dim[2]) > .2) && new Set(cols.map(c => c.map(v => v.toFixed(2)).join())).size === 6);
  check('the tiles go dim again for another go', await until(() => __DDW3.G.hexHop.n === 0 && __DDW3.G.hexHop.on.every(o => !o), null, 30000));
  await put(xs[0] - 4); await sleep(800); await page.keyboard.down('ArrowRight'); const again = await until(() => __DDW3.G.hexHop.done >= 2, null, 90000); await page.keyboard.up('ArrowRight');
  check('another go works', again);
  await put(X + 240); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 300, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ through the whole stretch (nothing in her lane)', walked, String(await ev(() => __DDW3.player.x.toFixed(1))));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
