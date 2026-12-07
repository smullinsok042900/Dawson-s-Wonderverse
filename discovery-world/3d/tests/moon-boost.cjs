// (build 254) THE GIANT MOON COASTER: ROCKET BOOSTERS. Glowing orange rings mark the track's three booster stretches; as
// the train comes to them the real JUMP key (space) fires a big rocket boost (more speed that fades over about 3 s, sparks);
// three boosts in one ride: the Moon fact. JUMP away from the rings only gives a hint; a ride without JUMP is the same as
// before (the boosters still push the train). With the real keys (e = 🐾 boards at the station, space = JUMP).
// usage: NODE_PATH=$(npm root -g) node tests/moon-boost.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'moon'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'moon' && !__DDW3.player.ride, null, 240000);
  check('the Moon coaster is built, with its three booster stretches', await until(() => __DDW3.G.moonCoaster && __DDW3.G.moonCoaster.ready, null, 180000) && (await ev(() => (__DDW3.G.moonCoaster.boosters || []).length)) === 3, JSON.stringify(await ev(() => (__DDW3.G.moonCoaster.boosters || []).map(B => [B.a, B.b]))));
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4 && drawn; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const ride = async (boost) => {
    await ev(() => { const P = __DDW3.player, C = __DDW3.G.moonCoaster; P.ride = null; P.x = C.stationX - 1; P.y = .7; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }); await sleep(1200);
    await page.keyboard.press('e'); const on = await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'coaster', null, 20000);
    let early = null, kickMax = 1, shot = false, pressed = 0; const t0 = Date.now();
    while (Date.now() - t0 < 1500000) { const s = await ev(() => { const R = __DDW3.player.ride; if (!R || R.type !== 'coaster') return null; const C = R.C;
        return { i: R.i, kick: R.kick || 1, win: C.boosters.findIndex(B => R.i > B.a - 50 + 8 && R.i < B.b + 4), done: (R.boosted || []).length, t: R.t }; });
      if (!s) break; kickMax = Math.max(kickMax, s.kick);
      if (boost && early == null && s.i > 200 && s.win < 0) { await page.keyboard.press(' '); early = await ev(() => ({ boosted: (__DDW3.player.ride.boosted || []).length, kick: __DDW3.player.ride.kick || 1 })); }
      if (boost && s.win >= 0 && s.done <= s.win && pressed < 3) { const before = s.done; await page.keyboard.press(' '); pressed++; await until(n => (__DDW3.player.ride && (__DDW3.player.ride.boosted || []).length > n), before, 5000); }
      if (boost && drawn && !shot && s.kick > 1.2) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'moon-boost.jpg'), type: 'jpeg', quality: 85 }); }
      await sleep(80); }
    const L = await ev(() => window.__lastMoon); return { on, early, kickMax: +kickMax.toFixed(2), ...L, done: !(await ev(() => !!__DDW3.player.ride)), atStation: await ev(() => Math.abs(__DDW3.player.x - __DDW3.G.moonCoaster.exitX) < 4) }; };
  await ev(() => { const P = __DDW3.player; const f = () => { const R = P.ride; if (R && R.type === 'coaster') window.__lastMoon = { boosts: (R.boosted || []).length, secs: +R.t.toFixed(1) }; requestAnimationFrame(f); }; f(); });
  const r1 = await ride(true);
  check('JUMP away from the orange rings only gives a hint (no boost)', r1.early && r1.early.boosted === 0 && r1.early.kick === 1, JSON.stringify(r1.early));
  check('the real JUMP at each of the three boosters fires a rocket boost (faster), and the ride comes home to the station', r1.on && r1.boosts === 3 && r1.kickMax > 1.3 && r1.done && r1.atStation, JSON.stringify(r1));
  check('three boosts in one ride: the Moon fact', await ev(() => __DDW3.world.disc.has('moonboost')));
  const r2 = await ride(false);
  check('a ride without JUMP is as before: no boost, home to the station, and slower than the boosted ride', r2.on && r2.boosts === 0 && r2.kickMax === 1 && r2.done && r2.atStation && r2.secs > r1.secs, JSON.stringify({ boosted: r1.secs, plain: r2.secs, ...r2 }));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the boosters make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
