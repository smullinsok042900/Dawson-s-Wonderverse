// (build 222) CARRY THE SAND on Turtle Beach: 🐾 at the wet sand fills the bucket, she carries it (real arrow keys) to the
// sandcastle, and a real JUMP there pats it on: the castle grows a part. Walking up without jumping does nothing. Five
// trips: finished, with a fact about wet sand.
// usage: NODE_PATH=$(npm root -g) node tests/turtle-sandcastle.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'turtle'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const B = await ev(() => __DDW3.G.spaceBounds), go = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.sandcastle)); x += 25) { await go(x); await sleep(1500); }
  check('the sandcastle, the wet sand and the bucket are on the beach', await until(() => !!__DDW3.G.sandcastle && __DDW3.G.sandcastle.n === 0, null, 60000));
  const S = await ev(() => ({ cx: __DDW3.G.sandcastle.cx, wx: __DDW3.G.sandcastle.wx, total: __DDW3.G.sandcastle.total }));
  await go(S.wx); for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  // walk from the wet sand to the castle with the real ▶ key
  const walkTo = async x => { const k = (await ev(() => __DDW3.player.x)) < x ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(k); const ok = await until(x => Math.abs(__DDW3.player.x - x) < 1.2, x, 60000); await page.keyboard.up(k); await until(() => __DDW3.player.grounded && Math.abs(__DDW3.player.vx) < .5, null, 5000); return ok; };
  await page.keyboard.press('e');
  check('🐾 at the wet sand fills the bucket', await until(() => __DDW3.G.sandcastle.carrying, null, 10000) && await ev(() => __DDW3.world.disc.has('sandbucket')));
  check('she walks to the castle with the bucket (▶), and it comes along', await walkTo(S.cx) && await ev(() => { const b = __DDW3.G.sandcastle.bucket.position; return Math.abs(b.x - __DDW3.player.x) < 1; }));
  await sleep(1500);
  check('walking up without jumping does not pat it on', await ev(() => __DDW3.G.sandcastle.carrying && __DDW3.G.sandcastle.n === 0));
  await page.keyboard.press(' ');
  check('JUMP at the castle pats the sand on: it grows a part', await until(() => __DDW3.G.sandcastle.n === 1 && !__DDW3.G.sandcastle.carrying && __DDW3.G.sandcastle.parts[0].visible, null, 15000));
  check('the empty bucket is back at the wet sand', await ev(wx => Math.abs(__DDW3.G.sandcastle.bucket.position.x - wx) < 2.5, S.wx));
  await page.keyboard.press(' '); await sleep(1500);
  check('a JUMP with no sand does nothing', await ev(() => __DDW3.G.sandcastle.n === 1));
  let trips = 1; for (let i = 1; i < S.total; i++) { await walkTo(S.wx); await page.keyboard.press('e'); if (!await until(() => __DDW3.G.sandcastle.carrying, null, 10000)) break; await walkTo(S.cx); await page.keyboard.press(' ');
    if (await until(n => __DDW3.G.sandcastle.n === n, i + 1, 15000)) trips++; else break; }
  check('five trips: the castle is finished with its flag, and the wet-sand fact', trips === S.total && await ev(() => __DDW3.G.sandcastle.parts.every(m => m.visible) && __DDW3.world.disc.has('sandcastle')), `trips ${trips}/${S.total}`);
  check('finished: the bucket can not be filled again', await ev(() => __DDW3.G.interact.filter(i => i.action === 'Fill the bucket').every(i => !i.need())));
  if (drawn) { if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'turtle-sandcastle.jpg'), type: 'jpeg', quality: 85 });
    const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('building the castle makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
