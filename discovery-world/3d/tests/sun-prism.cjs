// (build 243) THE SUN'S SOLAR LIGHT LAB: AIM THE RAINBOW. 🐾 by the prism and she takes hold of it; ◀ ▶ turn the rainbow fan.
// Shining the rainbow on the little rain cloud lights it up (the fact: raindrops are tiny prisms), then the cloud floats on to
// a new spot to aim at. JUMP lets go. Real keys throughout.
// usage: NODE_PATH=$(npm root -g) node tests/sun-prism.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  const px = await ev(() => __DDW3.G.interact.find(i => i.disc === 'sunprism').x);
  const stand = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  await stand(px); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e'); check('real 🐾 by the prism: she takes hold of it and the rainbow shines', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'sunprism', null, 20000));
  // turn with the real ◀ (the rainbow tips up) until it lights the cloud; then the cloud moves and she aims again
  const aim = async (want) => { for (const key of ['ArrowLeft', 'ArrowRight']) { await page.keyboard.down(key); const t0 = Date.now();
      while (Date.now() - t0 < 25000) { await sleep(40); const s = await ev(() => ({ ...__DDW3.G.sunPrism })); if (s.hits >= want) break; if ((key === 'ArrowLeft' && s.ang >= 1.5) || (key === 'ArrowRight' && s.ang <= -.4)) break; }
      await page.keyboard.up(key); if ((await ev(() => __DDW3.G.sunPrism.hits)) >= want) return true; } return false; };
  const a0 = await ev(() => __DDW3.G.sunPrism.ang); const hit1 = await aim(1); const s1 = await ev(() => ({ ...__DDW3.G.sunPrism }));
  check('turning the prism with the real ◀ ▶ shines the rainbow on the cloud: it lights up (the raindrops fact)', hit1 && s1.ang !== a0 && (await until(() => __DDW3.world.disc.has('sunprismaim'), null, 10000)), JSON.stringify(s1));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-prism.jpg'), type: 'jpeg', quality: 85 });
  check('then the cloud floats on to a new spot', await until(() => __DDW3.G.sunPrism.spot !== 0, null, 20000), JSON.stringify(await ev(() => ({ ...__DDW3.G.sunPrism }))));
  const hit2 = await aim(2); const hit3 = hit2 && (await until(() => __DDW3.G.sunPrism.spot === 2, null, 20000)) && await aim(3); /* (the lit cloud glows, then floats on: aim once it has moved) */
  check('aiming again with ◀ ▶ finds the cloud at its next spots too', hit2 && hit3, JSON.stringify(await ev(() => ({ ...__DDW3.G.sunPrism }))));
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); } check('the real 🏁 lets go of the prism', await until(() => !__DDW3.player.ride, null, 15000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the turning rainbow and the cloud make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
