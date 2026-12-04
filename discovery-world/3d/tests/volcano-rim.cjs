// (build 219) THE CRATER RIM WALK on Volcano Island: the cable car on the lookout carries her up to the big volcano's rim;
// ◀ ▶ walk round it (real keys), six fire crystals (three need a real JUMP); all six: the rainbow puff and a fact; back at
// the cable car she rides down to the lookout; ▼ beside the car also takes her down.
// usage: NODE_PATH=$(npm root -g) node tests/volcano-rim.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  // walk the island along so its areas are built
  const B = await ev(() => __DDW3.G.spaceBounds);
  for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.craterRim)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); }
  check('the cable car waits on the lookout', await until(() => !!__DDW3.G.craterRim, null, 60000));
  const C = await ev(() => { const c = __DDW3.G.craterRim; return { sx: c.sx, TOP: c.TOP, A0: c.A0, VX: c.VX, VZ: c.VZ }; });
  const put = () => ev(C => { const P = __DDW3.player; P.ride = null; P.x = C.sx + .3; P.y = C.TOP; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, C);
  await put(); await sleep(1500); const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey)); await page.keyboard.press('e');
  check('🐾 on the lookout: the cable car carries her up', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'craterrim' && __DDW3.player.y > 20, null, 30000), JSON.stringify(await ev(() => ({ y: __DDW3.player.y, ride: __DDW3.player.ride && __DDW3.player.ride.type }))));
  check('she arrives on the crater rim', await until(() => { const R = __DDW3.G.craterRim.ride; return R && R.ph === 'walk'; }, null, 40000), JSON.stringify(await ev(() => ({ x: __DDW3.player.x, y: __DDW3.player.y, z: __DDW3.player.z }))));
  check('up there the camera looks across the crater with her', await ev(() => !!(__DDW3.G.camOverride && __DDW3.G.camOverride.craterRim)));
  const a0 = await ev(() => __DDW3.G.craterRim.ride.a); await page.keyboard.down('ArrowRight'); await sleep(1500); await page.keyboard.up('ArrowRight');
  const a1 = await ev(() => __DDW3.G.craterRim.ride.a); check('▶ walks her round the rim', Math.abs(a1 - a0) > .05, `angle ${a0.toFixed(2)} → ${a1.toFixed(2)}`);
  // walking UNDER a high crystal without jumping does not catch it
  const hiA = await ev(() => { const c = __DDW3.G.craterRim, g = c.gems.find(g => g.hi); c.ride.a = g.a + .25; return g.a; });
  await page.keyboard.down('ArrowRight'); await until(a => __DDW3.G.craterRim.ride.a < a - .2, hiA, 30000); await page.keyboard.up('ArrowRight');
  check('walking under a high crystal does not catch it (JUMP!)', await ev(a => !__DDW3.G.craterRim.gems.find(g => g.a === a).got, hiA));
  // walk round with ▶, jumping when a high crystal is just ahead; up to three laps
  let jumps = 0, walkedHigh = false; await page.keyboard.down('ArrowRight'); const t0 = Date.now();
  while (Date.now() - t0 < 240000) {
    const s = await ev(() => { const c = __DDW3.G.craterRim, R = c.ride; if (!R) return null; const d = g => { let x = R.a - g.a; x = Math.atan2(Math.sin(x), Math.cos(x)); return x; };
      return { all: R.all, hop: R.hop, near: c.gems.filter(g => !g.got).map(g => ({ hi: g.hi, d: d(g) })) }; });
    if (!s || s.all) break;
    const hi = s.near.find(g => g.hi && g.d > 0 && g.d < .16), under = s.near.find(g => g.hi && Math.abs(g.d) < .03);
    if (under && s.hop === 0) walkedHigh = true;
    if (hi && s.hop === 0) { jumps++; await page.keyboard.press(' '); await sleep(150); } else await sleep(60);
  }
  await page.keyboard.up('ArrowRight');
  const got = await ev(() => __DDW3.G.craterRim.gems.filter(g => g.got).length);
  check('walking into the low crystals and jumping for the high ones collects all six', got === 6 || (await ev(() => __DDW3.world.disc.has('craterrimall'))), `got ${got}, jumps ${jumps}`);
  check('all six: the rainbow puff and the crater fact', await ev(() => __DDW3.world.disc.has('craterrimall')));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the trip up and round the rim makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'volcano-rim.jpg'), type: 'jpeg', quality: 85 });
  // back round to the cable car: it takes her down by itself
  await page.keyboard.down('ArrowRight'); const down = await until(() => { const R = __DDW3.G.craterRim.ride; return !R || R.ph === 'down'; }, null, 120000); await page.keyboard.up('ArrowRight');
  check('back at the cable car after all six, she rides down', down);
  check('down on the lookout again, the camera back to normal', await until(C => !__DDW3.player.ride && Math.abs(__DDW3.player.y - C.TOP) < .3 && !__DDW3.G.camOverride, C, 40000), JSON.stringify(await ev(() => ({ y: __DDW3.player.y, ride: !!__DDW3.player.ride }))));
  // a second trip: ▼ beside the car takes her straight down, and the crystals are back
  await put(); await sleep(500); await page.keyboard.press('e');
  await until(() => { const R = __DDW3.G.craterRim.ride; return R && R.ph === 'walk'; }, null, 60000);
  check('a new trip: all six crystals are back', await ev(() => __DDW3.G.craterRim.gems.every(g => !g.got && g.m.visible)));
  await page.keyboard.down('ArrowDown'); const d2 = await until(() => { const R = __DDW3.G.craterRim.ride; return R && R.ph === 'down'; }, null, 15000); await page.keyboard.up('ArrowDown');
  check('▼ beside the cable car rides down at once', d2);
  await until(() => !__DDW3.player.ride, null, 40000);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
