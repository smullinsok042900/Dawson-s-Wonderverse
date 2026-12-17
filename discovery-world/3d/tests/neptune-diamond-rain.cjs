// (build 279, the whole-game review) NEPTUNE'S DIAMOND RAIN, before the skydive chamber. With the real keys: the 🐾 under
// the storm cloud makes six diamonds rain into her lane, they stay on the ice, walking over them with ◀ ▶ collects them,
// all six is a discovery, the cloud can rain again, nothing blocks her lane, and no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/neptune-diamond-rain.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'neptune'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  await put(X + 225); check('the Diamond Rain cloud is built when she walks near', await until(() => !!__DDW3.G.diamondRain, null, 60000));
  const cx = await ev(() => __DDW3.G.diamondRain.cx); check('the cloud is in the empty stretch before the skydive chamber', cx - X > 225 && cx - X < 250, (cx - X).toFixed(1));
  await put(cx); await sleep(800); await page.keyboard.press('e');
  check('the real 🐾 under the cloud makes it rain', await until(() => __DDW3.G.diamondRain.rains === 1, null, 8000));
  check('six diamonds land on the ice in her lane', await until(() => __DDW3.G.diamondRain.ds.every(d => d.st === 'ground' || d.st === 'got'), null, 30000),
    JSON.stringify(await ev(() => __DDW3.G.diamondRain.ds.map(d => [d.st, +(d.x - __DDW3.G.diamondRain.cx).toFixed(1), +d.m.position.y.toFixed(2), +d.m.position.z.toFixed(1)]))));
  await sleep(4000); check('they stay there (no timer)', await ev(() => __DDW3.G.diamondRain.ds.every(d => d.st !== 'none')));
  check('🐾 again does not rain while diamonds are still out', await (async () => { await page.keyboard.press('e'); await sleep(1500); return ev(() => __DDW3.G.diamondRain.rains === 1); })());
  await put(cx - 9); await sleep(600); await page.keyboard.down('ArrowRight'); await until(c => __DDW3.player.x > c + 8.5, cx, 60000); await page.keyboard.up('ArrowRight');
  const g = await ev(() => __DDW3.G.diamondRain.got);
  check('walking over them with the real ▶ collects all six, and it is a discovery', g === 6 && await until(() => __DDW3.world.disc.has('neptunediamonds'), null, 8000), 'got ' + g);
  await put(cx); await sleep(800); await page.keyboard.press('e');
  check('then the cloud rains again', await until(() => __DDW3.G.diamondRain.rains === 2, null, 8000));
  await put(X + 222); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 252, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ through the stretch (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
