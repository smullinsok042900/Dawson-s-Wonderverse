// (build 245) PASS THE RACERS on Saturn's Ring Raceway: both friendly racers start a little ahead; with the real ► (faster) and
// ▼ (the inside lane, the short way round) she overtakes them: a beep and a cheer each, and passing both gives the fact that
// Saturn's inner rings go round faster than its outer ones. Cruising with no keys, she does not pass them straight away.
// usage: NODE_PATH=$(npm root -g) node tests/saturn-pass.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnracego').run());
  check('the race starts', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'ringrace', null, 10000));
  const st = () => ev(() => { const R = __DDW3.player.ride; return R && R.type === 'ringrace' ? { passes: R.passes || 0, passed: [...(R.passed || [])], laps: R.laps || 0, lane: __DDW3.G.saturnRace.lane, t: R.t } : null; });
  await until(() => __DDW3.player.ride && __DDW3.player.ride.t > 4, null, 30000); await sleep(1500);
  const s0 = await st(); check('cruising with no keys, the racers stay ahead at first', s0 && s0.passes === 0, JSON.stringify(s0));
  await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowDown');
  const both = await until(() => { const R = __DDW3.player.ride; return !!(R && R.passed && R.passed.size === 2); }, null, 240000);
  await page.keyboard.up('ArrowDown'); await page.keyboard.up('ArrowRight'); const s1 = await st();
  check('with the real ► and ▼ (the inside lane) she overtakes both racers', both && s1.lane < -1.5, JSON.stringify(s1));
  check('passing both gives the inner-rings-go-faster fact', await until(() => __DDW3.world.disc.has('saturnpass'), null, 10000));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'saturn-pass.jpg'), type: 'jpeg', quality: 85 });
  check('the race still finishes and brings her back down', await until(() => !__DDW3.player.ride, null, 300000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('passing makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
