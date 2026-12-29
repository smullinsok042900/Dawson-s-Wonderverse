// (build 225) CALL EARTH on the Moon's explorer station: 🐾 at the radio dish takes its controls; real ◀ ▶ ▲ ▼ turn and tilt
// it; held on the little blue Earth in the sky, the call goes through ("Hello from Earth!" and the radio fact). JUMP lets go.
// usage: NODE_PATH=$(npm root -g) node tests/moon-dish.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'moon'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.moonDish)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } } // (its areas are built as she walks)
  check('the radio dish and Earth in the sky are on the Moon', await until(() => !!(__DDW3.G.moonDish && __DDW3.G.moonEarth), null, 60000));
  const DX = await ev(() => __DDW3.G.moonDish.DP.x);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, DX);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e');
  check('🐾 at the dish: she takes its controls', await until(() => !!__DDW3.G.moonDish.on && __DDW3.player.ride && __DDW3.player.ride.type === 'moondish', null, 10000) && await ev(() => __DDW3.world.disc.has('moonradio')));
  const y0 = await ev(() => __DDW3.G.moonDish.yaw); await page.keyboard.down('ArrowLeft'); await sleep(700); await page.keyboard.up('ArrowLeft');
  check('◀ turns the dish', Math.abs((await ev(() => __DDW3.G.moonDish.yaw)) - y0) > .01);
  const p0 = await ev(() => __DDW3.G.moonDish.pit); await page.keyboard.down('ArrowDown'); await sleep(700); await page.keyboard.up('ArrowDown');
  check('▼ tilts it', (await ev(() => __DDW3.G.moonDish.pit)) < p0 - .01);
  // aim at Earth with the real arrow keys, then hold still
  let ok = false; for (let n = 0; n < 400 && !ok; n++) {
    const s = await ev(() => { const D = __DDW3.G.moonDish, T = __DDW3.THREE; if (!D.on) return null; const v = __DDW3.G.moonEarth.getWorldPosition(new T.Vector3()).sub(D.DP); let dy = Math.atan2(v.x, -v.z) - D.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); return { done: !!D.on.done, dy, dp: Math.atan2(v.y, Math.hypot(v.x, v.z)) - D.pit }; });
    if (!s) break; if (s.done) { ok = true; break; }
    const kx = Math.abs(s.dy) > .04 ? (s.dy > 0 ? 'ArrowLeft' : 'ArrowRight') : null, ky = Math.abs(s.dp) > .04 ? (s.dp > 0 ? 'ArrowUp' : 'ArrowDown') : null; // (◀ turns the yaw one way: yaw -= x)
    if (!kx && !ky) { await sleep(150); continue; }
    for (const k of [kx, ky]) if (k) await page.keyboard.down(k); await sleep(Math.max(40, Math.min(300, Math.max(Math.abs(s.dy), Math.abs(s.dp)) * 500))); for (const k of [kx, ky]) if (k) await page.keyboard.up(k); }
  check('pointed at Earth and held: the call goes through ("Hello from Earth!")', ok && await until(() => __DDW3.world.disc.has('moonradiocall'), null, 10000));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'moon-dish.jpg'), type: 'jpeg', quality: 85 });
  check('after the call she lets go by herself', await until(() => !__DDW3.player.ride && !__DDW3.G.moonDish.on, null, 15000));
  await page.keyboard.press('e'); await until(() => !!__DDW3.G.moonDish.on, null, 10000); { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); }
  check('🏁 lets go of the dish', await until(() => !__DDW3.player.ride && !__DDW3.G.moonDish.on, null, 10000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('turning the dish makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
