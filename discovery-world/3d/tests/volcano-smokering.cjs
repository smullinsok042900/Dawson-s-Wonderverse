// (build 224) THE SMOKE RING JUMP in Volcano Island's little crater: 💨 on the rim starts it; a smoke ring puffs up out of the
// lava under one stepping stone at a time; she stands on that stone and JUMPS (real key) through it as it rises past. Standing
// still lets it float away, and it just puffs up again (no losing). Three rings: a fact.
// usage: NODE_PATH=$(npm root -g) node tests/volcano-smokering.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const B = await ev(() => __DDW3.G.spaceBounds), put = (x, y) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.grounded = true; }, [x, y]);
  for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.littleCrater)); x += 25) { await put(x, 0); await sleep(1500); }
  check('the little crater and its smoke ring are on the island', await until(() => !!(__DDW3.G.littleCrater && __DDW3.G.littleCrater.ring), null, 60000));
  const C = await ev(() => { const C = __DDW3.G.littleCrater; return { cx: C.cx, RIM: C.RIM, IN: C.IN, STONES: C.STONES }; });
  await put(C.cx - C.IN - 1.15, C.RIM); for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e');
  check('🐾 💨 on the rim: the crater puffs and the smoke ring game starts', await until(() => __DDW3.G.littleCrater.rings.on && __DDW3.world.disc.has('craterpuff'), null, 10000));
  check('a smoke ring comes up out of the lava under the first stone', await until(x => { const r = __DDW3.G.littleCrater.ring; return r.visible && Math.abs(r.position.x - x) < .1; }, C.STONES[0], 15000));
  // standing on the stone without jumping: it floats away, then puffs up again
  const stone = i => put(C.STONES[i], C.RIM - .3);
  await stone(0); const r0 = await ev(() => __DDW3.G.littleCrater.rings.rounds);
  check('standing still, the ring floats past her and away, then puffs up again (no losing)', await until(r0 => __DDW3.G.littleCrater.rings.rounds > r0, r0, 60000) && await ev(() => __DDW3.G.littleCrater.rings.hits === 0) && await until(() => __DDW3.G.littleCrater.ring.visible, null, 15000));
  // JUMP when the ring has risen round her (a jump with the ring still below her feet goes over it)
  const jumpThrough = async i => { for (let tries = 0; tries < 4; tries++) {
    await stone(i); if (!await until(i => { const G = __DDW3.G.littleCrater, R = G.rings; return G.ring.visible && R.i === i && G.ring.position.y > __DDW3.player.y + .2 && G.ring.position.y < __DDW3.player.y + .8; }, i, 60000)) continue;
    await page.keyboard.press(' '); if (await until(i => __DDW3.G.littleCrater.rings.got[i], i, 6000)) return true; } return false; };
  check('JUMP through the ring as it rises past: caught', await jumpThrough(0) && await ev(() => __DDW3.world.disc.has('smokering')));
  check('the next ring comes up under the next stone', await until(x => { const r = __DDW3.G.littleCrater.ring; return r.visible && Math.abs(r.position.x - x) < .1; }, C.STONES[1], 15000));
  const two = await jumpThrough(1), three = await jumpThrough(2);
  check('all three rings: the fact (real volcanoes blow smoke rings)', two && three && await ev(() => __DDW3.world.disc.has('smokeringall') && !__DDW3.G.littleCrater.rings.on));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the smoke rings make no new shader (no freeze)', fresh.length === 0, fresh.join(' | '));
    await page.keyboard.press('e'); await until(() => __DDW3.G.littleCrater.ring.visible, null, 15000); await stone(0); await until(() => __DDW3.G.littleCrater.ring.position.y > __DDW3.player.y + .2, null, 30000); await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'volcano-smokering.jpg'), type: 'jpeg', quality: 85 }); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
