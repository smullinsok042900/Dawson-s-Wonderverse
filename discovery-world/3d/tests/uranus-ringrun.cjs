// (build 217) THE RING RUN on Uranus: thirteen upright glowing rings over the bowling lane; she walks (real ▶) through the low
// ones and jumps (real JUMP) through the high ones; each lights up and is counted; all thirteen make the sky rings shine.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-ringrun.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  check('thirteen rings stand over the bowling lane', await until(() => !!__DDW3.G.ringRun && __DDW3.G.ringRun.hoops().length === 13, null, 60000));
  const hoops = await ev(() => __DDW3.G.ringRun.hoops());
  const put = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  // walking UNDER a high ring (no jump) does not count it
  const hi = hoops.find(h => h.y > 2.5); await put(hi.x - 1.8); await sleep(300); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x + 1, hi.x, 20000); await page.keyboard.up('ArrowRight');
  check('walking under a high ring does not count it (jump through!)', !(await ev(x => __DDW3.G.ringRun.hoops().find(h => h.x === x).lit, hi.x)));
  let jumps = 0;
  for (let i = 0; i < hoops.length; i++) { const h = hoops[i]; if (h.lit) continue;
    for (let tr = 0; tr < 6; tr++) { if (await ev(i => __DDW3.G.ringRun.hoops()[i].lit, i)) break;
      await put(h.x - (h.y > 2.5 ? 1.3 : 1.8)); await until(() => __DDW3.player.grounded, null, 5000); await sleep(200);
      await page.keyboard.down('ArrowRight'); if (h.y > 2.5) { jumps++; await page.keyboard.press(' '); }
      await until(([i, x]) => __DDW3.G.ringRun.hoops()[i].lit || __DDW3.player.x > x + 1.2, [i, h.x], 15000); await page.keyboard.up('ArrowRight'); await until(() => __DDW3.player.grounded, null, 5000); } }
  const lit = await ev(() => __DDW3.G.ringRun.hoops().filter(h => h.lit).length), n = await ev(() => __DDW3.G.ringRun.n);
  check('walking through the low rings and jumping through the high ones lights all thirteen', lit === 13 || (await ev(() => __DDW3.world.disc.has('uranusringrun'))), `lit ${lit}, count ${n}, jumps ${jumps}`);
  check('all thirteen: the sky rings shine and the fact', await ev(() => __DDW3.world.disc.has('uranusringrun')));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'uranus-ringrun.jpg'), type: 'jpeg', quality: 85 });
  check('later the rings are ready to run again', await until(() => __DDW3.G.ringRun.n === 0 && __DDW3.G.ringRun.hoops().every(h => !h.lit), null, 90000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
