// (build 251) MARS'S TRAMPOLINE PARK: TRAMPOLINE TRICKS on the big ground trampoline. In the air, real ▼ is a seat drop
// (she drops fast, and the landing throws her higher than a normal bounce); the 🐾 button shows 🌀 and real 🐾 is a spin;
// both tricks: the trick show and the rusty-Mars fact. On the ground 🐾 is unchanged.
// usage: NODE_PATH=$(npm root -g) node tests/mars-tramp-tricks.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'mars'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.bounceMeter && !!__DDW3.G.interact.find(i => i.disc === 'marsclimbgo'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the trampoline park and its bounce meter are on Mars', await until(() => !!__DDW3.G.bounceMeter && !!__DDW3.G.interact.find(i => i.disc === 'marsclimbgo'), null, 60000));
  const wx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'marsclimbgo').x);
  // make sure the trampolines are on the big (rocket) setting, as they start
  check('the trampolines are on the big-bounce setting', await ev(() => !__DDW3.G.marsTrampSwitch.soft));
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const label = () => ev(() => document.getElementById('pawLabel').textContent);
  await ev(wx => { const P = __DDW3.player; P.ride = null; P.x = wx + 2; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, wx); await sleep(2000);
  check('on the ground the 🐾 button is not the spin', (await label()) !== '🌀', await label());
  // 1. normal bounces: how high
  await ev(wx => { const P = __DDW3.player; P.ride = null; P.x = wx + 11; P.y = 3; P.z = 0; P.vx = P.vy = 0; P.grounded = false; }, wx);
  const peak = () => ev(() => new Promise(res => { const P = __DDW3.player, t0 = performance.now(); let top = 0, up = false; const f = () => { if (P.vy > 0) up = true; top = Math.max(top, P.y); if ((up && P.vy < 0) || performance.now() - t0 > 60000) return res(+top.toFixed(2)); requestAnimationFrame(f); }; f(); }));
  await until(() => __DDW3.player.vy > 0, null, 30000); const top1 = await peak();
  // 2. ▼ in the air: the seat drop
  await until(() => __DDW3.player.vy < 0 && __DDW3.player.y > 4, null, 30000);
  await page.keyboard.press('ArrowDown'); const dropped = await until(() => __DDW3.G.tramTricks.dropping, null, 10000), vy = await ev(() => __DDW3.player.vy);
  check('real ▼ in the air above the trampoline: a seat drop (she drops fast)', dropped && vy <= -13.9, 'vy ' + vy);
  await until(() => __DDW3.G.tramTricks.seat >= 1, null, 30000); const top2 = await peak();
  check('landing the seat drop: the trampoline throws her higher than a normal bounce', (await ev(() => __DDW3.G.tramTricks.seat)) === 1 && top2 > top1 + 2, `normal ${top1} m, after the seat drop ${top2} m`);
  // 3. 🐾 in the air: the spin, then the trick show
  await until(() => __DDW3.player.y > 5 && !__DDW3.player.grounded, null, 30000);
  const lab = await label(); await page.keyboard.press('e'); const spun = await until(() => __DDW3.G.tramTricks.spin >= 1, null, 10000);
  check('in the air the 🐾 button shows 🌀, and real 🐾 spins', lab === '🌀' && spun, lab);
  check('both tricks: the trick show and the rusty-Mars fact', await until(() => __DDW3.world.disc.has('marstramptricks'), null, 20000));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'mars-tramp-tricks.jpg'), type: 'jpeg', quality: 85 });
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the tricks make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
