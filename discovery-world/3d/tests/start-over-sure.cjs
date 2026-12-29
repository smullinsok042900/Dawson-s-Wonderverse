// Start over (⚙️) must never erase her game by hasty tapping: a double tap, a row of quick taps, a phone that is busy between
// two taps. Real mouse presses with real event times. A calm second tap still does it.
const { chromium } = require('playwright'); const path = require('node:path');
const URL = 'file://' + path.resolve(process.argv[2] || 'index.html') + '?test' + (process.env.DDW_FLAGS || ''); const KEY = 'dawsons-discovery-world-3d-v1';
let bad = 0; const check = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (x === undefined ? '' : ' : ' + x)); if (!ok) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); p.setDefaultTimeout(180000); const errs = []; p.on('pageerror', e => errs.push(e.message));
  let loads = 0; p.on('load', () => loads++);
  await p.goto(URL, { timeout: 180000 }); await p.waitForFunction(() => window.__DDW3 && document.querySelector('#loading.done')); // (loading blocks the page for seconds at a time)
  await p.evaluate(() => document.querySelector('#perfPanel').classList.add('show')); const btn = p.locator('#perfPanel [data-a="wipe"]'); await btn.scrollIntoViewIfNeeded();
  await p.evaluate(() => { window.__same = 1; }); const start = loads;
  const box = await btn.boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  const kept = async () => loads === start && await p.evaluate(k => window.__same === 1 && !window.__DDW3.G.erasing, KEY);
  const tap = () => p.mouse.click(x, y), calm = () => p.waitForFunction(() => document.querySelector('#perfPanel [data-a="wipe"]').dataset.armed !== '1');
  await tap(); check('one tap only asks', await kept() && /again/i.test(await btn.textContent())); await calm();
  await p.mouse.dblclick(x, y); await p.waitForTimeout(1500); check('a fast double tap erases nothing', await kept()); await calm();
  for (let i = 0; i < 12; i++) { await tap(); await p.waitForTimeout(150); } await p.waitForTimeout(1500); check('a row of twelve quick taps erases nothing', await kept()); await calm();
  await tap(); await p.evaluate(() => { const e = performance.now() + 1600; while (performance.now() < e); }).catch(() => { }); await tap(); await p.waitForTimeout(500); check('a second tap right after a busy moment erases nothing', await kept()); await calm();
  await p.evaluate(() => { setTimeout(() => { const e = performance.now() + 2000; while (performance.now() < e); }, 30); }); await p.waitForTimeout(5); await Promise.all([tap(), tap()]); await p.waitForTimeout(2500); check('two quick taps while the phone is busy erase nothing', await kept()); await calm();
  await tap(); await p.waitForFunction(() => document.querySelector('#perfPanel [data-a="wipe"]').dataset.armed === '1'); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 1200))))); await tap(); // (a second after the question was drawn)
  await p.waitForFunction(() => window.__same !== 1 && window.__DDW3 && window.__DDW3.G, null, { timeout: 180000 }).catch(() => { }); check('a calm second tap still starts over', await p.evaluate(() => window.__same !== 1)); // (a new page: the mark is gone; its load event comes later)
  check('no page errors', !errs.length, errs.join(' | ')); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
