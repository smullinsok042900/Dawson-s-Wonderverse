// (build 189) ICE CREAM ORDERS at Sunny Seaside: a picture bubble shows the ice cream a friend wants (one, then two, then three
// scoops); she taps the tubs to build it; a wrong flavour is named and not added (no losing); just right: a cheer, and a tap on
// the cone gives it away and brings a new order.
// usage: NODE_PATH=$(npm root -g) node tests/seaside-icecream.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(-35)); await until(() => !!__DDW3.G.iceCream, null, 120000);
  // tap through the real tap handlers: tub i (x = -36.3 + i * .85, z = -3.1), the cone (x -35, z -2.5)
  const tapAt = (x, z) => ev(([x, z]) => { let hit = null; __DDW3.scene.traverse(o => { if (!hit && o.userData && o.userData.tap && Math.abs(o.position.x - x) < .01 && Math.abs(o.position.z - z) < .01) hit = o; }); if (hit) hit.userData.tap({}); return !!hit; }, [x, z]);
  const tub = i => tapAt(-36.3 + i * .85, -3.1), cone = () => tapAt(-35, -2.5);
  const S = () => ev(() => { const k = __DDW3.G.iceCream; return { order: k.order, scoops: k.scoops, served: k.served }; });
  let s = await S(); check('the first order is one scoop (shown in the picture bubble)', s.order.length === 1 && s.scoops === 0, JSON.stringify(s));
  const wrong = (s.order[0] + 1) % 4; check('the tubs are tappable', await tub(wrong)); s = await S();
  check('a wrong flavour is not added (no losing)', s.scoops === 0, JSON.stringify(s));
  const make = async () => { const o = (await S()).order; for (const i of o) await tub(i); };
  await make(); s = await S(); check('the right flavour makes the order: just right', s.served === 1 && s.scoops === 1, JSON.stringify(s));
  await cone(); s = await S(); check('a tap on the cone gives it away and a new, bigger order comes', s.scoops === 0 && s.order.length === 2, JSON.stringify(s));
  await make(); await cone(); await make(); s = await S();
  check('three orders made (two and three scoops, in order): a super ice cream maker', s.served === 3 && s.scoops === 3, JSON.stringify(s));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'seaside-icecream.jpg'), type: 'jpeg', quality: 85 });
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
