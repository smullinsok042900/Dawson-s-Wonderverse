// (build 198) THE SUNBEAM MIRRORS on the Sun's landing area: a sun lamp shines along the walkway; three mirrors stand in the
// beam, each under a crystal; a tap tips a mirror UP (the beam goes up into its crystal, which lights and stays lit) or back
// STRAIGHT (the beam passes on); the beam stops at the first mirror tipped up; all three crystals: a golden sun fountain.
// usage: NODE_PATH=$(npm root -g) node tests/sun-mirrors.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'sun'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'sun' && !__DDW3.player.ride, null, 240000);
  check('the sunbeam mirrors are on the Sun\'s landing area (three mirrors, three dark crystals)', await until(() => !!__DDW3.G.sunMirrors, null, 60000) && (await ev(() => __DDW3.G.sunMirrors.crystals.every(c => !c))));
  const MX = await ev(() => __DDW3.G.sunMirrors.MX);
  // tip a mirror with its real 🐾 action (she stands beside it)
  const tip = i => ev(([i, x]) => { const P = __DDW3.player; P.x = x; P.y = 0; const it = __DDW3.G.interact.find(q => q.disc === 'sunmirror' + i); if (!it) return false; it.run(); return true; }, [i, MX[i]]);
  const S = () => ev(() => ({ m: __DDW3.G.sunMirrors.mirrors, c: __DDW3.G.sunMirrors.crystals }));
  check('🐾 by the first mirror tips it up: the beam lights its crystal', await tip(0) && (await S()).c[0], JSON.stringify(await S()));
  await tip(1); let s = await S();
  check('the second mirror tipped up gets no light (the first mirror still stops the beam)', s.m[1] && !s.c[1], JSON.stringify(s));
  await tip(0); s = await S();
  check('tipping the first mirror straight again lets the beam through: the second crystal lights', !s.m[0] && s.c[1], JSON.stringify(s));
  await tip(1); await tip(2); s = await S();
  check('and the third: all three crystals shine (a golden sun fountain)', s.c.every(Boolean) && await ev(() => __DDW3.world.disc.has('sunmirrors3')), JSON.stringify(s));
  await ev(x => { const P = __DDW3.player; P.x = x; }, MX[1]); await sleep(3000);
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-mirrors.jpg'), type: 'jpeg', quality: 85 });
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
