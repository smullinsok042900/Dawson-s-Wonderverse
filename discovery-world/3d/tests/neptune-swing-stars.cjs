// (build 238) NEPTUNE'S WIND SWINGS: LEAN TO PUMP AND CATCH THE WIND STARS. On the swing, hold ▶ as it swings forward and ◀
// as it swings back and it goes higher (leaning out of time does nothing); three glowing wind stars float along the front of
// the arc, each higher than the last; swing up to each to catch it; all three: the fast-winds fact. With the real keys
// (e = 🐾, ◀ ▶), and no JUMP at all, so leaning alone does it.
// usage: NODE_PATH=$(npm root -g) node tests/neptune-swing-stars.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'neptune'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.windStars && !!__DDW3.G.interact.find(i => i.disc === 'neptuneswing'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the wind swings and their three wind stars are on Neptune', await until(() => !!__DDW3.G.windStars && __DDW3.G.windStars.SA.length === 3, null, 60000));
  const sx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'neptuneswing').x);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, sx); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e'); check('real 🐾 sits on the swing', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'wswing', null, 20000));
  // lean with the real ◀ ▶: in time (▶ forward, ◀ back) or, to check, out of time (the other way round)
  let held = null; const lean = async (inTime, ms, stopWhen) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await ev(() => { const R = __DDW3.player.ride; return R && R.type === 'wswing' ? { fwd: R.fwd, amp: R.amp, stars: R.stars || 0 } : null; }); if (!s || (stopWhen && stopWhen(s))) break;
      const want = (s.fwd === inTime) ? 'ArrowRight' : 'ArrowLeft'; if (want !== held) { if (held) await page.keyboard.up(held); await page.keyboard.down(want); held = want; } await sleep(40); } if (held) { await page.keyboard.up(held); held = null; } };
  await until(() => __DDW3.player.ride && __DDW3.player.ride.amp > 0, null, 20000); const amp0 = await ev(() => __DDW3.player.ride.amp); await lean(false, 5000); const l1 = await ev(() => __DDW3.player.ride && { amp: __DDW3.player.ride.amp, leanT: __DDW3.player.ride.leanT || 0 });
  check('leaning out of time (▶ on the way back, ◀ on the way forward) gives no push (only the wind\'s own little one; at most a frame or two as the test\'s keys catch up with a turn)', l1 && l1.leanT < .3, amp0.toFixed(2) + ' -> ' + JSON.stringify(l1));
  let shot = false; await lean(true, 240000, s => { return s.stars >= 3; });
  const r = await ev(() => ({ ride: !!__DDW3.player.ride, amp: __DDW3.player.ride && __DDW3.player.ride.amp, got: __DDW3.G.windStars.got, done: __DDW3.G.windStars.done, leanT: __DDW3.player.ride && __DDW3.player.ride.leanT }));
  check('leaning in time with the real ◀ ▶ (no JUMP) swings it high and catches all three wind stars: the fast-winds fact', r.got === 3 && r.done === 1 && (await until(() => __DDW3.world.disc.has('neptuneswingstars'), null, 10000)), JSON.stringify(r));
  if (drawn && !shot) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'neptune-swing-stars.jpg'), type: 'jpeg', quality: 85 }); }
  // (build 269) she is no longer put off by herself: the swing slows and she stays on until she presses ▼ (tests/neptune-swing-wait.cjs times it)
  check('with no more leaning or JUMP the swing slows, she stays on and hears how to hop off', await until(() => { const R = __DDW3.player.ride; return R && R.type === 'wswing' && R.hinted && R.amp < .5; }, null, 180000));
  await page.keyboard.press('ArrowDown'); check('the real ▼ hops her off the swing, onto the ground (no losing)', await until(() => !__DDW3.player.ride && __DDW3.player.y < .3, null, 20000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the wind stars make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
