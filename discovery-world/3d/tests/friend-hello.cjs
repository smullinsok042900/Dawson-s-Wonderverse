// (build 205) a wandering friend's hello waits until the speech bubble is free: it never covers the words of the friend she just tapped.
// usage: NODE_PATH=$(npm root -g) node tests/friend-hello.cjs [index.html]  (DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  const toast = () => page.locator('#toast').textContent();
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  // Art Plaza: the Orange Scribble Friend (850) with Rosa the Singer living next door (843.5)
  await ev(() => __DDW3.teleport(851, 0)); await sleep(1500); await ev(() => __DDW3.G.expansion.buildNow(850));
  const rosa = () => ev(() => { let s = __DDW3.G.me().root; while (s.parent) s = s.parent; let c = null; s.traverse(o => { if (!c && o.userData.kind === 'singerrosa' && o.userData.life) c = o.userData.life; }); return c ? { x: c.x, greeted: c.greeted } : null; });
  check('Rosa the Singer lives next door and has not said hello yet', await until(() => { let s = __DDW3.G.me().root; while (s.parent) s = s.parent; let ok = false; s.traverse(o => { if (o.userData.kind === 'singerrosa' && o.userData.life && !o.userData.life.greeted) ok = true; }); return ok; }, null, 60000));
  await ev(() => { const P = __DDW3.player; P.x = 850.6; }); await sleep(300); await ev(() => __DDW3.G.doAction());
  check('🐾 by the Orange Scribble Friend: it speaks', await until(() => document.getElementById('toast').textContent.includes('orange crayons'), null, 5000), (await toast()).slice(0, 50));
  // Rosa wanders right up to her while the scribble is still talking
  await ev(() => { let s = __DDW3.G.me().root; while (s.parent) s = s.parent; s.traverse(o => { if (o.userData.kind === 'singerrosa' && o.userData.life) { const c = o.userData.life; c.x = c.tx = __DDW3.player.x - 1; } }); });
  await sleep(1200);
  check('...Rosa coming close does NOT cover the scribble\'s words while the bubble is showing', (await toast()).includes('orange crayons'), (await toast()).slice(0, 50));
  check('...and once the bubble is free, Rosa says her hello', await until(() => document.getElementById('toast').textContent.includes('Rosa the Singer'), null, 15000), (await toast()).slice(0, 50));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
