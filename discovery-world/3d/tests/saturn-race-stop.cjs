// (build 272) SATURN'S RING RACEWAY: THE PAW STOPS THE RACE. In a race (not a free drive) she was held in for all three laps:
// no input just cruised on. Now the real 🐾 stops the race whenever she wants: the kart drives back down to the pad and she
// steps off. With the real keys (e = 🐾 to start at the kart, e again to stop, ► to drive a little).
// usage: NODE_PATH=$(npm root -g) node tests/saturn-race-stop.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'saturn'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.saturnRace)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the Ring Raceway is there', await until(() => !!__DDW3.G.saturnRace, null, 60000));
  const pad = await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnracego').x);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, pad);
  await sleep(1500); await page.keyboard.press('e');
  check('real 🐾 at the kart: the race starts (a race with the two racers, not a free drive)', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'ringrace' && !__DDW3.player.ride.free, null, 20000), JSON.stringify(await ev(() => { const R = __DDW3.player.ride; return R && { type: R.type, free: !!R.free }; })));
  check('the countdown, then she is racing', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'ringrace' && __DDW3.player.ride.maxV > 5, null, 60000));
  await page.keyboard.down('ArrowRight'); await sleep(3000); await page.keyboard.up('ArrowRight');
  const before = await ev(() => { window.__race = __DDW3.player.ride; return { laps: __DDW3.player.ride ? (__DDW3.player.ride.laps || 0) : -1 }; });
  await page.keyboard.press('e');
  const off = await until(() => !__DDW3.player.ride, null, 60000);
  const p = await ev(x => ({ y: +__DDW3.player.y.toFixed(2), dx: +(__DDW3.player.x - x).toFixed(1), ride: !!__DDW3.player.ride, lapsAtEnd: (window.__race && window.__race.laps) || 0 }), pad);
  check('the real 🐾 stops the race before the three laps: the kart drives back down and she steps off by the pad', off && before.laps < 3 && p.lapsAtEnd < 3 && p.y < .3 && Math.abs(p.dx) < 6, JSON.stringify(before) + ' ' + JSON.stringify(p));
  await sleep(1500); await page.keyboard.press('e'); check('and 🐾 at the kart starts another race', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'ringrace', null, 20000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
