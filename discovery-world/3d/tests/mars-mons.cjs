// (build 204) Mars: HOW BIG IS OLYMPUS MONS? tap to stack little Mount Everests beside a little Olympus Mons; three are as tall.
// usage: NODE_PATH=$(npm root -g) node tests/mars-mons.cjs [index.html]  (DDW_FLAGS=\&norender for speed; SHOT=file.jpg for a picture)
const { chromium } = require('playwright'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'mars'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'mars' && !__DDW3.player.ride, null, 240000);
  check('Mars: the little Olympus Mons and the empty stand are there', await until(() => __DDW3.G.marsMons && __DDW3.G.marsMons.n === 0 && !__DDW3.G.marsMons.stack.visible, null, 60000));
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1); await ev(X => { const P = __DDW3.player; P.x = X + 78; P.y = 0; P.grounded = true; }, X); await sleep(500);
  const drawn = () => ev(() => { const g = __DDW3.G.marsMons.stack.geometry, full = g.index ? g.index.count : g.attributes.position.count; return __DDW3.G.marsMons.stack.visible ? Math.round(g.drawRange.count / full * 3) : 0; });
  await ev(() => __DDW3.G.doAction ? __DDW3.G.doAction() : __DDW3.G.marsMons.drop());
  check('🐾 by it drops one little Mount Everest onto the stand', await until(() => __DDW3.G.marsMons.n === 1, null, 5000) && (await drawn()) === 1, `${await drawn()} drawn`);
  await ev(() => __DDW3.G.marsMons.stack.userData.tap());
  check('a tap on the stack drops a second one on top', await until(() => __DDW3.G.marsMons.n === 2, null, 5000) && (await drawn()) === 2);
  await ev(() => __DDW3.G.marsMons.mons2.userData.tap());
  check('a tap on the little Olympus Mons drops the third: three Mount Everests, as tall as Olympus Mons', await until(() => __DDW3.G.marsMons.n === 3, null, 5000) && (await drawn()) === 3);
  check('...the stack is as tall as the little Olympus Mons', await ev(() => { const M = __DDW3.G.marsMons; M.stack.geometry.computeBoundingBox(); const top = M.stack.position.y + M.stack.geometry.boundingBox.max.y, mt = M.mons2.position.y + M.EH * 1.5; return Math.abs(top - mt) < .3; }));
  check('...the fact plays and it is counted', await until(() => __DDW3.world.disc.has('marsvolcano3') && __DDW3.world.disc.has('marsvolcano'), null, 5000));
  if (process.env.SHOT) { await ev(X => { const P = __DDW3.player; P.x = X + 74; }, X); await sleep(4000); await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 80 }); }
  await ev(() => __DDW3.G.marsMons.drop());
  check('one more tap clears the stack to play again', await until(() => __DDW3.G.marsMons.n === 0 && !__DDW3.G.marsMons.stack.visible, null, 5000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
