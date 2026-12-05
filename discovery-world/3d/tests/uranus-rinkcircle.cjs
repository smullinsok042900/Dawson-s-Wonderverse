// (build 231) SKATE A BIG CIRCLE on Uranus's rink: skating leaves a trail of glowing sparkles (one mesh); steering all the way
// round the oval with the real ◀ ▶ ▲ ▼ keys gives the coldest-planet fact; crossing the middle does not count.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-rinkcircle.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  const C = await ev(() => { const c = __DDW3.G.rinkCircle; return { cx: c.cx, rx: c.rx, czc: c.czc, rzi: c.rzi }; });
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, C.cx + C.rx * .75);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey)), calls0 = await ev(() => __DDW3.renderer.info.render.calls);
  const pos = () => ev(() => ({ x: __DDW3.player.x, z: __DDW3.G.rinkZ || 0, tot: __DDW3.G.rinkCircle.RC.total, lit: __DDW3.G.rinkCircle.lit }));
  // across the middle first: that does not count
  await page.keyboard.down('ArrowLeft'); await sleep(1500); await page.keyboard.up('ArrowLeft'); const mid = await pos();
  check('skating leaves a trail of glowing sparkles on the ice', mid.lit > 0, JSON.stringify(mid));
  { const z0 = (await pos()).z; let maxY = 0; await page.keyboard.down('ArrowUp'); for (let i = 0; i < 12; i++) { maxY = Math.max(maxY, await ev(() => __DDW3.player.y)); await sleep(100); } await page.keyboard.up('ArrowUp');
    const z1 = (await pos()).z; check('on the ice, real ▲ glides away across the rink and does not jump (build 231 fix)', z1 < z0 - .3 && maxY < .3, `z ${z0.toFixed(2)} → ${z1.toFixed(2)}, highest ${maxY.toFixed(2)}`); }
  // then round the oval with the real arrow keys (steering towards a point a little further round each time)
  let done = false, steps = 0, maxLit = 0; for (; steps < 400 && !done; steps++) { const p = await pos(); maxLit = Math.max(maxLit, p.lit); if (await ev(() => __DDW3.world.disc.has('uranusrinkcircle'))) { done = true; break; }
    const a = Math.atan2((p.z - C.czc) / C.rzi, (p.x - C.cx) / C.rx) + .55, tx = C.cx + Math.cos(a) * C.rx * .75, tz = C.czc + Math.sin(a) * C.rzi * .7, dx = tx - p.x, dz = tz - p.z;
    const keys = []; if (Math.abs(dx) > .4) keys.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft'); if (Math.abs(dz) > .25) keys.push(dz < 0 ? 'ArrowUp' : 'ArrowDown'); for (const k of keys) await page.keyboard.down(k); await sleep(220); for (const k of keys) await page.keyboard.up(k); }
  check('steering all the way round the oval with the real arrow keys: a chime and the coldest-planet fact', done, `${steps} steps`);
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'uranus-rinkcircle.jpg'), type: 'jpeg', quality: 85 });
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the sparkle trail makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('the sparkle trail is one mesh: at most a few draw calls more than before skating', maxLit > 3 && (await ev(() => __DDW3.renderer.info.render.calls)) <= calls0 + 3, 'lit ' + maxLit);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
