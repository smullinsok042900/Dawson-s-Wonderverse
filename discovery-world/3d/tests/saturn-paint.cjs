// (build 260) THE PAINT ARCHES on Saturn's Ring Raceway: three glowing arches side by side across the track, one per lane.
// With the real ▲ ▼ keys she picks a lane and drives through its arch: the kart turns that colour (pink outside, yellow in
// the middle, green inside). All three colours gives a fact about the colours of Saturn's rings. It works in free drive too.
// usage: NODE_PATH=$(npm root -g) node tests/saturn-paint.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'saturn'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.saturnRace)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the Ring Raceway is there', await until(() => !!__DDW3.G.saturnRace, null, 60000));
  const pad = await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnfreedrive').x);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x + 6; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, pad);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey)), c0 = await ev(() => __DDW3.G.saturnRace.kartColor());
  await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnfreedrive').run());
  check('free drive starts', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'ringrace', null, 10000));
  await until(() => __DDW3.player.ride && __DDW3.player.ride.t > 4, null, 30000);
  const near = (c, h) => { const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b2 = parseInt(h.slice(5, 7), 16) / 255; const lin = v => Math.pow(v, 2.2); return Math.abs(c[0] - lin(r)) + Math.abs(c[1] - lin(g)) + Math.abs(c[2] - lin(b2)) < .15 || Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b2) < .05; };
  const COL = ['#3cff8a', '#ffe14a', '#ff4fc8'], NAME = ['green (inside lane)', 'yellow (middle lane)', 'pink (outside lane)'];
  // each pass: the lane is set with the real keys (▼ inside, nothing: stay in the middle, ▲ outside), with ► to go faster
  for (const [pi, key] of [[2, 'ArrowUp'], [0, 'ArrowDown'], [1, null]]) {
    const n0 = await ev(() => __DDW3.G.saturnRace.paint.n);
    if (key) { await page.keyboard.down(key); await until(up => up ? __DDW3.G.saturnRace.lane > 1.7 : __DDW3.G.saturnRace.lane < -1.7, key === 'ArrowUp', 60000); await page.keyboard.up(key); }
    else { // back to the middle lane with short presses of the opposite key
      for (let n = 0; n < 200; n++) { const l = await ev(() => __DDW3.G.saturnRace.lane); if (Math.abs(l) < .25) break; const kk = l > 0 ? 'ArrowDown' : 'ArrowUp'; await page.keyboard.down(kk); await sleep(40); await page.keyboard.up(kk); await sleep(30); } }
    await page.keyboard.down('ArrowRight');
    const ok = await until(n0 => __DDW3.G.saturnRace.paint.n > n0, n0, 400000); await page.keyboard.up('ArrowRight');
    const p = await ev(() => ({ col: __DDW3.G.saturnRace.paint.col, lane: __DDW3.G.saturnRace.lane, kc: __DDW3.G.saturnRace.kartColor() }));
    check('through the ' + NAME[pi] + ' arch: the kart turns ' + NAME[pi].split(' ')[0], ok && p.col === pi && near(p.kc, COL[pi]) && !near(c0, COL[pi]), JSON.stringify(p));
    if (drawn && pi === 2) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'saturn-paint.jpg'), type: 'jpeg', quality: 85 });
  }
  check('all three colours gives the Saturn ring colours fact', await until(() => __DDW3.world.disc.has('saturnpaint'), null, 10000));
  await ev(() => { const R = __DDW3.player.ride; if (R && R.onPaw) R.onPaw(); });
  check('the paw ends the free drive and brings her back down', await until(() => !__DDW3.player.ride, null, 120000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the paint arches make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
