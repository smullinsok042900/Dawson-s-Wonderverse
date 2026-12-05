// (build 233) NEPTUNE'S BIG SKY DIVE: real ▲ steers away while falling and no longer opens the parachute (▲ was a JUMP too);
// 🐾 while falling makes the STAR SHAPE: she slows down for a moment (the no-ground-on-Neptune fact); JUMP still opens the
// parachute and she lands. All with the real keys (e = 🐾, space = JUMP, arrows).
// usage: NODE_PATH=$(npm root -g) node tests/neptune-skydive-star.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'neptune'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.interact.find(i => i.disc === 'neptuneskydivego2'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the sky-dive balloon is on Neptune', await until(() => !!__DDW3.G.interact.find(i => i.disc === 'neptuneskydivego2'), null, 60000));
  await ev(() => { const P = __DDW3.player, it = __DDW3.G.interact.find(i => i.disc === 'neptuneskydivego2'); P.ride = null; P.x = it.x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }); await sleep(800);
  await page.keyboard.press('e'); check('real 🐾 at the balloon: up to the top', await until(() => __DDW3.G.skyDive && __DDW3.player.ride && __DDW3.G.skyDive.ph === 'ready', null, 90000));
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press(' '); check('real JUMP dives', await until(() => __DDW3.G.skyDive.ph === 'fall', null, 30000));
  const dive = async () => { const ph = await ev(() => __DDW3.player.ride && __DDW3.G.skyDive.ph); if (ph === 'rest') { await page.keyboard.press(' '); return until(() => __DDW3.G.skyDive.ph === 'fall', null, 20000); } return ph === 'fall'; }; // (off a cloud island: JUMP dives on)
  // 1. real ▲ steers away and does not open the parachute
  { const z0 = await ev(() => __DDW3.player.z); await page.keyboard.down('ArrowUp'); await ev(() => new Promise(res => { const R = __DDW3.player.ride, t0 = R.t; const f = () => (!__DDW3.player.ride || R.t - t0 > 1) ? res() : requestAnimationFrame(f); f(); })); await page.keyboard.up('ArrowUp');
    const s = await ev(() => ({ ph: __DDW3.G.skyDive.ph, open: !!__DDW3.player.ride.open, z: __DDW3.player.z, y: __DDW3.player.y }));
    check('falling, real ▲ steers away and does not open the parachute (build 233 fix)', s.ph !== 'chute' && !s.open && s.z < z0 - .5, JSON.stringify({ z0, ...s })); }
  // 2. 🐾 while falling: the star shape slows her down
  let star = null; for (let i = 0; i < 4 && !star; i++) { if (!(await dive())) break;
    const r = await ev(() => new Promise(res => { const R = __DDW3.player.ride, P = __DDW3.player, y0 = P.y, t0 = R.t; const f = () => { if (__DDW3.G.skyDive.ph !== 'fall') return res(null); if (R.t - t0 >= .8) return res({ fast: (y0 - P.y) / (R.t - t0) }); requestAnimationFrame(f); }; f(); }));
    if (!r) continue; await page.keyboard.press('e');
    const s = await ev(() => new Promise(res => { const R = __DDW3.player.ride, P = __DDW3.player; let tS = null, y0, t0; const f0 = () => { if (!(R.starT > 0) && tS == null) return requestAnimationFrame(f0); if (tS == null) tS = R.t; if (R.t - tS < .5) return requestAnimationFrame(f0); y0 = P.y; t0 = R.t; /* (measured after the first half second: the air has caught her by then) */ const f = () => { if (__DDW3.G.skyDive.ph !== 'fall') return res(null); if (R.t - t0 >= .8) return res({ slow: (y0 - P.y) / (R.t - t0), stars: R.stars }); requestAnimationFrame(f); }; f(); }; f0(); }));
    if (s) star = { ...r, ...s }; }
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'neptune-skydive-star.jpg'), type: 'jpeg', quality: 85 });
  check('falling, real 🐾 makes the star shape: she falls much slower for a moment, and the no-ground fact', star && star.slow < star.fast * .7 && (await ev(() => __DDW3.world.disc.has('neptuneskystar'))), JSON.stringify(star));
  // 3. JUMP still opens the parachute; she lands
  await dive(); await page.keyboard.press(' '); const opened = await until(() => !__DDW3.player.ride || __DDW3.G.skyDive.ph === 'chute', null, 30000);
  const end = await ev(() => new Promise(res => { const P = __DDW3.player, t0 = performance.now(); const f = () => { if (!P.ride || performance.now() - t0 > 150000) return res({ done: !P.ride, y: P.y }); requestAnimationFrame(f); }; f(); }));
  check('real JUMP opens the parachute and she lands on the ground', opened && end.done && end.y < .3, JSON.stringify(end));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the star shape makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
