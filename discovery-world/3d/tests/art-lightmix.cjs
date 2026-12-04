// (build 188) THE COLOUR GAME at Art Plaza's light mixer: a floating paint blob shows a colour to make; she switches the red,
// green and blue lamps until the statue matches; a match cheers and the blob asks for the next colour; all four mixed colours
// make her a colour scientist; a wrong mix just names its colour.
// usage: NODE_PATH=$(npm root -g) node tests/art-lightmix.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(860)); await until(() => !!__DDW3.G.lightMix, null, 120000);
  // tap a lamp through its real tap handler (the lamp at x)
  const LX = [856.5, 860, 863.5];
  const lamp = i => ev(x => { let hit = null; __DDW3.scene.traverse(o => { if (!hit && o.userData && o.userData.tap && Math.abs(o.position.x - x) < .01 && Math.abs(o.position.z + 1.55) < .01) hit = o; }); if (hit) hit.userData.tap({}); return !!hit; }, LX[i]);
  const S = () => ev(() => { const m = __DDW3.G.lightMix; return { on: m.on.join(''), target: m.target, made: m.made, waiting: m.waiting, sci: m.scientist }; });
  let s = await S(); check('the paint blob asks for a mixed colour first (yellow: red + green)', s.target === '110', JSON.stringify(s));
  check('a lamp is tappable', await lamp(2)); s = await S();
  check('a wrong mix just changes the colour (no match, no losing)', s.on === '001' && s.made === 0, JSON.stringify(s));
  await lamp(2); await lamp(0); await lamp(1); s = await S();
  check('red + green makes yellow: a match', s.made === 1 && s.waiting, JSON.stringify(s));
  // play through the next colours by switching each lamp to what the blob asks
  const solve = async () => { await until(() => !__DDW3.G.lightMix.waiting, null, 30000); const t = (await S()).target; for (let i = 0; i < 3; i++) if ((await S()).on[i] !== t[i]) await lamp(i); };
  for (let k = 0; k < 3; k++) await solve();
  s = await S(); check('pink, light blue and white too: a colour scientist', s.made === 4 && s.sci, JSON.stringify(s));
  await until(() => !__DDW3.G.lightMix.waiting, null, 30000); s = await S();
  check('then the blob asks for another colour', !s.waiting && s.target !== '111', JSON.stringify(s));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'art-lightmix.jpg'), type: 'jpeg', quality: 85 });
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
