// (helper/expand) THE SQUISHY JELLY WORLD'S JELLY DRUMS, in area 3 (x +295 to +302) between the jelly house and the gummy
// bear. With the real keys: four 🐾 by the drums bonk them big to little (each wobbles), then they play a tune by
// themselves (a discovery) and the 🐾 waits; then they can be played again; nothing blocks her lane; no errors.
// usage: NODE_PATH=$(npm root -g) node tests/jelly-drums.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'jelly'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const paw = () => ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const e = Math.abs(it.x - P.x); if (e < d && Math.abs((it.y || 0) - P.y) < 3) { d = e; best = it; } } return best && best.icon; });
  await put(X + 286); check('the jelly drums are built when she walks near', await until(() => !!__DDW3.G.jellyDrums, null, 60000));
  const X0 = await ev(() => __DDW3.G.jellyDrums.x0), ST = await ev(() => __DDW3.G.jellyDrums.stand);
  check('they are in the empty stretch past the jelly house', X0 - X > 290 && X0 - X + 6.6 < 304, (X0 - X).toFixed(1) + '..' + (X0 - X + 6.6).toFixed(1));
  await put(ST - 6); await sleep(600); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, ST - .4, 60000); await page.keyboard.up('ArrowRight'); await sleep(800);
  check('the 🐾 by the drums offers a bonk', (await paw()) === '🥁', String(await paw()));
  for (let i = 0; i < 4; i++) { await page.keyboard.press('e');
    check(`the real 🐾 bonks drum ${i + 1}, and it wobbles`, await until(i => __DDW3.G.jellyDrums.D[i].amp > 0 && (__DDW3.G.jellyDrums.next === (i + 1) % 4), i, 30000), String(await ev(() => __DDW3.G.jellyDrums.next)));
    await until(i => __DDW3.G.jellyDrums.D[i].amp === 0, i, 30000); }
  check('all four: they play a tune by themselves, and the 🐾 waits', await ev(() => __DDW3.G.jellyDrums.tune >= 0) && (await paw()) !== '🥁');
  check('the tune ends with the fact, and it is a discovery', await until(() => __DDW3.G.jellyDrums.rounds === 1 && __DDW3.world.disc.has('jellydrums'), null, 60000));
  await until(() => __DDW3.G.jellyDrums.D.every(d => d.amp === 0), null, 30000); await page.keyboard.press('e');
  check('and they can be played again', await until(() => __DDW3.G.jellyDrums.next === 1, null, 30000));
  await put(X + 286); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 306, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ past the drums (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
