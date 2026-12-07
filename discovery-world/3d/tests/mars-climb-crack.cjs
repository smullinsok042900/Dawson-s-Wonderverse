// (build 250) MARS'S GIANT CLIMBING WALL: THE QUICK CRACK, a second route up the right side. Steer into the crack with the
// real ▶, hold ▲: she climbs almost twice as fast; up the whole crack to the top: the Valles Marineris fact. The ordinary
// way up (the middle) is unchanged. All with the real keys (e = 🐾, arrows).
// usage: NODE_PATH=$(npm root -g) node tests/mars-climb-crack.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'mars'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.marsFlag && !!__DDW3.G.interact.find(i => i.disc === 'marsclimbgo'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the giant climbing wall and its flag pole are on Mars', await until(() => !!__DDW3.G.marsFlag && !!__DDW3.G.interact.find(i => i.disc === 'marsclimbgo'), null, 60000));
  const F = await ev(() => ({ x: __DDW3.G.marsFlag.x, top: __DDW3.G.marsFlag.top, wx: __DDW3.G.interact.find(i => i.disc === 'marsclimbgo').x }));
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x + 1; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, F.wx); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const speed = () => ev(() => new Promise(res => { const P = __DDW3.player, R = P.ride, t0 = R.t, y0 = P.y; const f = () => { if (P.ride !== R) return res(null); if (R.t - t0 >= 1.2) return res(+((P.y - y0) / (R.t - t0)).toFixed(2)); requestAnimationFrame(f); }; f(); }));
  const start = async () => { await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x + 1; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, F.wx); await sleep(800); await page.keyboard.press('e'); return until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'rockclimb', null, 30000); };
  // 1. the middle: the ordinary speed, and no crack
  check('real 🐾 at the wall: she starts climbing', await start());
  await page.keyboard.down('ArrowUp'); const vMid = await speed(); await page.keyboard.up('ArrowUp');
  const midCrack = await ev(() => !!__DDW3.player.ride.inCrack);
  check('climbing in the middle: the ordinary speed, not the crack', vMid > 1.5 && !midCrack, 'speed ' + vMid);
  await page.keyboard.down('ArrowDown'); const down = await until(() => !__DDW3.player.ride, null, 60000); await page.keyboard.up('ArrowDown');
  check('real ▼ climbs back down to the ground', down && (await ev(() => __DDW3.player.y)) < .3);
  // 2. the crack: ▶ into it at the bottom, then ▲: faster, all the way up
  check('again: she starts climbing', await start());
  const CX = await ev(() => __DDW3.G.marsClimb.CX);
  await page.keyboard.down('ArrowRight'); const inC = await until(cx => Math.abs(__DDW3.player.x - cx) < .4, CX, 30000); await page.keyboard.up('ArrowRight');
  const s0 = await ev(() => ({ y: __DDW3.player.y, said: !!__DDW3.player.ride.crackSaid }));
  check('real ▶ steers her into the quick crack at the bottom (the voice tells her)', inC && s0.y < 2.5 && s0.said, JSON.stringify(s0));
  await page.keyboard.down('ArrowUp'); const vCrack = await speed();
  check('holding real ▲ in the crack: she climbs much faster', vCrack > vMid * 1.5, `crack ${vCrack} vs middle ${vMid}`);
  const top = await ev(() => new Promise(res => { const P = __DDW3.player, t0 = performance.now(); const R0 = P.ride; const f = () => { if (!P.ride || performance.now() - t0 > 400000) return res({ end: R0 && R0.end, y: P.y, last: __DDW3.G.marsClimbLast }); requestAnimationFrame(f); }; f(); }));
  await page.keyboard.up('ArrowUp');
  check('up the whole crack to the top: it counts as the crack route', top.end === 'top' && top.last && top.last.crack, JSON.stringify(top));
  check('the canyon fact', await until(() => __DDW3.world.disc.has('marsclimbcrack'), null, 20000));
  await sleep(500); if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'mars-climb-crack.jpg'), type: 'jpeg', quality: 85 });
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the crack makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
