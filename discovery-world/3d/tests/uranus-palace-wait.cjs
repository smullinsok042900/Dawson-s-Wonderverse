// (build 273) URANUS'S ICE PALACE WAITS FOR HER. The ice throne used to stand her up after 3 seconds; now she sits until
// she presses JUMP, 🐾 or ◀ ▶ (with a voice hint once). In the crystal hall a wrong crystal used to start her over; now it
// keeps the ones she already rang and the next crystal glows to show her.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-palace-wait.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1), U0 = X + 110, BX = U0 + 98, TX = BX - 28, CX = BX - 16;
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  await put(TX); await sleep(3000);
  check('the Ice Palace is there', await until(() => !!__DDW3.G.icePalace, null, 60000));
  const sit = () => ev(() => __DDW3.G.interact.find(i => i.disc === 'uranusthrone').run());
  // 1) the throne waits: still sitting after 6 seconds, then the real 🏁 hops her down
  await put(TX); await sleep(500); await sit();
  check('tapping the throne sits her on it', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'throne', null, 5000));
  await sleep(6000);
  check('she is still on the throne after 6 seconds (it waits for her)', await ev(() => !!(__DDW3.player.ride && __DDW3.player.ride.type === 'throne' && __DDW3.player.ride.hinted)));
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); }
  check('the real 🏁 hops her down', await until(() => !__DDW3.player.ride && __DDW3.player.y < .3, null, 5000));
  // 2) the real ◀ ▶ also hops her down
  await put(TX); await sleep(500); await sit(); await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'throne', null, 5000); await sleep(1500);
  await page.keyboard.down('ArrowRight'); const off = await until(() => !__DDW3.player.ride, null, 5000); await page.keyboard.up('ArrowRight');
  check('the real ▶ hops her down too', off);
  // 3) the crystal hall: two right, one wrong, then the rest: the wrong one keeps her progress and the next one glows
  await put(CX); await sleep(500);
  const P0 = await ev(() => { const s = __DDW3.G.icePalace.sizes; return [...s].map((v, i) => i).sort((a, b) => s[a] - s[b]); });
  await ev(i => __DDW3.G.icePalace.ring(i), P0[0]); await sleep(200); await ev(i => __DDW3.G.icePalace.ring(i), P0[1]); await sleep(200);
  await ev(i => __DDW3.G.icePalace.ring(i), P0[4]); await sleep(50);
  const after = await ev(() => ({ order: __DDW3.G.icePalace.order, glow: __DDW3.G.icePalace.glow() }));
  check('a wrong crystal keeps the two she already rang', after.order === 2, JSON.stringify(after));
  check('and the next crystal glows to show her', after.glow[P0[2]] > .5, JSON.stringify(after));
  for (const i of P0.slice(2)) { await ev(i => __DDW3.G.icePalace.ring(i), i); await sleep(200); }
  check('the rest in order opens the secret door', await until(() => __DDW3.G.icePalace.open, null, 5000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
