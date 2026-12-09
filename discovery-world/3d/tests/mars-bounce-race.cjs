// (build 268) MARS'S BOUNCE RACE, FORGIVING. Five little trampolines; each one she lands on lights its ring; all five lit
// wins. A landing out of order used to put every lit ring out again (a little "you lost"), and from the right-hand end
// she could never win (the first landing, on the fifth, put them out). Now: in any order, from either end; a lit ring
// stays lit. All with the real keys (arrows).
// usage: NODE_PATH=$(npm root -g) node tests/mars-bounce-race.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'mars'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const drop = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 3; P.vx = P.vy = 0; P.z = 0; P.grounded = false; }, x);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.bounceRace)); x += 25) { await drop(x); await sleep(1500); } }
  check('the bounce race is on Mars', await until(() => !!__DDW3.G.bounceRace, null, 60000));
  const xs = await ev(() => __DDW3.G.bounceRace.xs); const start = async x => { await drop(xs[4] + 9); await until(() => __DDW3.player.grounded, null, 30000); await sleep(600); await drop(x); await until(() => __DDW3.player.grounded, null, 30000); await sleep(400); }; // (settle on plain ground first: mid-bounce the race keeps her within 3 m of her last trampoline)
  await drop(xs[4] + 9); await sleep(2500); // (let the area finish building, away from the trampolines)
  // watch every ring light up, in the order they light
  await ev(() => { const R = __DDW3.G.bounceRace; window.__order = []; window.__minLit = 9; const f = () => { (R.lit || []).forEach((l, i) => { if (l && !window.__order.includes(i)) window.__order.push(i); }); if (window.__watchMin) window.__minLit = Math.min(window.__minLit, R.next); requestAnimationFrame(f); }; f(); });
  // 1. from the RIGHT-hand end, hold real ◀: all five light, right to left, and she wins
  await start(xs[4] + 2.6);
  await page.keyboard.down('ArrowLeft'); const won1 = await until(() => __DDW3.G.bounceRace.wins >= 1, null, 120000); await page.keyboard.up('ArrowLeft');
  const o1 = await ev(() => window.__order.slice());
  check('from the right-hand end, holding real ◀: each ring lights as she lands, and all five win the race', won1 && o1.join() === '4,3,2,1,0', JSON.stringify({ won1, order: o1 }));
  check('the race starts again after a win (the rings go out for another go)', await until(() => __DDW3.G.bounceRace.next === 0 && (__DDW3.G.bounceRace.lit || []).every(l => !l), null, 60000));
  // 2. from the left: three lit, then back the other way: the lit rings STAY lit (they used to all go out)
  await start(xs[0] - 2.6);
  await ev(() => { window.__order = []; });
  await page.keyboard.down('ArrowRight'); await until(() => __DDW3.G.bounceRace.next >= 3, null, 120000); await page.keyboard.up('ArrowRight');
  const n3 = await ev(() => __DDW3.G.bounceRace.next);
  await ev(() => { window.__minLit = 9; window.__watchMin = true; });
  await page.keyboard.down('ArrowLeft'); await sleep(6000); await page.keyboard.up('ArrowLeft');
  const back = await ev(() => ({ min: window.__minLit, next: __DDW3.G.bounceRace.next, x: +__DDW3.player.x.toFixed(1) })); await ev(() => { window.__watchMin = false; });
  check('three lit, then bouncing back the other way with real ◀: no ring goes out', n3 >= 3 && back.min >= n3, JSON.stringify({ n3, ...back, xs0: xs[0] }));
  await page.keyboard.down('ArrowRight'); const won2 = await until(() => __DDW3.G.bounceRace.wins >= 2, null, 120000); await page.keyboard.up('ArrowRight');
  check('then real ▶ on to the end lights the rest and wins again', won2, JSON.stringify(await ev(() => ({ wins: __DDW3.G.bounceRace.wins, next: __DDW3.G.bounceRace.next }))));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
