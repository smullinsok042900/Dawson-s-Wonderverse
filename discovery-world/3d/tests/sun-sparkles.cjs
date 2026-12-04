// (build 180) THE SUN'S FIVE SECRET SPARKLES: hidden behind the rocket, on the highest golden disc, under the twisty slide's end,
// at the top of the launch tower and behind the Solar Light Lab; touching one finds it; they stay found after a reload; all five
// make her a Sun explorer.
// usage: NODE_PATH=$(npm root -g) node tests/sun-sparkles.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  const go = async () => { await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
    await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'sun'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'sun' && !__DDW3.player.ride, null, 240000); };
  await go(); const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  // she stands where each sparkle is (the test puts her there; she would walk, bounce or ride up)
  const SP = [[4, 1], [142.5, 12.6], [159.5, .9], [228, 26], [328, 1]];
  for (const [i, [dx, y]] of SP.entries()) {
    await ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y - .6; P.vy = 0; P.vx = 0; }, [X + dx, y]);
    await until(i => __DDW3.world.disc.has('sunsparkle' + i), i, 20000);
    if (i === 1) { check('touching a hidden sun sparkle finds it ("1 of 5", "2 of 5"...)', await ev(() => __DDW3.world.disc.has('sunsparkle0') && __DDW3.world.disc.has('sunsparkle1'))); if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-sparkles.jpg'), type: 'jpeg', quality: 85 }); } }
  check('all five found: "You found all the Sun\'s secret sparkles!"', await until(() => __DDW3.world.disc.has('sunsparkles'), null, 10000));
  // saved: after a reload, the found ones are still found and stay hidden
  await ev(() => __DDW3.save && __DDW3.save()); await sleep(800); await go();
  const after = await ev(() => ['sunsparkle0', 'sunsparkle4', 'sunsparkles'].every(d => __DDW3.world.disc.has(d)));
  check('they stay found after closing and opening the game', after);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
