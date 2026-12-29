// (build 244) THE SUN'S SOLAR LIGHT LAB: SLIDE THE MAGNIFYING GLASS. 🐾 by the ice and she takes hold of the glass; ◀ ▶ slide it
// along its rail. Its bright spot of sunlight melts the ice only while it is on it (the fact: a magnifying glass gathers
// sunlight into one hot spot); the ice comes back. JUMP lets go. Real keys throughout.
// usage: NODE_PATH=$(npm root -g) node tests/sun-ice.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  check('the ice and the magnifying glass on its rail are in the Light Lab', await until(() => !!__DDW3.G.sunIce && !!__DDW3.G.interact.find(i => i.disc === 'sunice'), null, 60000));
  const ix = await ev(() => __DDW3.G.interact.find(i => i.disc === 'sunice').x);
  const stand = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  await stand(ix); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await sleep(3000); const h0 = await ev(() => __DDW3.G.sunIce.heat);
  check('with the glass beside the ice, the ice does not melt by itself', h0 === 0, 'heat ' + h0);
  await page.keyboard.press('e'); check('real 🐾 by the ice: she takes hold of the magnifying glass', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'sunglass', null, 20000));
  // slide it with the real ◀ until the bright spot is on the ice, then let go of the key: the ice melts there
  const g0 = await ev(() => __DDW3.G.sunIce.gx); await page.keyboard.down('ArrowLeft'); await until(x => Math.abs(__DDW3.G.sunIce.gx - x) < .2, ix, 30000); await page.keyboard.up('ArrowLeft');
  const g1 = await ev(() => __DDW3.G.sunIce.gx);
  check('the real ◀ slides the glass along its rail over the ice', g1 < g0 - .5 && Math.abs(g1 - ix) < .3, g0.toFixed(2) + ' -> ' + g1.toFixed(2) + ' (ice ' + ix.toFixed(2) + ')');
  check('with the bright spot on it, the ice melts into a puddle (the hot-spot fact)', await until(() => __DDW3.G.sunIce.melted >= 1 && __DDW3.world.disc.has('sunicemelt'), null, 60000), JSON.stringify(await ev(() => ({ ...__DDW3.G.sunIce }))));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-ice.jpg'), type: 'jpeg', quality: 85 });
  // slide it away (real ▶): the ice comes back and does not melt while the spot is off it
  await page.keyboard.down('ArrowRight'); await until(x => __DDW3.G.sunIce.gx > x + 1, ix, 30000); await page.keyboard.up('ArrowRight');
  check('the ice comes back', await until(() => __DDW3.G.sunIce.back <= 0, null, 60000));
  await sleep(3000); const h1 = await ev(() => __DDW3.G.sunIce.heat);
  check('with the glass slid away (real ▶), the new ice stays frozen', h1 < .05, 'heat ' + h1.toFixed(3));
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); } check('the real 🏁 lets go of the glass', await until(() => !__DDW3.player.ride, null, 15000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the sliding glass, its bright spot and the melting ice make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
