// (build 247) SPIN ON THE ICE on Uranus's rink: on the ice the 🐾 button shows 🌀 and does a skater's twirl (a ring of
// sparkles on the ice, a rising note); three spins give the Uranus-rolls-on-its-side fact. Off the ice 🐾 is unchanged.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-rinkspin.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.rinkCircle)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the rink is on Uranus', await until(() => !!__DDW3.G.rinkCircle, null, 60000));
  const C = await ev(() => { const c = __DDW3.G.rinkCircle; return { cx: c.cx, rx: c.rx }; });
  const put = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  await put(C.cx + C.rx + 12); await sleep(2500);
  const off = await ev(() => document.getElementById('pawLabel').textContent);
  check('off the ice the 🐾 button is not the spin', off !== '🌀', off);
  await put(C.cx - C.rx * .45);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey)), calls0 = await ev(() => __DDW3.renderer.info.render.calls);
  check('on the ice the 🐾 button shows 🌀 (spin)', await until(() => document.getElementById('pawLabel').textContent === '🌀', null, 20000), await ev(() => document.getElementById('pawLabel').textContent));
  const st = () => ev(() => { const c = __DDW3.G.rinkCircle; return { n: c.SP.n, t: c.SP.t, lit: c.lit, y: __DDW3.player.y, ice: !!__DDW3.G.onRinkIce }; });
  let s0 = await st(), maxY = 0; await page.keyboard.press('e'); await until(() => __DDW3.G.rinkCircle.SP.n > 0, null, 10000);
  for (let i = 0; i < 6; i++) { maxY = Math.max(maxY, await ev(() => __DDW3.player.y)); await sleep(100); }
  const s1 = await st();
  check('a real 🐾 on the ice: one spin and a ring of sparkles on the ice, no jump', s1.n === 1 && s1.lit >= 8 && maxY < .3 && s1.ice, JSON.stringify(s1) + ' highest ' + maxY.toFixed(2));
  for (let k = 2; k <= 3; k++) { await until(() => __DDW3.G.rinkCircle.SP.t <= 0, null, 10000); await page.keyboard.press('e'); await until(k => __DDW3.G.rinkCircle.SP.n >= k, k, 10000); }
  const s3 = await st();
  check('three spins: the Uranus-rolls-on-its-side fact', s3.n === 3 && await until(() => __DDW3.world.disc.has('uranusrinkspin'), null, 10000), JSON.stringify(s3));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'uranus-rinkspin.jpg'), type: 'jpeg', quality: 85 });
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('spinning makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('spinning adds no new mesh: at most a few draw calls more', (await ev(() => __DDW3.renderer.info.render.calls)) <= calls0 + 3);
  check('the spin still lets her skate: ◀ glides after spinning', await (async () => { const x0 = await ev(() => __DDW3.player.x); await page.keyboard.down('ArrowLeft'); await sleep(1200); await page.keyboard.up('ArrowLeft'); return (await ev(() => __DDW3.player.x)) < x0 - .5; })());
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
