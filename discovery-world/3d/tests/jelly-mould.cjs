// (helper/expand) THE SQUISHY JELLY WORLD'S RAINBOW JELLY MOULD, in area 2 (x +196 to +208) past the jelly slide. With
// the real keys: three 🐾 by the table pour three layers of jelly and a cherry pops on top (a discovery), jumping next to
// it with the real JUMP makes it wobble, the 🐾 then eats it, and a new one can be made; nothing blocks her lane; no errors.
// usage: NODE_PATH=$(npm root -g) node tests/jelly-mould.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  await put(X + 190); check('the jelly table is built when she walks near', await until(() => !!__DDW3.G.jellyMould, null, 60000));
  const J = await ev(() => __DDW3.G.jellyMould.J), JS = await ev(() => __DDW3.G.jellyMould.stand);
  check('it is in the empty stretch past the jelly slide', J - X > 195 && J - X < 210, (J - X).toFixed(1));
  await put(JS - 6); await sleep(600); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, JS - .4, 60000); await page.keyboard.up('ArrowRight'); await sleep(800); // (she walks up to the 🐾 spot beside the table)
  check('the 🐾 by the table offers to pour', (await paw()) === '🍮', String(await paw()));
  for (let i = 1; i <= 3; i++) { await page.keyboard.press('e');
    check(`the real 🐾 pours layer ${i}`, await until(i => __DDW3.G.jellyMould.layers === i && !__DDW3.G.jellyMould.busy, i, 30000), String(await ev(() => __DDW3.G.jellyMould.layers))); await sleep(500); }
  check('three layers: a cherry on top, and it is a discovery', await until(() => __DDW3.G.jellyMould.cherry >= 1 && __DDW3.world.disc.has('jellymould'), null, 10000));
  await until(() => !__DDW3.G.jellyMould.wobbling, null, 10000); await page.keyboard.press(' ');
  check('a real JUMP next to it makes it wobble', await until(() => __DDW3.G.jellyMould.wobbling, null, 10000));
  await sleep(1500); check('the 🐾 now offers to eat it', (await paw()) === '😋', String(await paw()));
  await page.keyboard.press('e');
  check('the real 🐾 eats it all up', await until(() => __DDW3.G.jellyMould.rounds === 1 && __DDW3.G.jellyMould.layers === 0 && __DDW3.G.jellyMould.lay.every(v => v === 0), null, 30000));
  await sleep(800); await page.keyboard.press('e');
  check('and a new jelly can be made', await until(() => __DDW3.G.jellyMould.layers === 1, null, 30000));
  await put(X + 186); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 214, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ past the table (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
