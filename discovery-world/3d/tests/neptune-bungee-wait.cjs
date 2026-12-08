// (build 263) NEPTUNE'S BUNGEE: IT WAITS FOR HER. A fix: standing on the jumping board for 12 s used to push her off by
// itself (a hidden timer, and a jump she did not choose). Now the board waits as long as she likes: after a while a friendly
// voice reminds her (JUMP to jump, or 🐾 for the lift down), and she still does not jump. The real 🐾 then takes the lift
// down, and the real JUMP jumps. usage: NODE_PATH=$(npm root -g) node tests/neptune-bungee-wait.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'neptune'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.interact.find(i => i.disc === 'neptunebungeego'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the bungee tower is on Neptune', await until(() => !!__DDW3.G.interact.find(i => i.disc === 'neptunebungeego'), null, 60000));
  const start = async () => { await ev(() => { const P = __DDW3.player, it = __DDW3.G.interact.find(i => i.disc === 'neptunebungeego'); P.ride = null; P.x = it.x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }); await sleep(800);
    await page.keyboard.press('e'); return until(() => __DDW3.G.bungee && __DDW3.player.ride && __DDW3.player.ride.type === 'bungee' && __DDW3.G.bungee.ph === 'ready', null, 90000); };
  check('real 🐾 at the tower: the lift takes her up to the board', await start());
  const st = () => ev(() => { const R = __DDW3.player.ride, B = __DDW3.G.bungee; return { ph: B.ph, ride: !!(R && R.type === 'bungee'), reminded: !!(R && R.reminded), t: R ? +R.t.toFixed(1) : 0, y: +__DDW3.player.y.toFixed(2) }; });
  const reminded = await until(() => __DDW3.player.ride && __DDW3.player.ride.reminded, null, 240000); let s0 = await st();
  check('after a while on the board, a friendly reminder (JUMP, or 🐾 for the lift down), and she is still on the board', reminded && s0.ph === 'ready' && s0.y > 23, JSON.stringify(s0));
  const t1 = s0.t; await until(t => __DDW3.player.ride && __DDW3.player.ride.t > t + 20, t1, 240000); s0 = await st();
  check('she still waits on the board, 20 s more (no push: she jumps only when she presses JUMP)', s0.ph === 'ready' && s0.ride && s0.y > 23 && s0.t > t1 + 19, JSON.stringify(s0));
  await page.keyboard.press('e');
  check('the real 🐾 takes the lift back down, with no jump', await until(() => !__DDW3.player.ride, null, 120000) && (await ev(() => __DDW3.world.disc.has('neptunebungeeback') && __DDW3.player.y < .3)), JSON.stringify(await st()));
  check('again: up to the board', await start());
  await until(() => __DDW3.player.ride && __DDW3.player.ride.reminded, null, 240000);
  await page.keyboard.press(' ');
  check('the real JUMP jumps (after waiting as long as she liked)', await until(() => __DDW3.G.bungee.ph === 'fall', null, 30000));
  check('the jump ends safely on the ground', await until(() => !__DDW3.player.ride, null, 300000) && (await ev(() => __DDW3.player.y < .3 && __DDW3.world.disc.has('neptunebungeedone'))));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
