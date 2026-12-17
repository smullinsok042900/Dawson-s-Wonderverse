// (helper/expand) THE GIANT TOY UNIVERSE'S GIANT DOMINOES, in area 3 (x +248 to +266) under the wooden coaster. With the
// real keys: the 🐾 by the first domino pushes it, all twelve fall one after another and the last rings the bell (a
// discovery), the 🐾 again stands them all back up, they can be pushed again, nothing blocks her lane, no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/toy-dominoes.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'toy'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const paw = () => ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const e = Math.abs(it.x - P.x); if (e < d && Math.abs((it.y || 0) - P.y) < 3) { d = e; best = it; } } return best && best.icon; });
  await put(X + 245); check('the dominoes are built when she walks near', await until(() => !!__DDW3.G.dominoes, null, 60000));
  const D = await ev(() => ({ x0: __DDW3.G.dominoes.x0, bx: __DDW3.G.dominoes.bx }));
  check('they stand in the empty stretch of area 3', D.x0 - X > 244 && D.bx - X < 270, (D.x0 - X).toFixed(1) + '..' + (D.bx - X).toFixed(1));
  await put(D.x0 - 1.2); await sleep(800);
  check('the 🐾 by the first domino offers a push', (await paw()) === '👉', String(await paw()));
  await page.keyboard.press('e');
  check('the real 🐾 pushes the first domino', await until(() => __DDW3.G.dominoes.pushes === 1, null, 8000));
  check('all twelve fall, one after another, and the last rings the bell (a discovery)', await until(() => __DDW3.G.dominoes.phase === 'down' && __DDW3.G.dominoes.fallen() === 12 && __DDW3.world.disc.has('toydominoes'), null, 60000), String(await ev(() => __DDW3.G.dominoes.fallen())));
  await sleep(1500); check('the 🐾 now offers to stand them up', (await paw()) === '🔄', String(await paw()));
  await page.keyboard.press('e');
  check('the real 🐾 stands them all back up', await until(() => __DDW3.G.dominoes.phase === 'up' && __DDW3.G.dominoes.fallen() === 0 && __DDW3.G.dominoes.ds.every(d => d.th === 0), null, 30000));
  await sleep(800); await page.keyboard.press('e');
  check('and they can be pushed again', await until(() => __DDW3.G.dominoes.pushes === 2 && __DDW3.G.dominoes.rings === 2, null, 60000));
  await put(X + 238); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 272, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ past the dominoes (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
