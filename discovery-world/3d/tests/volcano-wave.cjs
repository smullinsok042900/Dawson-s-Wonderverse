// (build 242) THE VOLCANO COASTER: WAVE AT THE SEA ANIMALS. Under the water in the glass tunnel, the real 🐾 (with no star in
// reach) waves at the nearest sea animal and it waves back; all four kinds in one ride (turtle, manta ray, octopus,
// jellyfish): the sea-turtle fact. Above the water, 🐾 still only grabs stars.
// usage: NODE_PATH=$(npm root -g) node tests/volcano-wave.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'volcano' && !__DDW3.player.ride, null, 240000);
  check('the volcano coaster and its sea animals are there', await until(() => __DDW3.G.volcanoCoaster && __DDW3.G.volcanoCoaster.ready && __DDW3.G.volcanoCoaster.seaCritters.length >= 11, null, 120000));
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await ev(X => { const P = __DDW3.player; P.x = X + 80; P.y = 0; P.vx = 0; P.grounded = true; __DDW3.G.interact.find(i => i.disc === 'volcanocoasterride').run(); }, X);
  check('she boards the coaster', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'coaster' && __DDW3.player.ride.C === __DDW3.G.volcanoCoaster, null, 20000));
  // wait for the water (the 🌊 way is the default at the fork)
  const under = () => ev(() => { const R = __DDW3.player.ride; return !!(R && R.C && R.C.underW[Math.floor(R.i)] === 1); });
  // above the water a 🐾 with no star near does not wave
  await page.keyboard.press('e'); await sleep(300); const w0 = await ev(() => __DDW3.G.volcanoCoaster.waves);
  check('above the water, 🐾 does not wave (stars only)', w0 === 0, 'waves ' + w0);
  check('the train goes under the water', await until(() => { const R = __DDW3.player.ride; return !!(R && R.C && R.C.underW[Math.floor(R.i)] === 1); }, null, 600000));
  /* (the shader list is taken here, as the waving starts: when the train sets off, the game itself prepares the next piece of
     the island ahead of time (compileGroup, its freeze prevention), which is not the waving) */
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  let shot = false; const t0 = Date.now();
  while (Date.now() - t0 < 300000 && (await under())) { await page.keyboard.press('e'); await sleep(250);
    /* (the picture is taken once all four kinds have waved, or when the train leaves the water: at 1–2 fps a picture takes seconds, and taking it after the first wave left no time to wave again) */
    if (drawn && !shot && (await ev(() => __DDW3.G.volcanoCoaster.waved.size)) >= 4) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'volcano-wave.jpg'), type: 'jpeg', quality: 85 }); } }
  if (drawn && !shot) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'volcano-wave.jpg'), type: 'jpeg', quality: 85 });
  const r = await ev(() => ({ kinds: [...__DDW3.G.volcanoCoaster.waved], waves: __DDW3.G.volcanoCoaster.waves }));
  check('under the water the real 🐾 waves at the sea animals and they wave back', r.waves >= 2, JSON.stringify(r));
  check('waving at all four kinds (turtle, manta ray, octopus, jellyfish): the sea-turtle fact', r.kinds.length === 4 && (await until(() => __DDW3.world.disc.has('vcoasterwave'), null, 10000)), JSON.stringify(r));
  check('the ride goes on to the end', await until(() => !__DDW3.player.ride, null, 600000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('waving makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
