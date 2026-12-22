// (build 282, the family's request) SCUBA DIVING FROM THE BOAT into the Deep Reef. With the real controls: 🤿 on the boat dives
// her down, she swims with the real ▶ and ▲, every activity answers the 🐾 (or swimming through it) with its discovery, swimming
// up to the top or tapping ⛵ puts her back in the boat where she dived, and no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/reef-dive.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.sail('home')); check('sailing the open ocean', await until(() => __DDW3.G.ocean.active(), null, 120000));
  await page.keyboard.down('ArrowUp'); await sleep(2500); await page.keyboard.up('ArrowUp'); await sleep(500);
  await until(() => Math.abs(__DDW3.G.ocean.state().speed || 0) < .05, null, 30000); // (build 284: let the boat stop coasting first)
  const boat = await ev(() => __DDW3.G.ocean.state());
  check('the 🤿 button shows on the boat', await page.locator('#oceanDive').isVisible());
  await page.locator('#oceanDive').tap();
  check('🤿 dives her down into the Deep Reef', await until(() => __DDW3.G.reefOn && __DDW3.player.layer === 'sea' && !__DDW3.player.ride, null, 30000));
  check('she starts under the boat and sinks down', await until(() => __DDW3.player.y < -3, null, 30000), await ev(() => __DDW3.player.y.toFixed(1)));
  check('first dive is a discovery', await ev(() => __DDW3.world.disc.has('reefdive')));
  check('the old deep pool world stays hidden', await ev(() => !__DDW3.G.deepSea.root.visible));
  const x0 = await ev(() => __DDW3.player.x); await page.keyboard.down('ArrowRight'); const swam = await until(x => __DDW3.player.x > x + 6, x0, 60000); await page.keyboard.up('ArrowRight');
  check('swimming with the real ▶', swam);
  const X = await ev(() => __DDW3.G.reef.REEF.ox);
  const put = (x, y) => ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y; P.vx = P.vy = 0; }, [x, y]);
  const F = -12;
  const paw = async (x, y, id) => { await put(x, y); await sleep(700); await page.keyboard.press('e'); return until(id => __DDW3.world.disc.has(id), id, 8000); };
  let ok = true; for (let i = 0; i < 6; i++) { await put(X + 30 + i * 5 + .2, F); await sleep(500); await page.keyboard.press('e'); await sleep(500); }
  check('the 🐾 at each of the six corals: the coral song', await until(() => __DDW3.world.disc.has('reefcoralsong'), null, 8000), JSON.stringify(await ev(() => __DDW3.G.reef.state().coral)));
  for (const [dx, dy] of [[74, 3.2], [90, 5.8], [106, 2.4]]) { await put(X + dx, F + dy - 1.2); await sleep(500); await page.keyboard.press('e'); await sleep(600); }
  check('the 🐾 finds the three seahorses in the kelp', await until(() => __DDW3.world.disc.has('reefseahorses'), null, 8000), await ev(() => __DDW3.G.reef.state().seahorses));
  for (const [dx, dy] of [[127, 2.2], [135, 5], [143, 8], [151, 4], [159, 6.5]]) { await put(X + dx - 1.2, F + dy - .5); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x + .2, X + dx, 15000); await page.keyboard.up('ArrowRight'); await sleep(300); }
  check('swimming through the five bubble rings', await until(() => __DDW3.world.disc.has('reefrings'), null, 8000), await ev(() => __DDW3.G.reef.state().rings));
  for (const [dx, dy] of [[178, 1], [184, 4.5], [192, 6.5], [200, 3], [207, 8.5]]) { await put(X + dx, F + dy - .5); await sleep(500); }
  check('collecting the five gold coins opens the treasure chest', await until(() => __DDW3.world.disc.has('reeftreasure'), null, 8000), await ev(() => __DDW3.G.reef.state().coins));
  for (const dx of [238, 244, 250, 256, 262]) { await put(X + dx + .1, F); await sleep(500); await page.keyboard.press('e'); await sleep(500); }
  check('the 🐾 at the five glow stones lights the cave', await until(() => __DDW3.world.disc.has('reefcave'), null, 8000), await ev(() => __DDW3.G.reef.state().stones));
  check('the 🐾 at the shell feeds the fish', await paw(X + 285, F, 'reeffeed'));
  check('the 🐾 under the manta ray: a loop', await paw(X + 320, F + 1, 'reefmanta'));
  check('the 🐾 by the whale: it sings', await paw(X + 362, F + 1, 'reefwhale'));
  check('the 🐾 at the clams: the choir', await paw(X + 386, F, 'reefclams'));
  // back up to the boat by swimming up with the real ▲
  // (build 284: the boat's place is read in the very frame she is back in it: ▲ is still held for a moment after that, which
  //  sails the boat on, and on a slow test machine that moved it several metres before the place was read)
  await put(X + 40, -1.5);
  const backP = ev(() => new Promise(r => { let n = 0; const f = () => { if (__DDW3.G.ocean.active()) { const s = __DDW3.G.ocean.state(); return r(s && { x: s.x, z: s.z }); } if (++n > 3000) return r(null); requestAnimationFrame(f); }; f(); }));
  await page.keyboard.down('ArrowUp'); const back = await backP; await page.keyboard.up('ArrowUp'); const up = !!back;
  check('swimming up to the top puts her back in the boat', up);
  check('…right where she dived', back && Math.hypot(back.x - boat.x, back.z - boat.z) < 2, JSON.stringify([boat && [boat.x.toFixed(1), boat.z.toFixed(1)], back && [back.x.toFixed(1), back.z.toFixed(1)]]));
  check('the reef is hidden again and the ⛵ button gone', await ev(() => !__DDW3.G.reefOn && (!document.getElementById('reefUp') || document.getElementById('reefUp').style.display === 'none')));
  // dive again and come back with ⛵
  await page.locator('#oceanDive').tap(); await until(() => __DDW3.G.reefOn, null, 30000); await sleep(800);
  await page.locator('#reefUp').tap(); check('the ⛵ button takes her back up to the boat', await until(() => __DDW3.G.ocean.active(), null, 30000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
