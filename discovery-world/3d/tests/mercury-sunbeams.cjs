// (build 216) CATCH THE SUNBEAMS on Mercury: 🐾 under the giant Sun sends eight sunbeams drifting down; they wait at
// different heights (the high ones need a jump); she runs (real ◀ ▶) and jumps (real JUMP) into them; each charges the
// sleepy solar robot; all eight wake it up (it dances, a fact); later it naps and the Sun can send more.
// usage: NODE_PATH=$(npm root -g) node tests/mercury-sunbeams.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'mercury'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  check('the sleepy solar robot is there', await until(() => !!__DDW3.G.sunbeams, null, 60000));
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = 0; }, X + 58); await sleep(500);
  const t0 = await ev(() => __DDW3.G.sunbeams.list().every(o => o.got)); await page.keyboard.press('e');
  check('🐾 under the giant Sun sends eight sunbeams down', t0 && await until(() => __DDW3.G.sunbeams.list().filter(o => !o.got).length === 8, null, 8000));
  check('they drift down and wait at different heights (some need a jump)', await until(() => __DDW3.G.sunbeams.list().every(o => o.y < 4.6), null, 30000) && (await ev(() => __DDW3.G.sunbeams.list())).some(o => o.y > 3.4), JSON.stringify((await ev(() => __DDW3.G.sunbeams.list())).map(o => o.y)));
  const walkTo = async tx => { for (let n = 0; n < 120; n++) { const x = await ev(() => __DDW3.player.x), d = tx - x; if (Math.abs(d) < .45) break; const k = d > 0 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(k); await sleep(Math.min(300, 50 + Math.abs(d) * 25)); await page.keyboard.up(k); await sleep(60); } };
  const list = await ev(() => __DDW3.G.sunbeams.list()); let jumped = 0;
  for (const [i, o] of [...list.entries()].sort((a, c) => a[1].x - c[1].x)) { await walkTo(o.x); await until(() => __DDW3.player.grounded, null, 8000);
    if (o.y > 2.5) { jumped++; for (let k = 0; k < 4; k++) { await page.keyboard.press(' '); if (await until(i => __DDW3.G.sunbeams.list()[i].got, i, 3500)) break; await until(() => __DDW3.player.grounded, null, 8000); await walkTo(o.x); } }
    else await until(i => __DDW3.G.sunbeams.list()[i].got, i, 4000); }
  const g = await ev(() => __DDW3.G.sunbeams.got);
  check('walking and jumping into them catches all eight (the high ones with a jump)', (g === 8 || (await ev(() => __DDW3.G.sunbeams.awake))) && jumped >= 2, 'got ' + g + ', jumped for ' + jumped);
  check('all eight: the robot wakes up and dances (and the fact)', await until(() => __DDW3.G.sunbeams.awake && __DDW3.world.disc.has('mercurysunbeams'), null, 8000));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'mercury-sunbeams.jpg'), type: 'jpeg', quality: 85 });
  check('later it naps again, and the Sun sends more', await until(() => !__DDW3.G.sunbeams.awake, null, 90000) && (await ev(() => { __DDW3.G.sunbeams.go(); return __DDW3.G.sunbeams.list().filter(o => !o.got).length; })) === 8);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
