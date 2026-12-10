// (build 269) NEPTUNE'S SWINGS WAIT FOR HER. Both the wind swing and the double swing used to put her off by themselves
// after 8 s without a push. Now sitting still just lets the swing slow down; she stays on (the voice tells her once how
// to hop off) until she presses ▼. With the real keys (e = 🐾, ▼).
// usage: NODE_PATH=$(npm root -g) node tests/neptune-swing-wait.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'neptune'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.windStars && !!__DDW3.G.interact.find(i => i.disc === 'neptuneswing'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  const find = d => ev(d => !!__DDW3.G.interact.find(i => i.disc === d), d);
  for (const [disc, type, name] of [['neptuneswing', 'wswing', 'the wind swing'], ['neptunedoubleswing', 'wswing2', 'the double swing']]) {
    { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await find(disc)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
    const sx = await ev(d => { const it = __DDW3.G.interact.find(i => i.disc === d); return it && it.x; }, disc); if (sx == null) { check(name + ' is on Neptune', false); continue; }
    await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, sx); await sleep(1500);
    await page.keyboard.press('e'); check(name + ': real 🐾 sits on it', await until(t => __DDW3.player.ride && __DDW3.player.ride.type === t, type, 20000));
    const stay = await until(t => { const R = __DDW3.player.ride; return !!(R && R.type === t && R.t > 14); }, type, 240000);
    const s = await ev(() => { const R = __DDW3.player.ride; return R ? { t: +R.t.toFixed(1), amp: +(R.amp || 0).toFixed(2), hinted: !!R.hinted } : null; });
    check(name + ': with no push for 14 s she stays on (it used to put her off after 8 s), the swing slows, and the voice tells her ▼ hops off', stay && s && s.hinted && s.amp < .5, JSON.stringify(s));
    await page.keyboard.press('ArrowDown'); const off = await until(() => !__DDW3.player.ride, null, 20000);
    const p = await ev(() => ({ y: +__DDW3.player.y.toFixed(2), x: +__DDW3.player.x.toFixed(1), ride: !!__DDW3.player.ride }));
    check(name + ': the real ▼ hops her off, safely onto the ground', off && p.y < .3 && Math.abs(p.x - sx) < 6, JSON.stringify(p) + ' swing at ' + sx.toFixed(1));
    await sleep(1500); check(name + ': she stays off (▼ does not sit her back on)', await ev(() => !__DDW3.player.ride));
  }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
