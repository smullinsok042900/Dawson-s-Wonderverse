// (build 184) POP THE BUBBLES at Lab Gardens: each tap on the bubble fountain blows ten bubbles that drift slowly over the
// path; she jumps into them to pop them; ten pops: "You popped ten bubbles!".
// usage: NODE_PATH=$(npm root -g) node tests/lab-bubbles.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(694)); await until(() => !!__DDW3.G.labBubbles, null, 120000); await sleep(1500);
  const blow = () => ev(() => { let hit = null; __DDW3.scene.traverse(o => { if (o.isMesh && o.userData.tap && Math.abs(o.position.x - 698) < .05 && o.position.y > .5 && !hit) hit = o; }); if (hit) hit.userData.tap({}); return !!hit; });
  check('a tap on the bubble fountain blows ten bubbles', await blow() && await until(() => __DDW3.G.labBubbles.n === 10, null, 5000));
  await sleep(2500); const ys = await ev(() => __DDW3.G.labBubbles.bubbles.map(q => q.position.y)); check('they drift slowly, low enough to reach with a jump', ys.length > 0 && Math.max(...ys) < 4.8, ys.map(y => y.toFixed(1)).join(','));
  // she jumps into each bubble (the test puts her under it, as running and jumping would)
  for (let n = 0; n < 200 && (await ev(() => __DDW3.G.labBubbles.pops)) < 10; n++) {
    if (!(await ev(() => __DDW3.G.labBubbles.n))) { await blow(); await sleep(300); }
    await ev(() => { const q = __DDW3.G.labBubbles.bubbles[0]; if (!q) return; const P = __DDW3.player; P.x = q.position.x; P.y = Math.max(0, q.position.y - 1); P.vy = 0; }); await sleep(150); }
  check('jumping into them pops them; ten pops: "You popped ten bubbles!"', await until(() => __DDW3.G.labBubbles.pops >= 10 && __DDW3.world.disc.has('bubblepop'), null, 5000), String(await ev(() => __DDW3.G.labBubbles.pops)));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'lab-bubbles.jpg'), type: 'jpeg', quality: 85 });
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
