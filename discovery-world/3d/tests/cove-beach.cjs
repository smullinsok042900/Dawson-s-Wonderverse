// (build 275, the whole-game review) THE TREASURE COVE AS A REAL BEACH. The cove was bare sand with big dark-grey rocks;
// now it has palm trees, shells and starfish, umbrellas and a big seashell to listen to. Checks, with the real keys:
// the 🐾 by the big seashell plays the sea and says so (a new discovery), the treasure map still answers the 🐾, she can
// walk past the new beach things with the real ▶ (nothing in her lane).
// usage: NODE_PATH=$(npm root -g) node tests/cove-beach.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'cove'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  // the big seashell
  await put(X + 92); await sleep(1500);
  check('the 🐾 hint by the big seashell offers to listen', await until(() => !!__DDW3.G.interact.find(i => i.icon === '🐚'), null, 10000));
  await page.keyboard.press('e');
  check('the real 🐾 at the big seashell: she hears the sea (discovery)', await until(() => __DDW3.world.disc.has('seashell'), null, 8000));
  check('and the voice says so', await until(() => document.querySelector('#toast').textContent.includes('🐚'), null, 8000));
  // the treasure map still answers
  await put(X + 34); await sleep(1500); await page.keyboard.press('e');
  check('the treasure map by the old boat still answers the real 🐾', await until(() => __DDW3.world.disc.has('treasuremap'), null, 8000));
  // she walks past the new beach things with the real ▶ (nothing in her lane)
  await put(X + 50); await sleep(1000); await page.keyboard.down('ArrowRight');
  const walked = await until(x => __DDW3.player.x > x, X + 125, 60000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ from the umbrellas past the seashell and on (nothing blocks the lane)', walked, String(await ev(() => __DDW3.player.x.toFixed(1))));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
