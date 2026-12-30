// (helper/expand) TREASURE COVE'S GIANT BEACH BALL, x +183 to +242 (between the parrot's last treasure and the tide-pool
// stepping stones). With the real keys:
//  - walking into the ball with ▶ pushes it ahead of her (no button), and she is never held back;
//  - the shells, starfish and the little crabs' party hats it rolls over stick to it (a discovery when all are on);
//  - at the far end it rolls up the boardwalk and down into the tide water (a discovery), the decorations wash back to the
//    beach, and the big crab throws it back to the start;
//  - the real 🐾 by the ball kicks it; ◀ pushes it the other way and the sand bank stops it at the start, and she walks
//    on past it (never trapped); a real jump takes her over it; nothing else blocks her lane; no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/cove-beachball.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false), kb = page.keyboard;
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'cove'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const paw = () => ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const e = Math.abs(it.x - P.x); if (e < d && Math.abs((it.y || 0) - P.y) < 3) { d = e; best = it; } } return best && best.icon; });
  const ball = () => ev(() => { const B = __DDW3.G.beachBall, P = __DDW3.player; return { x: B.st.bx, ph: B.st.ph, on: B.picks().filter(q => q.on).length, n: B.picks().length, px: P.x, vis: B.mesh.visible, kicks: B.st.kicks }; });
  await put(X + 170); check('the beach ball is built when she walks near', await until(() => !!__DDW3.G.beachBall, null, 60000));
  const B = await ev(() => { const B = __DDW3.G.beachBall; return { START: B.START, LSTOP: B.LSTOP, B0: B.B0, WX: B.WX, SX: B.SX, PX: B.PX }; });
  check('it is in the empty stretch past the last treasure, before the stepping stones', B.LSTOP - X > 180 && B.SX - X < 242, [B.LSTOP, B.START, B.SX].map(x => (x - X).toFixed(1)).join(','));
  let s = await ball(); check('it rests at the start, drawn, with nothing stuck on it yet', Math.abs(s.x - B.START) < .01 && s.vis && s.on === 0, JSON.stringify(s));
  // ▶ into it: it rolls ahead of her, the decorations stick
  await put(B.START - 4); await sleep(600); await kb.down('ArrowRight');
  const t0 = Date.now(); await until(x => __DDW3.player.x > x, B.START + 6, 30000); s = await ball();
  check('walking into it with the real ▶ pushes it ahead of her (no button)', s.x > s.px + .5 && s.x > B.START + 6, `ball ${(s.x - X).toFixed(1)}, her ${(s.px - X).toFixed(1)}`);
  check('she is never held back: she keeps walking', await until(x => __DDW3.player.x > x, B.PX[6] + 1, 30000), ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  check('the shells, starfish and party hats it rolled over stuck to it, and that is a discovery', await until(() => __DDW3.G.beachBall.picks().every(q => q.on) && __DDW3.world.disc.has('beachball_decorated'), null, 10000), JSON.stringify(await ev(() => __DDW3.G.beachBall.picks())));
  check('it rolls up the boardwalk and down into the water: SPLASH (a discovery)', await until(() => __DDW3.G.beachBall.st.ph !== 'roll' && __DDW3.world.disc.has('beachball_splash'), null, 30000));
  await kb.up('ArrowRight');
  check('the decorations wash back to the beach', await until(() => __DDW3.G.beachBall.picks().every(q => !q.on), null, 5000));
  check('the big crab throws it back to the start', await until(st => { const B = __DDW3.G.beachBall; return B.st.ph === 'roll' && Math.abs(B.st.bx - st) < 3; }, B.START, 20000), ((await ball()).x - B.START).toFixed(2));
  check('it settles there, out of the water', await until(() => { const B = __DDW3.G.beachBall; return Math.abs(B.st.vx) < .03 && B.st.hy === 0; }, null, 15000));
  // the 🐾 kick
  s = await ball(); await put(s.x - 4); await sleep(500); await kb.down('ArrowRight'); await until(x => __DDW3.player.x > x, s.x - 3.4, 20000); await kb.up('ArrowRight'); await sleep(300); // (she stops short of the ball: it pushes from R + .3 = 1.5 m, and a slow drawn frame can carry her on another metre)
  const icon = await paw(), x1 = (await ball()).x; check('the 🐾 by the ball offers a kick (🏐)', icon === '🏐', String(icon));
  await kb.press('e'); check('the real 🐾 kicks it far ahead', await until(x => __DDW3.G.beachBall.st.bx > x + 5 && __DDW3.G.beachBall.st.kicks === 1, x1, 8000), ((await ball()).x - x1).toFixed(1) + ' m');
  await until(() => Math.abs(__DDW3.G.beachBall.st.vx) < .03, null, 20000);
  // the kick is offered while she pushes it, too (a child standing against the ball)
  s = await ball(); await put(s.x - 4); await sleep(500); const p0 = await ev(() => __DDW3.G.beachBall.st.pushes); await kb.down('ArrowRight'); let pushing = 0, offered = 0;
  for (let n = 0; n < 40; n++) { await sleep(100); const st = await ev(() => { const B = __DDW3.G.beachBall, P = __DDW3.player; return { d: B.st.bx - P.x, R: B.R, p: B.st.pushes, ph: B.st.ph, bx: B.st.bx, B0: B.B0 }; });
    if (st.ph !== 'roll' || st.bx > st.B0 - 3) break; if (st.p > p0 && st.d > 0 && st.d < st.R + 1.3) { pushing++; if ((await paw()) === '🏐') offered++; } } // (every moment she is pushing it, up to a metre past touching)
  await kb.up('ArrowRight'); check('the 🐾 offers the kick all the while she walks against the ball', pushing >= 5 && offered === pushing, `${offered} of ${pushing}`);
  await until(() => Math.abs(__DDW3.G.beachBall.st.vx) < .03, null, 20000);
  // ◀: the other way, to the sand bank; she walks on past it
  s = await ball(); await put(s.x + 4); await sleep(500); await kb.down('ArrowLeft');
  check('◀ pushes it the other way too', await until(x => __DDW3.G.beachBall.st.bx < x - 3, s.x, 20000));
  check('the sand bank stops it at the start, and she walks on past it (never trapped)', await until(L => __DDW3.player.x < L - 1.5, B.LSTOP, 30000) && (await ball()).x >= B.LSTOP - .01, ((await ball()).x - B.LSTOP).toFixed(2));
  await kb.up('ArrowLeft'); await until(() => Math.abs(__DDW3.G.beachBall.st.vx) < .03, null, 20000);
  // a real jump over it
  s = await ball(); await put(s.x - 5); await sleep(500); await kb.down('ArrowRight'); await until(x => __DDW3.player.x > x, s.x - 3.3, 20000); await kb.press(' ');
  await until(x => __DDW3.player.x > x, s.x + 2, 20000); await kb.up('ArrowRight'); const s2 = await ball();
  check('a real jump takes her over it (it hardly moves)', s2.px > s.x + 2 && Math.abs(s2.x - s.x) < 2.5, `moved ${(s2.x - s.x).toFixed(2)}`);
  // nothing else in her lane
  await put(X + 176); await sleep(600); await kb.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 262, 90000); await kb.up('ArrowRight');
  check('walking with the real ▶ along the whole stretch and over the stepping stones (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
