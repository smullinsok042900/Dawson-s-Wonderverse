// (build 202) Volcano Island's LAVA RAFT: tap the raft, float along the lava channel; ▶ faster, ◀ slower, JUMP hops to catch three
// lava gems. usage: NODE_PATH=$(npm root -g) node tests/volcano-raft.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed; SHOT=file.jpg for a picture)
const { chromium } = require('playwright'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'volcano' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await ev(X => { const P = __DDW3.player; P.x = X + 255; P.y = 0; P.grounded = true; }, X);
  check('Volcano Island: the lava raft waits at its dock by the lava channel', await until(() => !!__DDW3.G.lavaRaft, null, 120000));
  const R0 = await ev(() => __DDW3.G.lavaRaft.X0); await ev(x => { const P = __DDW3.player; P.x = x - 2; P.y = 0; P.grounded = true; }, R0);
  if (process.env.SHOT) { await sleep(4000); await page.screenshot({ path: process.env.SHOT.replace('.jpg', '-dock.jpg'), type: 'jpeg', quality: 80 }); }
  await ev(() => __DDW3.G.lavaRaft.raft.userData.tap());
  check('tapping the raft: she floats off on it, on the lava channel', await until(() => { const P = __DDW3.player; return P.ride && P.ride.type === 'lavaraft' && Math.abs(P.z - __DDW3.G.lavaRaft.Z) < .01 && P.y > .3; }, null, 10000));
  check('the three lava gems appear above the lava', await ev(() => __DDW3.G.lavaRaft.gems.every(g => g.m.visible)));
  let shot = false;
  for (let n = 0; n < 600; n++) { const s = await ev(() => { const P = __DDW3.player, R = P.ride; if (!R || R.type !== 'lavaraft') return null; const g = __DDW3.G.lavaRaft.gems.find(q => !q.got && q.m.position.x - P.x > .2 && q.m.position.x - P.x < 1.6); if (g && !R.hop) R.onJump(); return { u: R.u, hop: R.hop }; });
    if (!s) break; if (process.env.SHOT && !shot && s.hop > .4) { shot = true; await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 80 }); } await sleep(80); }
  check('JUMP hops the raft up and catches all three lava gems', await ev(() => __DDW3.G.lavaRaft.last && __DDW3.G.lavaRaft.last.gems === 3), JSON.stringify(await ev(() => __DDW3.G.lavaRaft.last)));
  check('at the end of the channel she steps off onto the path', await ev(X1 => { const P = __DDW3.player; return !P.ride && P.z === 0 && P.y < .5 && Math.abs(P.x - X1 - 1.5) < 1; }, await ev(() => __DDW3.G.lavaRaft.X1)));
  check('the raft is back at its dock, ready again', await ev(() => Math.abs(__DDW3.G.lavaRaft.raft.position.x - __DDW3.G.lavaRaft.X0) < .01 && !__DDW3.G.lavaRaft.riding));
  check('the discoveries are counted', await ev(() => __DDW3.world.disc.has('lavaraft') && __DDW3.world.disc.has('lavaraftgems')));
  // a ride with no jumping: no gems, and she still gets off safely; 🏁-free (no way to fall in the lava)
  await ev(X => { const P = __DDW3.player; P.x = X - 2; P.y = 0; P.z = 0; P.grounded = true; }, R0); await ev(() => __DDW3.G.lavaRaft.go()); await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'lavaraft' && __DDW3.player.ride.u > 0, null, 10000);
  // speed: ▶ makes it faster
  const rate = async () => { const a = await ev(() => [__DDW3.player.ride.u, performance.now()]); await sleep(2500); const c = await ev(() => [__DDW3.player.ride ? __DDW3.player.ride.u : 1, performance.now()]); return (c[0] - a[0]) / (c[1] - a[1]) * 1000; };
  const slow = await rate(); await page.keyboard.down('ArrowRight'); await sleep(1500); const fast = await rate(); await page.keyboard.up('ArrowRight');
  check('holding ▶ makes the raft go faster', fast > slow * 1.3, `${slow.toFixed(3)} -> ${fast.toFixed(3)} of the channel per second`);
  check('riding again without jumping: no gems, and she still gets off at the end', await until(() => !__DDW3.player.ride && __DDW3.G.lavaRaft.last && __DDW3.G.lavaRaft.last.gems === 0, null, 120000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
