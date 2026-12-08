// (build 264) NEPTUNE'S BIG SKY DIVE: THE BALLOON WAITS FOR HER. A fix: 8 s at the top of the balloon used to drop her into
// the dive by itself (a hidden timer, and a dive she did not choose, 70 m up). Now it waits as long as she likes, with one
// friendly reminder; the real 🐾 floats her back down in the balloon (there was no way down without diving); the real JUMP
// dives. usage: NODE_PATH=$(npm root -g) node tests/neptune-skydive-wait.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'neptune'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.interact.find(i => i.disc === 'neptuneskydivego2'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the sky-dive balloon is on Neptune', await until(() => !!__DDW3.G.interact.find(i => i.disc === 'neptuneskydivego2'), null, 60000));
  const up = async () => { await ev(() => { const P = __DDW3.player, it = __DDW3.G.interact.find(i => i.disc === 'neptuneskydivego2'); P.ride = null; P.x = it.x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }); await sleep(800);
    await page.keyboard.press('e'); return until(() => __DDW3.G.skyDive && __DDW3.player.ride && __DDW3.player.ride.type === 'skydrop' && __DDW3.G.skyDive.ph === 'ready', null, 90000); };
  const st = () => ev(() => { const R = __DDW3.player.ride, S = __DDW3.G.skyDive; return { ph: S.ph, ride: !!(R && R.type === 'skydrop'), reminded: !!(R && R.reminded), t: R ? +R.t.toFixed(1) : 0, y: +__DDW3.player.y.toFixed(1) }; });
  check('real 🐾 at the balloon: up to the top', await up());
  const top = (await st()).y;
  const reminded = await until(() => __DDW3.player.ride && __DDW3.player.ride.reminded, null, 240000); let s0 = await st();
  check('after a while at the top, a friendly reminder (JUMP to dive, or 🐾 to float down), and she is still in the balloon', reminded && s0.ph === 'ready' && s0.y > top - .5, JSON.stringify({ ...s0, top }));
  const t1 = s0.t; await until(t => __DDW3.player.ride && __DDW3.player.ride.t > t + 20, t1, 240000); s0 = await st();
  check('she still waits at the top, 20 s more (no drop: she dives only when she presses JUMP)', s0.ph === 'ready' && s0.ride && s0.y > top - .5 && s0.t > t1 + 19, JSON.stringify(s0));
  await page.keyboard.press('e'); const fell = await ev(() => new Promise(res => { const t0 = performance.now(); let dive = false; const f = () => { const S = __DDW3.G.skyDive; if (S.ph === 'fall' || S.ph === 'chute') dive = true; if (!__DDW3.player.ride || performance.now() - t0 > 120000) return res({ dive, done: !__DDW3.player.ride }); requestAnimationFrame(f); }; f(); }));
  check('the real 🐾 floats her back down in the balloon, with no dive', fell.done && !fell.dive && (await ev(() => __DDW3.world.disc.has('neptuneskyback') && __DDW3.player.y < .3)), JSON.stringify(fell));
  check('again: up to the top', await up());
  await page.keyboard.press(' ');
  check('the real JUMP dives', await until(() => __DDW3.G.skyDive.ph === 'fall', null, 30000));
  await until(() => __DDW3.player.ride && __DDW3.G.skyDive.ph === 'fall' && __DDW3.player.y < 40, null, 120000); await page.keyboard.press(' ');
  check('the dive still ends with a landing on the ground', await until(() => !__DDW3.player.ride, null, 300000) && (await ev(() => __DDW3.player.y < .3 && (__DDW3.world.disc.has('neptuneskydived') || __DDW3.world.disc.has('neptunebullseye')))));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
