// (helper/expand) TURTLE BEACH'S CONCH SHELL WAVE, in area 2 (x +170 to +190) where the sand along her lane was empty.
// With the real keys: the 🐾 by the conch blows it, a wave rolls up the beach and leaves five sea treasures in her lane,
// they stay (no timer), the 🐾 again does not send a new wave while they are out, walking over them with ▶ picks up all
// five (a discovery), the conch then calls another wave, nothing blocks her lane, no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/turtle-conch-wave.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'turtle'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  await put(X + 165); check('the conch shell is built when she walks near', await until(() => !!__DDW3.G.conchWave, null, 60000));
  const C = await ev(() => ({ cx: __DDW3.G.conchWave.cx, stand: __DDW3.G.conchWave.stand, xs: __DDW3.G.conchWave.xs }));
  check('it is in the empty stretch of area 2', C.cx - X > 165 && C.cx - X < 195 && C.xs.every(x => x - X > 160 && x - X < 200), (C.cx - X).toFixed(1));
  await put(C.stand - 6); await sleep(600); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, C.stand - .4, 60000); await page.keyboard.up('ArrowRight'); await sleep(800); // (she walks up to the 🐾 spot beside the conch)
  check('the 🐾 by the conch offers it', await ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const e = Math.abs(it.x - P.x); if (e < d && Math.abs((it.y || 0) - P.y) < 3) { d = e; best = it; } } return best && best.icon === '🐚'; }));
  await page.keyboard.press('e');
  check('the real 🐾 blows the conch and a wave comes', await until(() => __DDW3.G.conchWave.waves === 1, null, 8000));
  check('the wave leaves five treasures on the sand', await until(() => __DDW3.G.conchWave.phase === 'idle' && __DDW3.G.conchWave.items().every(s => s === 'sand'), null, 30000), JSON.stringify(await ev(() => __DDW3.G.conchWave.items())));
  await sleep(4000); check('they stay there (no timer)', await ev(() => __DDW3.G.conchWave.items().every(s => s === 'sand')));
  check('🐾 again does not send a new wave while treasures are out', await (async () => { await sleep(1500); await page.keyboard.press('e'); await sleep(2500); return ev(() => __DDW3.G.conchWave.waves === 1); })());
  await put(C.xs[0] - 4); await sleep(600); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, C.xs[4] + 2, 60000); await page.keyboard.up('ArrowRight');
  const g = await ev(() => __DDW3.G.conchWave.got);
  check('walking over them with the real ▶ picks up all five, and it is a discovery', g === 5 && await until(() => __DDW3.world.disc.has('turtleseatreasures'), null, 8000), 'got ' + g);
  await put(C.stand); await sleep(2000); await page.keyboard.press('e');
  check('then the conch calls another wave', await until(() => __DDW3.G.conchWave.waves === 2, null, 8000));
  await put(X + 150); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 205, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ through the stretch (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
