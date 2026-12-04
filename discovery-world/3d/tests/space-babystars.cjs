// (build 181) THE LOST BABY STARS in open space: six little smiling stars hide near Jupiter, Saturn, Neptune, the Moon, Pluto
// and the Sun; flying the rocket up to one finds it (it twirls home); they stay found after a reload; all six: a party.
// usage: NODE_PATH=$(npm root -g) node tests/space-babystars.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  const go = async () => { await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').tap(); await sleep(1500);
    await ev(() => { const P = __DDW3.player; P.x = 120; P.y = 0; P.z = 0; }); await sleep(500); await ev(() => __DDW3.G.openRocket()); await until(() => document.querySelector('#rocketPanel.show'), null, 10000);
    const r = await page.locator('#rocketPanel .rkT[data-id=deep]').boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    await until(() => __DDW3.G.deep.active() && __DDW3.player.layer === 'deep', null, 120000); await sleep(1500); };
  await go();
  const babies = await ev(() => __DDW3.G.deep._t.babies());
  check('six lost baby stars are hiding in open space', babies.length === 6, babies.map(q => q[0]).join(','));
  for (const [id, x, y, z] of babies) { await ev(p => __DDW3.G.deep._t.place(p[0] + 8, p[1], p[2]), [x, y, z]); await until(id => __DDW3.world.disc.has('babystar_' + id), id, 20000);
    if (id === babies[0][0]) if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'space-babystar.jpg'), type: 'jpeg', quality: 85 }); }
  check('flying the rocket up to each one finds it; all six: "You found every lost baby star!"', await until(() => __DDW3.world.disc.has('babystars'), null, 10000));
  await ev(() => __DDW3.save && __DDW3.save()); await sleep(800); await go();
  check('they stay found after closing and opening the game', (await ev(() => __DDW3.G.deep._t.babies())).length === 0);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
