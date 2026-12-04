// (build 187) THE MAGNET CRANE at Lab Gardens, hands-on: the magnet rides along the arm above her as she walks; a tap lowers it;
// metal things (the can, the key, the bell) stick, the apple and the teddy do not; carry each metal thing to the bucket and tap
// again: CLANG; all three in the bucket: a cheer, and they go back out.
// usage: NODE_PATH=$(npm root -g) node tests/lab-magnet.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(764)); await until(() => !!__DDW3.G.labMagnet, null, 120000);
  const M = () => ev(() => { const m = __DDW3.G.labMagnet; return { x: +m.x.toFixed(2), held: m.held, binned: m.binned, busy: m.busy }; });
  // stand at x: the magnet follows her (she is held there while it moves)
  const stand = x => until(x => { const P = __DDW3.player; P.x = x; P.vx = 0; return Math.abs(__DDW3.G.labMagnet.x - x) < .1 && !__DDW3.G.labMagnet.busy; }, x, 30000);
  // tap the magnet itself (its real tap handler), then wait for the lowering to finish
  const tapMagnet = async () => { await ev(() => { let hit = null; __DDW3.scene.traverse(o => { if (!hit && o.userData && o.userData.tap && Math.abs(o.position.x - __DDW3.G.labMagnet.x) < .05 && o.position.y > 1.5 && Math.abs(o.position.z + 3.2) < .05) hit = o; }); (hit ? hit.userData.tap : __DDW3.G.labMagnet.go)({}); }); await until(() => __DDW3.G.labMagnet.busy, null, 5000); await until(() => !__DDW3.G.labMagnet.busy, null, 30000); };
  const xs = await ev(() => Object.fromEntries(__DDW3.G.labMagnet.items.map(q => [q.e, q.x])));
  check('the magnet rides along the arm above her', await stand(768.5), JSON.stringify(await M()));
  await stand(xs['🍎']); await tapMagnet(); let s = await M();
  check('the apple does not stick (not metal)', !s.held, JSON.stringify(s));
  await stand(xs['🥫']); await tapMagnet(); s = await M();
  check('the can sticks to the magnet', s.held === '🥫', JSON.stringify(s));
  await stand(763.5); await tapMagnet(); s = await M();
  check('dropped away from the bucket, it lands on the ground (try again)', !s.held && s.binned === 0, JSON.stringify(s));
  const can = await ev(() => __DDW3.G.labMagnet.items.find(q => q.e === '🥫').x);
  await stand(can); await tapMagnet(); await stand(760.2); await tapMagnet(); s = await M();
  check('carried to the bucket: CLANG, it goes in', s.binned === 1 && !s.held, JSON.stringify(s));
  for (const e of ['🔑', '🔔']) { await stand(xs[e]); await tapMagnet(); await stand(760.2); await tapMagnet(); }
  s = await M(); check('all three metal things in the bucket: a cheer', s.binned === 3, JSON.stringify(s));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'lab-magnet.jpg'), type: 'jpeg', quality: 85 });
  check('then they all go back out to play again', await until(() => __DDW3.G.labMagnet.binned === 0 && __DDW3.G.labMagnet.items.every(q => q.state === 'ground'), null, 30000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
