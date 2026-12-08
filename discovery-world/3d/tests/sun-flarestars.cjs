// (build 258) THE SUN: CATCH THE SUN STARS on the Solar Flare Coaster. Three golden stars hang over the track (the top of the
// lift hill, the top of the loop, the top of the camel hill), made on the first ride and shown only while she rides; the car slows over each hilltop,
// the voice calls JUMP, and a real JUMP (the space key) as the car passes under one catches it. All three on one ride: the
// solar-flare fact. A JUMP far from a star catches nothing; a missed star is back next ride.
// usage: NODE_PATH=$(npm root -g) node tests/sun-flarestars.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.z = 0; P.vx = P.vy = 0; P.grounded = y === 0; }, [x, y]);
  const run = id => ev(id => { const it = __DDW3.G.interact.find(i => i.disc === id); if (!it) return false; it.run(); return true; }, id);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').tap(); await sleep(1500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'sun'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.spaceHere() === 'sun', null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await put(X + 112); await until(() => !!__DDW3.G.interact.find(i => i.disc === 'suncoaster') && !!__DDW3.G.sunFlareStars, null, 120000); await sleep(800);
  const st = () => ev(() => { const F = __DDW3.G.sunFlareStars, R = __DDW3.player.ride; return { got: F.got, stars: F.stars(), u: R && R.u, v: R && R.v, ride: !!R }; });
  let s = await st(); check('before the first ride the stars are not even made (nothing added to the Sun until she rides)', s.stars.length === 0 && s.got === 0, JSON.stringify(s.stars));
  await put(X + 166); await sleep(300);
  for (let n = 0, last = -1, same = 0; n < 40 && same < 3; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(800); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
    // ride 1: JUMP right at the start (no star near), then let every star go by: none caught
  await run('suncoaster'); s = await st(); const LEN = await ev(() => __DDW3.G.sunFlareStars.LEN); check('the ride starts and three stars appear over the track', s.ride && s.stars.length === 3 && s.stars.every(q => q.vis), JSON.stringify(s));
  await sleep(200); await page.keyboard.press(' '); await sleep(300); s = await st(); check('a JUMP far from the stars catches nothing', s.got === 0 && s.ride, JSON.stringify({ got: s.got, u: s.u }));
  await until(() => !__DDW3.player.ride, null, 240000); s = await st();
  check('no JUMP: no star; the stars hide again after the ride', s.got === 0 && s.stars.every(q => !q.vis), JSON.stringify(s));
  // ride 2: JUMP as the car comes under each star (the test watches where the car is and presses the real space key)
  await put(X + 166); await sleep(300); await run('suncoaster'); let slow = 99, shot = false; const t0 = Date.now(), log = [];
  while (Date.now() - t0 < 300000) { s = await st(); if (!s.ride) break;
    const nx = s.stars.find(q => !q.got && (s.u - q.u) * LEN < 2.5); if (!nx) { await sleep(30); continue; }
    const du = (s.u - nx.u) * LEN; if (du > -8 && du < 2) slow = Math.min(slow, s.v);
    if (du > -3.5) { await page.keyboard.press(' '); log.push([Math.round(du * 10) / 10, Math.round(s.v)]); if (drawn && !shot) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-flarestars.jpg'), type: 'jpeg', quality: 85 }); } await sleep(150); }
    else await sleep(30); }
  s = await st();
  check('a real JUMP as the car passes under each star catches all three: the solar-flare fact', s.got === 3 && (await until(() => __DDW3.world.disc.has('sunflarestars'), null, 10000)), JSON.stringify({ got: s.got, log }));
  check('the car slows over the hilltops where the stars hang', slow <= 9, 'slowest ' + slow.toFixed(1));
  await until(() => !__DDW3.player.ride, null, 240000); s = await st();
  check('the ride still comes home at the station', !s.ride && Math.abs(await ev(() => __DDW3.player.y)) < 2, JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the Sun stars make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
