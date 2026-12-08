// (build 261) URANUS'S ICE PALACE: CATCH THE SNOWFLAKES upstairs. The real 🐾 at the snowflake machine puffs four big
// snowflakes into the air; they drift down along the balcony and settle on the floor (they wait there: no losing). She walks
// to each with the real ◀ ▶ and catches it (the real JUMP catches one still in the air). All four: the six-arms fact.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-snowflakes.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1), U0 = X + 110;
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  await put(X + 150); await sleep(3000);
  check('the Ice Palace upstairs is there', await until(() => !!__DDW3.G.icePalaceUp && !!__DDW3.G.snowFlakes, null, 60000));
  check('no snowflakes are made before the machine is used', await ev(() => __DDW3.G.snowFlakes.list === null));
  await put(U0 + 76, 6); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e');
  check('the real 🐾 at the snowflake machine puffs four big snowflakes into the air', await until(() => { const F = __DDW3.G.snowFlakes; return F.on && F.list && F.list.filter(f => f.m.visible && f.y > 6 + 3).length === 4; }, null, 10000));
  const fl = () => ev(() => { const F = __DDW3.G.snowFlakes, P = __DDW3.player; return { got: F.got, on: F.on, air: F.air || 0, jumped: F.jumped || 0, rounds: F.rounds, px: P.x, py: P.y, f: F.list.map(f => ({ x: f.m.position.x, y: f.y, got: f.got })) }; });
  // catch the first one in the air: walk under it and JUMP as it comes within reach
  let s = await fl(); const first = s.f.reduce((a, f, i) => Math.abs(f.x - s.px) < Math.abs(s.f[a].x - s.px) ? i : a, 0);
  for (let n = 0; n < 400 && !(s.f[first].got); n++) { const dx = s.f[first].x - s.px, key = dx > 0 ? 'ArrowRight' : 'ArrowLeft';
    if (Math.abs(dx) > .4) { await page.keyboard.down(key); await sleep(60); await page.keyboard.up(key); } else if (s.f[first].y - s.py < 3.6 && s.py < 6.2) await page.keyboard.press(' ');
    await sleep(60); s = await fl(); }
  check('the real JUMP catches a snowflake still in the air', s.f[first].got && s.air >= 1 && s.jumped >= 1, JSON.stringify({ air: s.air, jumped: s.jumped, got: s.got }));
  // the rest: wait for them to settle on the floor (they wait there), then walk to each with the real ◀ ▶
  check('the snowflakes settle on the balcony floor and wait there', await until(() => __DDW3.G.snowFlakes.list.every(f => f.got || f.y < 6.6), null, 600000));
  for (let n = 0; n < 600 && s.got < 4; n++) { const left = s.f.filter(f => !f.got); const t = left.reduce((a, f) => Math.abs(f.x - s.px) < Math.abs(a.x - s.px) ? f : a, left[0]);
    const key = t.x > s.px ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(key); await sleep(80); await page.keyboard.up(key); await sleep(40); s = await fl();
    if (drawn && n === 3) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'uranus-snowflakes.jpg'), type: 'jpeg', quality: 85 }); }
  check('walking to each one (real ◀ ▶) catches all four', s.got === 4 && !s.on && s.rounds === 1, JSON.stringify(s));
  check('all four gives the six-arms fact', await until(() => __DDW3.world.disc.has('uranuscatchflakes'), null, 10000));
  await put(U0 + 76, 6); await sleep(500); await page.keyboard.press('e');
  check('the machine puffs a new set for another go', await until(() => __DDW3.G.snowFlakes.on && __DDW3.G.snowFlakes.got === 0, null, 10000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the snowflakes make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
