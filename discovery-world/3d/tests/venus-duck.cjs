// (build 237) VENUS'S LOG FLUME: DUCK THE BRANCHES. Three low leafy branches hang across the channel after both forks; ▼ as
// the log passes and she leans back under it; forgetting is only a leafy bonk (the ride goes on: no losing); ducking all
// three in one ride gives the hottest-planet fact. With the real keys (e = 🐾, ▶ keeps to the long way, ▼ ducks).
// usage: NODE_PATH=$(npm root -g) node tests/venus-duck.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'venus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.venusBranches && !!__DDW3.G.interact.find(i => i.disc === 'venuslogride'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the log flume and its three low branches are on Venus (on flat stretches every route passes)', await until(() => (__DDW3.G.venusBranches || []).length === 3, null, 60000), JSON.stringify(await ev(() => (__DDW3.G.venusBranches || []).map(b => +b.u.toFixed(3)))));
  const lx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'venuslogride').x);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const ride = async (duck) => { await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, lx); await sleep(800);
    await page.keyboard.press('e'); const on = await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'logride', null, 20000);
    await page.keyboard.down('ArrowRight'); if (duck) await page.keyboard.down('ArrowDown'); let shot = false;
    const t0 = Date.now(); while (Date.now() - t0 < 600000) { const s = await ev(() => { const R = __DDW3.player.ride; return R && R.type === 'logride' ? { ducks: R.ducks || 0, lean: R.duckT > 0 } : null; }); if (!s) break;
      if (duck && drawn && !shot && s.ducks >= 1 && s.lean) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'venus-duck.jpg'), type: 'jpeg', quality: 85 }); } await sleep(150); }
    await page.keyboard.up('ArrowRight'); if (duck) await page.keyboard.up('ArrowDown');
    return { on, ...(await ev(() => ({ done: !__DDW3.player.ride, y: __DDW3.player.y }))) }; };
  // capture the ride's results as it ends
  await ev(() => { const P = __DDW3.player; window.__lastLog = null; const f = () => { if (P.ride && P.ride.type === 'logride') window.__lastLog = { ducks: P.ride.ducks || 0, bonks: P.ride.bonks || 0 }; requestAnimationFrame(f); }; f(); });
  const r1 = await ride(false), l1 = await ev(() => window.__lastLog);
  check('a ride without ▼: each branch is only a leafy bonk and the ride goes on to the end (no losing)', r1.on && r1.done && l1 && l1.bonks === 3 && l1.ducks === 0, JSON.stringify({ ...r1, ...l1 }));
  const r2 = await ride(true), l2 = await ev(() => window.__lastLog);
  check('a ride holding the real ▼: she leans back under all three branches: the hottest-planet fact', r2.done && l2 && l2.ducks === 3 && l2.bonks === 0 && (await ev(() => __DDW3.world.disc.has('venusduck'))), JSON.stringify({ ...r2, ...l2 }));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the branches make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
