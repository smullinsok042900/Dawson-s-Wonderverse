// (build 205) the Sun: HOW MANY EARTHS FIT INSIDE THE SUN? tap to pour layers of little Earths into a glowing Sun bowl; five layers fill it.
// usage: NODE_PATH=$(npm root -g) node tests/sun-earths.cjs [index.html]  (DDW_FLAGS=\&norender for speed; SHOT=file.jpg for a picture)
const { chromium } = require('playwright'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'sun'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'sun' && !__DDW3.player.ride, null, 240000);
  check('the Sun: the glowing Sun bowl and the little Earth are there, the bowl empty', await until(() => __DDW3.G.sunEarths && __DDW3.G.sunEarths.n === 0 && !__DDW3.G.sunEarths.earths.visible && __DDW3.G.sunEarths.bowl.visible, null, 60000));
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1); await ev(X => { const P = __DDW3.player; P.x = X + 44; P.y = 0; P.grounded = true; }, X); await sleep(500);
  const drawn = () => ev(() => { const E = __DDW3.G.sunEarths, g = E.earths.geometry, full = g.index ? g.index.count : g.attributes.position.count; return E.earths.visible ? Math.round(g.drawRange.count / full * E.total) : 0; });
  await ev(() => __DDW3.G.doAction ? __DDW3.G.doAction() : __DDW3.G.sunEarths.pour());
  check('🐾 by it pours in the first layer of little Earths (at the bottom)', await until(() => __DDW3.G.sunEarths.n === 1, null, 5000) && (await drawn()) === (await ev(() => __DDW3.G.sunEarths.count())) && (await drawn()) > 0, `${await drawn()} Earths drawn`);
  const d1 = await drawn(); await ev(() => __DDW3.G.sunEarths.bowl.userData.tap());
  check('a tap on the Sun bowl pours in a second layer on top', await until(() => __DDW3.G.sunEarths.n === 2, null, 5000) && (await drawn()) > d1, `${await drawn()} Earths drawn`);
  await ev(() => __DDW3.G.sunEarths.earths.userData.tap()); await ev(() => __DDW3.G.sunEarths.pe.userData.tap());
  check('taps on the Earths and on the little Earth pour more (four layers)', await until(() => __DDW3.G.sunEarths.n === 4, null, 5000));
  check('...the fact has not played yet (not full)', !(await ev(() => __DDW3.world.disc.has('sunfacts5'))));
  await ev(() => __DDW3.G.sunEarths.pour());
  check('the fifth layer fills the Sun to the top: every little Earth is drawn', await until(() => __DDW3.G.sunEarths.n === 5, null, 5000) && (await drawn()) === (await ev(() => __DDW3.G.sunEarths.total)), `${await drawn()} of ${await ev(() => __DDW3.G.sunEarths.total)}`);
  check('...the fact plays ("a million Earths") and it is counted', await until(() => __DDW3.world.disc.has('sunfacts5') && __DDW3.world.disc.has('sunfacts'), null, 5000));
  if (process.env.SHOT) { await ev(X => { const P = __DDW3.player; P.x = X + 42; }, X); await sleep(4000); await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 80 }); }
  await ev(() => __DDW3.G.sunEarths.pour());
  check('one more tap empties the Sun to play again', await until(() => __DDW3.G.sunEarths.n === 0 && !__DDW3.G.sunEarths.earths.visible, null, 5000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
