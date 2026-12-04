// (build 210) THE CORONA PATH high over the Sun's wind-surf streams: at the top of the launch tower ▶ steps her out onto a
// balcony; glowing corona rings lead on; the path SPLITS into a HIGH and a LOW road (three sun gems each); they join at the
// last ring, where a corkscrew slide takes her down by the Light Lab. Both roads (two trips) is a discovery.
// usage: NODE_PATH=$(npm root -g) node tests/sun-corona.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click();
  await ev(() => { window.__said = []; const t = document.getElementById('toast'); new MutationObserver(() => { const s = t.textContent; if (s && window.__said[window.__said.length - 1] !== s) window.__said.push(s); }).observe(t, { childList: true, characterData: true, subtree: true }); });
  const said = re => ev(src => window.__said.some(s => new RegExp(src).test(s)), re.source);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'sun'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'sun' && !__DDW3.player.ride, null, 240000);
  await until(() => window.__said.some(s => /sun sparkles/.test(s)), null, 20000); await sleep(1000); /* (the Sun's own welcome hint first) */
  const X = await ev(() => __DDW3.G.rockets.sun.x - 8);
  // walk to the launch tower's area: it is built as she comes near
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vy = 0; }, X + 231);
  check('the Corona Path is built with the launch tower (a balcony, rings, a HIGH and a LOW road, a join ring, six gems)', await until(() => !!__DDW3.G.sunCorona, null, 90000) && await ev(() => { const C = __DDW3.G.sunCorona; return C.rings.filter(r => r.road === 'high').length === 12 && C.rings.filter(r => r.road === 'low').length === 12 && C.gems().length === 6 && C.rings.every(r => r.y >= 20); }));
  const C = await ev(() => { const C = __DDW3.G.sunCorona; return { rings: C.rings, J: C.J, BAL: C.BAL }; });
  const keyHop = (key, x, early = 1.4) => ev(([key, x, early]) => new Promise(res => { const kd = (k, c) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: c })), ku = (k, c) => window.dispatchEvent(new KeyboardEvent('keyup', { key: k, code: c }));
    kd(key, key); kd(' ', 'Space'); setTimeout(() => ku(' ', 'Space'), 250); const t0 = performance.now();
    const f = () => { const P = __DDW3.player; if (P.x > x - early || performance.now() - t0 > 8000) { ku(key, key); res(); } else requestAnimationFrame(f); }; f(); }), [key, x, early]);
  const landedOn = (r, ms = 15000) => until(([x, y]) => { const P = __DDW3.player; return P.grounded && Math.abs(P.y - y) < .05 && Math.abs(P.x - x) < 1.7; }, [r.x, r.y], ms);
  // 1. ride the tower up (its real 🐾 / tap), and at the top press ▶ to step out
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; }, X + 231); await sleep(500);
  await ev(() => __DDW3.G.sunTowerRide(false)); // (the gentle ride, as a tap on the tower's seat does)
  check('the launch tower ride goes up; at the top the voice says ▶ steps out onto the Corona Path', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'suntower', null, 15000) && await until(() => window.__said.some(s => /Corona Path/.test(s)), null, 60000), JSON.stringify(await ev(() => window.__said.slice(-2))));
  await ev(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight' })));
  const out = await until(() => !__DDW3.player.ride && __DDW3.player.grounded && __DDW3.player.y > 24, null, 15000);
  await ev(() => window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight', code: 'ArrowRight' })));
  check('▶ at the top steps her out onto the golden balcony (the voice explains the corona)', out && await ev(B => Math.abs(__DDW3.player.y - B[2]) < .05, C.BAL) && await until(() => window.__said.some(s => /CORONA PATH/.test(s)), null, 10000), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  // 2. jump with ▶ onto the first ring and the split ring
  const R1 = C.rings[0], SPL = C.rings[1];
  await sleep(300); await keyHop('ArrowRight', R1.x);
  check('a real jump with ▶ reaches the first corona ring', await landedOn(R1), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  await sleep(300); await keyHop('ArrowRight', SPL.x);
  check('the next ring is the SPLIT: the voice says jump up for the high road or drop down for the low road', await landedOn(SPL) && await until(() => window.__said.some(s => /path splits/.test(s)), null, 10000));
  // 3. the HIGH road: a jump up onto its first ring, then along it (dropped onto each ring)
  const high = C.rings.filter(r => r.road === 'high'), low = C.rings.filter(r => r.road === 'low');
  await sleep(300); await keyHop('ArrowRight', high[0].x);
  check('jumping UP with ▶ lands on the HIGH road ("The HIGH road!")', await landedOn(high[0]) && await until(() => window.__said.some(s => /The HIGH road/.test(s)), null, 10000), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  const dropOn = r => ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y + .5; P.vy = 0; P.vx = 0; P.grounded = false; }, [r.x, r.y]).then(() => landedOn(r));
  for (const r of high.slice(1)) await dropOn(r);
  check('along the high road she collects its three sun gems, counted ("3 of 3 on the HIGH road")', await until(() => window.__said.some(s => /3 of 3 on the HIGH road/.test(s)), null, 10000) && await ev(() => __DDW3.G.sunCorona.gems().filter(g => g.road === 'high').every(g => !g.on)));
  check('the low road\'s gems are still there', await ev(() => __DDW3.G.sunCorona.gems().filter(g => g.road === 'low').every(g => g.on)));
  // 4. the join ring: the voice names the road and the gems, then the corkscrew slide down
  await dropOn(C.J);
  check('at the join ring: "You took the HIGH road and found 3 sun gems! ... try the other road" (a discovery)', await until(() => window.__said.some(s => /HIGH road and found 3 sun gems.*other road/.test(s)), null, 10000) && await ev(() => __DDW3.world.disc.has('coronahigh')));
  check('the corkscrew slide takes her down', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'slide', null, 10000));
  if (await until(() => __DDW3.player.ride && __DDW3.player.y < 15, null, 30000)) if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-corona.jpg'), type: 'jpeg', quality: 85 });
  check('...to the ground by the Light Lab', await until(() => !__DDW3.player.ride && __DDW3.player.grounded && __DDW3.player.y < .5, null, 60000) && await ev(x => Math.abs(__DDW3.player.x - x) < 4, X + 312.8), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  // 5. a second trip by the LOW road (the tower's ▶ step-out again, then dropped along the low road)
  await ev(() => __DDW3.G.coronaOut());
  check('a second trip: the gems are back', await ev(() => __DDW3.G.sunCorona.gems().every(g => g.on) && __DDW3.G.sunCorona.walks === 2));
  await dropOn(SPL); await sleep(300);
  // walk off the split ring's edge with ▶ (no jump), letting go at the edge
  await ev(edge => new Promise(res => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight' })); const t0 = performance.now();
    const f = () => { const P = __DDW3.player; if (P.x > edge || performance.now() - t0 > 8000) { window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight', code: 'ArrowRight' })); res(); } else requestAnimationFrame(f); }; f(); }), SPL.x + 1.4);
  const onLow = await until(L => { const P = __DDW3.player; return P.grounded && L.some(r => Math.abs(P.y - r.y) < .05 && Math.abs(P.x - r.x) < 1.7); }, low, 15000);
  check('walking off the split with ▶ drops her DOWN onto the LOW road ("The LOW road!")', onLow && await until(() => window.__said.some(s => /The LOW road/.test(s)), null, 10000), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  for (const r of low.slice(1)) await dropOn(r);
  await dropOn(C.J);
  check('the low road\'s three gems, then at the join: "You walked BOTH roads!" (a discovery)', await until(() => window.__said.some(s => /LOW road and found 3 sun gems.*BOTH roads/.test(s)), null, 10000) && await ev(() => __DDW3.world.disc.has('coronaboth')), JSON.stringify(await ev(() => window.__said.slice(-3))));
  await until(() => !__DDW3.player.ride && __DDW3.player.grounded && __DDW3.player.y < .5, null, 60000);
  // 6. falling off is safe: she floats down to the ground
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 25.5; P.vy = 0; P.vx = 0; P.grounded = false; }, (high[3].x + high[4].x) / 2);
  check('falling through a gap in the HIGH road, the LOW road below catches her', await until(L => { const P = __DDW3.player; return P.grounded && L.some(r => Math.abs(P.y - r.y) < .05); }, low, 30000), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 21.5; P.vy = 0; P.vx = 0; P.grounded = false; }, (low[3].x + low[4].x) / 2);
  check('falling through a gap in the LOW road, she floats gently down to the ground (nothing lost)', await until(() => __DDW3.player.grounded && __DDW3.player.y < 12, null, 60000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
