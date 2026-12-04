// (build 191) THE NORTHERN LIGHTS ICE DRUMS at Frosty Peaks: three glowing ice drums on the path; she jumps up onto a drum and
// its colour of light dances in the sky; all three at once: "the whole sky is dancing!"; the lights fade after a while.
// usage: NODE_PATH=$(npm root -g) node tests/frosty-aurora.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(-343)); await until(() => !!__DDW3.G.aurora, null, 120000);
  const A = () => ev(() => ({ on: __DDW3.G.aurora.on, shows: __DDW3.G.aurora.shows }));
  check('the sky is dark until she jumps on a drum', (await A()).on.every(v => !v), JSON.stringify(await A()));
  // drop her onto drum k from above, as after a jump (the game's own platform landing runs)
  const hop = k => until(k => { const a = __DDW3.G.aurora; if (a.on[k]) return true; const P = __DDW3.player; if (P.grounded && P.y > a.DH - .05 && Math.abs(P.x - a.DX[k]) < .3) return false; P.x = a.DX[k]; if (P.grounded || P.y < a.DH || P.vy > 0) { P.y = a.DH + 1.2; P.vy = 0; P.grounded = false; } return false; }, k, 60000);
  check('jumping on the green drum lights the green lights', await hop(0) && (await A()).on[0], JSON.stringify(await A()));
  const P0 = await ev(() => ({ y: +__DDW3.player.y.toFixed(2), z: +(__DDW3.player.groundZ || 0).toFixed(2) }));
  check('she stands on top of the drum', P0.y > .6 && P0.z < -.5, JSON.stringify(P0));
  await hop(1); await hop(2); const s = await A();
  check('all three drums: the whole sky is dancing', s.on.every(Boolean) && s.shows === 1, JSON.stringify(s));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'frosty-aurora.jpg'), type: 'jpeg', quality: 85 });
  await ev(() => { const P = __DDW3.player; P.x = -336; P.y = 0; P.groundZ = 0; });
  check('the lights fade after a while (jump again to keep them)', await until(() => __DDW3.G.aurora.on.every(v => !v), null, 180000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
