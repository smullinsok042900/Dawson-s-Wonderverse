// (build 229) THE STAR BLASTER, YOU CHOOSE THE DROP: at the top she waits for JUMP (it drops by itself after 8 s); on the way
// down each JUMP puffs the air brake; slow enough at the bottom is a feather-soft landing (fast just bounces: no losing).
// usage: NODE_PATH=$(npm root -g) node tests/saturn-blaster-drop.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'saturn'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.starBlaster)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the Star Blaster is on Saturn', await until(() => !!__DDW3.G.starBlaster && __DDW3.G.interact.some(i => i.disc === 'saturnblaster'), null, 60000));
  const CX = await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnblaster').x);
  const ride = async () => { await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, CX); await sleep(500); await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnblaster').run()); return until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'blaster', null, 10000); };
  const ph = () => ev(() => __DDW3.G.starBlaster.ph);
  // 1: she waits at the top for JUMP, then puffs the brakes all the way down
  check('the ride starts', await ride());
  check('it blasts up and waits at the top', await until(() => __DDW3.G.starBlaster.ph === 'hang', null, 60000));
  const yTop = await ev(() => __DDW3.G.starBlaster.y); await sleep(3500);
  check('…still waiting after 3.5 s (she chooses when)', (await ph()) === 'hang', 'y ' + yTop.toFixed(1));
  await page.keyboard.press(' ');
  check('real JUMP at the top: DROP!', await until(() => __DDW3.G.starBlaster.ph === 'drop', null, 5000) && !!(await ev(() => __DDW3.player.ride.chose)));
  let presses = 0; while ((await ph()) === 'drop' && presses < 60) { await page.keyboard.press(' '); presses++; await sleep(450); }
  const R1 = await ev(() => ({ landV: __DDW3.player.ride && __DDW3.player.ride.landV, soft: __DDW3.player.ride && __DDW3.player.ride.soft, puffs: __DDW3.player.ride && __DDW3.player.ride.puffs }));
  check('real JUMP presses on the way down puff the brakes: a feather-soft landing and the Saturn fact', !!R1.soft && R1.puffs > 0 && await until(() => __DDW3.world.disc.has('saturnblastersoft'), null, 10000), JSON.stringify(R1) + ' presses ' + presses);
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'saturn-blaster-drop.jpg'), type: 'jpeg', quality: 85 });
  check('the ride ends back on the ground', await until(() => !__DDW3.player.ride, null, 60000));
  // 2: no presses: it drops by itself after a while, lands fast and just bounces (no losing)
  check('a second ride starts', await ride());
  check('without pressing anything it drops by itself', await until(() => __DDW3.G.starBlaster.ph === 'drop', null, 90000) && !(await ev(() => __DDW3.player.ride.chose)));
  check('…a fast landing just bounces and the ride ends normally', await until(() => __DDW3.G.starBlaster.ph === 'bounce' || !__DDW3.player.ride, null, 30000) && await until(() => !__DDW3.player.ride, null, 60000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
