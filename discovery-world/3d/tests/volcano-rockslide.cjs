// (build 259) VOLCANO ISLAND: THE FORK IN THE ROCK SLIDE. From the lookout the rock slide goes down; partway there is a fork:
// hold ▲ (the real up-arrow key) as she reaches it and she takes the JUMP RAMP, which throws her up through the air through
// a star and down onto the end of the slide; let go and she stays on the low chute. Both ways is a discovery.
// usage: NODE_PATH=$(npm root -g) node tests/volcano-rockslide.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const run = a => ev(a => { const it = __DDW3.G.interact.find(i => i.action === a); if (!it) return false; it.run(); return true; }, a);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').tap(); await sleep(1500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'volcano' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = 0; }, X + 135); await until(() => !!__DDW3.G.rockSlide && !!__DDW3.G.interact.find(i => i.action === 'Rock slide!'), null, 60000); await sleep(800);
  const RS = await ev(() => { const r = __DDW3.G.rockSlide; return { tx: r.tx, TOP: r.TOP, FK: r.FK }; });
  check('before the first slide there is no star (nothing added until she slides)', (await ev(() => __DDW3.G.rockSlide.star)) === null);
  const top = () => ev(R => { const P = __DDW3.player; P.ride = null; P.x = R.tx + 3.4; P.y = R.TOP; P.vx = 0; P.vy = 0; P.z = 0; P.grounded = true; }, RS);
  // the LOW way: no ▲ (she walks off the lookout onto the slide with the real ▶)
  await top(); await sleep(400);
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.down('ArrowRight'); await until(() => __DDW3.G.rockSlide.sliding, null, 20000); await page.keyboard.up('ArrowRight');
  let maxY = 0; await until(() => { const P = __DDW3.player; window.__my = Math.max(window.__my || 0, P.x > __DDW3.G.rockSlide.FK[0] + .5 ? P.y : 0); return !__DDW3.G.rockSlide.sliding; }, null, 60000);
  maxY = await ev(() => window.__my); let s = await ev(() => ({ ...__DDW3.G.rockSlide.SR }));
  check('▶ off the lookout starts the slide; with no ▲ she stays on the low chute, down past the fork', s.low === 1 && s.ramp === 0 && maxY < RS.TOP - 2.3, JSON.stringify({ s, maxY }));
  check('she ends on the ground', await ev(() => __DDW3.player.y < .5));
  // the RAMP: hold ▲ from the start; at the fork she goes up the ramp, flies through the star and lands at the end
  await top(); await sleep(400); await ev(() => { window.__my = 0; });
  await page.keyboard.down('ArrowUp'); await run('Rock slide!'); let shot = false;
  for (let n = 0; n < 600; n++) { const q = await ev(() => { const P = __DDW3.player; window.__my = Math.max(window.__my, P.x > __DDW3.G.rockSlide.FK[0] + .5 ? P.y : 0); return { s: __DDW3.G.rockSlide.sliding, x: P.x }; });
    if (drawn && !shot && q.x > RS.tx + 13) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'volcano-rockslide.jpg'), type: 'jpeg', quality: 85 }); }
    if (!q.s) break; await sleep(50); }
  await page.keyboard.up('ArrowUp');
  maxY = await ev(() => window.__my); s = await ev(() => ({ ...__DDW3.G.rockSlide.SR }));
  check('holding ▲ at the fork takes the jump ramp: up into the air past the fork', s.ramp === 1 && maxY > RS.TOP - 1, JSON.stringify({ s, maxY }));
  check('the ramp flies her through the star', s.star === 1 && (await ev(() => __DDW3.world.disc.has('rockslidestar'))), JSON.stringify(s));
  check('both ways down is a discovery', await until(() => __DDW3.world.disc.has('rockslideboth'), null, 5000));
  check('she lands at the end of the slide, on the ground, and the star hides again', await ev(R => { const P = __DDW3.player; return P.y < .5 && P.x > R.tx + 19 && !__DDW3.G.rockSlide.star.vis; }, RS), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the ramp and its star make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
