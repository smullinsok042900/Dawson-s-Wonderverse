// (build 207) open space: FIX-IT STATION, a second station past Mars with four broken solar panels; fly there (🔧 on the map),
// float out (🧑‍🚀) and touch each blinking red light with the jetpack to fix it; all four: it lights up and spins.
// usage: NODE_PATH=$(npm root -g) node tests/space-fixit.cjs [index.html]  (DDW_FLAGS=\&norender for speed; SHOT=file.jpg for a picture)
const { chromium } = require('playwright'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  const tap = sel => page.locator(sel).first().tap(); const hold = async (key, ms) => { await page.keyboard.down(key); await sleep(ms); await page.keyboard.up(key); };
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await until(() => document.getElementById('loading').classList.contains('done'), null, 600000);
  await page.locator('#playBtn').tap(); await sleep(1500);
  await ev(() => { window.__said = []; new MutationObserver(() => window.__said.push(document.getElementById('toast').textContent)).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true }); });
  await ev(() => { const P = __DDW3.player; P.x = 120; P.y = 0; P.z = 0; }); await sleep(500);
  await ev(() => __DDW3.G.openRocket()); await until(() => document.querySelector('#rocketPanel.show'), null, 10000); await tap('#rocketPanel .rkT[data-id=deep]');
  await until(() => __DDW3.G.deep.active() && __DDW3.player.layer === 'deep', null, 120000);
  check('open space: Fix-It Station is built, all four panels broken', await until(() => __DDW3.G.fixit && __DDW3.G.fixit.n === 0 && __DDW3.G.fixit.fixed().every(f => !f), null, 60000));
  await tap('#deepMap'); await until(() => document.querySelector('#deepMapPanel') && getComputedStyle(document.querySelector('#deepMapPanel')).display !== 'none', null, 5000);
  check('the 🗺️ map has a 🔧 Fix-It Station picture', await ev(() => document.querySelector('#deepMapPanel .deepTile[data-id="fixit"]')?.textContent === '🔧'));
  await tap('#deepMapPanel .deepTile[data-id="fixit"]');
  const dist = () => ev(() => { const s = __DDW3.G.deep.state(), p = __DDW3.G.fixit.pos(); return Math.hypot(s.x - p[0], s.y - p[1], s.z - p[2]); });
  const arrived = await until(() => { const s = __DDW3.G.deep.state(), p = __DDW3.G.fixit.pos(); return !s.auto && Math.hypot(s.x - p[0], s.y - p[1], s.z - p[2]) < 45; }, null, 240000);
  check('the autopilot flies her to Fix-It Station and stops close by', arrived, `${(await dist()).toFixed(0)} m away`);
  check('...the voice says the panels are broken and how to fix them', await until(() => window.__said.some(t => t.includes('Fix-It Station') && t.includes('🧑‍🚀')), null, 5000));
  await tap('#deepWalk'); check('🧑‍🚀: she floats out of the rocket', await until(() => __DDW3.G.deep.state().mode === 'walk' && !!__DDW3.G.deepWalk, null, 8000));
  // each panel: put her 5 m to the camera's left of the blinking light, then hold ▶ (the real jetpack arrows) to float to it
  for (let i = 0; i < 4; i++) {
    await ev(i => { const D = __DDW3, W = D.G.deepWalk, p = new D.THREE.Vector3(...D.G.fixit.panelPos(i)), r = new D.THREE.Vector3().setFromMatrixColumn(D.camera.matrixWorld, 0); r.y = 0; r.normalize(); W.pos.copy(p).addScaledVector(r, -5); W.vel.set(0, 0, 0); }, i);
    await sleep(300); await page.keyboard.down('ArrowRight'); const ok = await until(i => __DDW3.G.fixit.fixed()[i], i, 12000); await page.keyboard.up('ArrowRight');
    check(`panel ${i + 1}: holding ▶ floats her to the blinking light and fixes it`, ok, JSON.stringify(await ev(() => __DDW3.G.fixit.fixed())));
    await ev(() => { const W = __DDW3.G.deepWalk; W.vel.set(0, 0, 0); }); await sleep(200);
  }
  check('...each fix is counted out loud ("1 of 4"...)', await ev(() => [1, 2, 3].every(n => window.__said.some(t => t.includes(`${n} of 4`)))));
  check('all four fixed: "You fixed Fix-It Station!" and it is counted', await until(() => __DDW3.G.fixit.done && __DDW3.world.disc.has('fixitstation') && window.__said.some(t => t.includes('You fixed Fix-It Station')), null, 5000));
  const r0 = await ev(() => __DDW3.G.fixit.panelPos(0)); await sleep(1500); const r1 = await ev(() => __DDW3.G.fixit.panelPos(0));
  check('...and the station spins', Math.hypot(r0[0] - r1[0], r0[2] - r1[2]) > .3);
  if (process.env.SHOT) { await ev(() => { const D = __DDW3, W = D.G.deepWalk, p = new D.THREE.Vector3(...D.G.fixit.pos()); W.pos.copy(p).add(new D.THREE.Vector3(0, 2, 24)); W.vel.set(0, 0, 0); }); await sleep(4000); await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 80 }); }
  await tap('#deepWalk'); check('🚀 takes her back into the rocket', await until(() => __DDW3.G.deep.state().mode === 'fly', null, 8000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
