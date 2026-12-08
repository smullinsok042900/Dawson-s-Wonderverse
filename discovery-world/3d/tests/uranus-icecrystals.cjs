// (build 262) URANUS: ICE CRYSTALS OVER THE WINDING ICE TRAIL. Six glowing crystals hang just above the trail, one after
// each arch. Skating under one without a hop just passes it (no losing); the real JUMP as she skates under it hops her up
// to catch it. All six: the fact about Uranus's blue-green colour. The crystals are made on the first skate and shown only
// while skating. usage: NODE_PATH=$(npm root -g) node tests/uranus-icecrystals.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1), U0 = X + 110;
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const gx = X + 220 + 86; await put(gx); await sleep(3000);
  check('the winding ice trail is there, with no crystals made before the first skate', await until(() => !!__DDW3.G.iceCrystals && __DDW3.G.iceCrystals.list === null, null, 60000));
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const st = () => ev(() => { const C = __DDW3.G.iceCrystals, T = __DDW3.G.iceTrail, R = __DDW3.player.ride; return { on: !!(R && R.type === 'icetrail'), u: T ? T.u : 0, v: T ? T.v : 0, len: T ? T.len : 0, got: C.got, all: C.all, c: C.list ? C.list.map(c => ({ u: c.u, got: c.got, vis: c.m.visible })) : null }; });
  // first skate: no JUMP: she passes under the crystals, catching none (they stay for next time)
  await ev(() => __DDW3.G.interact.find(i => i.disc === 'uranusicetrail').run());
  check('the trail starts and the six crystals appear', await until(() => { const C = __DDW3.G.iceCrystals; return __DDW3.player.ride && __DDW3.player.ride.type === 'icetrail' && C.list && C.list.filter(c => c.m.visible).length === 6; }, null, 10000));
  await page.keyboard.down('ArrowRight'); await until(() => !__DDW3.player.ride, null, 300000); await page.keyboard.up('ArrowRight');
  let s = await st(); check('skating under them without a hop catches none (no losing); they hide when the skate ends', s.got === 0 && s.c.every(c => !c.vis), JSON.stringify(s));
  // second skate: ◀ to skate slowly, and the real JUMP (space) just before each crystal
  await put(gx); await sleep(800); await ev(() => __DDW3.G.interact.find(i => i.disc === 'uranusicetrail').run()); await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'icetrail', null, 10000);
  await page.keyboard.down('ArrowLeft'); let shot = false;
  for (let n = 0; n < 6000; n++) { s = await st(); if (!s.on) break;
    const next = s.c.find(c => !c.got && c.u > s.u - .002); if (next) { const ahead = (next.u - s.u) * s.len; if (ahead < Math.max(.5, s.v * .22) && ahead > -.2) { await page.keyboard.press(' '); if (drawn && !shot) { shot = true; await sleep(150); await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'uranus-icecrystals.jpg'), type: 'jpeg', quality: 85 }); } } }
    await sleep(25); }
  await page.keyboard.up('ArrowLeft'); await until(() => !__DDW3.player.ride, null, 300000); s = await st();
  check('the real JUMP under each crystal hops her up and catches it: all six', s.got === 6 && s.all === 1, JSON.stringify(s));
  check('all six gives the blue-green Uranus fact', await until(() => __DDW3.world.disc.has('uranustrailcrystals'), null, 10000));
  check('the skate ends on the ground by the gate', await ev(() => !__DDW3.player.ride && __DDW3.player.y < .3));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the crystals make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
