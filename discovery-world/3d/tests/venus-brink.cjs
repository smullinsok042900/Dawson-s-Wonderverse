// (build 253) VENUS'S LOG FLUME: THE BRINK. At the top of the giant final drop the log stops at the edge and teeters; the
// real JUMP key (space) gives it a big push over (faster, and the giant-mountain fact); without it the log tips over by
// itself after a few seconds (never stuck, no losing). With the real keys (e = 🐾, ▶ keeps to the long way, space = JUMP).
// usage: NODE_PATH=$(npm root -g) node tests/venus-brink.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'venus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.venusBrink && !!__DDW3.G.interact.find(i => i.disc === 'venuslogride'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  const bu = await ev(() => __DDW3.G.venusBrink && __DDW3.G.venusBrink.u), br = await ev(() => (__DDW3.G.venusBranches || []).map(b => +b.u.toFixed(3)));
  check('the brink is at the top of the giant final drop (after the high bridge and away from the branches)', bu > .75 && bu < .95 && br.every(u => Math.abs(u - bu) > .01), JSON.stringify({ bu, br }));
  const lx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'venuslogride').x);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  // record each ride as it goes: the brink, the push, the speed just after the edge, the real time it took
  await ev(() => { const P = __DDW3.player; window.__lb = null; const f = () => { const R = P.ride; if (R && R.type === 'logride') { const L = window.__lb ||= { t0: performance.now(), minY: 99, sawWobble: false };
      if (R.brink != null && !R.overEdge) { L.at = { y: +P.y.toFixed(1), u: +(R.pu || 0).toFixed(3) }; L.brinkT = +R.brink.toFixed(1); if (Math.abs(R.roll) > .05) L.sawWobble = true; }
L.pushed = !!R.pushed; L.over = !!R.overEdge; L.splashed = !!R.splashed; L.maxV = R.maxV; L.gameT = +R.t.toFixed(1); L.real = Math.round((performance.now() - L.t0) / 1000); } requestAnimationFrame(f); }; f(); });
  const ride = async (push) => { await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; window.__lb = null; }, lx); await sleep(800);
    await page.keyboard.press('e'); const on = await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'logride', null, 20000);
    await page.keyboard.down('ArrowRight'); let shot = false, pressed = false, hold = null;
    const t0 = Date.now(); while (Date.now() - t0 < 900000) { const s = await ev(() => { const R = __DDW3.player.ride; return R && R.type === 'logride' ? { brink: R.brink, over: !!R.overEdge, y: __DDW3.player.y } : null; }); if (!s) break;
      if (s.brink != null && !s.over) { if (hold == null) hold = s.y; if (drawn && !shot && push) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'venus-brink.jpg'), type: 'jpeg', quality: 85 }); }
        if (push && !pressed && s.brink > .3) { pressed = true; await page.keyboard.press(' '); } }
      await sleep(120); }
    await page.keyboard.up('ArrowRight');
    return { on, hold, ...(await ev(() => ({ done: !__DDW3.player.ride, y: +__DDW3.player.y.toFixed(2), L: window.__lb }))) }; };
  const r1 = await ride(false);
  check('without JUMP the log waits at the edge, teeters, then tips over by itself and the ride ends with the splash (never stuck)', r1.on && r1.done && r1.L && r1.L.at && r1.L.at.y > 25 && r1.L.sawWobble && r1.L.brinkT >= 3.5 && r1.L.over && !r1.L.pushed && r1.L.splashed && r1.y < .2, JSON.stringify(r1));
  check('waiting alone gives no fact (the push is the reward)', !(await ev(() => __DDW3.world.disc.has('venusbrink'))));
  const r2 = await ride(true);
  check('pressing the real JUMP at the edge pushes the log over at once: the giant-mountain fact, and the splash', r2.done && r2.L && r2.L.pushed && r2.L.brinkT < 3.5 && r2.L.splashed && (await ev(() => __DDW3.world.disc.has('venusbrink'))), JSON.stringify(r2));
  check('the pushed ride is quicker than waiting', r2.L && r1.L && r2.L.gameT < r1.L.gameT, JSON.stringify({ wait: r1.L && r1.L.gameT, push: r2.L && r2.L.gameT }));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the brink makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
