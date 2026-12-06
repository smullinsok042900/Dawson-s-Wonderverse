// (build 248) NEPTUNE'S BUNGEE: DIVE FOR THE MOON PEARLS. Below each board's lowest point floats a moon pearl, a little too
// deep: a jump without ▼ misses it; holding real ▼ on the cord dives deeper and grabs it. One per board (gentle, big,
// giant); all three: the Triton fact. All with the real keys (e = 🐾, space = JUMP, arrows).
// usage: NODE_PATH=$(npm root -g) node tests/neptune-bungee-pearls.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  // 1. real ▲ on the low board climbs to the giant board, and does not jump
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const ready = () => until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'bungee' && __DDW3.G.bungee.ph === 'ready', null, 90000);
  const jumpAndWatch = async dive => { await page.keyboard.press(' '); const fell = await until(() => __DDW3.G.bungee.ph === 'fall', null, 30000);
    const shown = await ev(() => __DDW3.G.bungee.pearl.visible), py = await ev(() => __DDW3.G.bungee.pearl.position.y);
    if (dive) { await sleep(300); await page.keyboard.down('ArrowDown'); }
    const r = await ev(() => new Promise(res => { const P = __DDW3.player, B = __DDW3.G.bungee, t0 = performance.now(); let minY = 99, caughtAt = null; const n0 = B.PL.got.size; const f = () => { if (B.ph === 'fall') minY = Math.min(minY, P.y); if (caughtAt == null && B.PL.got.size !== n0) caughtAt = P.y;
      if (!P.ride || performance.now() - t0 > 240000) return res({ minY: +minY.toFixed(2), caught: caughtAt != null || __DDW3.world.disc.has('neptunebungeepearls') && n0 === 2, done: !P.ride, y: +P.y.toFixed(2), got: [...B.PL.got] }); requestAnimationFrame(f); }; f(); }));
    if (dive) await page.keyboard.up('ArrowDown'); return { fell, shown, py: +py.toFixed(2), ...r }; };
  check('real 🐾 at the tower: the lift takes her up to the board', await start());
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  // 1. the big board without ▼: the pearl is there, but too deep
  const j1 = await jumpAndWatch(false);
  check('a jump without ▼: the moon pearl shows below, just out of reach, and stays', j1.fell && j1.shown && !j1.caught && j1.minY > j1.py + .8 && j1.done && j1.y < .3, JSON.stringify(j1));
  // 2. the big board again, holding real ▼: she dives deeper and grabs it
  check('again: up to the board', await start());
  const j2 = await jumpAndWatch(true);
  check('holding real ▼ on the cord: she dives deeper and grabs the big board\'s pearl', j2.shown && j2.caught && j2.minY < j1.minY - 1.5 && j2.got.includes('big') && j2.done && j2.y < .3, JSON.stringify(j2));
  // 3. the gentle board (real ◀), diving
  check('again: up to the board', await start());
  await page.keyboard.down('ArrowLeft'); const gentle = await until(() => __DDW3.player.ride && __DDW3.player.ride.big === false, null, 30000); await page.keyboard.up('ArrowLeft');
  const j3 = await jumpAndWatch(true);
  check('the gentle board (real ◀), diving with ▼: its own pearl', gentle && j3.shown && j3.caught && j3.got.includes('gentle') && j3.done, JSON.stringify(j3));
  // 4. the giant board (real ▲), diving: the third pearl and the fact
  check('again: up to the board', await start());
  await page.keyboard.down('ArrowUp'); const giant = await until(() => __DDW3.player.ride && __DDW3.player.ride.giant && __DDW3.G.bungee.ph === 'ready', null, 90000); await page.keyboard.up('ArrowUp');
  const j4 = await jumpAndWatch(true);
  check('the giant board (real ▲), diving with ▼: the third pearl and the Triton fact', giant && j4.shown && j4.caught && await until(() => __DDW3.world.disc.has('neptunebungeepearls'), null, 10000) && j4.done && j4.y < .3, JSON.stringify(j4));
  check('the pearl is hidden again after the ride', await ev(() => !__DDW3.G.bungee.pearl.visible));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'neptune-bungee-pearls.jpg'), type: 'jpeg', quality: 85 });
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the moon pearl makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
