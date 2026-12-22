// (helper/expand) TREASURE COVE'S TIDE POOL PEEK, in area 3 (x +288 to +304) past the lookout rock. With the real keys:
// walking with ▶ to each pool and pressing the 🐾 brings up its friend (crab, octopus, clownfish) with its spoken line;
// meeting all three is a discovery; a pool can be peeked again; nothing blocks her lane; no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/cove-tidepools.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'cove'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const paw = () => ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const e = Math.abs(it.x - P.x); if (e < d && Math.abs((it.y || 0) - P.y) < 3) { d = e; best = it; } } return best && best.icon; });
  await put(X + 280); check('the tide pools are built when she walks near', await until(() => !!__DDW3.G.tidePools, null, 60000));
  const xs = await ev(() => __DDW3.G.tidePools.xs), st = await ev(() => __DDW3.G.tidePools.stands);
  check('they are in the empty stretch past the lookout rock', xs.every(x => x - X > 280 && x - X < 310), xs.map(x => (x - X).toFixed(1)).join(','));
  const icons = ['🦀', '🐙', '🐠'], ids = ['crab', 'octopus', 'clownfish'];
  await put(st[0] - 5); await sleep(600);
  for (let i = 0; i < 3; i++) {
    await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, st[i] - .4, 60000); /* (to the 🐾 spot beside the pool) */ await page.keyboard.up('ArrowRight'); await sleep(800);
    const icon = await paw(); check(`the 🐾 by pool ${i + 1} offers to peek (${icons[i]})`, icon === icons[i], String(icon));
    await page.keyboard.press('e');
    check(`the real 🐾 brings up the ${ids[i]}, and it says hello`, await until(i => __DDW3.G.tidePools.pools()[i].peeks === 1 && __DDW3.world.disc.has('tidepool_' + ['crab', 'octopus', 'clownfish'][i]), i, 8000));
    check(`the ${ids[i]} goes back in by itself`, await until(i => !__DDW3.G.tidePools.pools()[i].showing, i, 30000));
  }
  check('meeting all three friends is a discovery', await until(() => __DDW3.world.disc.has('covetidepools') && __DDW3.G.tidePools.rounds === 1, null, 8000));
  await page.keyboard.press('e'); check('a pool can be peeked again', await until(() => __DDW3.G.tidePools.pools()[2].peeks === 2, null, 8000));
  await put(X + 270); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 312, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ past the pools (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
