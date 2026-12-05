// (build 234) MARS'S GIANT CLIMBING WALL: hold the real ▲ to climb all the way up (▲ was a JUMP too, which let go of the wall at
// once), then 🐾 by the pole at the top hoists the flag, four pulls: it waves and the Olympus Mons fact.
// All with the real keys (e = 🐾, arrows).
// usage: NODE_PATH=$(npm root -g) node tests/mars-climb-flag.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'mars'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.marsFlag && !!__DDW3.G.interact.find(i => i.disc === 'marsclimbgo'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the giant climbing wall and its flag pole are on Mars', await until(() => !!__DDW3.G.marsFlag && !!__DDW3.G.interact.find(i => i.disc === 'marsclimbgo'), null, 60000));
  const F = await ev(() => ({ x: __DDW3.G.marsFlag.x, top: __DDW3.G.marsFlag.top, wx: __DDW3.G.interact.find(i => i.disc === 'marsclimbgo').x }));
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x + 1; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, F.wx); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e'); check('real 🐾 at the wall: she starts climbing', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'rockclimb', null, 30000));
  // hold the real ▲: she climbs and does not let go
  await page.keyboard.down('ArrowUp');
  const early = await ev(() => new Promise(res => { const P = __DDW3.player, R = P.ride, t0 = R.t; const f = () => { if (P.ride !== R) return res({ lost: true, end: R.end, y: P.y }); if (R.t - t0 > 1.5) return res({ lost: false, y: P.y }); requestAnimationFrame(f); }; f(); }));
  check('holding real ▲ climbs and does not let go of the wall (build 234 fix)', !early.lost && early.y > 2, JSON.stringify(early));
  const top = await ev(() => new Promise(res => { const P = __DDW3.player, t0 = performance.now(); let R0 = P.ride; const f = () => { if (!P.ride || performance.now() - t0 > 400000) return res({ end: R0 && R0.end, y: P.y }); requestAnimationFrame(f); }; f(); }));
  await page.keyboard.up('ArrowUp');
  check('holding real ▲ climbs all the way to the top (30 m)', top.end === 'top' && top.y > F.top - .5, JSON.stringify(top));
  // the flag: four real 🐾 by the pole
  await ev(F => { const P = __DDW3.player; P.x = F.x + .3; P.y = F.top; P.vx = P.vy = 0; P.grounded = true; }, F); await sleep(600);
  const ups = []; for (let i = 0; i < 4; i++) { await page.keyboard.press('e'); await until(n => __DDW3.G.marsFlag.up >= n, i + 1, 10000); ups.push(await ev(() => __DDW3.G.marsFlag.up)); await sleep(300); }
  const flown = await until(() => __DDW3.world.disc.has('marsclimbflag'), null, 10000);
  await sleep(1500); if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'mars-climb-flag.jpg'), type: 'jpeg', quality: 85 });
  check('four real 🐾 by the pole hoist the flag to the top: it waves, and the Olympus Mons fact', flown && ups.join() === '1,2,3,4', ups.join());
  check('a fifth 🐾 only flutters it (no errors, still up)', await (async () => { await page.keyboard.press('e'); await sleep(500); return (await ev(() => __DDW3.G.marsFlag.up)) === 4; })());
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the flag makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
