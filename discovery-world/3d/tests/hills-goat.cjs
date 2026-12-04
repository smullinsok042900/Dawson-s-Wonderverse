// (build 194) CLIMB WITH THE GOAT on Balloon Hills: the boulders are steps she can jump onto; the goat waits one rock above her;
// at the top they stand together and a bell rings; climbing down sends the goat back to the bottom rock; a tap still works.
// usage: NODE_PATH=$(npm root -g) node tests/hills-goat.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(-733)); await until(() => !!__DDW3.G.hillGoat, null, 120000);
  const G = () => ev(() => { const g = __DDW3.G.hillGoat; return { at: g.at, her: g.her, top: g.top, climbs: g.climbs }; });
  check('the goat waits on the bottom rock', (await G()).at === 0, JSON.stringify(await G()));
  // drop her onto rock i from just above it (as at the top of a jump); the game's own platform landing runs
  const onto = i => until(i => { const g = __DDW3.G.hillGoat, P = __DDW3.player, [x, h] = g.ROCKS[i]; if (g.her === i) return true; if (!(P.grounded && Math.abs(P.y - h) < .08 && Math.abs(P.x - x) < .3)) { P.x = x; if (P.grounded || P.y < h) { P.y = h + .8; P.vy = 0; P.grounded = false; } } return false; }, i, 60000);
  check('she can jump up onto the first rock', await onto(0), JSON.stringify(await G()));
  check('the goat hops one rock above her', await until(() => __DDW3.G.hillGoat.at === 1, null, 30000), JSON.stringify(await G()));
  await onto(1); await until(() => __DDW3.G.hillGoat.at === 2, null, 30000); await onto(2); await until(() => __DDW3.G.hillGoat.at === 3, null, 30000);
  check('it keeps one rock ahead as she climbs', (await G()).at === 3, JSON.stringify(await G()));
  await onto(3); await until(() => __DDW3.G.hillGoat.top, null, 20000); const s = await G();
  check('at the top they stand together and the bell rings', s.top && s.climbs === 1, JSON.stringify(s));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'hills-goat.jpg'), type: 'jpeg', quality: 85 });
  await ev(() => { const P = __DDW3.player; P.x = -733; P.y = 0; P.vy = 0; P.groundZ = 0; });
  check('climbing down sends the goat back to the bottom rock', await until(() => __DDW3.G.hillGoat.at === 0 && !__DDW3.G.hillGoat.top, null, 60000), JSON.stringify(await G()));
  check('a tap on the goat still works (the smoke test taps it)', await ev(() => { const S = __DDW3.G.expansion._S.find(s => s.d.id === 'hills'); const it = S.inter.find(i => i.x === -738); if (it) it.run(); return __DDW3.world.disc.has('goats'); }));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
