// (build 190) THE BERRY CATCH in the Whispering Woods: she takes the basket, taps the bush, a berry falls somewhere along the
// path, she runs under it to catch it; a berry that lands waits on the path (pick it up with the basket); six berries: a
// berry party, and the bush grows more.
// usage: NODE_PATH=$(npm root -g) node tests/woods-berries.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(-188)); await until(() => !!__DDW3.G.woodBerries, null, 120000);
  const tapAt = (x, z) => ev(([x, z]) => { let hit = null; __DDW3.scene.traverse(o => { if (!hit && o.userData && o.userData.tap && Math.abs(o.position.x - x) < .01 && Math.abs(o.position.z - z) < .01) hit = o; }); if (hit) hit.userData.tap({}); return !!hit; }, [x, z]);
  const bush = () => tapAt(-195, -3), basket = () => tapAt(-192.4, -2);
  const S = () => ev(() => { const w = __DDW3.G.woodBerries; return { holding: w.holding, n: w.n, air: w.air, st: w.berries.map(q => q.userData.st).join(',') }; });
  const place = x => ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x);
  // without the basket: a berry falls and lands on the path; walking over it does not pick it up
  await place(-188); await bush(); let ok = await until(() => __DDW3.G.woodBerries.berries.some(q => q.userData.st === 'ground'), null, 120000); /* (at 1–2 fps a 1.4 s fall can take 15–30 frames) */
  const gx = await ev(() => { const q = __DDW3.G.woodBerries.berries.find(q => q.userData.st === 'ground'); return q ? q.position.x : -188; });
  await place(gx); await sleep(800); let s = await S();
  check('without the basket a fallen berry waits on the path', ok && s.n === 0, JSON.stringify(s));
  check('the basket can be taken', await basket() && (await S()).holding);
  // with the basket: walk into the waiting berry
  ok = await until(x => { const P = __DDW3.player; P.x = x; P.y = 0; return __DDW3.G.woodBerries.n === 1; }, gx, 60000); s = await S();
  check('with the basket, she picks up the berry from the path', ok && s.n === 1, JSON.stringify(s));
  // catch the next ones in the air: stand where each one is heading
  for (let k = 2; k <= 6; k++) { await place(-188); await bush(); ok = await until(k => { const w = __DDW3.G.woodBerries, q = w.berries.find(r => r.userData.st === 'fall'); if (q) { const P = __DDW3.player; P.x = q.userData.tx; P.y = 0; P.vx = 0; } return w.n >= k; }, k, 120000); if (!ok) break; }
  s = await S(); check('she catches the falling berries in the basket, in the air (all six: a berry party)', s.n === 6 && s.air >= 3, JSON.stringify(s));
  check('then the bush grows new berries', await until(() => __DDW3.G.woodBerries.berries.every(q => q.userData.st === 'bush') && __DDW3.G.woodBerries.n === 0, null, 60000));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'woods-berries.jpg'), type: 'jpeg', quality: 85 });
  await ev(() => __DDW3.teleport(-150)); check('walking far away puts the basket back', await until(() => !__DDW3.G.woodBerries.holding, null, 30000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
