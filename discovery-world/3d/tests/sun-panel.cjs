// (build 241) THE SUN'S SOLAR LIGHT LAB: TURN THE PANEL TO THE SUN. 🐾 by the solar panel and ◀ ▶ turn it; the more it faces the
// lab's sun lamp the faster the fan spins; facing it straight on lights the bulb (the facts: why panels are tipped toward the
// Sun). The lamp moves when the shadow lamp is tapped, so the panel must follow it. JUMP steps away. Real keys throughout.
// usage: NODE_PATH=$(npm root -g) node tests/sun-panel.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  check('the solar panel, its fan and the light bulb are in the Light Lab', await until(() => !!__DDW3.G.sunPanel && !!__DDW3.G.interact.find(i => i.disc === 'sunpanel'), null, 60000));
  const px = await ev(() => __DDW3.G.interact.find(i => i.disc === 'sunpanel').x), sx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'sunshadow').x);
  const stand = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  await stand(px); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e'); check('real 🐾 by the panel: she takes hold of it', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'sunpanel', null, 20000));
  const p0 = await ev(() => __DDW3.G.sunPanel.power);
  // turn with the real ◀ ▶ until the bulb lights (◀ tips it one way, ▶ the other: try ◀ first, then ▶)
  const turn = async () => { let best = -1; for (const key of ['ArrowLeft', 'ArrowRight']) { await page.keyboard.down(key); const t0 = Date.now(); let prev = await ev(() => __DDW3.G.sunPanel.power), drops = 0;
      while (Date.now() - t0 < 20000) { await sleep(60); const s = await ev(() => ({ p: __DDW3.G.sunPanel.power, ang: __DDW3.G.sunPanel.ang })); best = Math.max(best, s.p); if (s.p > .975) break; if (s.p < prev - .002) { if (++drops > 3) break; } else drops = 0; prev = s.p; if (Math.abs(s.ang) >= 1.5) break; }
      await page.keyboard.up(key); if ((await ev(() => __DDW3.G.sunPanel.power)) > .97) return true; } return false; };
  const lit1 = await turn(); const s1 = await ev(() => ({ ...__DDW3.G.sunPanel }));
  check('turning it with the real ◀ ▶ to face the sun lamp: more power, and straight on the bulb lights (the panels fact)', p0 < .9 && lit1 && s1.lit >= 1 && (await until(() => __DDW3.world.disc.has('sunpanelaim'), null, 10000)), p0.toFixed(2) + ' -> ' + s1.power.toFixed(3) + ' lit ' + s1.lit);
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-panel.jpg'), type: 'jpeg', quality: 85 });
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); } check('the real 🏁 steps away from the panel (and the fan keeps going)', await until(() => !__DDW3.player.ride, null, 15000) && (await ev(() => __DDW3.G.sunPanel.power)) > .97);
  // the shadow lamp moves the sun lamp: the panel is no longer facing it
  await stand(sx); await sleep(800); await page.keyboard.press('e'); await sleep(2500); const p2 = await ev(() => __DDW3.G.sunPanel.power);
  check('tapping the shadow lamp with the real 🐾 moves the sun lamp: the bulb goes out (the panel must follow the light)', p2 < .97, p2.toFixed(3));
  await stand(px); await sleep(800); await page.keyboard.press('e'); await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'sunpanel', null, 20000);
  const lit2 = await turn(); check('turned again with the real ◀ ▶, it lights again', lit2 && (await ev(() => __DDW3.G.sunPanel.lit)) >= 2, JSON.stringify(await ev(() => ({ ...__DDW3.G.sunPanel }))));
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); } await until(() => !__DDW3.player.ride, null, 15000);
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the turning panel and bulb make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
