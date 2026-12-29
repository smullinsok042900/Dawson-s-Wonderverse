// (build 267) MARS'S CLIMBING WALLS WAIT FOR HER. Both walls used to climb her on slowly by themselves when she let go of
// the joystick for 3 s, and at the top of the rainbow wall the zip line started by itself 1.6 s after the bell. Now: on
// either wall she holds on and waits (one friendly reminder how to climb), and at the top the zip line waits until she
// walks to the red handle and presses 🐾 (one reminder). All with the real keys (arrows, e = 🐾, space = JUMP).
// usage: NODE_PATH=$(npm root -g) node tests/mars-climb-wait.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'mars'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, [x, y]);
  const find = async disc => { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1]; x += 25) { if (await ev(d => !!__DDW3.G.interact.find(i => i.disc === d), disc)) break; await put(x); await sleep(1500); }
    return until(d => !!__DDW3.G.interact.find(i => i.disc === d), disc, 60000); };
  const ride = () => ev(() => { const P = __DDW3.player, R = P.ride; return { type: R && R.type, hinted: !!(R && R.hinted), t: R ? +R.t.toFixed(2) : 0, y: +P.y.toFixed(3), x: +P.x.toFixed(2) }; });
  // ---- 1. the giant wall (30 m): climb a little, let go of ▲, and she holds on and waits ----
  check('the giant climbing wall is on Mars', await find('marsclimbgo'));
  const wx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'marsclimbgo').x); await put(wx + 1); await sleep(800);
  await page.keyboard.press('e'); check('real 🐾 at the giant wall: she starts climbing', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'rockclimb', null, 30000));
  await page.keyboard.down('ArrowUp'); await until(() => __DDW3.player.y > 3, null, 60000); await page.keyboard.up('ArrowUp'); await sleep(300);
  const a0 = await ride(); const hint = await until(() => __DDW3.player.ride && __DDW3.player.ride.hinted, null, 180000);
  await until(t => __DDW3.player.ride && __DDW3.player.ride.t > t + 10, a0.t, 180000); const a1 = await ride();
  check('the giant wall: with ▲ let go she holds on and waits (no climbing by herself), with one reminder how to climb', hint && a1.type === 'rockclimb' && Math.abs(a1.y - a0.y) < .05 && a1.t > a0.t + 9, JSON.stringify({ a0, a1 }));
  await page.keyboard.down('ArrowUp'); const a2t = a1.t; await until(t => __DDW3.player.ride && __DDW3.player.ride.t > t + 1, a2t, 60000); await page.keyboard.up('ArrowUp'); const a2 = await ride();
  check('the giant wall: real ▲ climbs again', a2.type === 'rockclimb' && a2.y > a1.y + 1, JSON.stringify(a2));
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); } check('the giant wall: real 🏁 lets go', await until(() => !__DDW3.player.ride || __DDW3.player.ride.type !== 'rockclimb', null, 30000));
  await until(() => __DDW3.player.grounded && !__DDW3.player.floatDown, null, 120000);
  // ---- 2. the rainbow wall (16 m): the same, then the zip line waits for her at the top ----
  check('the rainbow wall is on Mars', await find('marszipwallgo') && await until(() => !!__DDW3.G.marsZip, null, 30000));
  const Z = await ev(() => ({ wx: __DDW3.G.marsZip.wx, H: __DDW3.G.marsZip.H, hx: __DDW3.G.marsZip.hx, go: __DDW3.G.interact.find(i => i.disc === 'marszipwallgo').x }));
  await put(Z.go); await sleep(800); await page.keyboard.press('e'); check('real 🐾 at the rainbow wall: she starts climbing', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'rockclimb2', null, 30000));
  await page.keyboard.down('ArrowUp'); await until(() => __DDW3.player.y > 3, null, 60000); await page.keyboard.up('ArrowUp'); await sleep(300);
  const r0 = await ride(); const hint2 = await until(() => __DDW3.player.ride && __DDW3.player.ride.hinted, null, 180000);
  await until(t => __DDW3.player.ride && __DDW3.player.ride.t > t + 10, r0.t, 180000); const r1 = await ride();
  check('the rainbow wall: with ▲ let go she holds on and waits, with one reminder', hint2 && r1.type === 'rockclimb2' && Math.abs(r1.y - r0.y) < .05 && r1.t > r0.t + 9, JSON.stringify({ r0, r1 }));
  await page.keyboard.down('ArrowUp'); const top = await until(() => !__DDW3.player.ride && __DDW3.world.disc.has('marszipbell'), null, 240000); await page.keyboard.up('ArrowUp');
  check('the rainbow wall: real ▲ climbs to the top and rings the bell', top && (await ev(H => __DDW3.player.y > H - .2, Z.H)));
  // she stands at the top: no zip line by itself; one reminder
  const rem = await until(() => __DDW3.G.marsZip.reminded, null, 240000); const s1 = await ev(H => ({ ride: __DDW3.player.ride && __DDW3.player.ride.type, y: +__DDW3.player.y.toFixed(2), zipped: __DDW3.world.disc.has('marszip') }), Z.H);
  check('at the top the zip line waits for her (no zip by itself), with one friendly reminder', rem && !s1.ride && s1.y > Z.H - .2 && !s1.zipped, JSON.stringify(s1));
  // real ▶ to the red handle, real 🐾: the zip line
  await page.keyboard.down('ArrowRight'); await until(hx => __DDW3.player.x > hx - .6, Z.hx, 60000); await page.keyboard.up('ArrowRight'); await sleep(500);
  await page.keyboard.press('e'); const zipping = await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'zipline', null, 30000);
  const zd = zipping && await until(() => !__DDW3.player.ride, null, 240000); const end = await ev(wx => ({ x: +(__DDW3.player.x - wx).toFixed(1), y: +__DDW3.player.y.toFixed(2) }), Z.wx);
  check('real ▶ to the red handle and real 🐾: she zips down the zip line to the landing mat', zipping && zd && end.x > 18 && end.y < .5, JSON.stringify(end));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
