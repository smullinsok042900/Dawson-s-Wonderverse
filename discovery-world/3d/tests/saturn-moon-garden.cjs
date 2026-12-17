// (build 276, the whole-game review) SATURN'S MOON GARDEN, in the empty stretch after the Star Blaster. With the real keys:
// the 🐾 at each of the six moons greets it (its own note, its own spoken fact, a glow ring), all six is a discovery, the
// Enceladus geyser shoots her up high enough to catch its star (she catches it), nothing blocks her lane, and no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/saturn-moon-garden.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'saturn'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  await put(X + 170); check('the Moon Garden is built when she walks near', await until(() => !!__DDW3.G.moonGarden, null, 60000));
  const moons = await ev(() => __DDW3.G.moonGarden.list.map(m => ({ id: m.id, x: m.x })));
  check('six moons', moons.length === 6, moons.map(m => m.id).join(' '));
  let all = true;
  for (const m of moons) { await put(m.x); await sleep(900); await until(() => __DDW3.player.grounded, null, 8000); await put(m.x + .4); await sleep(600);
    await page.keyboard.press('e'); const ok = await until(id => __DDW3.world.disc.has('saturnmoon_' + id), m.id, 8000); if (!ok) all = false; console.log('   ', m.id, ok ? 'greeted' : 'NOT greeted'); }
  check('the real 🐾 greets each of the six moons', all);
  check('and greeting all six is a discovery', await until(() => __DDW3.world.disc.has('saturnmoons'), null, 10000));
  // the geyser: she walks onto it with the real ▶ and goes up high enough for the star
  const gx = await ev(() => __DDW3.G.moonGarden.gx); await put(gx - 4); await sleep(1000);
  const n0 = await ev(() => __DDW3.G.moonGarden.launches); await page.keyboard.down('ArrowRight'); let maxY = 0, up = false, upAt = -1;
  for (let n = 0; n < 400; n++) { const [y, d] = await ev(n0 => [__DDW3.player.y, __DDW3.G.moonGarden.launches > n0], n0); maxY = Math.max(maxY, y);
    if (d && !up) { up = true; upAt = n; await page.keyboard.up('ArrowRight'); } if (up && n > upAt + 80) break; await sleep(25); }
  await page.keyboard.up('ArrowRight');
  check('walking onto the Enceladus geyser with the real ▶ shoots her up', up);
  check('high enough to reach the geyser star (at 5.4 m)', maxY > 5, 'top ' + maxY.toFixed(2));
  check('and she catches the geyser star on the way up', await ev(() => __DDW3.G.moonGarden.stars.every(q => q.got) || __DDW3.G.moonGarden.stars[0].m.visible === false));
  check('she lands again (no getting stuck in the air)', await until(() => __DDW3.player.grounded, null, 15000));
  const n1 = await ev(() => __DDW3.G.moonGarden.launches); await sleep(2500);
  check('landing back on the geyser does not shoot her up again and again (she steps off and on for another go)', await ev(n1 => __DDW3.G.moonGarden.launches === n1 && __DDW3.player.grounded, n1));
  await page.keyboard.down('ArrowLeft'); await sleep(900); await page.keyboard.up('ArrowLeft'); await page.keyboard.down('ArrowRight');
  check('stepping off and back on with the real ◀ ▶ gives another go', await until(n1 => __DDW3.G.moonGarden.launches > n1, n1, 15000)); await page.keyboard.up('ArrowRight'); await until(() => __DDW3.player.grounded, null, 15000);
  // the lane: walking with ▶ through the whole garden
  await put(X + 170); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 220, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ through the whole garden (nothing in her lane)', walked, String(await ev(() => __DDW3.player.x.toFixed(1))));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
