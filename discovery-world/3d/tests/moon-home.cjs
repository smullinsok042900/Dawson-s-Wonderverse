// (build 226) INSIDE THE MOON STATION: 🐾 at the pretend dome opens it like a doll's house and she stands inside; real ◀ ▶
// walk about and ▼ helps at the bunk (sleep), the air machine (pump it full) and the little garden (water it to a strawberry).
// usage: NODE_PATH=$(npm root -g) node tests/moon-home.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'moon'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.moonHome)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } } // (its areas are built as she walks)
  check('the moon station is on the Moon', await until(() => !!__DDW3.G.moonHome, null, 60000));
  const M = await ev(() => { const h = __DDW3.G.moonHome; return { cx: h.cx, BED: h.BED, AIR: h.AIR, PLANT: h.PLANT }; });
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, M.cx - .5);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e');
  check('🐾 at the dome: she goes inside (the front opens away)', await until(() => !!__DDW3.G.moonHome.on && __DDW3.player.ride && __DDW3.player.ride.type === 'moonhome' && __DDW3.player.z < -4, null, 10000) && await ev(() => __DDW3.world.disc.has('moonhome')));
  const walkTo = async x => { for (let n = 0; n < 80; n++) { const d = x - await ev(() => __DDW3.player.x); if (Math.abs(d) < .5) return true; const key = d > 0 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(key); await sleep(Math.max(40, Math.min(400, Math.abs(d) * 200))); await page.keyboard.up(key); } return false; };
  const dn = () => page.keyboard.press('ArrowDown');
  check('◀ walks to the bunk inside', await walkTo(M.BED));
  await dn(); check('▼ at the bunk: the shade comes down and sleepy stars float up', await until(() => __DDW3.G.moonHome.H.sleep > 0 && __DDW3.G.moonHome.stars[0].visible, null, 10000));
  check('…and she wakes up to the Moon day fact', await until(() => __DDW3.world.disc.has('moonhomebed'), null, 20000));
  check('▶ walks to the air machine', await walkTo(M.AIR));
  for (let i = 0; i < 4; i++) { await dn(); await sleep(300); }
  check('▼ four times pumps the air tank full', await until(() => __DDW3.world.disc.has('moonhomeair') && __DDW3.G.moonHome.H.air === 4, null, 15000));
  check('▶ walks to the little garden', await walkTo(M.PLANT));
  for (let i = 0; i < 3; i++) { await dn(); await sleep(300); }
  check('▼ three times waters it until a strawberry grows', await until(() => __DDW3.world.disc.has('moonhomeplant') && __DDW3.G.moonHome.berry.visible, null, 15000));
  check('all three done: the cheer', await until(() => __DDW3.world.disc.has('moonhomeall'), null, 15000));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'moon-home.jpg'), type: 'jpeg', quality: 85 });
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); }
  check('🏁 goes back out of the door (the dome closes)', await until(() => !__DDW3.player.ride && !__DDW3.G.moonHome.on && Math.abs(__DDW3.player.z) < .01, null, 10000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('going inside makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
