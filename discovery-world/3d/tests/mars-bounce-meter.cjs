// (build 235) MARS'S TRAMPOLINE PARK: THE BOUNCE METER. Beside the big ground trampoline a red ball slides up a pole to her
// highest bounce; normal bounces stay below the bell; holding the real ▲ as she lands bounces her up to the bell (18 m):
// DING and the Mars-gravity fact.
// usage: NODE_PATH=$(npm root -g) node tests/mars-bounce-meter.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'mars'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.bounceMeter && !!__DDW3.G.interact.find(i => i.disc === 'marsclimbgo'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the trampoline park and its bounce meter are on Mars', await until(() => !!__DDW3.G.bounceMeter && !!__DDW3.G.interact.find(i => i.disc === 'marsclimbgo'), null, 60000));
  const wx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'marsclimbgo').x);
  // make sure the trampolines are on the big (rocket) setting, as they start
  check('the trampolines are on the big-bounce setting', await ev(() => !__DDW3.G.marsTrampSwitch.soft));
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  // 1. drop her onto the big ground trampoline: normal bounces, no key
  await ev(wx => { const P = __DDW3.player; P.ride = null; P.x = wx + 11; P.y = 3; P.z = 0; P.vx = P.vy = 0; P.grounded = false; }, wx);
  const norm = await ev(() => new Promise(res => { const P = __DDW3.player, t0 = performance.now(); let bounces = 0, was = false, top = 0; const f = () => { top = Math.max(top, P.y); const up = P.vy > 0; if (up && !was) bounces++; was = up; if (bounces >= 3 || performance.now() - t0 > 90000) return res({ bounces, top, best: __DDW3.G.bounceMeter.best, rung: __DDW3.G.bounceMeter.rung }); requestAnimationFrame(f); }; f(); }));
  check('normal bounces (no key): the meter rises to her height but not to the bell', norm.bounces >= 3 && norm.best > 6 && norm.best < norm.top + .1 && !norm.rung, JSON.stringify(norm));
  // 2. hold the real ▲: big bounces up to the bell
  await page.keyboard.down('ArrowUp'); const rang = await until(() => __DDW3.G.bounceMeter.rung, null, 120000); const hi = await ev(() => ({ best: __DDW3.G.bounceMeter.best, y: __DDW3.player.y }));
  await sleep(1200); if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'mars-bounce-meter.jpg'), type: 'jpeg', quality: 85 }); await page.keyboard.up('ArrowUp');
  check('holding real ▲ as she lands bounces her up to the bell: DING and the Mars-gravity fact', rang && hi.best >= 18 && (await ev(() => __DDW3.world.disc.has('marstrampbell'))), JSON.stringify(hi));
  // 3. back on the ground the meter starts again
  await ev(wx => { const P = __DDW3.player; P.x = wx + 22; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, wx);
  check('walk off onto the ground: the meter starts again for the next go', await until(() => __DDW3.G.bounceMeter.best === 0 && !__DDW3.G.bounceMeter.rung, null, 30000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the bounce meter makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
