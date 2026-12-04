// (build 209) THE SOLAR SAIL at the top of the Planet Hop on the Sun: landing on its dock (beside Pluto) starts it; it sails
// high over the bounce park and the flare coaster; ▲ ▼ (the real arrow keys) steer up and down to catch eight sun sparkles;
// then it glides her down to the ground before the launch tower, and the sail goes back to its dock.
// usage: NODE_PATH=$(npm root -g) node tests/sun-sail.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  check('the solar sail waits on its dock at the top of the Planet Hop, beside Pluto', await until(() => !!__DDW3.G.sunSail && !!__DDW3.G.sunPlanetHop, null, 60000) && await ev(() => { const S = __DDW3.G.sunSail, pl = __DDW3.G.sunPlanetHop.spots[8]; return Math.abs(S.DY - pl.y) < .01 && Math.abs(S.DX - pl.x) < 4 && !S.riding; }));
  await until(() => window.__said.some(s => /sun sparkles/.test(s)), null, 20000); await sleep(1500); /* (the Sun's own welcome hint first) */
  const S0 = await ev(() => { const S = __DDW3.G.sunSail, pl = __DDW3.G.sunPlanetHop.spots[8]; return { DX: S.DX, DY: S.DY, PX: pl.x, SP: S.SP, END: S.END, LO: S.LO, HI: S.HI }; });
  // she stands on Pluto's shelf and jumps across to the dock with ▶ (letting go over it)
  await ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y + .3; P.vy = 0; P.vx = 0; P.grounded = false; }, [S0.PX, S0.DY]); await until(() => __DDW3.player.grounded, null, 10000);
  await ev(x => new Promise(res => { const kd = (k, c) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: c })), ku = (k, c) => window.dispatchEvent(new KeyboardEvent('keyup', { key: k, code: c }));
    window.__tr = []; (function tr() { const P = __DDW3.player; window.__tr.push([+P.x.toFixed(2), +P.y.toFixed(2), P.grounded ? 1 : 0, P.ride ? 1 : 0]); if (window.__tr.length < 60) requestAnimationFrame(tr); })(); kd('ArrowRight', 'ArrowRight'); kd(' ', 'Space'); setTimeout(() => ku(' ', 'Space'), 250); const t0 = performance.now();
    const f = () => { const P = __DDW3.player; if (P.x > x - 1.6 || P.ride || /* (let go a little before: she keeps her speed in the air, and a slow frame moves her far) */ performance.now() - t0 > 8000) { ku('ArrowRight', 'ArrowRight'); res(); } else requestAnimationFrame(f); }; f(); }), S0.DX);
  if (process.env.TRACE) console.log(S0.PX, S0.DX, S0.DY, JSON.stringify(await ev(() => window.__tr)));
  check('jumping onto the dock starts the sail; the voice explains (sunlight pushes it; ▲ ▼ steer)', await until(() => __DDW3.G.sunSail.riding, null, 15000) && await until(() => window.__said.some(s => /SOLAR SAIL.*▲.*▼/.test(s)), null, 10000), JSON.stringify(await ev(() => window.__said.slice(-2))));
  // steer with the real ▲ ▼ keys towards each sparkle in turn (inside the page: the slow test browser would react too late)
  await ev(SP => { const kd = (k) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k })), ku = (k) => window.dispatchEvent(new KeyboardEvent('keyup', { key: k, code: k })); let held = '', minY = 99, maxY = 0;
    window.__steer = { minY: 99, maxY: 0, maxXwhileHigh: 0 }; const f = () => { const P = __DDW3.player, S = __DDW3.G.sunSail; if (!S.riding) { if (held) ku(held); window.__steer.done = true; return; }
      window.__steer.minY = Math.min(window.__steer.minY, P.x > SP[0][0] - 8 && P.x < SP[SP.length - 1][0] ? P.y : 99); window.__steer.maxY = Math.max(window.__steer.maxY, P.y);
      const vis = S.sparkles(), i = SP.findIndex((q, j) => vis[j] && q[0] > P.x - 1); const want = i < 0 ? null : SP[i][1] - .7; const key = want == null ? '' : P.y < want - .35 ? 'ArrowUp' : P.y > want + .35 ? 'ArrowDown' : '';
      if (key !== held) { if (held) ku(held); if (key) kd(key); held = key; } requestAnimationFrame(f); }; f(); }, S0.SP);
  if (await until(x => __DDW3.player.x > x, S0.SP[3][0] - 2, 60000)) if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-sail.jpg'), type: 'jpeg', quality: 85 }); /* (mid-flight, high over the bounce park) */
  check('steering with ▲ ▼ she catches all eight sun sparkles, counted out loud', await until(() => __DDW3.G.sunSail.caught === 8, null, 120000) && await said(/sun sparkle! 8 of 8/), JSON.stringify(await ev(() => ({ c: __DDW3.G.sunSail.caught, said: window.__said.slice(-3) }))));
  const st = await ev(() => window.__steer);
  check('over the bounce park and the flare coaster she stays high (19.5 m or more, never above 28.5 m)', st.minY >= S0.LO - .01 && st.maxY <= S0.HI + .01, JSON.stringify(st));
  check('then the sail glides her down to the ground before the launch tower', await until(() => !__DDW3.G.sunSail.riding && __DDW3.player.grounded && __DDW3.player.y < .05, null, 60000) && await ev(e => Math.abs(__DDW3.player.x - e) < 1.5 && !__DDW3.player.ride, S0.END), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y])));
  check('all eight: "You are a solar sailor!" (a discovery), and the sail is back on its dock', await until(() => __DDW3.world.disc.has('sunsail8'), null, 10000) && await said(/solar sailor/) && await ev(() => __DDW3.G.sunSail.sparkles().every(v => !v)));
  // a second sail without steering catches fewer and still lands safely
  await ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y + .4; P.vy = 0; P.vx = 0; P.grounded = false; }, [S0.DX, S0.DY]);
  check('landing on the dock again starts a new sail', await until(() => __DDW3.G.sunSail.riding && __DDW3.G.sunSail.rides === 2, null, 15000));
  check('without steering it still finishes on the ground, and the voice counts what she caught', await until(() => !__DDW3.G.sunSail.riding && __DDW3.player.grounded && __DDW3.player.y < .05, null, 90000) && await until(() => window.__said.some(s => /What a sail! You caught/.test(s)), null, 10000), JSON.stringify(await ev(() => window.__said.slice(-2))));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
