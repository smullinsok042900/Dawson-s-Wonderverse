// (helper/expand) JUNGLE ISLAND'S RAIN STICK AND PUDDLE SPLASH, on the landing after the vine swings (x +80 to +100).
// With the real keys: the 🐾 by the rain stick makes it rain, five puddles fill her lane, walking through them with ▶
// splashes each one and opens its flower, all five is a discovery, it can rain again, nothing blocks her lane, no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/jungle-puddles.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'jungle'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  check('the rain stick is built with the landing', await until(() => !!__DDW3.G.junglePuddles, null, 60000));
  const J = await ev(() => ({ sx: __DDW3.G.junglePuddles.sx, stand: __DDW3.G.junglePuddles.stand, xs: __DDW3.G.junglePuddles.xs }));
  check('it stands in the empty stretch after the vine swings', J.sx - X > 78 && J.sx - X < 102 && J.xs.every(x => x - X > 76 && x - X < 104), (J.sx - X).toFixed(1));
  await put(J.stand - 6); await sleep(600); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, J.stand - .4, 60000); await page.keyboard.up('ArrowRight'); await sleep(800); // (she walks up to the 🐾 spot beside the rain stick, as a child would)
  check('the 🐾 by the rain stick offers it', await ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const e = Math.abs(it.x - P.x); if (e < d && Math.abs((it.y || 0) - P.y) < 3) { d = e; best = it; } } return best && best.icon === '🌧️'; }));
  await page.keyboard.press('e');
  check('the real 🐾 shakes the rain stick and it rains', await until(() => __DDW3.G.junglePuddles.rains === 1, null, 8000));
  check('five puddles fill up in her lane', await until(() => __DDW3.G.junglePuddles.puddles().every(p => p.out && p.s > .9), null, 30000), JSON.stringify(await ev(() => __DDW3.G.junglePuddles.puddles())));
  await sleep(3000); check('they stay there after the rain (no timer)', await ev(() => !__DDW3.G.junglePuddles.raining && __DDW3.G.junglePuddles.puddles().every(p => p.out)));
  check('the flowers are still closed', await ev(() => __DDW3.G.junglePuddles.flowers().every(s => s < .5)));
  await put(J.xs[0] - 4); await sleep(600); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, J.xs[4] + 2, 60000); await page.keyboard.up('ArrowRight');
  const n = await ev(() => __DDW3.G.junglePuddles.splashed);
  check('walking through them with the real ▶ splashes all five, and it is a discovery', n === 5 && await until(() => __DDW3.world.disc.has('junglepuddles'), null, 8000), 'splashed ' + n);
  check('every flower opened', await until(() => __DDW3.G.junglePuddles.flowers().every(s => s > .9), null, 8000), JSON.stringify(await ev(() => __DDW3.G.junglePuddles.flowers())));
  check('the puddles are gone', await ev(() => __DDW3.G.junglePuddles.puddles().every(p => !p.out)));
  await put(J.stand); await sleep(800); await page.keyboard.press('e');
  check('then it rains again', await until(() => __DDW3.G.junglePuddles.rains === 2, null, 8000));
  await put(X + 70); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 106, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ through the stretch (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
