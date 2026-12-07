// (build 252) PLUTO'S INFLATABLE PARK: HIDE AND SEEK in the surprise room. After the surprise the bouncy friend hides
// behind one of three puffy mounds by the tunnel and peeks out; walk there with the real ◀ ▶ and press real 🐾 to find it
// (🐾 at the wrong mound does nothing); three finds: the Pluto-heart fact. (e = 🐾)
// usage: NODE_PATH=$(npm root -g) node tests/pluto-hideseek.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'pluto'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.plutoHide)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the surprise room and its hiding mounds are on Pluto', await until(() => !!__DDW3.G.plutoHide, null, 60000));
  const spots = await ev(() => __DDW3.G.plutoHideSpots.map(h => h.x)), dx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'plutosurprise').x);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, dx - .5); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e'); check('real 🐾 at the surprise room: the surprise, then hide and seek starts', await until(() => __DDW3.G.plutoHide.on && __DDW3.G.plutoHide.at >= 0, null, 20000));
  const walkTo = async tx => { for (let i = 0; i < 3; i++) { const x = await ev(() => __DDW3.player.x); if (Math.abs(x - tx) < 1) return true; const k = x > tx ? 'ArrowLeft' : 'ArrowRight'; await page.keyboard.down(k); await until(([tx, l]) => l ? __DDW3.player.x <= tx + .4 : __DDW3.player.x >= tx - .4, [tx, k === 'ArrowLeft'], 30000); await page.keyboard.up(k); await sleep(300); } return Math.abs((await ev(() => __DDW3.player.x)) - tx) < 1.2; };
  // a wrong mound first: nothing happens
  { const at = await ev(() => __DDW3.G.plutoHide.at), wrong = (at + 1) % 3; await walkTo(spots[wrong]); await page.keyboard.press('e'); await sleep(800);
    check('real 🐾 at a mound where the friend is NOT: nothing found (look again)', (await ev(() => __DDW3.G.plutoHide.found)) === 0); }
  const log = []; for (let n = 1; n <= 3; n++) { const at = await ev(() => __DDW3.G.plutoHide.at); const ok = await walkTo(spots[at]); const lab = await ev(() => document.getElementById('pawLabel').textContent);
    await page.keyboard.press('e'); const got = await until(n => __DDW3.G.plutoHide.found >= n, n, 10000); log.push({ at, ok, lab, got });
    if (n < 3) await until(() => __DDW3.G.plutoHide.wait <= 0, null, 20000); }
  check('walking with the real arrows to where the friend peeks, real 🐾 (🙈) finds it, three times', log.every(l => l.ok && l.got && l.lab === '🙈'), JSON.stringify(log));
  check('three finds: the Pluto-heart fact', await until(() => __DDW3.world.disc.has('plutohideseek'), null, 20000));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'pluto-hideseek.jpg'), type: 'jpeg', quality: 85 });
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('hide and seek makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
