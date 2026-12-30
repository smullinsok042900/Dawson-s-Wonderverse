// (build 230) COPY THE SNOW DANCE in Uranus's Ice Palace ballroom: 🐾 starts it; a big arrow shows ◀, ▶ or ⬆; real ◀ ▶ and
// JUMP copy it (a different move just shows it again); four moves: the snow dance fact. 🐾 stops dancing.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-snowdance.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.snowDance)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the Ice Palace ballroom has the snow dance', await until(() => !!__DDW3.G.snowDance, null, 60000));
  const BX = await ev(() => __DDW3.G.snowDance.ballroomX);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, BX);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e');
  check('🐾 in the ballroom: she steps in among the dancers and the big arrow shows a move', await until(() => { const D = __DDW3.G.snowDance; return !!D.SD.on && D.arrow.visible && !!D.SD.want && D.SD.on.wait <= 0; }, null, 15000));
  const key = m => m === 'up' ? ' ' : m === 'left' ? 'ArrowLeft' : 'ArrowRight';
  const press = async k => { if (k === ' ') await page.keyboard.press(' '); else { await page.keyboard.down(k); await sleep(250); await page.keyboard.up(k); } };
  { const want = await ev(() => __DDW3.G.snowDance.SD.want), wrong = ['left', 'right', 'up'].find(m => m !== want); await press(key(wrong)); await sleep(600);
    check('a different move just shows it again (no losing)', (await ev(() => __DDW3.G.snowDance.SD.done)) === 0 && (await ev(() => __DDW3.G.snowDance.SD.want)) === want, `wanted ${want}, pressed ${wrong}`); }
  const kinds = new Set(); let ok = true;
  for (let i = 0; i < 4 && ok; i++) { ok = await until(() => { const D = __DDW3.G.snowDance.SD; return D.on && D.on.wait <= 0 && !!D.want; }, null, 15000); if (!ok) break; const want = await ev(() => __DDW3.G.snowDance.SD.want); kinds.add(want);
    await press(key(want)); ok = await until(n => __DDW3.G.snowDance.SD.done >= n, i + 1, 5000); }
  check('copying four moves with the real ◀ ▶ and JUMP keys: the snow dance fact', ok && await until(() => __DDW3.world.disc.has('uranussnowdance'), null, 10000), [...kinds].join(' '));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'uranus-snowdance.jpg'), type: 'jpeg', quality: 85 });
  check('after the dance she stops by herself', await until(() => !__DDW3.player.ride && !__DDW3.G.snowDance.arrow.visible, null, 15000));
  await page.keyboard.press('e'); await until(() => !!__DDW3.G.snowDance.SD.on, null, 10000); await sleep(1000); /* (a second 🐾 within 0.6 s is taken as part of getting on, and never throws her off) */ await page.keyboard.press('e');
  check('🐾 stops dancing', await until(() => !__DDW3.player.ride && !__DDW3.G.snowDance.SD.on, null, 10000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('dancing makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
