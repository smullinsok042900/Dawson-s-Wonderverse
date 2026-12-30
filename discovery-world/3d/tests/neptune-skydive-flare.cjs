// (build 249) NEPTUNE'S BIG SKY DIVE: THE FLARE. Under the parachute, nearly down, the voice says "press JUMP now";
// real JUMP then pulls the cords and she lands feather-soft (the drag fact); JUMP too high only says "not yet". A landing
// without the flare is still a normal landing. All with the real keys (space = JUMP, e = 🐾).
// usage: NODE_PATH=$(npm root -g) node tests/neptune-skydive-flare.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  await ev(() => { const P = __DDW3.player, it = __DDW3.G.interact.find(i => i.disc === 'neptuneskydivego2'); P.ride = null; P.x = it.x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }); await sleep(800);
  await page.keyboard.press('e'); check('real 🐾 at the balloon: up to the top', await until(() => __DDW3.G.skyDive && __DDW3.player.ride && __DDW3.G.skyDive.ph === 'ready', null, 90000));
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const toChute = async () => { for (let i = 0; i < 8; i++) { const ph = await ev(() => __DDW3.player.ride ? __DDW3.G.skyDive.ph : null); if (ph === 'chute' || !ph) return ph; await page.keyboard.press(' '); await sleep(700); } return ev(() => __DDW3.G.skyDive.ph); };
  const start = async () => { await ev(() => { const P = __DDW3.player, it = __DDW3.G.interact.find(i => i.disc === 'neptuneskydivego2'); P.ride = null; P.x = it.x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }); await sleep(800);
    await page.keyboard.press('e'); return until(() => __DDW3.G.skyDive && __DDW3.player.ride && __DDW3.G.skyDive.ph === 'ready', null, 90000); };
  const land = () => ev(() => new Promise(res => { const P = __DDW3.player, t0 = performance.now(); const f = () => { if (!P.ride || performance.now() - t0 > 200000) return res({ done: !P.ride, y: P.y, ...__DDW3.G.skyDiveLast }); requestAnimationFrame(f); }; f(); }));
  // 1. JUMP high under the parachute: "not yet"
  const c1 = await toChute(); const yHigh = await ev(() => __DDW3.player.y);
  await page.keyboard.press(' '); await sleep(400); const early = await ev(() => ({ flare: !!__DDW3.player.ride.flare, early: __DDW3.player.ride.early != null, y: __DDW3.player.y }));
  check('real JUMP high up under the parachute: only "not yet", no flare', c1 === 'chute' && yHigh > 4 && !early.flare && early.early, JSON.stringify({ c1, yHigh, ...early }));
  // 2. the cue, then real JUMP: the flare and a feather-soft landing
  const cued = await until(() => !__DDW3.player.ride || __DDW3.player.ride.flareCue, null, 120000), cueY = await ev(() => __DDW3.player.y);
  await page.keyboard.press(' '); const flared = await until(() => !__DDW3.player.ride || __DDW3.player.ride.flare, null, 10000);
  const l1 = await land();
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'neptune-skydive-flare.jpg'), type: 'jpeg', quality: 85 });
  check('nearly down, the "press JUMP now" cue; real JUMP flares the parachute: a feather-soft landing', cued && flared && cueY < 3.7 && l1.done && l1.soft && l1.landV > -1.3, JSON.stringify({ cueY, ...l1 }));
  check('the feather-soft landing gives the drag fact', await until(() => __DDW3.world.disc.has('neptuneflare'), null, 20000));
  // 3. a landing without the flare is the normal, faster one
  check('again: up to the top', await start());
  await page.keyboard.press(' '); const c2 = await toChute(); const l2 = await land();
  check('no flare: she still lands softly by herself, a little faster than with the flare', c2 === 'chute' && l2.done && !l2.soft && l2.landV < l1.landV - .3 && l2.landV > -2.2 && l2.y < .3, JSON.stringify({ c2, ...l2 }));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the flare makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
