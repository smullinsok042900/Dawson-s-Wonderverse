// (build 280, the whole-game review) VENUS'S VOLCANO GARDEN in its last area. With the real keys: the 🐾 at each of the
// three volcanoes wakes it (its own discovery), all three is a discovery, the 🐾 reaches the volcano and not a pet, nothing
// blocks her lane, and no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/venus-volcano-garden.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'venus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  await put(X + 226); check('the Volcano Garden is built when she walks near', await until(() => !!__DDW3.G.volcanoGarden, null, 60000));
  const vs = await ev(() => __DDW3.G.volcanoGarden.list.map(v => ({ id: v.id, x: v.x }))); check('three volcanoes', vs.length === 3, vs.map(v => (v.x - X).toFixed(1)).join(' '));
  { // every volcano at least 6 m from every friend's and pet's home on Venus (the 🐾 picks the nearest thing)
    const fs = require('node:fs'), root = path.join(__dirname, '..', 'src');
    const homes = [...fs.readFileSync(path.join(root, 'craft-friend-homes.js'), 'utf8').matchAll(/kind: '(\w+)', planet: 'venus', x: ([\d.]+)/g)].map(m => [m[1], +m[2]]);
    const pl = fs.readFileSync(path.join(root, 'planets.js'), 'utf8'), vi = pl.indexOf('const venus = {'), pop = pl.slice(vi, pl.indexOf('\n', pl.indexOf('populate(', vi)));
    homes.push(...[...pop.matchAll(/\['(\w+)', ([\d.]+), -?[\d.]+\]/g)].map(m => [m[1], +m[2]]));
    const close = []; for (const v of vs) for (const [kind, hx] of homes) if (Math.abs(v.x - X - hx) < 6) close.push(v.id + '~' + kind);
    check('every volcano is at least 6 m from every friend and pet home (so 🐾 greets them, not the volcano)', homes.length >= 10 && !close.length, homes.length + ' homes; ' + close.join(' ')); }
  let all = true;
  for (const v of vs) { await put(v.x + .3); await sleep(900); await page.keyboard.press('e'); const ok = await until(id => __DDW3.world.disc.has('venusvolcano_' + id), v.id, 8000); if (!ok) all = false; console.log('   ', v.id, ok ? 'woke' : 'NOT woken'); await sleep(900); }
  check('the real 🐾 at each volcano wakes it', all);
  check('and waking all three is a discovery', await until(() => __DDW3.world.disc.has('venusvolcanoes'), null, 10000));
  await put(X + 222); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 280, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ through the garden (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
