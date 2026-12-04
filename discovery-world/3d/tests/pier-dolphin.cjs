// (build 193) THE COPYCAT DOLPHIN at Ocean Pier: the dolphin swims beside her in the sea; every time she jumps it leaps too;
// jumping by a hoop sends it through; all three hoops: a splash party. The whistle still makes it leap.
// usage: NODE_PATH=$(npm root -g) node tests/pier-dolphin.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(-596)); await until(() => !!__DDW3.G.pierDolphin, null, 120000);
  const D = () => ev(() => { const d = __DDW3.G.pierDolphin; return { x: +d.x.toFixed(2), leaping: d.leaping, hoops: d.hoops, jumps: d.jumps }; });
  // stand at x until the dolphin has swum there
  const stand = x => until(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vy = 0; P.grounded = true; return !__DDW3.G.pierDolphin.leaping && Math.abs(__DDW3.G.pierDolphin.x - x) < .1; }, x, 60000);
  check('the dolphin swims beside her as she walks', await stand(-601), JSON.stringify(await D()));
  // a real jump (the jump key), then wait for the dolphin's leap to finish
  const jump = async () => { const j0 = (await D()).jumps; await page.keyboard.press(' '); const ok = await until(j0 => __DDW3.G.pierDolphin.jumps > j0, j0, 20000); await until(() => !__DDW3.G.pierDolphin.leaping && __DDW3.player.grounded, null, 60000); return ok; };
  check('when she jumps, the dolphin leaps too', await jump(), JSON.stringify(await D()));
  check('a jump away from the hoops goes through none', (await D()).hoops.length === 0, JSON.stringify(await D()));
  const HX = await ev(() => __DDW3.G.pierDolphin.HX);
  for (const hx of HX) { await stand(hx); await jump(); }
  const s = await D(); check('jumping by each hoop sends the dolphin through it (all three: a splash party)', s.hoops.length === 3, JSON.stringify(s));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'pier-dolphin.jpg'), type: 'jpeg', quality: 85 });
  const r = await ev(() => { const S = __DDW3.G.expansion._S.find(s => s.d.id === 'pier'); const it = S.inter.find(i => i.x === -606); if (it) it.run(); return __DDW3.world.disc.has('dolphin'); });
  check('the whistle still works (the smoke test taps it)', r);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
