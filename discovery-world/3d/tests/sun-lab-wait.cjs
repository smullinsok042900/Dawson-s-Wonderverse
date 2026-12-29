// (build 271) THE SUN'S LIGHT LAB WAITS FOR HER. The prism, the solar panel and the magnifying glass used to let go of her by
// themselves after ten seconds without a touch. Now she stays, the voice says once how to let go, and the real JUMP lets go.
// usage: NODE_PATH=$(npm root -g) node tests/sun-lab-wait.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'sun'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.spaceHere() === 'sun', null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1); await ev(x => { const P = __DDW3.player; P.x = x; }, X + 320); /* (the Light Lab, as tests/sun.cjs finds it) */
  check('the prism and the little rain cloud are in the Light Lab', await until(() => !!__DDW3.G.sunPrism && !!__DDW3.G.interact.find(i => i.disc === 'sunprism'), null, 60000));
  await until(() => ['sunprism', 'sunpanel', 'sunice'].every(d => __DDW3.G.interact.find(i => i.disc === d)), null, 60000);
  const stand = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  for (const [disc, type, name] of [['sunprism', 'sunprism', 'the prism'], ['sunpanel', 'sunpanel', 'the solar panel'], ['sunice', 'sunglass', 'the magnifying glass']]) {
    const x = await ev(d => __DDW3.G.interact.find(i => i.disc === d).x, disc); await stand(x); await sleep(1200);
    await page.keyboard.press('e'); check(name + ': real 🐾 takes hold of it', await until(t => __DDW3.player.ride && __DDW3.player.ride.type === t, type, 20000));
    const stay = await until(t => { const R = __DDW3.player.ride; return !!(R && R.type === t && R.t > 14); }, type, 240000);
    const h = await ev(() => !!(__DDW3.player.ride && __DDW3.player.ride.hinted));
    check(name + ': with no touch for 14 s she still holds it (it used to let go after 10 s), and the voice says how to let go', stay && h);
    { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); } check(name + ': the real 🏁 lets go', await until(() => !__DDW3.player.ride, null, 15000));
  }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
