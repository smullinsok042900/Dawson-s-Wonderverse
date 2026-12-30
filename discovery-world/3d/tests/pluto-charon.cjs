// (build 227) THE PLUTO AND CHARON DANCE: 🐾 under Charon brings a little Charon down and a star between them; real ◀ ▶ swing
// them round the star, face to face (she goes round a small circle, Charon a big one). Three times round: the dance fact.
// usage: NODE_PATH=$(npm root -g) node tests/pluto-charon.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'pluto'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  check('Charon is in Pluto\'s sky and the dance is ready', await until(() => !!__DDW3.G.charonDance, null, 60000));
  const CX = await ev(() => __DDW3.G.charonDance.CC[0]);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, CX);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e');
  check('🐾 under Charon: a little Charon comes down to dance, with a star between them', await until(() => { const D = __DDW3.G.charonDance; return !!D.dnc.on && D.miniC.visible && D.midStar.visible && __DDW3.player.ride && __DDW3.player.ride.type === 'charondance'; }, null, 10000));
  const st = () => ev(() => { const D = __DDW3.G.charonDance, P = __DDW3.player; return { a: D.dnc.a, laps: D.dnc.laps, px: P.x, pz: P.z, cx: D.miniC.position.x, cz: D.miniC.position.z, f: P.facing }; });
  const s0 = await st(); await page.keyboard.down('ArrowRight'); await sleep(900); await page.keyboard.up('ArrowRight'); const s1 = await st();
  check('▶ swings them round the star', Math.abs(s1.a - s0.a) > .1, `${s0.a.toFixed(2)} → ${s1.a.toFixed(2)}`);
  const opp = s => { const dx1 = s.px - CX, dz1 = s.pz + 1.4, dx2 = s.cx - CX, dz2 = s.cz + 1.4; return dx1 * dx2 + dz1 * dz2 < 0 && Math.hypot(dx2, dz2) > Math.hypot(dx1, dz1) * 1.8; };
  check('they stay face to face on opposite sides, Charon on the bigger circle', opp(s1) && s1.f === (s1.cx >= s1.px ? 1 : -1));
  await page.keyboard.down('ArrowLeft'); const three = await until(() => __DDW3.G.charonDance.dnc.laps >= 3, null, 120000); await page.keyboard.up('ArrowLeft');
  check('◀ dances three times round: the dance fact', three && await until(() => __DDW3.world.disc.has('charondance'), null, 10000));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'pluto-charon.jpg'), type: 'jpeg', quality: 85 });
  check('after the dance she stops by herself and Charon floats away', await until(() => !__DDW3.player.ride && !__DDW3.G.charonDance.miniC.visible && Math.abs(__DDW3.player.z) < .01, null, 15000));
  await page.keyboard.press('e'); await until(() => !!__DDW3.G.charonDance.dnc.on, null, 10000); { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); }
  check('🏁 stops dancing', await until(() => !__DDW3.player.ride && !__DDW3.G.charonDance.dnc.on, null, 10000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('dancing makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
