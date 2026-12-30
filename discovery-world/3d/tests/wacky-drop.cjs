// (helper/expand) THE WACKY GRAVITY WORLD'S GRAVITY DROP TOWERS, on the landing (x +80 to +100) after the sky slide. With
// the real keys: walking with ▶ to each tower (Moon, Earth, Jupiter) and pressing the 🐾 drops a heavy and a light ball,
// they land together, slowest on the Moon and fastest on Jupiter; all three is a discovery; then they sink away and the
// balls are not drawn at all until the next drop (the speed fix); the 🐾 drops a new pair; nothing blocks her lane; no errors.
// usage: NODE_PATH=$(npm root -g) node tests/wacky-drop.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'wacky'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const paw = () => ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const e = Math.abs(it.x - P.x); if (e < d && Math.abs((it.y || 0) - P.y) < 3) { d = e; best = it; } } return best && best.icon; });
  check('the drop towers are built with the landing', await until(() => !!__DDW3.G.wackyDrop, null, 60000));
  const xs = await ev(() => __DDW3.G.wackyDrop.T.map(t => t.x));
  check('they stand in the empty meadow after the sky slide', xs.every(x => x - X > 79 && x - X < 101), xs.map(x => (x - X).toFixed(1)).join(','));
  const icons = ['🌙', '🌍', '🪐'], ids = ['moon', 'earth', 'jupiter'], fall = [];
  const stands = await ev(() => __DDW3.G.wackyDrop.stands);
  check('with no drop on, the balls are not drawn at all (the still towers are in the ground batch)', await ev(() => !__DDW3.G.wackyDrop.mesh.visible && __DDW3.G.wackyDrop.busy === 0));
  await put(stands[0] - 5); await sleep(600);
  for (let i = 0; i < 3; i++) {
    await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, stands[i] - .3, 60000); await page.keyboard.up('ArrowRight'); await sleep(800);
    const icon = await paw(); check(`the 🐾 by the ${ids[i]} tower offers a drop (${icons[i]})`, icon === icons[i], String(icon));
    const t0 = Date.now(); await page.keyboard.press('e');
    check(`the real 🐾 drops the balls in the ${ids[i]} tower`, await until(i => __DDW3.G.wackyDrop.st[i].ph === 'fall' || __DDW3.G.wackyDrop.st[i].ph === 'down', i, 8000));
    check(`they land together at the bottom (a discovery)`, await until(i => __DDW3.G.wackyDrop.st[i].ph === 'down' && __DDW3.world.disc.has('drop_' + ['moon', 'earth', 'jupiter'][i]), i, 60000));
    const ys = await ev(i => __DDW3.G.wackyDrop.st[i].y, i); check(`both balls rest on the floor (${ids[i]})`, Math.abs(ys - .34) < .01, String(ys));
    fall.push(Date.now() - t0);
  }
  check('all three towers: the Galileo fact is a discovery', await until(() => __DDW3.world.disc.has('wackydrop') && __DDW3.G.wackyDrop.sets === 1, null, 8000));
  check('then the balls sink away through the hatch, and are not drawn any more', await until(() => __DDW3.G.wackyDrop.st.every(s => s.ph === 'ready') && !__DDW3.G.wackyDrop.mesh.visible, null, 90000));
  check('the 🐾 offers a new drop there (with its own painted ring)', (await paw()) === '🪐' && await ev(() => __DDW3.G.actionTarget && __DDW3.G.actionTarget.ownRing === true));
  await page.keyboard.press('e');
  check('and the 🐾 drops a new pair, which land together again', await until(() => __DDW3.G.wackyDrop.st[2].drops === 2 && __DDW3.G.wackyDrop.st[2].ph === 'down', null, 60000));
  await put(X + 76); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 106, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ past the towers (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log('(drop times, real ms, for information: ' + fall.join(', ') + ')');
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
