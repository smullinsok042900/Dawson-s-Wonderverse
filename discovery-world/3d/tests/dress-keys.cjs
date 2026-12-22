// (build 287) After opening and closing the dress-up panel, the real keyboard arrows still walk her (keys.scale used to be
// left at false, so ◀ ▶ on a keyboard did nothing until a touch arrow was used).
// usage: NODE_PATH=$(npm root -g) node tests/dress-keys.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  const walk = async () => { const x0 = await ev(() => __DDW3.player.x); await page.keyboard.down('ArrowRight'); const ok = await until(x => __DDW3.player.x > x + 2, x0, 30000); await page.keyboard.up('ArrowRight'); return ok; };
  check('the keyboard ▶ walks her', await walk());
  await page.locator('#dressBtn').click(); check('the 👗 panel opens', await until(() => __DDW3.G.dressOpen === true));
  await page.locator('#dressDone').click(); check('and closes with ✔', await until(() => !__DDW3.G.dressOpen));
  check('after dress-up the keyboard ▶ still walks her', await walk(), 'keys.scale=' + await ev(() => __DDW3.keys.scale));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
